import { PGlite } from "@electric-sql/pglite";
import { createTables, type Database } from "./database";

/** A fresh in-memory Postgres, so the tests run the same SQL as production. */
export async function createTestDatabase(): Promise<Database> {
  const local = new PGlite();
  const database: Database = {
    query: async <Row>(sql: string, params?: unknown[]) => (await local.query<Row>(sql, params)).rows,
  };
  await createTables(database);
  return database;
}
