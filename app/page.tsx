import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-16 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-6">
            <span className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              ConUHacks MVP • Syllabus → Calendar in minutes
            </span>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              SyllabusSync AI turns messy PDFs into clean calendar events.
            </h1>
            <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
              Upload a course syllabus, review auto-generated milestones, and
              add them directly to Google Calendar with one click.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition hover:bg-foreground/90"
              >
                Launch demo dashboard
              </Link>
              <Link
                href="#how-it-works"
                className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-accent"
              >
                See how it works
              </Link>
            </div>
          </div>
          <div className="grid w-full gap-4 rounded-2xl border border-border bg-card p-6 text-sm shadow-sm lg:max-w-md">
            <div className="space-y-1">
              <p className="text-xs uppercase text-muted-foreground">
                Demo flow
              </p>
              <p className="text-base font-semibold text-foreground">
                Upload syllabus → Review events → Add to calendar
              </p>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <div className="rounded-lg border border-border/70 bg-muted/50 p-3">
                Auth with Google Calendar scope
              </div>
              <div className="rounded-lg border border-border/70 bg-muted/50 p-3">
                Gemini extracts assignments & exam dates
              </div>
              <div className="rounded-lg border border-border/70 bg-muted/50 p-3">
                Editable table before sync
              </div>
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="border-t border-border/60 bg-muted/30"
        >
          <div className="mx-auto grid w-full max-w-6xl gap-6 px-6 py-12 md:grid-cols-3">
            {[
              {
                title: "1. Upload PDF",
                description: "Drop a syllabus and we parse it securely.",
              },
              {
                title: "2. Review",
                description: "Confirm dates, titles, and reminders.",
              },
              {
                title: "3. Sync",
                description: "Send events straight to Google Calendar.",
              },
            ].map((step) => (
              <div
                key={step.title}
                className="rounded-xl border border-border bg-background p-5"
              >
                <h3 className="text-base font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
