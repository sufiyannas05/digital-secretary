const PLACEHOLDER_ASSIGNMENTS = [
  { name: "A1", due: "Feb 10" },
  { name: "A2", due: "Mar 1" },
  { name: "A3", due: "Mar 22" },
  { name: "A4", due: "Apr 12" },
];

export default function AssignmentsList() {
  return (
    <ul className="space-y-3">
      {PLACEHOLDER_ASSIGNMENTS.map((a) => (
        <li
          key={a.name}
          className="hover-lift flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
        >
          <span className="font-medium text-foreground">{a.name}</span>
          <span className="text-muted-foreground">Due {a.due}</span>
        </li>
      ))}
    </ul>
  );
}
