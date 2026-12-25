import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";

import { deleteSignupByTokenHash, findSignupByTokenHash, insertSignup } from "@/db";
import type { CreateSignupResult, DeleteSignupResult, ViewSignupResult } from "./types";

// Increase whenever the notice text next to the form changes.
const NOTICE_VERSION = "v2";

const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());
const tokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

function hashToken(token: string): Uint8Array {
  return createHash("sha256").update(token).digest();
}

// Logs only the operation and an error code: messages and stacks may contain personal data.
function logFailure(operation: string, error: unknown): void {
  const code = error instanceof Error && "code" in error ? error.code : undefined;
  const safeCode = typeof code === "string" && /^[A-Z][A-Z0-9_]*$/.test(code) ? code : "UNKNOWN";
  console.error(`${operation} ${safeCode}`);
}

// New and existing addresses take the same path, so the result never reveals an earlier signup.
export function createSignup(email: unknown): CreateSignupResult {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return { status: "invalid_email" };

  try {
    const token = randomBytes(32).toString("base64url");
    insertSignup({
      email: parsed.data,
      tokenHash: hashToken(token),
      noticeVersion: NOTICE_VERSION,
    });
    return { status: "created", token };
  } catch (error) {
    logFailure("signup.create", error);
    return { status: "error" };
  }
}

export function viewSignup(token: unknown): ViewSignupResult {
  const parsed = tokenSchema.safeParse(token);
  if (!parsed.success) return { status: "not_found" };

  try {
    const signup = findSignupByTokenHash(hashToken(parsed.data));
    if (!signup) return { status: "not_found" };
    return { status: "found", email: signup.email, issuedAt: signup.issuedAt };
  } catch (error) {
    logFailure("signup.view", error);
    return { status: "error" };
  }
}

// Idempotent: a malformed, unknown or already deleted token also ends as "deleted".
export function deleteSignup(token: unknown): DeleteSignupResult {
  const parsed = tokenSchema.safeParse(token);
  if (!parsed.success) return { status: "deleted" };

  try {
    deleteSignupByTokenHash(hashToken(parsed.data));
    return { status: "deleted" };
  } catch (error) {
    logFailure("signup.delete", error);
    return { status: "error" };
  }
}
