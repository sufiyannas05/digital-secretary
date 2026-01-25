/**
 * Debug route to verify Gemini parsing with a predictable fixture.
 *
 * - GET: runs the built-in fixture (known dates + irrelevant text), calls
 *   parseSyllabusWithGemini, and returns { events, checks, passed }.
 * - POST { "text": "..." }: parses the given text and returns { events }.
 *
 * Only enabled when NODE_ENV=development. Requires GEMINI_API_KEY.
 *
 * Example: curl http://localhost:3000/api/debug/test-gemini-parse
 */

import { NextResponse } from "next/server";
import { parseSyllabusWithGemini } from "@/lib/gemini/parse-syllabus";

const FIXTURE = `COMP 101 - Introduction to Computer Science
Winter 2026
Instructor: Dr. Jane Smith. Office: Room 123. Email: jane.smith@university.edu.

GRADING SCHEME (not a dated event):
- Midterm exam: 30%
- Assignments: 40%
- Final exam: 30%
Letter grades: A 90-100, B 80-89, C 70-79. See university policy.

ACADEMIC INTEGRITY: Plagiarism will result in a zero. Please read the full policy online.

IMPORTANT DATES:
- Assignment 1 due: February 15, 2025
- Assignment 2 due: March 1, 2025 at 11:59 PM
- Midterm exam: March 10, 2025 at 2:00 PM in Room 200
- Assignment 3 due: March 22, 2025
- Final exam: April 20, 2025 at 9:00 AM
- Last day to drop: February 28, 2025
`;

/** Dates we expect to see in at least one event (YYYY-MM-DD). */
const EXPECTED_DATES = [
  "2025-02-15", // Assignment 1
  "2025-03-01", // Assignment 2
  "2025-03-10", // Midterm
  "2025-03-22", // Assignment 3
  "2025-04-20", // Final
  "2025-02-28", // Last day to drop
];

/** Substrings that should appear in at least one event title (case-insensitive). */
const EXPECTED_TITLE_HINTS = [
  "assignment 1",
  "assignment 2",
  "midterm",
  "assignment 3",
  "final",
  "drop",
];

/** Substrings that must NOT appear in any event title (irrelevant content). */
const IRRELEVANT_PATTERNS = [
  "30%",
  "40%",
  "grading",
  "90-100",
  "80-89",
  "letter grade",
  "academic integrity",
  "plagiarism",
];

function runChecks(events: { title: string; date: string }[]) {
  const datesFound = new Set(events.map((e) => e.date));
  const titlesLower = events.map((e) => e.title.toLowerCase());

  const expectedDatesOk = EXPECTED_DATES.filter((d) => datesFound.has(d));
  const expectedDatesMissing = EXPECTED_DATES.filter((d) => !datesFound.has(d));

  const expectedTitlesOk = EXPECTED_TITLE_HINTS.filter((hint) =>
    titlesLower.some((t) => t.includes(hint))
  );
  const expectedTitlesMissing = EXPECTED_TITLE_HINTS.filter(
    (hint) => !titlesLower.some((t) => t.includes(hint))
  );

  const irrelevantFound = IRRELEVANT_PATTERNS.filter((bad) =>
    titlesLower.some((t) => t.includes(bad))
  );

  const passed =
    expectedDatesMissing.length === 0 &&
    expectedTitlesMissing.length === 0 &&
    irrelevantFound.length === 0;

  return {
    passed,
    expectedDates: {
      required: EXPECTED_DATES,
      found: [...expectedDatesOk],
      missing: expectedDatesMissing,
    },
    expectedTitleHints: {
      required: EXPECTED_TITLE_HINTS,
      found: [...expectedTitlesOk],
      missing: expectedTitlesMissing,
    },
    irrelevantExcluded: {
      mustNotAppear: IRRELEVANT_PATTERNS,
      foundInTitles: irrelevantFound,
    },
  };
}

export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Only available in development." }, { status: 404 });
  }

  try {
    const result = await parseSyllabusWithGemini(FIXTURE);
    const checks = runChecks(result.events);

    return NextResponse.json({
      fixtureUsed: true,
      inputLength: FIXTURE.length,
      eventsCount: result.events.length,
      events: result.events,
      courseName: result.courseName,
      term: result.term,
      checks,
      passed: checks.passed,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "parseSyllabusWithGemini failed";
    console.error("[test-gemini-parse]", err);
    return NextResponse.json(
      { error: message, hint: "Ensure GEMINI_API_KEY is set in .env.local" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Only available in development." }, { status: 404 });
  }

  let body: { text?: string };
  try {
    body = (await request.json()) as { text?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON. Send { \"text\": \"...\" }." }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text) {
    return NextResponse.json({ error: "Missing or empty \"text\" in body." }, { status: 400 });
  }

  try {
    const result = await parseSyllabusWithGemini(text);
    return NextResponse.json({
      eventsCount: result.events.length,
      events: result.events,
      courseName: result.courseName,
      term: result.term,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "parseSyllabusWithGemini failed";
    console.error("[test-gemini-parse]", err);
    return NextResponse.json(
      { error: message, hint: "Ensure GEMINI_API_KEY is set in .env.local" },
      { status: 500 }
    );
  }
}
