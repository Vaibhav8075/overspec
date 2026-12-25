import "server-only";
import { randomBytes } from "node:crypto";
import { MODELS } from "../catalogue/models";
import { MODEL_TIERS } from "../catalogue/tiers";
import { TASK_LABELS } from "../domain/names";
import { workloadSchema, type Workload } from "../domain/workload";
import { buildReportView, reportViewSchema, type ReportView } from "../report/view";
import type { Database } from "./database";

export interface SharedReport {
  id: string;
  workload: Workload;
  view: ReportView;
}

/** 72 random bits: short enough for a link, far too many to guess. */
const newId = () => randomBytes(9).toString("base64url");
export const isReportId = (id: string) => /^[\w-]{12}$/.test(id);

/**
 * Drops the names people gave their jobs. They are free text and could name a
 * company or a client, and the shared page is public. Each becomes its kind of work.
 */
export function withoutNames(workload: Workload): Workload {
  const seen = new Map<string, number>();
  return workload.map((line, index) => {
    const name = TASK_LABELS[line.taskType];
    const count = (seen.get(name) ?? 0) + 1;
    seen.set(name, count);
    return { ...line, id: `line-${index + 1}`, label: count === 1 ? name : `${name} ${count}` };
  });
}

/** Saves the result as it is today. Later price changes do not rewrite an old report. */
export async function saveReport(database: Database, workload: Workload): Promise<SharedReport> {
  const id = newId();
  const nameless = withoutNames(workload);
  const view = buildReportView(nameless, MODELS, MODEL_TIERS);
  await database.query("insert into reports (id, workload, view) values ($1, $2, $3)", [
    id,
    JSON.stringify(nameless),
    JSON.stringify(view),
  ]);
  return { id, workload: nameless, view };
}

export async function findReport(database: Database, id: string): Promise<SharedReport | undefined> {
  if (!isReportId(id)) return undefined;
  const [row] = await database.query<{ workload: unknown; view: unknown }>(
    "select workload, view from reports where id = $1",
    [id],
  );
  if (!row) return undefined;
  return { id, workload: workloadSchema.parse(row.workload), view: reportViewSchema.parse(row.view) };
}
