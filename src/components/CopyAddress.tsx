"use client";

import { useState } from "react";

export function CopyAddress({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard unavailable — silently ignore
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="tap-scale group relative inline-flex min-w-0 items-center gap-1.5 rounded-md py-0.5 pr-1.5 text-left transition-colors hover:bg-surface-2"
      aria-label="Copy wallet address"
    >
      <span className="truncate break-all font-mono text-xs text-muted group-hover:text-ink-2">
        {address}
      </span>
      <span className="relative shrink-0 text-muted group-hover:text-ink">
        {copied ? (
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3.5 8.5l3 3 6-7" stroke="var(--color-good-text)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
            <path d="M3 10.5V4a1 1 0 0 1 1-1h6.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <span
        role="status"
        className="pointer-events-none absolute -top-7 left-0 rounded-md bg-surface-3 px-2 py-1 text-[10px] text-ink shadow-lg transition-opacity duration-200"
        style={{ opacity: copied ? 1 : 0 }}
      >
        Copied
      </span>
    </button>
  );
}
