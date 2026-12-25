"use client";

import { useState, useTransition } from "react";
import { describeWorkload } from "@/app/actions";
import type { DraftLine } from "@/lib/form/draft";
import { MAX_DESCRIPTION } from "@/lib/intake/schema";

const PLACEHOLDER =
  "We run a support bot on GPT-4o, about 40k chats a month, with a long system prompt. A nightly job tags 200k tickets a month.";

const UNREACHABLE = "The description could not be sent. Check your connection, or fill in the form below.";

/** The optional shortcut above the form. Whatever goes wrong here, the form still works. */
export function IntakeBox({ onLines }: { onLines: (lines: DraftLine[]) => void }) {
  const [text, setText] = useState("");
  const [failure, setFailure] = useState("");
  const [isPending, startTransition] = useTransition();

  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    setFailure("");
    startTransition(async () => {
      try {
        const result = await describeWorkload(text);
        if (result.ok) onLines(result.lines);
        else setFailure(result.message);
      } catch {
        setFailure(UNREACHABLE);
      }
    });
  }

  return (
    <form onSubmit={submit} className="mt-6">
      <label htmlFor="description" className="mb-1.5 block font-semibold">
        Describe it in your own words
      </label>
      <textarea
        id="description"
        className="field min-h-28 resize-y"
        rows={3}
        maxLength={MAX_DESCRIPTION}
        placeholder={PLACEHOLDER}
        value={text}
        aria-describedby={failure ? "description-error description-help" : "description-help"}
        aria-invalid={failure ? true : undefined}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="mt-3 flex flex-col gap-x-5 gap-y-3 sm:flex-row sm:items-center">
        <button type="submit" className="button-quiet min-h-13 shrink-0" aria-disabled={isPending}>
          {isPending ? "Reading it…" : "Fill in the form for me"}
        </button>
        <p id="description-help" className="max-w-prose text-pretty text-base leading-snug text-soft">
          An AI model reads this text and fills in the fields below. You check them before anything is
          calculated. Leave out names and secrets.
        </p>
      </div>
      <p id="description-error" role="alert" className={failure ? "mt-3 font-semibold text-excess" : "sr-only"}>
        {failure}
      </p>
    </form>
  );
}
