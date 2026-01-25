import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto flex max-w-2xl flex-col items-center gap-8 px-6 py-24 text-center">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Syllabus PDF → Google Calendar
          </h1>
          <p className="text-muted-foreground">
            Upload a syllabus. We extract assignments and dates, you review and
            add them to your calendar.
          </p>
          <Link
            href="/dashboard"
            className="rounded-lg bg-foreground px-6 py-2.5 text-sm font-medium text-background transition hover:bg-foreground/90"
          >
            Go to dashboard
          </Link>
        </section>

        <section id="how-it-works" className="border-t border-border/60 py-12">
          <div className="mx-auto max-w-3xl px-6 text-center">
            <p className="text-sm text-muted-foreground">
              Upload PDF → Review events → Add to Google Calendar
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
