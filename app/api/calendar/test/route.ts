import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth();

  const accessToken = (session as any)?.accessToken;
  if (!accessToken) {
    return NextResponse.json(
      { error: "No Google access token found in session. Re-login with Calendar scope." },
      { status: 401 }
    );
  }

  const r = await fetch("https://www.googleapis.com/calendar/v3/users/me/calendarList", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const data = await r.json();
  return NextResponse.json(data, { status: r.status });
}
