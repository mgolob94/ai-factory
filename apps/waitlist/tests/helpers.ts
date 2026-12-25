import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export type TempDatabase = { dir: string; file: string };

/** Points the real `@/db` module at a fresh file in a temporary folder. */
export function useTempDatabase(): TempDatabase {
  const dir = mkdtempSync(path.join(tmpdir(), "waitlist-it-"));
  const file = path.join(dir, "waitlist.db");
  process.env.DATABASE_PATH = file;
  return { dir, file };
}

/** Closes the cached connection, as a restart of the server process would. */
export function closeDatabase(): void {
  globalThis.waitlistDb?.close();
  globalThis.waitlistDb = undefined;
}

export function removeTempDatabase({ dir }: TempDatabase): void {
  closeDatabase();
  delete process.env.DATABASE_PATH;
  rmSync(dir, { recursive: true, force: true });
}

/** Runs SQL on a separate connection, independent of the application code. */
export function inspect<T>(file: string, work: (db: DatabaseSync) => T): T {
  const db = new DatabaseSync(file);
  try {
    return work(db);
  } finally {
    db.close();
  }
}

export const rows = (file: string, sql: string) =>
  inspect(file, (db) => db.prepare(sql).all().map((row) => ({ ...row })));
