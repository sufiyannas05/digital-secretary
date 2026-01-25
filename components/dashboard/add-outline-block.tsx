"use client";

import { useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { FolderOpen, Loader2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { SignInButton } from "@/components/auth/sign-in-button";
import type { SyllabusEvent } from "@/lib/types/events";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

function isPdfFile(f: File): boolean {
  const name = (f.name || "").toLowerCase();
  const type = (f.type || "").toLowerCase();
  return type === "application/pdf" || name.endsWith(".pdf");
}

type ParseResult = {
  events: SyllabusEvent[];
  extract: { method: string; pages: number; cached: boolean };
};

function formatEventDate(e: SyllabusEvent): string {
  const [y, m, d] = e.date.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mStr = months[m - 1];
  if (e.time) {
    const [hh, mm] = e.time.split(":").map(Number);
    const h = hh % 12 || 12;
    const ampm = hh < 12 ? "AM" : "PM";
    return `${mStr} ${d}, ${y} at ${h}:${String(mm).padStart(2, "0")} ${ampm}`;
  }
  return `${mStr} ${d}, ${y}`;
}

type AddOutlineBlockProps = {
  onParseSuccess?: (data: {
    events: SyllabusEvent[];
    extract: { method: string; pages: number; cached: boolean };
    courseName: string | null;
    term: string | null;
  } | null) => void;
};

export default function AddOutlineBlock({ onParseSuccess }: AddOutlineBlockProps) {
  const { data: session, status } = useSession();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<{ id: string; name: string } | null>(null);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);

  async function handleFile(f: File) {
    setError(null);
    setParseResult(null);

    if (!isPdfFile(f)) {
      setError("Only PDF files are allowed.");
      return;
    }
    if (f.size > MAX_BYTES) {
      setError("File too large. Maximum size is 10 MB.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", f);
      const uploadRes = await fetch("/api/syllabus/upload", { method: "POST", body: formData });
      const uploadData = (await uploadRes.json().catch(() => ({}))) as { id?: string; name?: string; error?: string };

      if (!uploadRes.ok) {
        setError(uploadData.error ?? "Upload failed.");
        return;
      }

      const id = uploadData.id ?? "";
      const name = uploadData.name ?? f.name;
      setUploadedFile({ id, name });

      const parseRes = await fetch("/api/syllabus/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ fileId: id }),
      });
      const parseData = (await parseRes.json().catch(() => ({}))) as {
        events?: SyllabusEvent[];
        extract?: { method?: string; pages?: number; cached?: boolean };
        courseName?: string | null;
        term?: string | null;
        error?: string;
      };

      if (!parseRes.ok) {
        if (parseRes.status === 401) {
          setError("You must be signed in to parse a syllabus.");
        } else if (parseRes.status === 429) {
          const retry = parseRes.headers.get("Retry-After");
          setError("Too many parse requests. Try again later." + (retry ? ` Retry after ${retry} seconds.` : ""));
        } else if (parseRes.status === 404) {
          setError("File not found.");
        } else {
          setError(parseData.error ?? "Parsing failed. Please try again.");
        }
        return;
      }

      const events = parseData.events ?? [];
      const extract = {
        method: parseData.extract?.method ?? "unknown",
        pages: parseData.extract?.pages ?? 0,
        cached: parseData.extract?.cached ?? false,
      };
      const courseName = parseData.courseName ?? null;
      const term = parseData.term ?? null;
      setParseResult({ events, extract });
      onParseSuccess?.({ events, extract, courseName, term });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleParseRetry() {
    if (!uploadedFile) return;
    setError(null);
    setLoading(true);
    try {
      const parseRes = await fetch("/api/syllabus/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ fileId: uploadedFile.id }),
      });
      const parseData = (await parseRes.json().catch(() => ({}))) as {
        events?: SyllabusEvent[];
        extract?: { method?: string; pages?: number; cached?: boolean };
        courseName?: string | null;
        term?: string | null;
        error?: string;
      };

      if (!parseRes.ok) {
        if (parseRes.status === 401) setError("You must be signed in to parse a syllabus.");
        else if (parseRes.status === 429) {
          const retry = parseRes.headers.get("Retry-After");
          setError("Too many parse requests. Try again later." + (retry ? ` Retry after ${retry} seconds.` : ""));
        } else if (parseRes.status === 404) setError("File not found.");
        else setError(parseData.error ?? "Parsing failed. Please try again.");
        return;
      }

      const events = parseData.events ?? [];
      const extract = {
        method: parseData.extract?.method ?? "unknown",
        pages: parseData.extract?.pages ?? 0,
        cached: parseData.extract?.cached ?? false,
      };
      const courseName = parseData.courseName ?? null;
      const term = parseData.term ?? null;
      setParseResult({ events, extract });
      onParseSuccess?.({ events, extract, courseName, term });
      setError(null);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
    e.target.value = "";
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleUploadAnother() {
    setUploadedFile(null);
    setParseResult(null);
    setError(null);
    onParseSuccess?.(null);
  }

  // ---- Unauthenticated: sign-in prompt
  if (status === "unauthenticated") {
    return (
      <div className="w-full">
        <p className="mb-2 text-sm font-medium text-muted-foreground">Add an outline</p>
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-border bg-muted/30 py-12">
          <p className="text-center text-muted-foreground">Sign in to upload and parse syllabi.</p>
          <SignInButton callbackUrl="/dashboard" size="sm" />
        </div>
      </div>
    );
  }

  // ---- Loading session
  if (status === "loading") {
    return (
      <div className="w-full">
        <p className="mb-2 text-sm font-medium text-muted-foreground">Add an outline</p>
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border bg-muted/30 py-12">
          <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" aria-hidden />
          <span className="text-sm text-muted-foreground">Loading…</span>
        </div>
      </div>
    );
  }

  // ---- Authenticated: full block
  return (
    <div className="w-full">
      <p className="mb-2 text-sm font-medium text-muted-foreground">Add an outline</p>

      {error && !uploadedFile && (
        <div role="alert" className="mb-3 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      {parseResult ? (
        <div className="flex flex-col gap-4 rounded-2xl border-2 border-green-500/40 bg-green-500/5 p-4 sm:p-6">
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" aria-hidden />
              <div>
                <p className="font-medium text-foreground">Parsed: {uploadedFile?.name ?? "syllabus.pdf"}</p>
                <p className="text-sm text-muted-foreground">
                  {parseResult.events.length} event{parseResult.events.length !== 1 ? "s" : ""} found · {parseResult.extract.pages} page{parseResult.extract.pages !== 1 ? "s" : ""} · {parseResult.extract.method} · cached: {parseResult.extract.cached ? "yes" : "no"}
                </p>
              </div>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleUploadAnother}>
              Upload another
            </Button>
          </div>
          {parseResult.events.length > 0 && (
            <div className="rounded-lg border border-border bg-background/80 p-3 text-sm">
              <p className="mb-2 font-medium text-foreground">Parsed events</p>
              <ul className="max-h-48 list-inside list-disc overflow-auto text-muted-foreground">
                {parseResult.events.map((e) => (
                  <li key={`${e.title}-${e.date}-${e.time ?? ""}`}>
                    <span className="font-medium text-foreground">{e.title}</span> — {formatEventDate(e)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : uploadedFile && error ? (
        <div className="flex flex-col gap-3 rounded-2xl border-2 border-amber-500/40 bg-amber-500/5 p-4">
          <p className="font-medium text-foreground">File received: {uploadedFile.name}</p>
          <p className="text-sm text-destructive">{error}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleParseRetry} disabled={loading}>
              {loading ? "Trying again…" : "Try again"}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleUploadAnother} disabled={loading}>
              Upload another
            </Button>
          </div>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            "rounded-2xl border-2 border-dashed transition-colors",
            isDragging && "border-accent bg-accent/10"
          )}
        >
          <button
            type="button"
            disabled={loading}
            onClick={() => inputRef.current?.click()}
            className={cn(
              "hover-lift flex w-full flex-col items-center justify-center gap-3 py-12 text-muted-foreground transition-colors",
              "hover:border-accent hover:bg-muted/60 hover:text-foreground",
              "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background",
              "disabled:pointer-events-none disabled:opacity-70",
              isDragging && "border-accent bg-accent/10 text-accent"
            )}
            aria-label="Attach a PDF syllabus"
          >
            {loading ? (
              <>
                <Loader2 className="h-12 w-12 animate-spin" aria-hidden />
                <span className="text-base font-medium">
                  {uploadedFile ? "Parsing…" : "Uploading…"}
                </span>
              </>
            ) : (
              <>
                <FolderOpen className="h-12 w-12" aria-hidden />
                <span className="text-base font-medium">Attach a file or drag and drop</span>
                <span className="text-sm">PDF only, max 10 MB</span>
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
            aria-label="Choose PDF file"
          />
        </div>
      )}
    </div>
  );
}
