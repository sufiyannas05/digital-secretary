import { HeroCta } from "@/components/home/hero-cta";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center gap-10 px-4 py-16 text-center sm:py-24">
      <span className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
        ConUHacks
      </span>
      <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        SyllabusSync turns your syllabus into a clear calendar.
      </h1>
      <p className="max-w-xl text-lg text-muted-foreground">
        Upload a course outline, see important dates and grading at a glance, and
        keep everything in one place.
      </p>
      <HeroCta />
    </div>
  );
}
