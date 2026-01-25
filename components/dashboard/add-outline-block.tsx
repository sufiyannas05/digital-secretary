"use client";

import { useRef, useState } from "react";
import { FolderOpen, Loader2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function AddOutlineBlock() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [clicked, setClicked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<{ id: string; name: string } | null>(null);

  async function handleFile(f: File) {
    setError(null);
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", f);
      const res = await fetch("/api/syllabus/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string; name?: string; error?: string };

      if (!res.ok) {
        setError(data.error ?? "Upload failed.");
        return;
      }
      setUploadedFile({ id: data.id ?? "", name: data.name ?? f.name });
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
    e.target.value = "";
  }

  function handleUploadAnother() {
    setUploadedFile(null);
    setError(null);
  }

  return (
    <div className="w-full">
      <p className="mb-2 text-sm font-medium text-muted-foreground">
        Add an outline
      </p>

      {error && (
        <div
          role="alert"
          className="mb-3 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-2 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {uploadedFile ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-green-500/40 bg-green-500/5 py-10">
          <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" aria-hidden />
          <p className="text-center font-medium text-foreground">
            File received: <span className="break-all">{uploadedFile.name}</span>
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleUploadAnother}
          >
            Upload another
          </Button>
        </div>
      ) : (
        <>
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setClicked(true);
              inputRef.current?.click();
              setTimeout(() => setClicked(false), 200);
            }}
            className={cn(
              "hover-lift flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border bg-muted/40 py-12 text-muted-foreground transition-colors",
              "hover:border-accent hover:bg-muted/60 hover:text-foreground",
              "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background",
              "disabled:pointer-events-none disabled:opacity-70",
              clicked && "border-accent bg-accent/10 text-accent"
            )}
            aria-label="Attach a PDF syllabus"
          >
            {loading ? (
              <>
                <Loader2 className="h-12 w-12 animate-spin" aria-hidden />
                <span className="text-base font-medium">Uploading…</span>
              </>
            ) : (
              <>
                <FolderOpen className="h-12 w-12" aria-hidden />
                <span className="text-base font-medium">Attach a File (PDF only)</span>
              </>
            )}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="sr-only"
            onChange={handleSelect}
            disabled={loading}
          />
        </>
      )}
    </div>
  );
}
