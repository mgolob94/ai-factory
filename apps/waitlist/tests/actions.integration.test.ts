// Server actions against the real SQLite module. Nothing below `actions.ts` is mocked.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createSignupAction, deleteSignupAction, viewSignupAction } from "@/server/actions";
import {
  closeDatabase,
  inspect,
  removeTempDatabase,
  rows,
  useTempDatabase,
  type TempDatabase,
} from "./helpers";

let temp: TempDatabase;
let logged: unknown[][];

beforeEach(() => {
  temp = useTempDatabase();
  logged = [];
  for (const method of ["error", "warn", "info", "log", "debug"] as const) {
    vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
      logged.push(args);
    });
  }
});

afterEach(() => {
  vi.restoreAllMocks();
  removeTempDatabase(temp);
});

const counts = () =>
  rows(
    temp.file,
    "SELECT (SELECT count(*) FROM subscriber) AS subscribers, (SELECT count(*) FROM access_link) AS links",
  )[0];

async function signUp(email: string): Promise<string> {
  const result = await createSignupAction(email);
  if (result.status !== "created") throw new Error(`signup ended as ${result.status}`);
  return result.token;
}

const notFound = { status: "not_found" };
const failed = { status: "error" };

describe("F1.1 and F2.1: signup and view", () => {
  it("returns a link token that shows the address and the issue time of the link", async () => {
    const before = Math.floor(Date.now() / 1000);
    const token = await signUp("ana@example.com");
    const view = await viewSignupAction(token);

    if (view.status !== "found") throw new Error(view.status);
    expect(Object.keys(view).sort()).toEqual(["email", "issuedAt", "status"]);
    expect(view.email).toBe("ana@example.com");
    expect(view.issuedAt).toBeGreaterThanOrEqual(before);
    expect(view.issuedAt).toBeLessThanOrEqual(Math.floor(Date.now() / 1000));
  });

  it("shows the time of this link, never of the first signup", async () => {
    const first = await signUp("ana@example.com");
    inspect(temp.file, (db) => db.exec("UPDATE access_link SET issued_at = 1000"));
    const second = await signUp("ana@example.com");

    await expect(viewSignupAction(first)).resolves.toMatchObject({ issuedAt: 1000 });
    const view = await viewSignupAction(second);
    if (view.status !== "found") throw new Error(view.status);
    expect(view.issuedAt).toBeGreaterThan(1_700_000_000);
  });

  it("keeps the signup after the server restarts", async () => {
    const token = await signUp("ana@example.com");
    closeDatabase();
    await expect(viewSignupAction(token)).resolves.toMatchObject({ email: "ana@example.com" });
  });

  it("stores only a hash of the token", async () => {
    const token = await signUp("ana@example.com");
    const bytes = readFileSync(temp.file);
    expect(bytes.includes("ana@example.com")).toBe(true);
    expect(bytes.includes(token)).toBe(false);
    expect(bytes.includes(Buffer.from(token, "base64url"))).toBe(false);
  });

  it.each([
    ["a plus and an apostrophe", "o'brien+list@example.com"],
    ["a punycode domain", "ana@xn--ebela-mcb.si"],
    ["254 characters", `${"a".repeat(64)}@${`${"b".repeat(60)}.`.repeat(3)}ccc.si`],
  ])("stores an address with %s unchanged", async (_label, email) => {
    const token = await signUp(email);
    await expect(viewSignupAction(token)).resolves.toMatchObject({ email });
  });
});

describe("F1.2: repeated signup", () => {
  it("treats other letter case and outer spaces as the same address and keeps old links", async () => {
    const tokens = [
      await signUp("ana@example.com"),
      await signUp("  ANA@Example.COM  "),
      await signUp("\tana@example.com\n"),
      await signUp("\u00a0Ana@example.com\u00a0"),
    ];

    expect(new Set(tokens).size).toBe(4);
    expect(counts()).toEqual({ subscribers: 1, links: 4 });
    for (const token of tokens) {
      await expect(viewSignupAction(token)).resolves.toMatchObject({ email: "ana@example.com" });
    }
  });

  it("returns the same response shape for a new and an existing address", async () => {
    const fresh = await createSignupAction("ana@example.com");
    const again = await createSignupAction("ana@example.com");

    if (fresh.status !== "created" || again.status !== "created") throw new Error("not created");
    expect(Object.keys(fresh).sort()).toEqual(["status", "token"]);
    expect(Object.keys(again).sort()).toEqual(["status", "token"]);
    expect(again.token).toHaveLength(fresh.token.length);
  });

  it("handles simultaneous submits of one address", async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => createSignupAction("ana@example.com")));
    expect(results.map((result) => result.status)).toEqual(Array(5).fill("created"));
    expect(counts()).toEqual({ subscribers: 1, links: 5 });
  });

  // Spec, "Zahteve": no noticeable difference in response time. Interleaved to cancel out drift.
  it("takes about as long for an existing address as for a new one", async () => {
    await signUp("existing@example.com");
    const fresh: number[] = [];
    const repeated: number[] = [];
    const time = async (email: string, into: number[]) => {
      const start = performance.now();
      await signUp(email);
      into.push(performance.now() - start);
    };
    for (let i = 0; i < 60; i += 1) {
      await time(`new-${i}@example.com`, fresh);
      await time("existing@example.com", repeated);
    }
    const median = (values: number[]) => values.toSorted((a, b) => a - b)[values.length >> 1];
    expect(Math.abs(median(fresh) - median(repeated))).toBeLessThan(
      Math.max(10, 0.5 * Math.max(median(fresh), median(repeated))),
    );
  }, 30_000);
});

describe("F1.3: empty and invalid input", () => {
  it.each([
    "",
    "   ",
    "ana",
    "ana@",
    "@example.com",
    "ana@localhost",
    "ana@@example.com",
    "ana@example.com, bor@example.com",
    "ana@example.com\nBcc: bor@example.com",
    "ana\u200b@example.com",
    "' OR 1=1 --",
    `${"a".repeat(243)}@example.com`,
    "a".repeat(1_000_000),
  ])("rejects input %# without touching the database", async (value) => {
    await expect(createSignupAction(value)).resolves.toEqual({ status: "invalid_email" });
    // The database is opened on first use, so no file means no query at all.
    expect(() => readFileSync(temp.file)).toThrow(/ENOENT/);
  });
});

describe("F2.2: wrong and deleted links", () => {
  it("answers a deleted, an unknown and a malformed link identically", async () => {
    const token = await signUp("ana@example.com");
    await deleteSignupAction(token);
    const unknown = "A".repeat(43);

    for (const value of [token, unknown, "", "abc", `${token}=`, "' OR 1=1 --", "ana@example.com"]) {
      await expect(viewSignupAction(value)).resolves.toEqual(notFound);
    }
  });

  it("does not accept a token that differs in one character or in case", async () => {
    const token = await signUp("ana@example.com");
    const changed = `${token.slice(0, -1)}${token.endsWith("A") ? "B" : "A"}`;
    await expect(viewSignupAction(changed)).resolves.toEqual(notFound);
    await expect(viewSignupAction(token.toUpperCase())).resolves.toEqual(notFound);
    await expect(viewSignupAction(token.toLowerCase())).resolves.toEqual(notFound);
  });
});

describe("F3.1: delete", () => {
  it("removes the address and every link through any of them, and nobody else", async () => {
    const links = [await signUp("ana@example.com"), await signUp("ana@example.com"), await signUp("ana@example.com")];
    const other = await signUp("bor@example.com");

    await expect(deleteSignupAction(links[1])).resolves.toEqual({ status: "deleted" });

    for (const token of links) await expect(viewSignupAction(token)).resolves.toEqual(notFound);
    await expect(viewSignupAction(other)).resolves.toMatchObject({ email: "bor@example.com" });
    expect(counts()).toEqual({ subscribers: 1, links: 1 });
    expect(readFileSync(temp.file).includes("ana@example.com")).toBe(false);
  });

  it("can be repeated through another link of the deleted signup", async () => {
    const first = await signUp("ana@example.com");
    const second = await signUp("ana@example.com");
    await deleteSignupAction(first);
    await expect(deleteSignupAction(second)).resolves.toEqual({ status: "deleted" });
  });

  it("does not delete a signup by address or by internal id", async () => {
    await signUp("ana@example.com");
    const ids = rows(temp.file, "SELECT id FROM subscriber UNION ALL SELECT id FROM access_link");
    for (const value of ["ana@example.com", ...ids.map((row) => String(row.id))]) {
      await deleteSignupAction(value);
    }
    expect(counts()).toEqual({ subscribers: 1, links: 1 });
  });

  it("lets the same address sign up again without reviving old links", async () => {
    const old = await signUp("ana@example.com");
    await deleteSignupAction(old);
    const fresh = await signUp("ana@example.com");

    await expect(viewSignupAction(old)).resolves.toEqual(notFound);
    await expect(viewSignupAction(fresh)).resolves.toMatchObject({ email: "ana@example.com" });
    expect(counts()).toEqual({ subscribers: 1, links: 1 });
  });
});

describe("F1.5 and F3.2: real database failures", () => {
  // Only the operation and the SQLite code may be logged.
  const expectCleanLog = (operation: string) => expect(logged).toEqual([[`${operation} ERR_SQLITE_ERROR`]]);

  it("stores nothing when the link cannot be written, and succeeds on retry", async () => {
    await viewSignupAction("A".repeat(43)); // creates the schema
    inspect(temp.file, (db) =>
      db.exec("CREATE TRIGGER fail BEFORE INSERT ON access_link BEGIN SELECT RAISE(ABORT, 'ana@example.com'); END"),
    );

    await expect(createSignupAction("ana@example.com")).resolves.toEqual(failed);
    expect(counts()).toEqual({ subscribers: 0, links: 0 });
    expectCleanLog("signup.create");

    inspect(temp.file, (db) => db.exec("DROP TRIGGER fail"));
    await signUp("ana@example.com");
    expect(counts()).toEqual({ subscribers: 1, links: 1 });
  });

  it("keeps the signup when the delete fails, and succeeds on retry", async () => {
    const token = await signUp("ana@example.com");
    inspect(temp.file, (db) =>
      db.exec("CREATE TRIGGER fail BEFORE DELETE ON subscriber BEGIN SELECT RAISE(ABORT, 'ana@example.com'); END"),
    );

    await expect(deleteSignupAction(token)).resolves.toEqual(failed);
    await expect(viewSignupAction(token)).resolves.toMatchObject({ email: "ana@example.com" });
    expect(counts()).toEqual({ subscribers: 1, links: 1 });
    expectCleanLog("signup.delete");

    inspect(temp.file, (db) => db.exec("DROP TRIGGER fail"));
    await expect(deleteSignupAction(token)).resolves.toEqual({ status: "deleted" });
  });

  it("returns error, not not_found, while another process holds the lock", async () => {
    const token = await signUp("ana@example.com");
    const { DatabaseSync } = await import("node:sqlite");
    const lock = new DatabaseSync(temp.file);
    try {
      lock.exec("BEGIN EXCLUSIVE");
      await expect(viewSignupAction(token)).resolves.toEqual(failed);
    } finally {
      lock.close();
    }
    expectCleanLog("signup.view");
    await expect(viewSignupAction(token)).resolves.toMatchObject({ status: "found" });
  }, 20_000);

  it("returns error from all actions for a corrupt database file", async () => {
    writeFileSync(temp.file, "this is not a database ".repeat(100));
    const token = "A".repeat(43);
    await expect(createSignupAction("ana@example.com")).resolves.toEqual(failed);
    await expect(viewSignupAction(token)).resolves.toEqual(failed);
    await expect(deleteSignupAction(token)).resolves.toEqual(failed);
    expect(logged.flat().join(" ")).not.toMatch(/ana@|AAAA|not a database/);
  });

  it("recovers on the next call after the database could not be opened", async () => {
    const blocker = path.join(temp.dir, "blocker");
    writeFileSync(blocker, "");
    process.env.DATABASE_PATH = path.join(blocker, "waitlist.db");
    await expect(createSignupAction("ana@example.com")).resolves.toEqual(failed);
    process.env.DATABASE_PATH = temp.file;
    await signUp("ana@example.com");
  });
});
