import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center justify-center gap-8 px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold text-foreground">Login</h1>
      <p className="text-muted-foreground">
        Sign in with Google will be available in the next step. For now, use the
        dashboard without an account.
      </p>
      <Link
        href="/dashboard"
        className="btn-ripple hover-lift rounded-xl border border-border bg-muted px-6 py-3 text-base font-medium text-foreground no-underline transition-all duration-200 ease-in-out hover:bg-muted/80 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-sm active:bg-accent active:text-accent-foreground"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
