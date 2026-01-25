/**
 * Insert a single event into the user's primary Google Calendar.
 * Uses REST API with the OAuth access token.
 */
export async function insertCalendarEvent(
  accessToken: string,
  event: { title: string; date: string; time: string }
): Promise<{ id?: string; error?: string }> {
  const [year, month, day] = event.date.split("-").map(Number);
  const [hour, min] = event.time.includes(":")
    ? event.time.split(":").map(Number)
    : [Number(event.time.slice(0, 2)), Number(event.time.slice(2) || 0)];

  const startDate = new Date(year, month - 1, day, hour, min, 0);
  const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);

  const startISO = startDate.toISOString();
  const endISO = endDate.toISOString();

  const res = await fetch(
    "https://www.googleapis.com/calendar/v3/calendars/primary/events",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary: event.title,
        start: { dateTime: startISO, timeZone: "UTC" },
        end: { dateTime: endISO, timeZone: "UTC" },
      }),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    return { error: err || res.statusText };
  }

  const data = (await res.json()) as { id?: string };
  return { id: data.id };
}

/**
 * Delete an event from the user's primary Google Calendar by its event ID.
 */
export async function deleteCalendarEvent(
  accessToken: string,
  eventId: string
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  // 204 No Content = success; 404 = event already deleted
  if (res.status === 204 || res.status === 404) {
    return { ok: true };
  }

  if (!res.ok) {
    const err = await res.text();
    return { ok: false, error: err || res.statusText };
  }

  return { ok: true };
}
