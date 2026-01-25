const PLACEHOLDER_DATES = [
  { label: "Midterm", date: "Mar 15" },
  { label: "Assignment 1 due", date: "Feb 10" },
  { label: "Lab 3", date: "Feb 22" },
  { label: "Final exam", date: "Apr 20" },
];

export default function ImportantDates() {
  return (
    <ul className="space-y-3">
      {PLACEHOLDER_DATES.map((d) => (
        <li
          key={d.label}
          className="hover-lift flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
        >
          <span className="font-medium text-foreground">{d.label}</span>
          <span className="text-muted-foreground">{d.date}</span>
        </li>
      ))}
    </ul>
  );
}
