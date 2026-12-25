import { useSyncExternalStore } from "react";
import { EMPTY_DRAFT, type Draft } from "./draft";
import { DRAFT_KEY, restoreDraft, serialiseDraft } from "./storage";

/**
 * The draft lives outside React so that the server render and the first browser
 * render can both use the empty form. React swaps in the saved draft right after
 * that, which avoids a hydration mismatch.
 */
let current: Draft | null = null;
/** Set when a shared report was opened in the form, so the form can offer to undo it. */
let arrival: { previous: Draft } | null = null;
const listeners = new Set<() => void>();

/** Storage can be blocked by privacy settings or full. The form must still work. */
function readSaved(): string | null {
  try {
    return window.localStorage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

function save(draft: Draft): void {
  try {
    window.localStorage.setItem(DRAFT_KEY, serialiseDraft(draft));
  } catch {
    // Nothing to do: the draft just will not survive a reload.
  }
}

function getDraft(): Draft {
  current ??= restoreDraft(readSaved()) ?? EMPTY_DRAFT;
  return current;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setDraft(draft: Draft): void {
  if (draft === current) return;
  arrival = null;
  current = draft;
  save(draft);
  listeners.forEach((listener) => listener());
}

/** Loads a shared report's setup into the form. Whatever was there can be brought back. */
export function openInForm(draft: Draft): void {
  const previous = getDraft();
  setDraft(draft);
  arrival = { previous };
}

export function getArrival(): { previous: Draft } | null {
  return arrival;
}

export function useDraft(): [Draft, (draft: Draft) => void] {
  return [useSyncExternalStore(subscribe, getDraft, () => EMPTY_DRAFT), setDraft];
}
