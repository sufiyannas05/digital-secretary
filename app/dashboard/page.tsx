"use client";

import { useState } from "react";
import AddOutlineBlock from "@/components/dashboard/add-outline-block";
import HamburgerMenu from "@/components/dashboard/hamburger-menu";
import CourseTabs, { type TabId } from "@/components/dashboard/course-tabs";
import ImportantDates from "@/components/dashboard/placeholder/important-dates";
import Grading from "@/components/dashboard/placeholder/grading";
import CourseInfo from "@/components/dashboard/placeholder/course-info";
import AssignmentsList from "@/components/dashboard/placeholder/assignments-list";
import type { SyllabusEvent } from "@/lib/types/events";

function TabPanel({ tab, events }: { tab: TabId; events: SyllabusEvent[] | null }) {
  switch (tab) {
    case "dates":
      return <ImportantDates events={events} />;
    case "grading":
      return <Grading />;
    case "info":
      return <CourseInfo />;
    case "assignments":
      return <AssignmentsList events={events} />;
    default:
      return null;
  }
}

export default function DashboardPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("dates");
  const [events, setEvents] = useState<SyllabusEvent[] | null>(null);
  const [courseName, setCourseName] = useState<string | null>(null);

  function handleParseSuccess(
    data: {
      events: SyllabusEvent[];
      extract: { method: string; pages: number; cached: boolean };
      courseName: string | null;
      term: string | null;
    } | null
  ) {
    if (!data) {
      setEvents(null);
      setCourseName(null);
      setSelectedId(null);
      return;
    }
    setEvents(data.events);
    setCourseName(data.courseName);
    setSelectedId("current");
  }

  const courses =
    selectedId === "current"
      ? [{ id: "current" as const, name: courseName || "Syllabus" }]
      : [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      {/* Add an outline — top */}
      <section className="mb-10">
        <AddOutlineBlock onParseSuccess={handleParseSuccess} />
      </section>

      {/* Hamburger + course content */}
      <section className="flex gap-6">
        {courses.length > 0 && (
          <div className="shrink-0">
            <HamburgerMenu courses={courses} selectedId={selectedId} onSelect={setSelectedId} />
          </div>
        )}

        <div className="min-w-0 flex-1">
          {selectedId ? (
            <CourseTabs active={activeTab} onTab={setActiveTab}>
              <TabPanel tab={activeTab} events={events} />
            </CourseTabs>
          ) : (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 text-center">
              <p className="text-muted-foreground">
                Upload and parse a syllabus to see important dates, assignments, and course info.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
