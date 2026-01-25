"use client";

import { signOut } from "next-auth/react";
import type { Session } from "next-auth";

export function SignOutButton({ session }: { session: Session | null }) {
  if (!session?.user) return null;

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-muted-foreground">
        {session.user.name ?? session.user.email}
      </span>
      <button
        type="button"
        onClick={() => signOut()}
        className="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground transition hover:bg-accent"
      >
        Sign out
      </button>
    </div>
  );
}
