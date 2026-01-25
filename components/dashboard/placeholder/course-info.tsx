export default function CourseInfo() {
  return (
    <div className="space-y-4">
      <div className="hover-lift rounded-xl border border-border bg-card p-4">
        <p className="text-base font-medium text-foreground">COMP 101 – Intro to CS</p>
        <p className="mt-1 text-sm text-muted-foreground">Winter 2026</p>
      </div>
      <div className="hover-lift rounded-xl border border-border bg-card p-4">
        <p className="text-sm font-medium text-foreground">Instructor</p>
        <p className="mt-1 text-sm text-muted-foreground">Dr. Jane Smith</p>
      </div>
      <div className="hover-lift rounded-xl border border-border bg-card p-4">
        <p className="text-sm font-medium text-foreground">Office hours</p>
        <p className="mt-1 text-sm text-muted-foreground">Tue 2–4pm, Rm 123</p>
      </div>
    </div>
  );
}
