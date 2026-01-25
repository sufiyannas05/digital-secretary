import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { insertEvents } from "@/lib/google/calendar";
import type { SyllabusEvent } from "@/lib/types/events";
import { NextResponse } from "next/server";

/** POST /api/calendar/insert — Insert syllabus events into the user's primary Google Calendar. */
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const accessToken = (session as { accessToken?: string } | null)?.accessToken;

  if (!session || !accessToken) {
    return NextResponse.json(
      { error: "Sign in with Google to sync events to your calendar." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!Array.isArray(body) && (typeof body !== "object" || body === null || !("events" in body))) {
    return NextResponse.json(
      { error: "Body must be { events: SyllabusEvent[] } or SyllabusEvent[]." },
      { status: 400 }
    );
  }

  const raw: unknown = Array.isArray(body) ? body : (body as { events: unknown }).events;
  if (!Array.isArray(raw)) {
    return NextResponse.json({ error: "events must be an array." }, { status: 400 });
  }

  const events: SyllabusEvent[] = [];
  for (let i = 0; i < raw.length; i++) {
    const o = raw[i];
    if (typeof o !== "object" || o === null) continue;
    const obj = o as Record<string, unknown>;
    if (typeof obj.title !== "string" || typeof obj.date !== "string") continue;
    events.push({
      title: obj.title,
      date: obj.date,
      time: typeof obj.time === "string" ? obj.time : undefined,
      description: typeof obj.description === "string" ? obj.description : undefined,
    });
  }

  if (events.length === 0) {
    return NextResponse.json({ error: "No valid events to insert." }, { status: 400 });
  }

  try {
    const result = await insertEvents(accessToken, events);
    return NextResponse.json({
      created: result.created,
      failed: result.failed,
      errors: result.errors.length > 0 ? result.errors : undefined,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Calendar insert failed.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
