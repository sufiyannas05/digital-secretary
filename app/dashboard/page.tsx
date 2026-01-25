import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { EventsSection } from "@/components/dashboard/events-section";
import { SyllabusUpload } from "@/components/dashboard/syllabus-upload";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import { authOptions } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/api/auth/signin?callbackUrl=/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-4xl space-y-8 px-6 py-10">
          <h1 className="text-xl font-semibold">Dashboard</h1>

          <section>
            <h2 className="mb-3 text-sm font-medium text-muted-foreground">
              Upload syllabus
            </h2>
            <SyllabusUpload />
          </section>

          <section>
            <EventsSection />
          </section>

          <p className="pt-4">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
              ← Back to home
            </Link>
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
