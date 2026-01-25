const PLACEHOLDER_BREAKDOWN = [
  { name: "Midterm", weight: "30%" },
  { name: "Assignments", weight: "40%" },
  { name: "Final", weight: "30%" },
];

export default function Grading() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">
          Grading breakdown
        </h3>
        <ul className="space-y-2">
          {PLACEHOLDER_BREAKDOWN.map((x) => (
            <li
              key={x.name}
              className="hover-lift flex justify-between rounded-lg border border-border bg-card px-4 py-2.5"
            >
              <span className="text-foreground">{x.name}</span>
              <span className="font-medium text-foreground">{x.weight}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">
          What do I need to pass?
        </h3>
        <p className="mb-4 text-sm text-muted-foreground">
          Enter your current grades to see what you need on the final.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-sm text-foreground">Midterm</span>
            <input
              type="text"
              placeholder="e.g. 72"
              className="rounded-lg border border-border bg-card px-3 py-2 text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              readOnly
              aria-readonly
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm text-foreground">Assignments (avg)</span>
            <input
              type="text"
              placeholder="e.g. 68"
              className="rounded-lg border border-border bg-card px-3 py-2 text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              readOnly
              aria-readonly
            />
          </label>
        </div>
      </div>
    </div>
  );
}
