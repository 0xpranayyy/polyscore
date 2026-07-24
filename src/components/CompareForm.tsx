"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CompareForm({
  initialA = "",
  initialB = "",
}: {
  initialA?: string;
  initialB?: string;
}) {
  const router = useRouter();
  const [a, setA] = useState(initialA);
  const [b, setB] = useState(initialB);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const va = a.trim().toLowerCase();
    const vb = b.trim().toLowerCase();
    const ok = (v: string) => /^0x[a-f0-9]{40}$/.test(v);
    if (!ok(va) || !ok(vb)) {
      setError("Both fields need a valid wallet address (0x…)");
      return;
    }
    if (va === vb) {
      setError("Enter two different wallets");
      return;
    }
    setError(null);
    setBusy(true);
    router.push(`/compare?a=${va}&b=${vb}`);
  };

  const field = (
    value: string,
    set: (v: string) => void,
    label: string
  ) => (
    <label className="flex-1">
      <span className="mb-1.5 block text-xs font-medium text-muted">
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => set(e.target.value)}
        placeholder="0x…"
        spellCheck={false}
        className="w-full rounded-xl border border-hairline bg-surface px-4 py-3 font-mono text-base text-ink placeholder:text-muted transition-[border-color,box-shadow] duration-200 focus:border-accent/60 focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-accent)_12%,transparent)] focus:outline-none sm:text-sm"
      />
    </label>
  );

  return (
    <form onSubmit={submit} className="w-full">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        {field(a, setA, "Wallet A")}
        <span className="hidden pb-3.5 text-sm font-semibold text-muted sm:block">
          vs
        </span>
        {field(b, setB, "Wallet B")}
        <button
          type="submit"
          disabled={busy}
          className="btn-accent tap-scale shrink-0 disabled:opacity-60"
        >
          {busy ? "Comparing…" : "Compare"}
        </button>
      </div>
      {error ? (
        <p role="alert" className="animate-in-fade mt-3 text-xs text-critical">
          {error}
        </p>
      ) : null}
    </form>
  );
}
