"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { SignInButton } from "@/components/auth/sign-in-button";

const primaryButtonClass =
  "btn-ripple hover-lift h-12 rounded-xl border-2 border-accent bg-accent px-8 text-base font-semibold text-accent-foreground transition-all duration-200 ease-in-out hover:border-accent/90 hover:bg-accent/90 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:shadow active:opacity-90 inline-flex items-center justify-center";

export function HeroCta() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center gap-3 sm:flex-row">
        <span
          className="h-12 w-[213px] animate-pulse rounded-xl bg-muted/60"
          aria-hidden
        />
        <Link
          href="/dashboard"
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          Launch dashboard
        </Link>
      </div>
    );
  }

  if (session) {
    return (
      <Link href="/dashboard" className={primaryButtonClass}>
        Go to dashboard
      </Link>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row">
      <SignInButton
        callbackUrl="/dashboard"
        className={primaryButtonClass}
        size="lg"
      />
      <Link
        href="/dashboard"
        className="text-sm text-muted-foreground underline-offset-4 hover:underline"
      >
        Launch dashboard
      </Link>
    </div>
  );
}
