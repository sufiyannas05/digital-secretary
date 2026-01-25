"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";

export type CourseItem = { id: string; name: string };

type HamburgerMenuProps = {
  courses: CourseItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export default function HamburgerMenu({
  courses,
  selectedId,
  onSelect,
}: HamburgerMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close course list" : "Open course list"}
        aria-expanded={open}
        className={cn(
          "hover-lift flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground transition-colors",
          "hover:bg-muted",
          "active:bg-accent active:text-accent-foreground"
        )}
      >
        <Menu className="h-5 w-5" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            aria-hidden
            onClick={() => setOpen(false)}
          />
          <nav
            className="absolute left-0 top-12 z-50 min-w-[220px] rounded-xl border border-border bg-card py-2 shadow-lg"
            role="listbox"
            aria-label="Courses"
          >
            <p className="px-4 py-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Courses
            </p>
            {courses.map((c) => (
              <button
                key={c.id}
                type="button"
                role="option"
                aria-selected={selectedId === c.id}
                onClick={() => {
                  onSelect(c.id);
                  setOpen(false);
                }}
                className={cn(
                  "hover-lift w-full px-4 py-3 text-left text-base transition-colors",
                  "hover:bg-muted",
                  selectedId === c.id
                    ? "bg-accent/15 font-medium text-accent"
                    : "text-foreground active:bg-accent/10 active:text-accent"
                )}
              >
                {c.name}
              </button>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}
