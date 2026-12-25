import { findSignupByTokenHash } from "@/db";

export const dynamic = "force-dynamic";

// SHA-256 output is never all zeros in practice, so the lookup matches nothing and reads no personal data.
const NO_MATCH = new Uint8Array(32);

export function GET(): Response {
  try {
    // Uses the app's own connection: opens the database, migrates if needed and queries both tables.
    findSignupByTokenHash(NO_MATCH);
    return respond("ok", 200);
  } catch (error) {
    // Only the error code: messages may contain file paths.
    const code = error instanceof Error && "code" in error ? error.code : undefined;
    console.error(`health.db ${typeof code === "string" && /^[A-Z][A-Z0-9_]*$/.test(code) ? code : "UNKNOWN"}`);
    return respond("error", 503);
  }
}

function respond(status: "ok" | "error", httpStatus: number): Response {
  return Response.json({ status }, { status: httpStatus, headers: { "Cache-Control": "no-store" } });
}
