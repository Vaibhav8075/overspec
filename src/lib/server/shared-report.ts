import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { getDatabase } from "./database";
import { findReport } from "./reports";

/** One lookup per request, shared by the page and its metadata. */
export const getSharedReport = cache(async (id: string) => {
  // Reports are made after the build, so never try to look one up during it.
  await connection();
  const database = await getDatabase();
  return database && findReport(database, id);
});
