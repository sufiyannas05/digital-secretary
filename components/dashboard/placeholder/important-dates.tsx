"use client";

import { useState } from "react";
import { Calendar, Check, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SyllabusEvent } from "@/lib/types/events";

function formatEventDate(e: SyllabusEvent): string {
  const [y, m, d] = e.date.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mStr = months[m - 1];
  if (e.time) {
    const [hh, mm] = e.time.split(":").map(Number);
    const h = hh % 12 || 12;
    const ampm = hh < 12 ? "AM" : "PM";
    return `${mStr} ${d}, ${y} at ${h}:${String(mm).padStart(2, "0")} ${ampm}`;
  }
  return `${mStr} ${d}, ${y}`;
}

function buildIcsFromEvents(events: SyllabusEvent[]): string {
  const vevents = events
    .map((e) => {
      const [y, m, d] = e.date.split("-").map(Number);
      const startStr = `${y}${String(m).padStart(2, "0")}${String(d).padStart(2, "0")}`;
      const end = new Date(y, m - 1, d + 1);
      const endStr = `${end.getFullYear()}${String(end.getMonth() + 1).padStart(2, "0")}${String(end.getDate()).padStart(2, "0")}`;
      const summary = e.title.replace(/\r?\n/g, "\\n").replace(/[,;\\]/g, "\\$&");
      return `BEGIN:VEVENT\nDTSTART;VALUE=DATE:${startStr}\nDTEND;VALUE=DATE:${endStr}\nSUMMARY:${summary}\nEND:VEVENT`;
    })
    .join("\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SyllabusSync AI//EN",
    "CALSCALE:GREGORIAN",
    vevents,
    "END:VCALENDAR",
  ].join("\n");
}

function downloadIcs(events: SyllabusEvent[]) {
  const ics = buildIcsFromEvents(events);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "syllabus-events.ics";
  a.click();
  URL.revokeObjectURL(url);
}

type ImportantDatesProps = { events: SyllabusEvent[] | null };

export default function ImportantDates({ events }: ImportantDatesProps) {
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarSent, setCalendarSent] = useState<number | null>(null);
  const [calendarError, setCalendarError] = useState<string | null>(null);

  const isEmpty = !events || events.length === 0;
  const emptyMessage =
    events === null
      ? "Upload and parse a syllabus to see important dates."
      : "No dated events found in the syllabus.";

  async function sendToGoogleCalendar() {
    if (!events || events.length === 0 || calendarLoading || calendarSent !== null) return;
    setCalendarLoading(true);
    setCalendarError(null);
    try {
      const res = await fetch("/api/calendar/insert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        created?: number;
        failed?: number;
        errors?: string[];
      };
      if (!res.ok) {
        setCalendarError(data.error || `Request failed (${res.status})`);
        return;
      }
      setCalendarSent(data.created ?? 0);
      if (data.failed && data.failed > 0 && data.errors?.length) {
        setCalendarError(`${data.failed} failed: ${data.errors.slice(0, 2).join("; ")}`);
      }
    } catch (e) {
      setCalendarError(e instanceof Error ? e.message : "Failed to sync to Google Calendar.");
    } finally {
      setCalendarLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {isEmpty ? (
        <p className="rounded-xl border border-border bg-muted/30 px-4 py-8 text-center text-muted-foreground">
          {emptyMessage}
        </p>
      ) : (
        <ul className="space-y-3">
          {events!.map((e) => (
            <li
              key={`${e.title}-${e.date}-${e.time ?? ""}`}
              className="hover-lift flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
            >
              <span className="font-medium text-foreground">{e.title}</span>
              <span className="text-muted-foreground">{formatEventDate(e)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          className="flex-1 h-12 gap-2"
          onClick={() => downloadIcs(events ?? [])}
          disabled={isEmpty}
          title={isEmpty ? "Parse a syllabus to export events" : undefined}
        >
          <Download className="h-4 w-4" aria-hidden />
          Download ICS file
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1 h-12 gap-2"
          onClick={sendToGoogleCalendar}
          disabled={isEmpty || calendarLoading || calendarSent !== null}
          title={
            isEmpty
              ? "Parse a syllabus to export events"
              : calendarSent !== null
                ? "Events synced to Google Calendar"
                : undefined
          }
        >
          {calendarLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : calendarSent !== null ? (
            <Check className="h-4 w-4 text-green-600" aria-hidden />
          ) : (
            <Calendar className="h-4 w-4" aria-hidden />
          )}
          {calendarLoading
            ? "Sending…"
            : calendarSent !== null
              ? `Synced ${calendarSent} to Google Calendar`
              : "Send events to calendar"}
        </Button>
      </div>
      {calendarError && (
        <p className="text-sm text-destructive" role="alert">
          {calendarError}
        </p>
      )}
    </div>
  );
}
