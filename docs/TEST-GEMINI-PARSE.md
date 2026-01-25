# Testing Gemini Parse (Step 5)

Verifies that `parseSyllabusWithGemini` correctly picks **dated events** from syllabus text and **excludes irrelevant** content (grading, policies, instructor blurb).

## Prerequisites

- `GEMINI_API_KEY` in `.env.local`
- `npm run dev` (NODE_ENV=development)
- Route is only available in development.

## Run the test

```bash
curl -s http://localhost:3000/api/debug/test-gemini-parse | jq
```

Or without jq:

```bash
curl -s http://localhost:3000/api/debug/test-gemini-parse
```

## Fixture (built-in for GET)

The GET handler sends this text to Gemini:

**Dated events we expect extracted (6):**

| Event            | Date       | Optional time   |
|------------------|------------|------------------|
| Assignment 1 due | 2025-02-15 | —                |
| Assignment 2 due | 2025-03-01 | 11:59 PM         |
| Midterm exam     | 2025-03-10 | 2:00 PM          |
| Assignment 3 due | 2025-03-22 | —                |
| Final exam       | 2025-04-20 | 9:00 AM          |
| Last day to drop | 2025-02-28 | —                |

**Irrelevant (must NOT appear as event titles):**

- Grading: "30%", "40%", "Grading scheme", "Letter grades: A 90-100", etc.
- Policies: "Academic integrity", "Plagiarism"
- General info: "Dr. Jane Smith", "Office: Room 123" (no specific date)

## Response shape (GET)

- **passed (boolean):** `true` only if all checks succeed.
- **events:** raw `SyllabusEvent[]` from Gemini.
- **checks:**
  - **expectedDates:** `required`, `found`, `missing` — all 6 dates must appear in `events[].date`.
  - **expectedTitleHints:** `required`, `found`, `missing` — each of the 6 event types must match a title (e.g. "assignment 1", "midterm", "final", "drop").
  - **irrelevantExcluded:** `mustNotAppear`, `foundInTitles` — if any irrelevant phrase appears in an event title, the check fails.

## Example: success

```json
{
  "fixtureUsed": true,
  "inputLength": 734,
  "eventsCount": 6,
  "events": [
    { "title": "Assignment 1 due", "date": "2025-02-15", "time": null, "description": null },
    { "title": "Assignment 2 due", "date": "2025-03-01", "time": "23:59", "description": null },
    ...
  ],
  "checks": {
    "passed": true,
    "expectedDates": { "required": [...], "found": [...], "missing": [] },
    "expectedTitleHints": { "required": [...], "found": [...], "missing": [] },
    "irrelevantExcluded": { "mustNotAppear": [...], "foundInTitles": [] }
  },
  "passed": true
}
```

## Example: failure (e.g. missing date or irrelevant included)

```json
{
  "passed": false,
  "checks": {
    "expectedDates": { "missing": ["2025-02-28"] },
    "irrelevantExcluded": { "foundInTitles": ["30%"] }
  }
}
```

## Custom input (POST)

Send your own syllabus snippet:

```bash
curl -s -X POST http://localhost:3000/api/debug/test-gemini-parse \
  -H "Content-Type: application/json" \
  -d '{"text": "Assignment 1 due Jan 15. Midterm Feb 20 at 2pm. Final April 10."}' | jq
```

Response: `{ "eventsCount": N, "events": [...] }`. No automatic checks; you verify the output yourself.
