"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SearchBox({ large = false }: { large?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const addr = value.trim().toLowerCase();
    if (!/^0x[a-f0-9]{40}$/.test(addr)) {
      setError("Enter a valid wallet address (0x…)");
      return;
    }
    setError(null);
    setBusy(true);
    router.push(`/${addr}`);
  };

  return (
    <form onSubmit={submit} className="w-full max-w-xl">
      <div
        className={`flex items-center gap-2 rounded-xl border border-hairline bg-surface transition-[border-color,box-shadow] duration-300 focus-within:border-accent/60 ${
          large ? "p-1.5 pl-4" : "p-1 pl-3"
        }`}
        style={{
          boxShadow: value
            ? "0 0 0 4px color-mix(in oklab, var(--color-accent) 12%, transparent)"
            : "0 0 0 0 transparent",
        }}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className={`shrink-0 transition-colors duration-200 ${value ? "text-accent" : "text-muted"}`}
        >
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Paste any Polymarket wallet address"
          className={`w-full min-w-0 bg-transparent font-mono ${
            large ? "text-base sm:text-sm" : "text-base sm:text-xs"
          } text-ink placeholder:text-muted focus:outline-none`}
          aria-label="Wallet address"
          spellCheck={false}
        />
        <button
          type="submit"
          disabled={busy}
          className={`btn-primary tap-scale shrink-0 disabled:opacity-60 ${
            large ? "!px-5 !py-2.5" : "!px-3.5 !py-1.5 !text-xs"
          }`}
        >
          {busy ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 animate-spin rounded-full border-[1.5px] border-current border-t-transparent opacity-70" />
              Scoring…
            </span>
          ) : (
            "Score it"
          )}
        </button>
      </div>
      {error ? (
        <p role="alert" className="animate-in-fade mt-2 text-xs text-critical">
          {error}
        </p>
      ) : null}
    </form>
  );
}
