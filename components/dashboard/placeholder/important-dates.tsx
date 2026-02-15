"use client";

import { useState } from "react";
import { Calendar, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

const PLACEHOLDER_DATES = [
  { label: "Midterm", date: "Mar 15" },
  { label: "Assignment 1 due", date: "Feb 10" },
  { label: "Lab 3", date: "Feb 22" },
  { label: "Final exam", date: "Apr 20" },
];

const MONTHS: Record<string, number> = {
  Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
  Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12,
};

function parseDate(s: string, year: number): Date | null {
  const parts = s.trim().split(/\s+/);
  if (parts.length !== 2) return null;
  const [monthStr, dayStr] = parts;
  const month = MONTHS[monthStr];
  const day = parseInt(dayStr, 10);
  if (!month || isNaN(day) || day < 1 || day > 31) return null;
  return new Date(year, month - 1, day);
}

function formatIcsDate(d: Date): string {
  return d.toISOString().slice(0, 10).replace(/-/g, "");
}

function buildIcs(events: { label: string; date: string }[], year: number): string {
  const vevents = events
    .map((e) => {
      const start = parseDate(e.date, year);
      if (!start) return null;
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      const startStr = formatIcsDate(start);
      const endStr = formatIcsDate(end);
      const summary = e.label.replace(/\r?\n/g, "\\n").replace(/[,;\\]/g, "\\$&");
      return `BEGIN:VEVENT\nDTSTART;VALUE=DATE:${startStr}\nDTEND;VALUE=DATE:${endStr}\nSUMMARY:${summary}\nEND:VEVENT`;
    })
    .filter((s): s is string => s !== null)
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

function downloadIcs(events: { label: string; date: string }[]) {
  const year = new Date().getFullYear();
  const ics = buildIcs(events, year);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "syllabus-events.ics";
  a.click();
  URL.revokeObjectURL(url);
}

function convertToCalendarEvents(
  events: { label: string; date: string }[],
  year: number
): Array<{ summary: string; start: { date: string }; end: { date: string } }> {
  return events
    .map((e) => {
      const start = parseDate(e.date, year);
      if (!start) return null;
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      const startDate = start.toISOString().slice(0, 10);
      const endDate = end.toISOString().slice(0, 10);
      return {
        summary: e.label,
        start: { date: startDate },
        end: { date: endDate },
      };
    })
    .filter((e): e is { summary: string; start: { date: string }; end: { date: string } } => e !== null);
}

async function sendToCalendar(events: { label: string; date: string }[]) {
  const year = new Date().getFullYear();
  const calendarEvents = convertToCalendarEvents(events, year);

  const response = await fetch("/api/calendar/insert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ events: calendarEvents }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `HTTP ${response.status}`);
  }

  return data;
}

export default function ImportantDates() {
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSendToCalendar = async () => {
    setIsSending(true);
    setMessage(null);
    try {
      const result = await sendToCalendar(PLACEHOLDER_DATES);
      if (result.errors && result.errors.length > 0) {
        setMessage({
          type: "error",
          text: `Failed to send ${result.failed} event(s). ${result.success} sent successfully.`,
        });
      } else {
        setMessage({
          type: "success",
          text: `Successfully sent ${result.success} event(s) to your Google Calendar!`,
        });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to send events to calendar",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <ul className="space-y-3">
        {PLACEHOLDER_DATES.map((d) => (
          <li
            key={d.label}
            className="hover-lift flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
          >
            <span className="font-medium text-foreground">{d.label}</span>
            <span className="text-muted-foreground">{d.date}</span>
          </li>
        ))}
      </ul>
      {message && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            message.type === "success"
              ? "border-green-500/50 bg-green-500/10 text-green-700 dark:text-green-400"
              : "border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-400"
          }`}
        >
          {message.text}
        </div>
      )}
      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          className="flex-1 h-12 gap-2"
          onClick={() => downloadIcs(PLACEHOLDER_DATES)}
        >
          <Download className="h-4 w-4" aria-hidden />
          Download ICS file
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1 h-12 gap-2"
          onClick={handleSendToCalendar}
          disabled={isSending}
        >
          <Calendar className="h-4 w-4" aria-hidden />
          {isSending ? "Sending..." : "Send events to calendar"}
        </Button>
      </div>
    </div>
  );
}
