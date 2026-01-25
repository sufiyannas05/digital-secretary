import Link from "next/link";
import { SignInButton } from "@/components/auth/sign-in-button";

export default function LoginPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center justify-center gap-8 px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold text-foreground">Login</h1>
      <p className="text-muted-foreground">
        Sign in with Google to sync syllabus events to your calendar. We request
        the <code className="rounded bg-muted px-1.5 py-0.5 text-sm">calendar.events</code> scope.
      </p>
      <div className="flex flex-col gap-4">
        <SignInButton callbackUrl="/dashboard" className="h-12 px-8" size="lg" />
        <Link
          href="/dashboard"
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
