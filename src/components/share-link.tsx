"use client";

import { useRef, useState } from "react";

interface ShareLinkProps {
  url: string;
  /** The first line of a post. The preview image carries the figure. */
  message: string;
}

/** A public link with the quickest ways to pass it on. */
export function ShareLink({ url, message }: ShareLinkProps) {
  const [copied, setCopied] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  async function copy() {
    field.current?.select();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // Clipboard access can be refused. The link is selected, so Ctrl+C works.
    }
  }

  const post = `https://x.com/intent/post?${new URLSearchParams({ text: message, url })}`;
  const linkedIn = `https://www.linkedin.com/sharing/share-offsite/?${new URLSearchParams({ url })}`;

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <div className="flex w-full gap-2 sm:w-auto">
        <input
          ref={field}
          className="field sm:w-[25rem]"
          readOnly
          value={url}
          aria-label="Public link to this report"
          onFocus={(event) => event.target.select()}
        />
        <button type="button" className="button-quiet shrink-0" onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <a className="font-semibold" href={post} target="_blank" rel="noopener">
        Post on X
      </a>
      <a className="font-semibold" href={linkedIn} target="_blank" rel="noopener">
        Share on LinkedIn
      </a>
      <p role="status" className="sr-only">
        {copied ? "Link copied" : ""}
      </p>
    </div>
  );
}
