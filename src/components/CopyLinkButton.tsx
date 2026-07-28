"use client";

import { useState } from "react";

export function CopyLinkButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable — nothing more we can do for the user here.
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="text-sm font-medium text-accent hover:text-accent-hover border border-accent-muted rounded-lg px-3 py-1.5 transition-colors"
    >
      {copied ? "Copied!" : "Copy join link"}
    </button>
  );
}
