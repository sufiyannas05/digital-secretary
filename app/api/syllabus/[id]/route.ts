import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

const UPLOAD_DIR = "uploads/syllabus";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Sanitize the ID to prevent directory traversal
    if (!/^[a-f0-9-]+$/i.test(id)) {
      return NextResponse.json({ error: "Invalid file ID" }, { status: 400 });
    }

    const root = process.cwd();
    const filepath = path.join(root, UPLOAD_DIR, `${id}.pdf`);

    try {
      const buffer = await readFile(filepath);
      return new NextResponse(buffer, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="${id}.pdf"`,
          "Cache-Control": "public, max-age=3600",
        },
      });
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") {
        return NextResponse.json({ error: "File not found" }, { status: 404 });
      }
      throw err;
    }
  } catch (err) {
    console.error("[syllabus/[id]]", err);
    return NextResponse.json(
      { error: "Failed to retrieve file" },
      { status: 500 }
    );
  }
}
