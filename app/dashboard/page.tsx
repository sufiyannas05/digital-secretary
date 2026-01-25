"use client";

import { useState } from "react";
import AddOutlineBlock from "@/components/dashboard/add-outline-block";
import HamburgerMenu, { type CourseItem } from "@/components/dashboard/hamburger-menu";
import CourseTabs, { type TabId } from "@/components/dashboard/course-tabs";
import ImportantDates from "@/components/dashboard/placeholder/important-dates";
import Grading from "@/components/dashboard/placeholder/grading";
import CourseInfo from "@/components/dashboard/placeholder/course-info";
import AssignmentsList from "@/components/dashboard/placeholder/assignments-list";

const PLACEHOLDER_COURSES: CourseItem[] = [
  { id: "comp101", name: "COMP 101" },
  { id: "math201", name: "MATH 201" },
  { id: "phys101", name: "PHYS 101" },
];

function TabPanel({ tab }: { tab: TabId }) {
  switch (tab) {
    case "dates":
      return <ImportantDates />;
    case "grading":
      return <Grading />;
    case "info":
      return <CourseInfo />;
    case "assignments":
      return <AssignmentsList />;
    default:
      return null;
  }
}

export default function DashboardPage() {
  const [selectedId, setSelectedId] = useState<string | null>("comp101");
  const [activeTab, setActiveTab] = useState<TabId>("dates");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      {/* Add an outline — top */}
      <section className="mb-10">
        <AddOutlineBlock />
      </section>

      {/* Hamburger + course content */}
      <section className="flex gap-6">
        <div className="shrink-0">
          <HamburgerMenu
            courses={PLACEHOLDER_COURSES}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </div>

        <div className="min-w-0 flex-1">
          {selectedId ? (
            <CourseTabs active={activeTab} onTab={setActiveTab}>
              <TabPanel tab={activeTab} />
            </CourseTabs>
          ) : (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 text-center">
              <p className="text-muted-foreground">
                Select a course from the menu to view its outline.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
