"use client";

import { useState } from "react";
import Link from "next/link";

interface KeyInfo {
  label: string;
  email: string;
  tier: string;
  createdAt: string;
  lastUsedAt: string | null;
  revoked: boolean;
  revokedAt: string | null;
}

export default function ManageKeysPage() {
  const [value, setValue] = useState("");
  const [info, setInfo] = useState<KeyInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const res = await fetch("/api/v1/keys/manage", {
        headers: { "x-api-key": value.trim() },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Lookup failed");
      setInfo(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lookup failed");
    } finally {
      setBusy(false);
    }
  };

  const revoke = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/keys/manage", {
        method: "DELETE",
        headers: { "x-api-key": value.trim() },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Revoke failed");
      setInfo((prev) => (prev ? { ...prev, revoked: true, revokedAt: data.revokedAt } : prev));
      setConfirming(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Revoke failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-site max-w-2xl py-16 sm:py-20">
      <p className="eyebrow">Developers</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        Manage your API key
      </h1>
      <p className="mt-4 text-sm leading-7 text-ink-2">
        There&apos;s no account system — holding the raw key{" "}
        <em>is</em>
        {" "}the proof it&apos;s yours. Paste it below to check its status or
        revoke it. Don&apos;t have one?{" "}
        <Link href="/docs#auth" className="text-accent hover:underline">
          See how to get a free key
        </Link>
        .
      </p>

      <form onSubmit={lookup} className="mt-8">
        <label className="mb-1.5 block text-xs font-medium text-muted">
          API key
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setInfo(null);
              setError(null);
            }}
            placeholder="psk_live_…"
            spellCheck={false}
            className="w-full rounded-xl border border-hairline bg-surface px-4 py-3 font-mono text-base text-ink placeholder:text-muted transition-[border-color,box-shadow] duration-200 focus:border-accent/60 focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-accent)_12%,transparent)] focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            disabled={busy || !value.trim()}
            className="btn-accent tap-scale shrink-0 disabled:opacity-60"
          >
            {busy ? "Checking…" : "Look up"}
          </button>
        </div>
        {error ? (
          <p role="alert" className="animate-in-fade mt-3 text-xs text-critical">
            {error}
          </p>
        ) : null}
      </form>

      {info && (
        <div className="animate-in-fade card mt-8 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">{info.label}</h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                info.revoked
                  ? "bg-critical/15 text-critical"
                  : "bg-good/15 text-good-text"
              }`}
            >
              {info.revoked ? "Revoked" : "Active"}
            </span>
          </div>
          <dl className="mt-5 space-y-2.5">
            {(
              [
                ["Email", info.email],
                ["Tier", info.tier],
                ["Created", new Date(info.createdAt).toLocaleString()],
                [
                  "Last used",
                  info.lastUsedAt ? new Date(info.lastUsedAt).toLocaleString() : "Never",
                ],
                ...(info.revoked && info.revokedAt
                  ? [["Revoked at", new Date(info.revokedAt).toLocaleString()] as const]
                  : []),
              ] as const
            ).map(([label, val]) => (
              <div
                key={label}
                className="flex items-baseline justify-between gap-4 border-b border-hairline/50 pb-2.5 text-sm last:border-b-0"
              >
                <dt className="text-muted">{label}</dt>
                <dd className="font-medium">{val}</dd>
              </div>
            ))}
          </dl>

          {!info.revoked && (
            <div className="mt-6">
              {!confirming ? (
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  className="btn-ghost tap-scale !border-critical/40 !text-critical"
                >
                  Revoke this key
                </button>
              ) : (
                <div className="animate-in-fade flex flex-wrap items-center gap-3">
                  <p className="text-sm text-ink-2">
                    Revoke permanently — this can&apos;t be undone. Sure?
                  </p>
                  <button
                    type="button"
                    onClick={revoke}
                    disabled={busy}
                    className="btn-primary tap-scale !bg-critical !text-white disabled:opacity-60"
                  >
                    {busy ? "Revoking…" : "Yes, revoke it"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    className="text-sm text-muted hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
