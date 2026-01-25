"use client";

import { cn } from "@/lib/utils";

export type TabId = "dates" | "grading" | "info" | "assignments";

const TABS: { id: TabId; label: string }[] = [
  { id: "dates", label: "Important dates" },
  { id: "grading", label: "Grading" },
  { id: "info", label: "Course info" },
  { id: "assignments", label: "Assignments" },
];

type CourseTabsProps = {
  active: TabId;
  onTab: (id: TabId) => void;
  children: React.ReactNode;
};

export default function CourseTabs({ active, onTab, children }: CourseTabsProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onTab(t.id)}
            className={cn(
              "hover-lift rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
              "hover:bg-muted hover:text-foreground",
              active === t.id
                ? "bg-accent text-accent-foreground hover:text-foreground"
                : "text-muted-foreground active:bg-accent/15 active:text-accent"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="min-h-[200px]">{children}</div>
    </div>
  );
}
