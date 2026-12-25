import type { QualityRequirement, TaskType } from "@/lib/domain/workload";
import type { DraftField, DraftLine } from "@/lib/form/draft";
import type { ModelGroup } from "@/lib/form/model-groups";
import { MODEL_GONE } from "@/lib/form/validate";
import { FieldError, SelectField, TextField } from "./form-fields";

const TASKS: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification or extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "Q&A over your documents (RAG)",
  agentic: "Agent with several steps",
};

const QUALITY: Record<QualityRequirement, { name: string; meaning: string }> = {
  frontier: { name: "Must stay frontier", meaning: "Mistakes are costly" },
  "good-enough": { name: "Good enough is fine", meaning: "Solid, not the very best" },
  cheapest: { name: "Cheapest that works", meaning: "Simple, or checked later" },
};

/** Field ids are predictable so the form can move focus to the first error. */
export function fieldId(lineId: string, field: DraftField): string {
  return `${lineId}-${field}`;
}

interface WorkloadLineFieldsProps {
  line: DraftLine;
  position: number;
  modelGroups: readonly ModelGroup[];
  knownModelIds: ReadonlySet<string>;
  errors: Partial<Record<DraftField, string>>;
  canDuplicate: boolean;
  canRemove: boolean;
  onChange: (change: Partial<Record<DraftField, string>>) => void;
  onLeaveNumber: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

export function WorkloadLineFields({
  line,
  position,
  modelGroups,
  knownModelIds,
  errors,
  canDuplicate,
  canRemove,
  onChange,
  onLeaveNumber,
  onDuplicate,
  onRemove,
}: WorkloadLineFieldsProps) {
  // A saved draft can name a model that has since been taken off the list.
  const modelIsGone = line.modelId !== "" && !knownModelIds.has(line.modelId);

  const text = (field: DraftField) => ({
    id: fieldId(line.id, field),
    value: line[field],
    error: errors[field],
    onText: (value: string) => onChange({ [field]: value }),
  });
  const count = (field: DraftField) => ({
    ...text(field),
    inputMode: "numeric" as const,
    required: true,
    onBlur: onLeaveNumber,
  });
  const qualityId = fieldId(line.id, "quality");

  return (
    <fieldset className="rounded-md border border-rule bg-sheet px-4 pt-4 pb-6 sm:px-6">
      <legend className="sr-only">{`Job ${position}${line.label.trim() && `: ${line.label.trim()}`}`}</legend>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5">
        <p aria-hidden="true" className="text-2xl font-bold tracking-tight">
          Job {position}
        </p>
        <div className="flex gap-5">
          {canDuplicate && (
            <button type="button" className="button-text" aria-label={`Duplicate job ${position}`} onClick={onDuplicate}>
              Duplicate
            </button>
          )}
          {canRemove && (
            <button type="button" className="button-text" aria-label={`Remove job ${position}`} onClick={onRemove}>
              Remove
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        <TextField
          {...text("label")}
          label={
            <>
              Name <span className="font-normal text-soft">(optional)</span>
            </>
          }
          placeholder="Such as: support chat"
          maxLength={80}
        />
        <SelectField
          id={fieldId(line.id, "modelId")}
          label="Model"
          prompt="Choose a model"
          value={modelIsGone ? "" : line.modelId}
          error={errors.modelId ?? (modelIsGone ? MODEL_GONE : undefined)}
          onValue={(modelId) => onChange({ modelId })}
        >
          {modelGroups.map((group) => (
            <optgroup key={group.provider} label={group.provider}>
              {group.models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </optgroup>
          ))}
        </SelectField>
        <SelectField
          id={fieldId(line.id, "taskType")}
          label="Kind of work"
          prompt="Choose the closest"
          value={line.taskType}
          error={errors.taskType}
          onValue={(taskType) => onChange({ taskType })}
        >
          {Object.entries(TASKS).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </SelectField>

        <TextField
          {...count("requestsPerMonth")}
          label="Requests a month"
          help="Every call to the model counts, retries included."
        />
        <TextField
          {...count("inputTokens")}
          label="Input tokens per request"
          help="Everything you send: instructions, history, documents. 750 English words is about 1,000 tokens."
        />
        <TextField
          {...count("outputTokens")}
          label="Output tokens per request"
          help="What the model writes back. Hidden reasoning is billed as output too."
        />
      </div>

      <div className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        <fieldset
          className="sm:col-span-2 lg:col-span-1"
          aria-describedby={errors.quality && `${qualityId}-error`}
        >
          <legend className="mb-1 font-semibold">How good do the answers need to be?</legend>
          {Object.entries(QUALITY).map(([value, { name, meaning }], index) => (
            <label key={value} className="flex min-h-11 items-center gap-3 py-1 leading-snug">
              <input
                type="radio"
                id={index === 0 ? qualityId : undefined}
                name={qualityId}
                value={value}
                checked={line.quality === value}
                onChange={() => onChange({ quality: value })}
                className="size-5 shrink-0 accent-ink"
              />
              <span>
                {name}
                <span className="block text-base text-soft">{meaning}</span>
              </span>
            </label>
          ))}
          <FieldError id={qualityId} error={errors.quality} />
        </fieldset>
        <TextField
          {...count("repeatedPrefixPercent")}
          inputMode="decimal"
          suffix="%"
          label="Input that repeats"
          help="The opening part that is the same in every request, such as a system prompt. If 1,500 of 2,000 tokens never change, that is 75%. Not sure? Leave 0."
        />
        <TextField
          {...count("batchablePercent")}
          inputMode="decimal"
          suffix="%"
          label="Requests that can wait 24 hours"
          help="Work nobody is waiting for, such as nightly jobs and backfills. A live chat is 0%, a nightly report is 100%."
        />
      </div>
    </fieldset>
  );
}
