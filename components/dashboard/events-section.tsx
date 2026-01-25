"use client";

import { useState } from "react";

import { AddToCalendarButton, type InsertResult } from "./add-to-calendar-button";

export type EventRow = {
  id: string;
  title: string;
  date: string;
  time: string;
  calendarEventId?: string;
};

const DEFAULT_EVENTS: EventRow[] = [
  { id: "1", title: "Assignment 1 due", date: "2026-02-10", time: "23:59" },
  { id: "2", title: "Midterm exam", date: "2026-03-03", time: "18:00" },
  { id: "3", title: "Project presentation", date: "2026-04-12", time: "09:30" },
];

function newId() {
  return `evt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function EventRowDisplay({
  event,
  isDeleting,
  onEdit,
  onDelete,
  onRemoveFromCalendar,
}: {
  event: EventRow;
  isDeleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onRemoveFromCalendar: () => void;
}) {
  return (
    <tr className="border-t border-border">
      <td className="px-4 py-2.5">{event.title}</td>
      <td className="px-4 py-2.5 text-muted-foreground">{event.date}</td>
      <td className="px-4 py-2.5 text-muted-foreground">{event.time}</td>
      <td className="px-4 py-2.5 text-right">
        {event.calendarEventId && !isDeleting && (
          <>
            <button
              type="button"
              onClick={onRemoveFromCalendar}
              className="text-sm text-destructive hover:underline"
            >
              Remove from Calendar
            </button>
            <span className="mx-1.5 text-muted-foreground">·</span>
          </>
        )}
        <button
          type="button"
          onClick={onEdit}
          disabled={isDeleting}
          className="text-sm text-foreground/80 hover:text-foreground disabled:opacity-50"
        >
          Edit
        </button>
        <span className="mx-1.5 text-muted-foreground">·</span>
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          className="text-sm text-destructive hover:underline disabled:opacity-50"
        >
          {isDeleting ? "Deleting…" : "Delete"}
        </button>
      </td>
    </tr>
  );
}

function EventRowEdit({
  event,
  isDeleting,
  onSave,
  onCancel,
  onDelete,
  onRemoveFromCalendar,
}: {
  event: EventRow;
  isDeleting: boolean;
  onSave: (e: EventRow) => void;
  onCancel: () => void;
  onDelete: () => void;
  onRemoveFromCalendar: () => void;
}) {
  const [title, setTitle] = useState(event.title);
  const [date, setDate] = useState(event.date);
  const [time, setTime] = useState(event.time);

  return (
    <tr className="border-t border-border bg-muted/30">
      <td className="px-4 py-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border border-border bg-background px-2 py-1 text-sm"
          placeholder="Event name"
        />
      </td>
      <td className="px-4 py-2">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full rounded border border-border bg-background px-2 py-1 text-sm"
        />
      </td>
      <td className="px-4 py-2">
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="w-full rounded border border-border bg-background px-2 py-1 text-sm"
        />
      </td>
      <td className="px-4 py-2 text-right">
        {event.calendarEventId && !isDeleting && (
          <>
            <button
              type="button"
              onClick={onRemoveFromCalendar}
              className="text-sm text-destructive hover:underline"
            >
              Remove from Calendar
            </button>
            <span className="mx-1.5 text-muted-foreground">·</span>
          </>
        )}
        <button
          type="button"
          onClick={() => onSave({ ...event, title, date, time })}
          disabled={isDeleting}
          className="text-sm text-foreground hover:underline disabled:opacity-50"
        >
          Save
        </button>
        <span className="mx-1.5 text-muted-foreground">·</span>
        <button
          type="button"
          onClick={onCancel}
          disabled={isDeleting}
          className="text-sm text-muted-foreground hover:text-foreground disabled:opacity-50"
        >
          Cancel
        </button>
        <span className="mx-1.5 text-muted-foreground">·</span>
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          className="text-sm text-destructive hover:underline disabled:opacity-50"
        >
          {isDeleting ? "Deleting…" : "Delete"}
        </button>
      </td>
    </tr>
  );
}

export function EventsSection() {
  const [events, setEvents] = useState<EventRow[]>(DEFAULT_EVENTS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const addEvent = () => {
    const today = new Date().toISOString().slice(0, 10);
    setEvents((prev) => [
      ...prev,
      { id: newId(), title: "New event", date: today, time: "12:00" },
    ]);
    setEditingId(null);
  };

  const updateEvent = (updated: EventRow) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === updated.id ? updated : e))
    );
    setEditingId(null);
  };

  const deleteEvent = async (id: string) => {
    setDeleteError(null);
    setDeletingId(id);
    const event = events.find((e) => e.id === id);
    if (event?.calendarEventId) {
      try {
        const res = await fetch("/api/calendar/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eventId: event.calendarEventId }),
          credentials: "include",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setDeleteError(data.error || "Could not delete from Google Calendar.");
        }
      } catch {
        setDeleteError("Request failed.");
      }
    }
    setDeletingId(null);
    setEvents((prev) => prev.filter((e) => e.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const removeFromCalendar = async (id: string) => {
    const event = events.find((e) => e.id === id);
    if (!event?.calendarEventId) return;
    try {
      const res = await fetch("/api/calendar/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: event.calendarEventId }),
      });
      if (res.ok) {
        setEvents((prev) =>
          prev.map((e) =>
            e.id === id ? { ...e, calendarEventId: undefined } : e
          )
        );
      }
    } catch {
      // ignore
    }
  };

  const handleInsertSuccess = (results: InsertResult[]) => {
    setEvents((prev) =>
      prev.map((e, i) => ({
        ...e,
        calendarEventId:
          results[i]?.ok && results[i].calendarEventId
            ? results[i].calendarEventId
            : e.calendarEventId,
      }))
    );
  };

  const forCalendar = events.map(
    ({ id: _id, calendarEventId: _cid, ...e }) => e
  );

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-sm font-medium text-muted-foreground">
          Events
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={addEvent}
            className="rounded-md border border-border px-3 py-1.5 text-sm font-medium"
          >
            Add event
          </button>
          <AddToCalendarButton
            events={forCalendar}
            onSuccess={handleInsertSuccess}
          />
        </div>
      </div>
      <div className="mt-3 overflow-hidden rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/50">
            <tr>
              <th className="px-4 py-2.5 text-left font-medium">Event</th>
              <th className="px-4 py-2.5 text-left font-medium">Date</th>
              <th className="px-4 py-2.5 text-left font-medium">Time</th>
              <th className="px-4 py-2.5 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) =>
              editingId === event.id ? (
                <EventRowEdit
                  key={event.id}
                  event={event}
                  isDeleting={deletingId === event.id}
                  onSave={updateEvent}
                  onCancel={() => setEditingId(null)}
                  onDelete={() => deleteEvent(event.id)}
                  onRemoveFromCalendar={() => removeFromCalendar(event.id)}
                />
              ) : (
                <EventRowDisplay
                  key={event.id}
                  event={event}
                  isDeleting={deletingId === event.id}
                  onEdit={() => setEditingId(event.id)}
                  onDelete={() => deleteEvent(event.id)}
                  onRemoveFromCalendar={() => removeFromCalendar(event.id)}
                />
              )
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
