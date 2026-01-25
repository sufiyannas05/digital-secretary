"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Settings, LogOut } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const AUTH_STORAGE_KEY = "auth-signed-in";

function loadSignedIn(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function saveSignedIn(value: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, String(value));
  } catch {
    /* ignore */
  }
}

const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "#how-it-works", label: "How it works" },
];

export function HeaderAuth() {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    const tid = setTimeout(() => {
      if (mounted) setSignedIn(loadSignedIn());
    }, 0);
    return () => {
      mounted = false;
      clearTimeout(tid);
    };
  }, []);

  const handleSignIn = useCallback(() => {
    setSignedIn(true);
    saveSignedIn(true);
    router.push("/dashboard");
  }, [router]);

  const handleSignOut = useCallback(() => {
    setSignedIn(false);
    saveSignedIn(false);
    setDropdownOpen(false);
  }, []);

  const handleOpenSettings = useCallback(() => {
    setDropdownOpen(false);
    // Settings panel functionality removed
  }, []);

  return (
    <>
      <nav className="flex items-center gap-4 text-sm text-muted-foreground">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="transition-colors hover:text-foreground"
          >
            {link.label}
          </Link>
        ))}

        {signedIn ? (
          <DropdownMenu
            open={dropdownOpen}
            onOpenChange={setDropdownOpen}
          >
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  "focus-visible:ring-ring flex size-9 shrink-0 overflow-hidden rounded-full border border-border/60 shadow-sm",
                  "transition-all duration-200 ease-out hover:scale-[1.03] hover:border-border hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                )}
                aria-label="Account menu"
              >
                <Avatar className="size-full rounded-full border-0">
                  <AvatarFallback className="text-xs font-medium">
                    U
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[10rem] rounded-xl border-border/70 p-1">
              <DropdownMenuItem
                onSelect={handleOpenSettings}
                className="rounded-lg"
              >
                <Settings className="size-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onSelect={handleSignOut}
                className="rounded-lg"
              >
                <LogOut className="size-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button variant="outline" size="sm" onClick={handleSignIn}>
            Sign in
          </Button>
        )}
      </nav>
    </>
  );
}
