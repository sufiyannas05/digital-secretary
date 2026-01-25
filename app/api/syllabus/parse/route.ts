import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { authOptions } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getCachedExtract, setCachedExtract } from "@/lib/cache";
import { extractTextFromPdf } from "@/lib/pdf";
import { parseSyllabusWithGemini } from "@/lib/gemini/parse-syllabus";
import { isValidDate, isValidTime } from "@/validators/events";

const UPLOAD_DIR = "uploads/syllabus";

function getMaxBytes(): number {
  const mb = process.env.MAX_UPLOAD_SIZE_MB;
  if (mb == null || mb === "") return 10 * 1024 * 1024;
  const n = Number(mb);
  if (!Number.isFinite(n) || n <= 0) return 10 * 1024 * 1024;
  return Math.floor(n) * 1024 * 1024;
}

function isSafeFileId(fileId: string | undefined): fileId is string {
  if (!fileId || typeof fileId !== "string") return false;
  const t = fileId.trim();
  if (t.length === 0 || t.length > 100) return false;
  if (t.includes("..") || t.includes("/") || t.includes("\\")) return false;
  return true;
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: "You must be signed in to parse a syllabus." },
        { status: 401 }
      );
    }

    const userId = (session.user as { id?: string }).id ?? session.user.email ?? "unknown";
    const limit = await checkRateLimit(userId);
    if (!limit.ok) {
      return NextResponse.json(
        { error: "Too many parse requests. Try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfter) },
        }
      );
    }

    let body: { fileId?: string; text?: string };
    try {
      body = (await request.json()) as { fileId?: string; text?: string };
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body." },
        { status: 400 }
      );
    }

    let text: string;
    let extract: { method: string; pages: number; cached: boolean };

    if (body.text != null && typeof body.text === "string") {
      const t = body.text.trim();
      if (!t) {
        return NextResponse.json({ error: "Empty text." }, { status: 400 });
      }
      text = t;
      extract = { method: "bypass", pages: 0, cached: false };
    } else if (isSafeFileId(body.fileId)) {
      const fileId = body.fileId.trim();
      const root = process.cwd();
      const filepath = path.join(root, UPLOAD_DIR, `${fileId}.pdf`);

      let buffer: Buffer;
      try {
        buffer = await readFile(filepath);
      } catch (err) {
        const code = (err as NodeJS.ErrnoException)?.code;
        if (code === "ENOENT") {
          return NextResponse.json({ error: "File not found." }, { status: 404 });
        }
        throw err;
      }

      const maxBytes = getMaxBytes();
      if (buffer.length > maxBytes) {
        const maxMb = Math.round(maxBytes / (1024 * 1024));
        return NextResponse.json(
          { error: `File too large to parse. Maximum size is ${maxMb} MB.` },
          { status: 400 }
        );
      }

      const hash = createHash("sha256").update(buffer).digest("hex");
      const cached = await getCachedExtract(hash);
      if (cached) {
        text = cached.text;
        extract = { method: cached.method, pages: cached.pages, cached: true };
      } else {
        const result = await extractTextFromPdf(buffer);
        await setCachedExtract(hash, result);
        text = result.text;
        extract = { method: result.method, pages: result.pages, cached: false };
      }
    } else {
      return NextResponse.json(
        { error: "Missing or invalid fileId." },
        { status: 400 }
      );
    }

    const parsed = await parseSyllabusWithGemini(text);
    let events = parsed.events
      .filter((e) => isValidDate(e.date))
      .map((e) => ({ ...e, time: isValidTime(e.time) ? e.time : undefined }));

    return NextResponse.json(
      { events, extract, courseName: parsed.courseName, term: parsed.term },
      { status: 200 }
    );
  } catch (err) {
    console.error("[syllabus/parse]", err);
    return NextResponse.json(
      { error: "Parsing failed. Please try again." },
      { status: 500 }
    );
  }
}
