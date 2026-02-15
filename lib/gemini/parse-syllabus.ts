import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import type { SyllabusEvent } from "@/lib/types/events";

const EventSchema = z.object({
  title: z.string().min(1),
  startISO: z.string().min(10), // we’ll validate date-ish via usage; ISO best effort
  endISO: z.string().min(10).optional(),
  description: z.string().optional(),
  location: z.string().optional(),
});

const EventsSchema = z.array(EventSchema);

function safeJsonParse(text: string) {
  try {
    return { ok: true as const, value: JSON.parse(text) };
  } catch (e) {
    return { ok: false as const, error: e };
  }
}

// Pull JSON out even if Gemini wraps it in ```json ... ```
function extractJsonCandidate(s: string) {
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenced?.[1]) return fenced[1].trim();

  // fallback: grab first [ ... ] block
  const start = s.indexOf("[");
  const end = s.lastIndexOf("]");
  if (start !== -1 && end !== -1 && end > start) return s.slice(start, end + 1);

  return s.trim();
}

export async function parseSyllabusToEvents(params: {
  rawText: string;
  timezone?: string; // e.g. "America/Toronto"
  defaultYear?: number; // optional helper
}): Promise<SyllabusEvent[]> {
  const { rawText, timezone = "America/Toronto", defaultYear } = params;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Missing GEMINI_API_KEY");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const systemRules = `
You are a strict JSON generator.
Return ONLY valid JSON (no markdown, no commentary).
Return an array of events. Each event must have:
- title (string)
- startISO (string, ISO 8601, include timezone offset if known; otherwise use Z)
Optional:
- endISO (string, ISO 8601)
- description (string)
- location (string)

Rules:
- If a date is mentioned without a year, assume year = ${defaultYear ?? new Date().getFullYear()}.
- If time is missing, omit the event (do not guess).
- If end time missing, omit endISO (do not guess).
- Use timezone: ${timezone}.
- Do not include duplicate events.
`;

  const userPrompt = `
Extract all calendar-worthy items (lectures, labs, tutorials, assignments due, quizzes, midterms, finals, office hours).
Convert each into an event object.

Syllabus text:
"""${rawText}"""
`;

  // Try once
  const res1 = await model.generateContent([
    { role: "user", parts: [{ text: systemRules + "\n" + userPrompt }] },
  ]);

  const text1 = res1.response.text();
  const candidate1 = extractJsonCandidate(text1);
  const parsed1 = safeJsonParse(candidate1);

  if (parsed1.ok) {
    const validated = EventsSchema.safeParse(parsed1.value);
    if (validated.success) return validated.data as SyllabusEvent[];
  }

  // Repair once: ask Gemini to output ONLY corrected JSON
  const res2 = await model.generateContent([
    {
      role: "user",
      parts: [
        {
          text: `
Fix the following so it becomes VALID JSON matching this schema:
Array of objects: { title, startISO, endISO?, description?, location? }
Return ONLY the corrected JSON array. No markdown.

Broken output:
"""${text1}"""
`,
        },
      ],
    },
  ]);

  const text2 = res2.response.text();
  const candidate2 = extractJsonCandidate(text2);
  const parsed2 = safeJsonParse(candidate2);

  if (!parsed2.ok) {
    throw new Error("Gemini output could not be parsed as JSON after repair.");
  }

  const validated2 = EventsSchema.safeParse(parsed2.value);
  if (!validated2.success) {
    throw new Error("Gemini output JSON did not match schema after repair.");
  }

  return validated2.data as SyllabusEvent[];
}
