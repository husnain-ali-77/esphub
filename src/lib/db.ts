// Tiny database layer.
// - With DATABASE_URL set (Vercel + Neon), it talks to Postgres over HTTP.
// - Without it, it uses PGlite (Postgres compiled to WASM) so the app runs locally with zero setup.
// Tables and sample data are created automatically on first use.

import { SCHEMA } from "./schema";
import { seed } from "./seed";

export type Row = Record<string, any>;
type QueryFn = (text: string, params?: unknown[]) => Promise<Row[]>;

const g = globalThis as unknown as { __esphubQuery?: QueryFn; __esphubReady?: Promise<void> };

async function getRaw(): Promise<QueryFn> {
  if (g.__esphubQuery) return g.__esphubQuery;
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    g.__esphubQuery = async (text, params = []) => (await sql.query(text, params as any[])) as Row[];
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    // On Vercel without a database the filesystem is read-only, so keep data in memory there.
    let dir = "memory://";
    if (!process.env.VERCEL) {
      const { mkdirSync } = await import("node:fs");
      mkdirSync("./.data", { recursive: true });
      dir = "./.data/pglite";
    }
    const db = new PGlite(dir);
    g.__esphubQuery = async (text, params = []) => (await db.query(text, params as any[])).rows as Row[];
  }
  return g.__esphubQuery;
}

async function setup() {
  const raw = await getRaw();
  // Fast path: if the database is already set up, one quick query is enough.
  try {
    if ((await raw(`SELECT 1 FROM meta WHERE key = 'seeded'`)).length) return;
  } catch {
    // Tables don't exist yet: create them below.
  }
  for (const stmt of SCHEMA) await raw(stmt);
  // Only one instance wins this insert, so sample data is added exactly once.
  const won = await raw(`INSERT INTO meta (key, value) VALUES ('seeded', now()::text) ON CONFLICT (key) DO NOTHING RETURNING key`);
  if (won.length) await seed(raw);
}

export async function ensureDb() {
  if (!g.__esphubReady) g.__esphubReady = setup().catch((e) => { g.__esphubReady = undefined; throw e; });
  return g.__esphubReady;
}

export async function q<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  await ensureDb();
  const raw = await getRaw();
  return (await raw(text, params)) as T[];
}

export async function one<T = Row>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}

/** Wipe everything and load the starting sample data again (admin "Reset demo data"). */
export async function resetDemoData() {
  await ensureDb();
  const raw = await getRaw();
  await raw(`TRUNCATE registrations, invites, notifications, team_members, teams, events, news, reports, player_games, users RESTART IDENTITY CASCADE`);
  await seed(raw);
}
