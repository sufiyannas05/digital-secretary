/**
 * Google Calendar API helpers. Converts SyllabusEvent to Calendar v3 format
 * and inserts into the user's primary calendar using their OAuth access token.
 */

import type { SyllabusEvent } from "@/lib/types/events";

/** Default timezone for timed events (ConUHacks / Concordia). */
const DEFAULT_TIMEZONE = "America/Montreal";

/**
 * Converts a SyllabusEvent into a Google Calendar API v3 event resource.
 * - All-day (no time): uses start.date / end.date (end is exclusive, next day).
 * - Timed: uses start.dateTime/end.dateTime with timeZone; end = start + 1 hour.
 */
export function toGoogleCalendarEvent(e: SyllabusEvent): {
  summary: string;
  description?: string;
  start: { date?: string; dateTime?: string; timeZone?: string };
  end: { date?: string; dateTime?: string; timeZone?: string };
} {
  const [y, m, d] = e.date.split("-").map(Number);
  const base = { summary: e.title, ...(e.description && { description: e.description }) };

  if (!e.time) {
    // All-day: end is exclusive, so use next day
    const endDate = new Date(y, m - 1, d + 1);
    const endStr = endDate.toISOString().slice(0, 10);
    return {
      ...base,
      start: { date: e.date },
      end: { date: endStr },
    };
  }

  // Timed: parse HH:mm or HH:mm:ss. +1 hour in a timezone‑naive way so it stays in the same TZ.
  const parts = e.time.split(":").map((x) => parseInt(x, 10) || 0);
  const [hh, mm, ss] = [parts[0], parts[1], parts[2] ?? 0];
  const startStr = `${e.date}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
  let eh = hh + 1;
  let ed = d;
  let em = m;
  let ey = y;
  if (eh >= 24) {
    eh -= 24;
    ed += 1;
  }
  const nextDay = new Date(Date.UTC(ey, em - 1, ed));
  const endStr = `${nextDay.getUTCFullYear()}-${String(nextDay.getUTCMonth() + 1).padStart(2, "0")}-${String(nextDay.getUTCDate()).padStart(2, "0")}T${String(eh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;

  return {
    ...base,
    start: { dateTime: startStr, timeZone: DEFAULT_TIMEZONE },
    end: { dateTime: endStr, timeZone: DEFAULT_TIMEZONE },
  };
}

export interface InsertResult {
  created: number;
  failed: number;
  errors: string[];
}

/**
 * Inserts events into the user's primary Google Calendar.
 * @param accessToken - OAuth2 access_token from the session
 * @param events - SyllabusEvent[] to insert
 * @returns { created, failed, errors }
 */
export async function insertEvents(
  accessToken: string,
  events: SyllabusEvent[]
): Promise<InsertResult> {
  const result: InsertResult = { created: 0, failed: 0, errors: [] };
  const url = "https://www.googleapis.com/calendar/v3/calendars/primary/events";

  for (const e of events) {
    const body = toGoogleCalendarEvent(e);
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      result.created += 1;
    } else {
      result.failed += 1;
      const err = await res.text();
      try {
        const j = JSON.parse(err);
        result.errors.push(`${e.title} (${e.date}): ${j.error?.message || err}`);
      } catch {
        result.errors.push(`${e.title} (${e.date}): ${res.status} ${res.statusText}`);
      }
    }
  }

  return result;
}
