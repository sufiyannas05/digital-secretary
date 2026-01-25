/**
 * Sends extracted syllabus text to Gemini and returns structured SyllabusEvent[].
 * Server-side only. Requires GEMINI_API_KEY.
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import type { SyllabusEvent } from "@/lib/types/events";
import { repairJson } from "./repair-json";

const DEFAULT_MODEL = "gemini-2.5-flash";
const RETRY_DELAY_MS = 4000;
const MAX_RETRIES = 2;

const SYSTEM_PROMPT = `You extract calendar-worthy events from course syllabus text. Return ONLY valid JSON, no markdown or code fences.

Output shape (strict):
{ "events": [ { "title": "string", "date": "YYYY-MM-DD", "time": "HH:mm" or null, "description": "string" or null } ] }

Rules:
- title: short event name (e.g. "Assignment 1 due", "Midterm", "Office hours").
- date: ISO date YYYY-MM-DD. Infer from context (e.g. "Feb 15" → use a reasonable year if missing).
- time: HH:mm if a specific time is given; otherwise null.
- description: optional extra detail; null if none.
- Include: assignment due dates, exams, quizzes, project deadlines, office hours, drop dates, etc.
- Exclude: generic course info that is not a specific dated event.
- If no events found, return { "events": [] }.`;

function stripMarkdownJson(raw: string): string {
  let s = raw.trim();
  const m = s.match(/^```(?:json)?\s*([\s\S]*?)```\s*$/);
  if (m) s = m[1].trim();
  return s;
}

function ensureEventsArray(parsed: unknown): SyllabusEvent[] {
  if (parsed == null || typeof parsed !== "object") return [];
  const o = parsed as Record<string, unknown>;
  const arr = o.events;
  if (!Array.isArray(arr)) return [];
  return arr
    .filter(
      (e): e is Record<string, unknown> =>
        e != null && typeof e === "object" && typeof (e as Record<string, unknown>).title === "string" && typeof (e as Record<string, unknown>).date === "string"
    )
    .map((e) => ({
      title: String((e as Record<string, unknown>).title),
      date: String((e as Record<string, unknown>).date),
      time: (e as Record<string, unknown>).time != null && (e as Record<string, unknown>).time !== "" ? String((e as Record<string, unknown>).time) : undefined,
      description: (e as Record<string, unknown>).description != null && (e as Record<string, unknown>).description !== "" ? String((e as Record<string, unknown>).description) : undefined,
    }));
}

/**
 * Parses syllabus text with Gemini and returns SyllabusEvent[].
 * @throws if GEMINI_API_KEY is missing or Gemini request fails
 */
export async function parseSyllabusWithGemini(syllabusText: string): Promise<SyllabusEvent[]> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set. Add it to .env.local (see .env.example).");
  }

  const modelId = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: modelId,
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const prompt = `${SYSTEM_PROMPT}\n\n---\nSyllabus text:\n\n${syllabusText.slice(0, 100_000)}`;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      const response = result.response;
      const raw = (response as { text?: () => string }).text?.() ?? "";
      if (!raw || typeof raw !== "string") {
        return [];
      }

      const stripped = stripMarkdownJson(raw);
      const parsed = repairJson(stripped);
      return ensureEventsArray(parsed);
    } catch (err) {
      const msg = String((err as { message?: string })?.message ?? "");
      const is429 = msg.includes("429") || msg.includes("Too Many Requests") || msg.includes("quota");
      if (is429 && attempt < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
        continue;
      }
      throw err;
    }
  }
}
