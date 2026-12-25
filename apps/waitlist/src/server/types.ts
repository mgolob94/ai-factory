export type CreateSignupResult =
  | { status: "created"; token: string }
  | { status: "invalid_email" }
  | { status: "error" };

export type ViewSignupResult =
  | { status: "found"; email: string; issuedAt: number }
  | { status: "not_found" }
  | { status: "error" };

export type DeleteSignupResult = { status: "deleted" } | { status: "error" };
