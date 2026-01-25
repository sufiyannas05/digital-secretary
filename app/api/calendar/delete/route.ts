import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { deleteCalendarEvent } from "@/lib/google/calendar";
import { authOptions } from "@/lib/auth";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json(
      { error: "Not signed in or no calendar access" },
      { status: 401 }
    );
  }

  let body: { eventId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const eventId = body.eventId;
  if (typeof eventId !== "string" || !eventId.trim()) {
    return NextResponse.json(
      { error: "Missing eventId" },
      { status: 400 }
    );
  }

  const result = await deleteCalendarEvent(session.accessToken, eventId.trim());

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error || "Failed to delete from calendar" },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
