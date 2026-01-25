"use client";

import { useRef, useState } from "react";

export function SyllabusUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "done" | "error">(
    "idle"
  );
  const [message, setMessage] = useState("");

  const validateAndUpload = async (file: File) => {
    if (file.type !== "application/pdf") {
      setStatus("error");
      setMessage("Only PDF files are allowed.");
      return;
    }
    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      setStatus("error");
      setMessage("File too large. Max 10MB.");
      return;
    }

    setStatus("uploading");
    setMessage("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/syllabus/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Upload failed.");
        return;
      }

      setStatus("done");
      setMessage(`Ready: ${data.name ?? file.name}`);
    } catch {
      setStatus("error");
      setMessage("Upload failed.");
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndUpload(file);
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndUpload(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={onFileChange}
        aria-label="Select PDF file"
      />
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 py-12 transition-colors hover:bg-muted/50"
      >
        <p className="text-sm">Drop PDF here or select file</p>
        <p className="text-xs text-muted-foreground">Max 10MB · PDF only</p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={status === "uploading"}
          className="rounded-md border border-border bg-background px-3 py-1.5 text-sm disabled:opacity-50"
        >
          {status === "uploading" ? "Uploading…" : "Select file"}
        </button>
        {message && (
          <p
            className={`text-sm ${status === "error" ? "text-destructive" : "text-muted-foreground"}`}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
