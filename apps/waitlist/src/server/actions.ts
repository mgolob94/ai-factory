"use server";

import { createSignup, deleteSignup, viewSignup } from "./signup";
import type { CreateSignupResult, DeleteSignupResult, ViewSignupResult } from "./types";

// Public endpoints: argument types are not enforced at runtime, so signup.ts validates every input.
// There are no accounts; possession of the token is the only authorization.

export async function createSignupAction(email: string): Promise<CreateSignupResult> {
  return createSignup(email);
}

export async function viewSignupAction(token: string): Promise<ViewSignupResult> {
  return viewSignup(token);
}

export async function deleteSignupAction(token: string): Promise<DeleteSignupResult> {
  return deleteSignup(token);
}
