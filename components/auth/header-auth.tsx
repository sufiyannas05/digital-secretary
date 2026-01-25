"use client";

import { useSession } from "next-auth/react";
import { SignInButton } from "./sign-in-button";
import { SignOutButton } from "./sign-out-button";

export function HeaderAuth() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <span className="text-sm text-muted-foreground">Loading...</span>
    );
  }

  if (session) {
    return <SignOutButton session={session} />;
  }

  return <SignInButton />;
}
