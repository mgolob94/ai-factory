import "server-only";
import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

declare global {
  // Kept on globalThis so that dev reloads reuse the connection.
  var waitlistDb: DatabaseSync | undefined;
}

export function insertSignup(input: {
  email: string;
  tokenHash: Uint8Array;
  noticeVersion: string;
}): void {
  const db = getDb();
  transaction(db, () => {
    db.prepare("INSERT INTO subscriber (id, email) VALUES (?, ?) ON CONFLICT (email) DO NOTHING").run(
      randomUUID(),
      input.email,
    );
    db.prepare(
      `INSERT INTO access_link (id, subscriber_id, token_hash, notice_version)
       SELECT ?, id, ?, ? FROM subscriber WHERE email = ?`,
    ).run(randomUUID(), input.tokenHash, input.noticeVersion, input.email);
  });
}

/** `issuedAt` is in unix seconds and belongs to the link with this token hash. */
export function findSignupByTokenHash(tokenHash: Uint8Array): { email: string; issuedAt: number } | null {
  const row = getDb()
    .prepare(
      `SELECT s.email AS email, l.issued_at AS issuedAt
       FROM access_link l JOIN subscriber s ON s.id = l.subscriber_id
       WHERE l.token_hash = ?`,
    )
    .get(tokenHash) as { email: string; issuedAt: number } | undefined;
  // node:sqlite rows have a null prototype; return a plain object.
  return row ? { email: row.email, issuedAt: row.issuedAt } : null;
}

/** Removes the subscriber and, by cascade, all of their links. */
export function deleteSignupByTokenHash(tokenHash: Uint8Array): void {
  getDb()
    .prepare("DELETE FROM subscriber WHERE id = (SELECT subscriber_id FROM access_link WHERE token_hash = ?)")
    .run(tokenHash);
}

/** Opens on first use. A failed open is not cached, so the next call tries again. */
function getDb(): DatabaseSync {
  globalThis.waitlistDb ??= openDb(process.env.DATABASE_PATH ?? ".data/waitlist.db");
  return globalThis.waitlistDb;
}

function openDb(file: string): DatabaseSync {
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  try {
    // busy_timeout goes first so that the statements after it wait for other processes.
    db.exec("PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON;");
    migrate(db);
  } catch (error) {
    db.close();
    throw error;
  }
  return db;
}

function migrate(db: DatabaseSync): void {
  // The version is read under the write lock, so only one process applies the migration.
  transaction(db, () => {
    const { user_version: version } = db.prepare("PRAGMA user_version").get() as { user_version: number };
    if (version >= 1) return;
    db.exec(readFileSync(path.join(process.cwd(), "src/db/migrations/0001_init.sql"), "utf8"));
    db.exec("PRAGMA user_version = 1");
  });
}

function transaction(db: DatabaseSync, work: () => void): void {
  db.exec("BEGIN IMMEDIATE");
  try {
    work();
    db.exec("COMMIT");
  } catch (error) {
    if (db.isTransaction) db.exec("ROLLBACK");
    throw error;
  }
}
