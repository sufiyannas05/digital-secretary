import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { validateSyllabusFile } from "@/validators/syllabus";

const UPLOAD_DIR = "uploads/syllabus";

function getMaxBytes(): number | undefined {
  const mb = process.env.MAX_UPLOAD_SIZE_MB;
  if (mb == null || mb === "") return undefined;
  const n = Number(mb);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  return n * 1024 * 1024;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided." },
        { status: 400 }
      );
    }

    const maxBytes = getMaxBytes();
    const validation = validateSyllabusFile(
      { size: file.size, mimetype: file.type, name: file.name },
      maxBytes != null ? { maxBytes } : {}
    );

    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const id = randomUUID();
    const root = process.cwd();
    const dir = path.join(root, UPLOAD_DIR);
    await mkdir(dir, { recursive: true });

    const filename = `${id}.pdf`;
    const filepath = path.join(dir, filename);

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filepath, buffer);

    return NextResponse.json(
      { id, name: file.name || filename },
      { status: 200 }
    );
  } catch (err) {
    console.error("[syllabus/upload]", err);
    return NextResponse.json(
      { error: "Upload failed. Please try again." },
      { status: 500 }
    );
  }
}
