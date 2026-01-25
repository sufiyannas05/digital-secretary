"use client";

import { useState } from "react";

export type EventRow = {
  title: string;
  date: string;
  time: string;
};

export type InsertResult = {
  title: string;
  ok: boolean;
  error?: string;
  calendarEventId?: string;
};

export function AddToCalendarButton({
  events,
  onSuccess,
}: {
  events: EventRow[];
  onSuccess?: (results: InsertResult[]) => void;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [message, setMessage] = useState("");

  const handleClick = async () => {
    if (events.length === 0) {
      setMessage("No events to add.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/calendar/insert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          events: events.map((e) => ({
            title: e.title,
            date: e.date,
            time: e.time,
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Failed to add events.");
        return;
      }

      if (data.added !== undefined) {
        setStatus("done");
        setMessage(
          data.failed > 0
            ? `Added ${data.added} event(s). ${data.failed} failed.`
            : `Added ${data.added} event(s) to Google Calendar.`
        );
        if (Array.isArray(data.results)) {
          onSuccess?.(data.results);
        }
      } else {
        setStatus("error");
        setMessage(data.error || "Something went wrong.");
      }
    } catch {
      setStatus("error");
      setMessage("Request failed.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleClick}
        disabled={status === "loading"}
        className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-50"
      >
        {status === "loading" ? "Adding…" : "Add to Google Calendar"}
      </button>
      {message && (
        <span
          className={`text-sm ${status === "error" ? "text-destructive" : "text-muted-foreground"}`}
        >
          {message}
        </span>
      )}
    </div>
  );
}
