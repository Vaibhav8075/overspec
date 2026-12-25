"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { flushSync } from "react-dom";
import { priceWorkload } from "@/app/actions";
import type { ReportView } from "@/lib/report/view";
import {
  addLine,
  duplicateLine,
  EMPTY_DRAFT,
  isUntouched,
  MAX_LINES,
  removeLine,
  tidyDraft,
  updateLine,
  type Draft,
  type DraftField,
  type DraftLine,
} from "@/lib/form/draft";
import type { Workload } from "@/lib/domain/workload";
import { getArrival, useDraft } from "@/lib/form/draft-store";
import type { ModelGroup } from "@/lib/form/model-groups";
import { draftToWorkload, type FieldError } from "@/lib/form/validate";
import { IntakeBox } from "./intake-box";
import { YourReport } from "./your-report";
import { fieldId, WorkloadLineFields } from "./workload-line";

interface WorkloadFormProps {
  modelGroups: readonly ModelGroup[];
  example: Draft;
  /** False when no AI key is set up, so the description box is left out. */
  canDescribe: boolean;
}

/** A change big enough to regret. `at` is where in the list to offer the undo. */
interface Undo {
  message: string;
  /** Missing when the form was empty before, so there is nothing to bring back. */
  previous?: Draft;
  at: number;
}

/** A new result starts fresh: its share link must not point at the previous one. */
const reportKey = (workload: Workload) => JSON.stringify(workload);

const UNREACHABLE = "The prices could not be loaded. Check your connection and try again. Your entries are safe.";

export function WorkloadForm({ modelGroups, example, canDescribe }: WorkloadFormProps) {
  const [draft, setDraft] = useDraft();
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [undo, setUndo] = useState<Undo | null>(() => {
    const arrival = getArrival();
    if (!arrival) return null;
    const { previous } = arrival;
    return { message: "Loaded the setup from the shared report.", at: 0, ...(!isUntouched(previous) && { previous }) };
  });
  const [failure, setFailure] = useState("");
  const [result, setResult] = useState<{ report: ReportView; workload: Workload; draft: Draft } | null>(null);
  const [isPending, startTransition] = useTransition();
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const knownModelIds = useMemo(
    () => new Set(modelGroups.flatMap((group) => group.models.map((model) => model.id))),
    [modelGroups],
  );

  useEffect(() => {
    if (!result) return;
    resultHeading.current?.focus({ preventScroll: true });
    resultHeading.current?.scrollIntoView();
  }, [result]);

  const focusField = (lineId: string, field: DraftField) =>
    document.getElementById(fieldId(lineId, field))?.focus();

  function editLine(id: string, change: Partial<Record<DraftField, string>>) {
    // Selects and radios only offer valid values, so the cast is safe here.
    setDraft(updateLine(draft, id, change as Partial<DraftLine>));
    setErrors(errors.filter((error) => error.lineId !== id || !(error.field in change)));
    setUndo(null);
  }

  /** Swaps in a new list, then moves focus to the line the person will edit next. */
  function insertLine(next: Draft) {
    const added = next.find((line) => !draft.some((existing) => existing.id === line.id));
    flushSync(() => {
      setDraft(next);
      setUndo(null);
    });
    if (added) focusField(added.id, "label");
  }

  function replaceDraft(next: Draft, message: string, at: number) {
    flushSync(() => {
      setUndo({ message, at, ...(!isUntouched(draft) && { previous: draft }) });
      setDraft(next);
      setErrors([]);
    });
    document.getElementById("undo")?.focus();
  }

  function undoChange() {
    if (!undo?.previous) return;
    const { previous, at } = undo;
    flushSync(() => {
      setDraft(previous);
      setUndo(null);
    });
    focusField(previous[Math.min(at, previous.length - 1)].id, "label");
  }

  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    const tidied = tidyDraft(draft);
    const outcome = draftToWorkload(tidied, knownModelIds);
    flushSync(() => {
      setDraft(tidied);
      setFailure("");
      setUndo(null);
      setErrors(outcome.ok ? [] : outcome.errors);
    });
    if (!outcome.ok) {
      focusField(outcome.errors[0].lineId, outcome.errors[0].field);
      return;
    }
    startTransition(async () => {
      try {
        const priced = await priceWorkload(outcome.workload);
        if (priced.ok) setResult({ report: priced.report, workload: outcome.workload, draft: tidied });
        else setFailure(priced.message);
      } catch {
        setFailure(UNREACHABLE);
      }
    });
  }

  const undoNotice = undo && (
    <p className="flex flex-wrap items-center gap-x-4">
      {undo.message}
      {undo.previous && (
        <button type="button" id="undo" className="button-text" onClick={undoChange}>
          Undo
        </button>
      )}
    </p>
  );

  return (
    <>
      <div id="workload">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <h2 id="workload-heading" className="text-3xl font-bold tracking-tight">
              Your workload
            </h2>
            <p className="mt-1 text-pretty">
              One job for each thing you use a model for. Rough numbers are fine.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="button-quiet"
              onClick={() => replaceDraft(example, "Loaded a made-up example.", 0)}
            >
              Load an example
            </button>
            {!isUntouched(draft) && (
              <button
                type="button"
                className="button-quiet"
                onClick={() => replaceDraft(EMPTY_DRAFT, "Cleared the form.", 0)}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {canDescribe && (
          <IntakeBox onLines={(lines) => replaceDraft(lines, "Filled in from your description. Fields marked as estimates are our guesses, so check them.", 0)} />
        )}
      </div>

      <form noValidate onSubmit={submit} aria-labelledby="workload-heading">
        <div className="mt-6 space-y-5">
          {draft.map((line, index) => (
            <div key={line.id} className="space-y-5">
              {undo?.at === index && undoNotice}
              <WorkloadLineFields
                line={line}
                position={index + 1}
                modelGroups={modelGroups}
                knownModelIds={knownModelIds}
                errors={Object.fromEntries(
                  errors
                    .filter((error) => error.lineId === line.id)
                    .map((error) => [error.field, error.message]),
                )}
                canDuplicate={draft.length < MAX_LINES}
                canRemove={draft.length > 1}
                onChange={(change) => editLine(line.id, change)}
                onLeaveNumber={() => setDraft(tidyDraft(draft))}
                onDuplicate={() => insertLine(duplicateLine(draft, line.id))}
                onRemove={() =>
                  replaceDraft(removeLine(draft, line.id), `Removed ${line.label.trim() || `job ${index + 1}`}.`, index)
                }
              />
            </div>
          ))}
          {undo && undo.at >= draft.length && undoNotice}
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <button type="submit" className="button-main" aria-disabled={isPending}>
            {isPending ? "Working it out…" : "Work out my bill"}
          </button>
          {draft.length < MAX_LINES ? (
            <button type="button" className="button-quiet min-h-13" onClick={() => insertLine(addLine(draft))}>
              Add another job
            </button>
          ) : (
            <p>That is the limit of {MAX_LINES} jobs.</p>
          )}
        </div>

        {/* Always in the page, so screen readers notice when the text changes. */}
        <p role="status" className={errors.length > 0 ? "mt-4 font-semibold text-excess" : "sr-only"}>
          {errors.length > 0
            ? `${errors.length === 1 ? "1 field needs" : `${errors.length} fields need`} fixing.`
            : isPending
              ? "Working it out"
              : (undo?.message ?? "")}
        </p>
        <p role="alert" className={failure ? "mt-4 font-semibold text-excess" : "sr-only"}>
          {failure}
        </p>
      </form>

      {result && (
        <YourReport
          key={reportKey(result.workload)}
          report={result.report}
          workload={result.workload}
          outOfDate={result.draft !== draft}
          headingRef={resultHeading}
        />
      )}
    </>
  );
}
