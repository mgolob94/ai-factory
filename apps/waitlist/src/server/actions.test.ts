import { createHash } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { deleteSignupByTokenHash, findSignupByTokenHash, insertSignup } from "@/db";
import { createSignupAction, deleteSignupAction, viewSignupAction } from "./actions";

vi.mock("@/db", () => ({
  insertSignup: vi.fn(),
  findSignupByTokenHash: vi.fn(),
  deleteSignupByTokenHash: vi.fn(),
}));

const insert = vi.mocked(insertSignup);
const find = vi.mocked(findSignupByTokenHash);
const remove = vi.mocked(deleteSignupByTokenHash);

const EMAIL = "ana@example.com";
const TOKEN = "aB3_-".repeat(8) + "xyz";
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

const NON_STRINGS: unknown[] = [undefined, null, 42, true, [EMAIL], { email: EMAIL }];
const MALFORMED_TOKENS: unknown[] = [
  "",
  TOKEN.slice(1),
  `${TOKEN}a`,
  `${TOKEN}\n`,
  ` ${TOKEN.slice(1)}`,
  `${TOKEN.slice(1)}+`,
  ...NON_STRINGS,
  [TOKEN],
];

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const hex = (bytes: Uint8Array) => Buffer.from(bytes).toString("hex");

// Server actions receive whatever the request contains, regardless of the declared type.
const untrusted = (value: unknown) => value as string;

const consoleMethods = ["error", "warn", "info", "log", "debug"] as const;
let logged: unknown[][];

beforeEach(() => {
  vi.resetAllMocks();
  logged = [];
  for (const method of consoleMethods) {
    vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
      logged.push(args);
    });
  }
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("createSignupAction", () => {
  it.each([
    "",
    "   ",
    "ana",
    "ana@",
    "@example.com",
    "ana@example",
    "ana b@example.com",
    `${"a".repeat(243)}@example.com`,
    ...NON_STRINGS,
  ])("rejects %j without storing anything", async (value) => {
    await expect(createSignupAction(untrusted(value))).resolves.toEqual({ status: "invalid_email" });
    expect(insert).not.toHaveBeenCalled();
  });

  it("stores the normalized address, the token hash and the notice version", async () => {
    const result = await createSignupAction("  Ana@Example.COM \n");

    if (result.status !== "created") throw new Error(`unexpected status ${result.status}`);
    expect(Object.keys(result).sort()).toEqual(["status", "token"]);
    expect(result.token).toMatch(TOKEN_PATTERN);
    expect(insert).toHaveBeenCalledTimes(1);
    const input = insert.mock.calls[0][0];
    expect(Object.keys(input).sort()).toEqual(["email", "noticeVersion", "tokenHash"]);
    expect(input.email).toBe(EMAIL);
    expect(input.noticeVersion).toBe("v1");
    expect(hex(input.tokenHash)).toBe(sha256(result.token));
  });

  it("gives a repeated signup the same response shape and a new token", async () => {
    const first = await createSignupAction(EMAIL);
    const second = await createSignupAction(EMAIL.toUpperCase());

    if (first.status !== "created" || second.status !== "created") throw new Error("not created");
    expect(Object.keys(second)).toEqual(Object.keys(first));
    expect(second.token).toMatch(TOKEN_PATTERN);
    expect(second.token).not.toBe(first.token);
    expect(insert.mock.calls.map(([input]) => input.email)).toEqual([EMAIL, EMAIL]);
    // No lookup that could make the response depend on an earlier signup.
    expect(find).not.toHaveBeenCalled();
  });
});

describe("viewSignupAction", () => {
  it("looks up by hash and returns only the address and issue time", async () => {
    const row = { email: EMAIL, issuedAt: 1_766_620_800, id: "internal" };
    find.mockReturnValue(row);

    await expect(viewSignupAction(TOKEN)).resolves.toEqual({
      status: "found",
      email: EMAIL,
      issuedAt: 1_766_620_800,
    });
    expect(hex(find.mock.calls[0][0])).toBe(sha256(TOKEN));
  });

  it("returns not_found for an unknown token", async () => {
    find.mockReturnValue(null);
    await expect(viewSignupAction(TOKEN)).resolves.toEqual({ status: "not_found" });
  });

  it.each(MALFORMED_TOKENS)("returns not_found for malformed %j without a query", async (value) => {
    await expect(viewSignupAction(untrusted(value))).resolves.toEqual({ status: "not_found" });
    expect(find).not.toHaveBeenCalled();
  });
});

describe("deleteSignupAction", () => {
  it("deletes by hash and can be repeated", async () => {
    await expect(deleteSignupAction(TOKEN)).resolves.toEqual({ status: "deleted" });
    await expect(deleteSignupAction(TOKEN)).resolves.toEqual({ status: "deleted" });
    expect(remove.mock.calls.map(([hash]) => hex(hash))).toEqual([sha256(TOKEN), sha256(TOKEN)]);
  });

  it.each(MALFORMED_TOKENS)("returns deleted for malformed %j without a query", async (value) => {
    await expect(deleteSignupAction(untrusted(value))).resolves.toEqual({ status: "deleted" });
    expect(remove).not.toHaveBeenCalled();
  });
});

describe("database failures", () => {
  const operations = [
    { name: "signup.create", mock: insert, run: () => createSignupAction(EMAIL) },
    { name: "signup.view", mock: find, run: () => viewSignupAction(TOKEN) },
    { name: "signup.delete", mock: remove, run: () => deleteSignupAction(TOKEN) },
  ];
  const failures = [
    { label: "a coded error", code: "ERR_SQLITE_ERROR", expected: "ERR_SQLITE_ERROR" },
    { label: "an error without a code", code: undefined, expected: "UNKNOWN" },
    { label: "a code that carries data", code: `${EMAIL} ${TOKEN}`, expected: "UNKNOWN" },
  ];

  it.each(operations.flatMap((operation) => failures.map((failure) => ({ ...operation, ...failure }))))(
    "$name returns error and logs only the operation and code for $label",
    async ({ name, mock, run, code, expected }) => {
      mock.mockImplementation(() => {
        throw Object.assign(new Error(`secret message ${EMAIL} ${TOKEN}`), { code });
      });

      await expect(run()).resolves.toEqual({ status: "error" });
      // The exact match proves that no address, token, original message or stack is logged.
      expect(logged).toEqual([[`${name} ${expected}`]]);
    },
  );
});
