import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";

const placeholderEvents = [
  {
    title: "Assignment 1 due",
    date: "2026-02-10",
    time: "23:59",
  },
  {
    title: "Midterm exam",
    date: "2026-03-03",
    time: "18:00",
  },
  {
    title: "Project presentation",
    date: "2026-04-12",
    time: "09:30",
  },
];

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10">
          <div className="flex flex-col gap-2">
            <span className="text-xs uppercase text-muted-foreground">
              Demo dashboard
            </span>
            <h1 className="text-3xl font-semibold tracking-tight">
              Review syllabus events before syncing.
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Step 1 sets up the UI shell. Authentication, parsing, and calendar
              sync are wired in later steps.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Syllabus upload</h2>
                  <p className="text-sm text-muted-foreground">
                    PDF parsing will happen server-side.
                  </p>
                </div>
                <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                  Not connected
                </span>
              </div>
              <div className="mt-4 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
                <p className="text-sm font-medium">Drop syllabus PDF here</p>
                <p className="text-xs text-muted-foreground">
                  Max 10MB · Only .pdf files
                </p>
                <button className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-accent">
                  Select file
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-lg font-semibold">Status</h2>
              <div className="mt-4 space-y-3 text-sm text-muted-foreground">
                <div className="rounded-lg border border-border/70 bg-muted/50 p-3">
                  Google auth: pending
                </div>
                <div className="rounded-lg border border-border/70 bg-muted/50 p-3">
                  Parsing queue: idle
                </div>
                <div className="rounded-lg border border-border/70 bg-muted/50 p-3">
                  Calendar sync: blocked
                </div>
              </div>
              <Link
                href="/"
                className="mt-5 inline-flex text-xs font-medium text-foreground/80 transition hover:text-foreground"
              >
                Back to landing →
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Parsed events</h2>
                <p className="text-sm text-muted-foreground">
                  Editable table placeholder for Step 6.
                </p>
              </div>
              <button className="rounded-md bg-foreground px-4 py-2 text-xs font-semibold text-background transition hover:bg-foreground/90">
                Add to Google Calendar
              </button>
            </div>
            <div className="mt-4 overflow-hidden rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {placeholderEvents.map((event) => (
                    <tr
                      key={event.title}
                      className="border-t border-border/70"
                    >
                      <td className="px-4 py-3 font-medium">{event.title}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {event.date}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {event.time}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-muted-foreground">
                        Edit · Delete
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
