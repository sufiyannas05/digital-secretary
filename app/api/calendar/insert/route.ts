import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

interface CalendarEvent {
  summary: string;
  start: { date: string } | { dateTime: string; timeZone: string };
  end: { date: string } | { dateTime: string; timeZone: string };
}

export async function POST(request: Request) {
  const session = await auth();

  const accessToken = (session as any)?.accessToken;
  if (!accessToken) {
    return NextResponse.json(
      { error: "No Google access token found in session. Please sign in with Google." },
      { status: 401 }
    );
  }

  let events: CalendarEvent[];
  try {
    const body = await request.json();
    events = body.events;
    if (!Array.isArray(events)) {
      return NextResponse.json(
        { error: "Invalid request: 'events' must be an array" },
        { status: 400 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid JSON in request body" },
      { status: 400 }
    );
  }

  const results = [];
  const errors = [];

  for (const event of events) {
    try {
      const response = await fetch(
        "https://www.googleapis.com/calendar/v3/calendars/primary/events",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(event),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        errors.push({
          summary: event.summary,
          error: data.error?.message || `HTTP ${response.status}`,
        });
      } else {
        results.push({
          summary: event.summary,
          id: data.id,
        });
      }
    } catch (error) {
      errors.push({
        summary: event.summary,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  return NextResponse.json({
    success: results.length,
    failed: errors.length,
    results,
    errors: errors.length > 0 ? errors : undefined,
  });
}
