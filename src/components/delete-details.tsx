"use client";

import { useState, useTransition } from "react";
import { deleteDetails } from "@/app/actions";

/** Needs a click, because mail scanners open every link in an email. */
export function DeleteDetails({ token }: { token: string }) {
  const [message, setMessage] = useState("");
  const [isDone, setIsDone] = useState(false);
  const [isPending, startTransition] = useTransition();

  function remove() {
    if (isPending) return;
    startTransition(async () => {
      try {
        const result = await deleteDetails(token);
        setIsDone(result.ok);
        setMessage(result.ok ? "Your details are deleted." : result.message);
      } catch {
        setMessage("We could not reach the server. Check your connection and try again.");
      }
    });
  }

  return (
    <div className="mt-6">
      {!isDone && (
        <button type="button" className="button-main" onClick={remove} aria-disabled={isPending}>
          {isPending ? "Deleting…" : "Delete my details"}
        </button>
      )}
      <p role="status" className="mt-4 text-xl font-semibold">
        {message}
      </p>
    </div>
  );
}
