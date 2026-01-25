import { NextResponse } from "next/server";

/**
 * Temporary: check that OAuth env vars are loaded. Do NOT use in production.
 * DELETE this file before deploying.
 *
 * invalid_client (Unauthorized) from Google usually means:
 * - GOOGLE_CLIENT_SECRET is wrong, has quotes/spaces, or was regenerated in Console
 * - GOOGLE_CLIENT_ID is wrong or from a different OAuth client
 */
export async function GET() {
  const id = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;

  const ok = !!(id && secret);
  return NextResponse.json({
    ok,
    GOOGLE_CLIENT_ID: {
      set: !!id,
      length: id?.length ?? 0,
      // Client IDs end with .apps.googleusercontent.com (often 70–80 chars)
      looksLikeId: id?.endsWith(".apps.googleusercontent.com") ?? false,
    },
    GOOGLE_CLIENT_SECRET: {
      set: !!secret,
      length: secret?.length ?? 0,
      // Google Web client secrets are like GOCSPX-xxxx (often ~30–40 chars)
      startsWithGOCSPX: secret?.startsWith("GOCSPX-") ?? false,
      // Common mistake: pasting client ID into secret (would be ~70+ and not GOCSPX-)
      mightBeClientId: !!(secret && secret.length > 50 && !secret.startsWith("GOCSPX-")),
    },
    NEXTAUTH_URL: process.env.NEXTAUTH_URL || "(not set)",
    NEXTAUTH_SECRET: { set: !!process.env.NEXTAUTH_SECRET },
  });
}
