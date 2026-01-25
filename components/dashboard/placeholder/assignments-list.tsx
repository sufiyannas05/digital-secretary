import type { SyllabusEvent } from "@/lib/types/events";

const ASSIGNMENT_RE = /assignment|a\d|hw|homework|due/i;

function formatDue(e: SyllabusEvent): string {
  const [y, m, d] = e.date.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mStr = months[m - 1];
  if (e.time) {
    const [hh, mm] = e.time.split(":").map(Number);
    const h = hh % 12 || 12;
    const ampm = hh < 12 ? "AM" : "PM";
    return `${mStr} ${d}, ${h}:${String(mm).padStart(2, "0")} ${ampm}`;
  }
  return `${mStr} ${d}`;
}

type AssignmentsListProps = { events: SyllabusEvent[] | null };

export default function AssignmentsList({ events }: AssignmentsListProps) {
  if (events === null) {
    return (
      <p className="rounded-xl border border-border bg-muted/30 px-4 py-8 text-center text-muted-foreground">
        Upload and parse a syllabus to see assignments.
      </p>
    );
  }

  const assignments = events.filter((e) => ASSIGNMENT_RE.test(e.title));

  if (assignments.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-muted/30 px-4 py-8 text-center text-muted-foreground">
        No assignments found in the syllabus.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {assignments.map((e) => (
        <li
          key={`${e.title}-${e.date}-${e.time ?? ""}`}
          className="hover-lift flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
        >
          <span className="font-medium text-foreground">{e.title}</span>
          <span className="text-muted-foreground">Due {formatDue(e)}</span>
        </li>
      ))}
    </ul>
  );
}
