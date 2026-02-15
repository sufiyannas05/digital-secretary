import { NextResponse } from "next/server";
import { parseSyllabusToEvents } from "@/lib/gemini/parse-syllabus";
import { extractTextFromPdf } from "@/lib/pdf/extract";
import { hashBuffer, getCache, setCache, hasCache } from "@/lib/cache";
import { checkRateLimit } from "@/lib/rate-limit";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";

const UPLOAD_DIR = "uploads/syllabus";

/**
 * Gets a rate limit identifier from the request (IP or session)
 */
function getRateLimitId(req: Request): string {
  // Try to get IP from headers
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : req.headers.get("x-real-ip");
  return ip || "anonymous";
}

export async function POST(req: Request) {
  try {
    // Rate limiting
    const rateLimitId = getRateLimitId(req);
    const rateLimit = checkRateLimit(rateLimitId);
    
    if (!rateLimit.allowed) {
      const headers = new Headers();
      if (rateLimit.retryAfter) {
        headers.set("Retry-After", rateLimit.retryAfter.toString());
      }
      return NextResponse.json(
        { error: "Rate limit exceeded. Please try again later." },
        { status: 429, headers }
      );
    }

    const contentType = req.headers.get("content-type") || "";
    let rawText: string;
    let cacheKey: string | null = null;
    let cacheHit = false;
    let extractionMethod: string | undefined;

    // Handle multipart form-data (file upload)
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");

      if (!file || !(file instanceof File)) {
        return NextResponse.json(
          { error: "No file provided" },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      cacheKey = hashBuffer(buffer);

      // Check cache
      const cached = getCache<{ text: string; events: any[]; method?: string }>(cacheKey);
      if (cached) {
        cacheHit = true;
        const headers = new Headers();
        headers.set("x-cache", "HIT");
        return NextResponse.json(
          { text: cached.text, events: cached.events, method: cached.method },
          { headers }
        );
      }

      // Extract text from PDF
      const extractResult = await extractTextFromPdf(buffer);
      rawText = extractResult.text;
      extractionMethod = extractResult.method;

      if (!rawText || rawText.trim().length < 100) {
        return NextResponse.json(
          { error: "Could not extract sufficient text from PDF" },
          { status: 400 }
        );
      }
    }
    // Handle JSON (rawText)
    else if (contentType.includes("application/json")) {
      const body = await req.json();
      rawText = body.rawText;

      if (!rawText || typeof rawText !== "string") {
        return NextResponse.json(
          { error: "Missing or invalid rawText" },
          { status: 400 }
        );
      }

      // For rawText, we can still cache by text hash (optional)
      cacheKey = hashBuffer(Buffer.from(rawText));
      const cached = getCache<{ text: string; events: any[] }>(cacheKey);
      if (cached) {
        cacheHit = true;
        const headers = new Headers();
        headers.set("x-cache", "HIT");
        return NextResponse.json(
          { text: cached.text, events: cached.events },
          { headers }
        );
      }
    } else {
      return NextResponse.json(
        { error: "Unsupported content type. Use multipart/form-data (file) or application/json (rawText)" },
        { status: 400 }
      );
    }

    // Parse with Gemini
    const events = await parseSyllabusToEvents({
      rawText,
      timezone: "America/Toronto",
    });

    // Cache the result
    if (cacheKey) {
      setCache(cacheKey, { text: rawText, events, method: extractionMethod });
    }

    // Return both text and events for debugging
    const headers = new Headers();
    if (cacheHit) {
      headers.set("x-cache", "HIT");
    } else {
      headers.set("x-cache", "MISS");
    }

    return NextResponse.json(
      { text: rawText, events, method: extractionMethod },
      { headers }
    );
  } catch (e: any) {
    console.error("[syllabus/parse]", e);
    return NextResponse.json(
      { error: "Failed to parse syllabus", details: e?.message ?? String(e) },
      { status: 500 }
    );
  }
}
