"use client";

import { useRef, useState, useEffect } from "react";
import { FolderOpen, Loader2, CheckCircle2, X, Maximize2, FileText, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ParseResult {
  text: string;
  events: any[];
  method?: "native" | "ocr";
}

export default function AddOutlineBlock() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [clicked, setClicked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<{ id: string; name: string } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [showText, setShowText] = useState(false);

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
    setIsModalOpen(false);
    setParseResult(null);
    setParseError(null);
    setShowText(false);
  }

  async function handleParse() {
    if (!uploadedFile) return;
    
    setParsing(true);
    setParseError(null);
    try {
      // Read the file from the upload endpoint
      const fileResponse = await fetch(`/api/syllabus/${uploadedFile.id}`);
      if (!fileResponse.ok) {
        throw new Error("Failed to fetch uploaded file");
      }
      const blob = await fileResponse.blob();
      const file = new File([blob], uploadedFile.name, { type: "application/pdf" });

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/syllabus/parse", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to parse syllabus");
      }

      setParseResult(data);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Failed to parse syllabus");
    } finally {
      setParsing(false);
    }
  }

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setIsModalOpen(false);
        }
      };
      document.addEventListener("keydown", handleEscape);
      return () => {
        document.body.style.overflow = "";
        document.removeEventListener("keydown", handleEscape);
      };
    } else {
      document.body.style.overflow = "";
    }
  }, [isModalOpen]);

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
        <>
          <div className="flex flex-col gap-4 sm:flex-row">
            {/* PDF Preview on Left */}
            <div className="flex-1">
              <div
                className="group relative cursor-pointer overflow-hidden rounded-xl border-2 border-border bg-muted/30 transition-all duration-300 hover:border-accent hover:shadow-lg"
                onClick={() => setIsModalOpen(true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setIsModalOpen(true);
                  }
                }}
                aria-label="Click to view PDF in full screen"
              >
                <div className="relative aspect-[3/4] w-full bg-muted/50">
                  <iframe
                    src={`/api/syllabus/${uploadedFile.id}#toolbar=0&navpanes=0&scrollbar=0`}
                    className="h-full w-full border-0"
                    title={`Preview of ${uploadedFile.name}`}
                    loading="lazy"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-all duration-300 group-hover:bg-black/10 pointer-events-none">
                    <div className="flex items-center gap-2 rounded-lg bg-background/90 px-4 py-2 opacity-0 shadow-lg transition-all duration-300 group-hover:opacity-100">
                      <Maximize2 className="h-4 w-4" />
                      <span className="text-sm font-medium">Click to enlarge</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Success Message on Right */}
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-green-500/40 bg-green-500/5 px-6 py-6 sm:flex-1">
              <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" aria-hidden />
              <p className="text-center font-medium text-foreground">
                File received: <span className="break-all">{uploadedFile.name}</span>
              </p>
              <div className="flex flex-col gap-2 w-full">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleParse}
                  disabled={parsing}
                  className="w-full"
                >
                  {parsing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Parsing...
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4 mr-2" />
                      Parse Syllabus
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleUploadAnother}
                  className="w-full"
                >
                  Upload another
                </Button>
              </div>
            </div>
          </div>

          {/* Parse Results */}
          {(parseResult || parseError) && (
            <div className="mt-4 rounded-xl border border-border bg-card p-4">
              {parseError ? (
                <div className="text-sm text-destructive">{parseError}</div>
              ) : parseResult ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">
                        Extracted {parseResult.events.length} event(s)
                        {parseResult.method && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            ({parseResult.method === "ocr" ? "OCR" : "Native"} extraction)
                          </span>
                        )}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowText(!showText)}
                      className="h-6 px-2"
                    >
                      {showText ? (
                        <>
                          <ChevronUp className="h-3 w-3 mr-1" />
                          Hide text
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3 w-3 mr-1" />
                          Show text
                        </>
                      )}
                    </Button>
                  </div>
                  {showText && (
                    <div className="mt-2 rounded-lg border border-border bg-muted/30 p-3 max-h-96 overflow-auto">
                      <pre className="text-xs text-muted-foreground whitespace-pre-wrap font-mono">
                        {parseResult.text}
                      </pre>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}

          {/* Modal for Enlarged PDF */}
          {isModalOpen && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm transition-opacity duration-300"
              onClick={() => setIsModalOpen(false)}
              role="dialog"
              aria-modal="true"
              aria-label="PDF viewer"
            >
              <div
                className="relative h-full w-full max-h-[90vh] max-w-4xl rounded-xl bg-background shadow-2xl"
                style={{
                  animation: "modalEnter 0.3s ease-out",
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="absolute right-4 top-4 z-10 rounded-lg bg-background/90 p-2 text-foreground shadow-lg transition-colors hover:bg-accent hover:text-accent-foreground"
                  aria-label="Close PDF viewer"
                >
                  <X className="h-5 w-5" />
                </button>
                <iframe
                  src={`/api/syllabus/${uploadedFile.id}`}
                  className="h-full w-full rounded-xl"
                  title={`${uploadedFile.name} - Full screen view`}
                />
              </div>
            </div>
          )}
        </>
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
