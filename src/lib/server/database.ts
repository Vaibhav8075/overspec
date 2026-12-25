import "server-only";
import { neon } from "@neondatabase/serverless";

/** The one thing the rest of the code needs from Postgres. */
export interface Database {
  query<Row>(sql: string, params?: unknown[]): Promise<Row[]>;
}

/** One statement per entry, because the serverless driver runs one at a time. */
export const SCHEMA = [
  `create table if not exists reports (
    id text primary key,
    workload jsonb not null,
    view jsonb not null,
    created_at timestamptz not null default now()
  )`,
  `create table if not exists leads (
    token text primary key,
    kind text not null,
    email text not null,
    company text,
    role text,
    spend_band text,
    report_id text not null references reports(id),
    created_at timestamptz not null default now()
  )`,
  `create table if not exists rate_limits (
    bucket text not null,
    window_start timestamptz not null,
    hits integer not null,
    primary key (bucket, window_start)
  )`,
  `create table if not exists llm_spend (
    day date primary key,
    micro_usd bigint not null
  )`,
];

export async function createTables(database: Database): Promise<void> {
  for (const statement of SCHEMA) await database.query(statement);
}

async function connect(url: string): Promise<Database> {
  if (url.startsWith("file:")) {
    // Local development and tests: Postgres compiled to WebAssembly, no account needed.
    const { PGlite } = await import("@electric-sql/pglite");
    const local = new PGlite(url.slice("file:".length));
    return { query: async <Row>(sql: string, params?: unknown[]) => (await local.query<Row>(sql, params)).rows };
  }
  const sql = neon(url);
  return { query: async <Row>(text: string, params?: unknown[]) => (await sql.query(text, params)) as Row[] };
}

let ready: Promise<Database> | undefined;

/** Undefined when no database is set up. Callers then switch their feature off. */
export async function getDatabase(): Promise<Database | undefined> {
  const url = process.env.DATABASE_URL;
  if (!url) return undefined;
  ready ??= connect(url).then(async (database) => {
    await createTables(database);
    return database;
  });
  try {
    return await ready;
  } catch (error) {
    // Forget the failed attempt, so the next request tries again.
    ready = undefined;
    throw error;
  }
}
