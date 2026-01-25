"use client";

import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { useSession } from "next-auth/react";
import { useTheme } from "@/lib/theme-provider";
import { cn } from "@/lib/utils";
import { SignInButton } from "@/components/auth/sign-in-button";
import { SignOutButton } from "@/components/auth/sign-out-button";

export default function SiteHeader() {
  const { data: session, status } = useSession();
  const { theme, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="hover-lift text-lg font-semibold text-foreground no-underline"
        >
          SyllabusSync
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Light / Dark toggle */}
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            className={cn(
              "btn-ripple hover-lift flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground transition-all duration-200 ease-in-out",
              "hover:bg-muted hover:text-foreground hover:-translate-y-0.5 hover:shadow-md",
              "active:translate-y-0 active:shadow-sm active:bg-accent active:text-accent-foreground"
            )}
          >
            {theme === "light" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* Auth */}
          {status === "loading" ? (
            <span className="h-10 w-20 animate-pulse rounded-lg bg-muted/60" aria-hidden />
          ) : session ? (
            <div className="flex items-center gap-2">
              <span className="max-w-[120px] truncate text-sm text-muted-foreground sm:max-w-[180px]">
                {session.user?.email}
              </span>
              <SignOutButton size="sm" />
            </div>
          ) : (
            <SignInButton
              size="sm"
              className={cn(
                "h-10 rounded-lg border-border bg-muted/60",
                "hover:bg-muted hover:-translate-y-0.5",
                "active:translate-y-0 active:bg-accent active:text-accent-foreground"
              )}
            />
          )}
        </div>
      </div>
    </header>
  );
}
