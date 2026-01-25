import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { insertCalendarEvent } from "@/lib/google/calendar";
import { authOptions } from "@/lib/auth";

export type CalendarEventInput = {
  title: string;
  date: string;
  time: string;
};

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json(
      { error: "Not signed in or no calendar access" },
      { status: 401 }
    );
  }

  let body: { events?: CalendarEventInput[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const events = body.events;
  if (!Array.isArray(events) || events.length === 0) {
    return NextResponse.json(
      { error: "Body must contain an array of events" },
      { status: 400 }
    );
  }

  const results: {
    title: string;
    ok: boolean;
    error?: string;
    calendarEventId?: string;
  }[] = [];

  for (const event of events) {
    if (
      typeof event?.title !== "string" ||
      typeof event?.date !== "string" ||
      typeof event?.time !== "string"
    ) {
      results.push({
        title: String(event?.title ?? "Unknown"),
        ok: false,
        error: "Missing title, date, or time",
      });
      continue;
    }

    const result = await insertCalendarEvent(session.accessToken, {
      title: event.title,
      date: event.date,
      time: event.time,
    });

    results.push({
      title: event.title,
      ok: !result.error,
      error: result.error,
      calendarEventId: result.id,
    });
  }

  const succeeded = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => !r.ok);

  return NextResponse.json({
    success: failed.length === 0,
    added: succeeded,
    failed: failed.length,
    results,
  });
}
