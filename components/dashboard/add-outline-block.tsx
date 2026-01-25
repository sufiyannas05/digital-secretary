"use client";

import { useRef, useState } from "react";
import { FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AddOutlineBlock() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [clicked, setClicked] = useState(false);

  // We need useState for the click effect - let me add that
  return (
    <div className="w-full">
      <p className="mb-2 text-sm font-medium text-muted-foreground">
        Add an outline
      </p>
      <button
        type="button"
        onClick={() => {
          setClicked(true);
          inputRef.current?.click();
          setTimeout(() => setClicked(false), 200);
        }}
        className={cn(
          "hover-lift flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border bg-muted/40 py-12 text-muted-foreground transition-colors",
          "hover:border-accent hover:bg-muted/60 hover:text-foreground",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background",
          clicked && "border-accent bg-accent/10 text-accent"
        )}
        aria-label="Attach a PDF syllabus"
      >
        <FolderOpen className="h-12 w-12" aria-hidden />
        <span className="text-base font-medium">Attach a File (PDF only)</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) {
            // Step 1: no upload, just log
            console.log("Selected PDF:", f.name);
          }
          e.target.value = "";
        }}
      />
    </div>
  );
}
