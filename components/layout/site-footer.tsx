export default function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-6 py-6 text-center text-xs text-muted-foreground sm:flex-row sm:justify-between sm:text-left">
        <span>Built for ConUHacks • MVP demo flow</span>
        <span>Powered by Gemini + Google Calendar</span>
      </div>
    </footer>
  );
}
