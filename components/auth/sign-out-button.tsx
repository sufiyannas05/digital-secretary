"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

type Props = { className?: string; size?: "default" | "sm" | "lg" | "icon" };

export function SignOutButton({ className, size = "sm" }: Props) {
  return (
    <Button
      variant="ghost"
      size={size}
      className={className}
      onClick={() => signOut({ callbackUrl: "/" })}
    >
      Sign out
    </Button>
  );
}
