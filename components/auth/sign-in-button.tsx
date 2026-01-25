"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

type Props = { callbackUrl?: string; className?: string; size?: "default" | "sm" | "lg" | "icon" };

export function SignInButton({ callbackUrl = "/dashboard", className, size = "default" }: Props) {
  return (
    <Button
      variant="outline"
      size={size}
      className={className}
      onClick={() => signIn("google", { callbackUrl })}
    >
      Sign in with Google
    </Button>
  );
}
