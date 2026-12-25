import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { deleteSignupByTokenHash, findSignupByTokenHash, insertSignup } from "./index";

const hash = (token: string) => createHash("sha256").update(token).digest();
const signup = (email: string, token: string) =>
  insertSignup({ email, tokenHash: hash(token), noticeVersion: "v1" });

let dir: string;
let file: string;

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "waitlist-db-"));
  file = path.join(dir, "nested", "waitlist.db");
  process.env.DATABASE_PATH = file;
});

afterEach(() => {
  globalThis.waitlistDb?.close();
  globalThis.waitlistDb = undefined;
  delete process.env.DATABASE_PATH;
  rmSync(dir, { recursive: true, force: true });
});

function query(sql: string) {
  const db = new DatabaseSync(file);
  try {
    return db.prepare(sql).all().map((row) => ({ ...row }));
  } finally {
    db.close();
  }
}

const counts = () =>
  query(
    "SELECT (SELECT count(*) FROM subscriber) AS subscribers, (SELECT count(*) FROM access_link) AS links",
  )[0];

describe("opening", () => {
  it("opens only on the first call and creates the folder", () => {
    expect(existsSync(path.dirname(file))).toBe(false);
    expect(findSignupByTokenHash(hash("a"))).toBeNull();
    expect(existsSync(file)).toBe(true);
  });

  it("sets the pragmas and the schema version", () => {
    findSignupByTokenHash(hash("a"));
    const pragma = (name: string) => ({ ...globalThis.waitlistDb?.prepare(`PRAGMA ${name}`).get() });
    expect(pragma("foreign_keys")).toEqual({ foreign_keys: 1 });
    expect(pragma("secure_delete")).toEqual({ secure_delete: 1 });
    expect(pragma("busy_timeout")).toEqual({ timeout: 5000 });
    expect(pragma("user_version")).toEqual({ user_version: 1 });
  });

  it("does not apply the migration again after reopening", () => {
    signup("ana@example.com", "a");
    globalThis.waitlistDb?.close();
    globalThis.waitlistDb = undefined;
    expect(findSignupByTokenHash(hash("a"))?.email).toBe("ana@example.com");
  });

  it("does not cache a failed open", () => {
    const blocker = path.join(dir, "blocker");
    writeFileSync(blocker, "");
    process.env.DATABASE_PATH = path.join(blocker, "waitlist.db");
    expect(() => signup("ana@example.com", "a")).toThrow();
    process.env.DATABASE_PATH = file;
    signup("ana@example.com", "a");
    expect(counts()).toEqual({ subscribers: 1, links: 1 });
  });

  it("migrates once when several processes open a new file together", async () => {
    const moduleUrl = pathToFileURL(path.join(__dirname, "index.ts")).href;
    const script = `
      const db = await import(${JSON.stringify(moduleUrl)});
      const [n, startAt] = process.argv.slice(1).map(Number);
      await new Promise((resolve) => setTimeout(resolve, startAt - Date.now()));
      db.insertSignup({ email: "ana@example.com", tokenHash: new Uint8Array(32).fill(n), noticeVersion: "v1" });
    `;
    const startAt = Date.now() + 1500;
    await Promise.all(
      [1, 2, 3, 4].map((n) =>
        promisify(execFile)(process.execPath, [
          "--experimental-strip-types",
          "--conditions=react-server",
          "--input-type=module",
          "--eval",
          script,
          String(n),
          String(startAt),
        ]),
      ),
    );
    expect(counts()).toEqual({ subscribers: 1, links: 4 });
  }, 20_000);
});

describe("signup", () => {
  it("keeps one subscriber with two links on a repeated signup", () => {
    signup("ana@example.com", "a");
    signup("ana@example.com", "b");
    expect(counts()).toEqual({ subscribers: 1, links: 2 });
  });

  it("returns the time of the requested link", () => {
    signup("ana@example.com", "a");
    signup("ana@example.com", "b");
    const db = globalThis.waitlistDb;
    db?.prepare("UPDATE access_link SET issued_at = ? WHERE token_hash = ?").run(1000, hash("a"));
    db?.prepare("UPDATE access_link SET issued_at = ? WHERE token_hash = ?").run(2000, hash("b"));
    expect(findSignupByTokenHash(hash("a"))).toEqual({ email: "ana@example.com", issuedAt: 1000 });
    expect(findSignupByTokenHash(hash("b"))).toEqual({ email: "ana@example.com", issuedAt: 2000 });
  });

  it("stores the issue time in unix seconds", () => {
    const before = Math.floor(Date.now() / 1000);
    signup("ana@example.com", "a");
    const issuedAt = findSignupByTokenHash(hash("a"))?.issuedAt ?? 0;
    expect(issuedAt).toBeGreaterThanOrEqual(before);
    expect(issuedAt).toBeLessThanOrEqual(Math.floor(Date.now() / 1000));
  });

  it("leaves nothing behind when the link insert fails", () => {
    expect(() =>
      insertSignup({ email: "ana@example.com", tokenHash: new Uint8Array(31), noticeVersion: "v1" }),
    ).toThrow();
    expect(counts()).toEqual({ subscribers: 0, links: 0 });
    // The connection is not stuck in the failed transaction.
    signup("ana@example.com", "a");
    expect(counts()).toEqual({ subscribers: 1, links: 1 });
  });

  it("does not attach a reused token hash to another address", () => {
    signup("ana@example.com", "a");
    expect(() => signup("bor@example.com", "a")).toThrow();
    expect(counts()).toEqual({ subscribers: 1, links: 1 });
  });

  it("rejects an address that was not normalised", () => {
    expect(() => signup("Ana@example.com", "a")).toThrow();
    expect(() => signup(" ana@example.com", "a")).toThrow();
    expect(counts()).toEqual({ subscribers: 0, links: 0 });
  });
});

describe("delete", () => {
  it("removes all links through any one of them, and nobody else", () => {
    signup("ana@example.com", "a1");
    signup("ana@example.com", "a2");
    signup("bor@example.com", "b");
    deleteSignupByTokenHash(hash("a2"));
    expect(findSignupByTokenHash(hash("a1"))).toBeNull();
    expect(findSignupByTokenHash(hash("a2"))).toBeNull();
    expect(findSignupByTokenHash(hash("b"))?.email).toBe("bor@example.com");
    expect(counts()).toEqual({ subscribers: 1, links: 1 });
  });

  it("does not fail or change anything for an unknown token", () => {
    signup("ana@example.com", "a");
    expect(() => deleteSignupByTokenHash(hash("unknown"))).not.toThrow();
    expect(counts()).toEqual({ subscribers: 1, links: 1 });
  });

  it("leaves no trace of the address in the database file", () => {
    const email = "erase-me-please@example.com";
    signup(email, "a");
    signup("bor@example.com", "b");
    expect(readFileSync(file).includes(email)).toBe(true);
    deleteSignupByTokenHash(hash("a"));
    expect(readFileSync(file).includes(email)).toBe(false);
    expect(existsSync(`${file}-journal`)).toBe(false);
    expect(existsSync(`${file}-wal`)).toBe(false);
  });
});
