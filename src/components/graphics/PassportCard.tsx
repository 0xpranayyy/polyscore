import { LogoMark } from "@/components/Logo";

/**
 * Physical "reputation passport" card render — PolyScore's product metaphor.
 * Pure CSS: brushed-dark card, holographic sheen, chip, score plate.
 */
export function PassportCard({
  tilt = true,
  score = 873,
  grade = "AAA",
  address = "0x7a3f…c942",
}: {
  tilt?: boolean;
  score?: number;
  grade?: string;
  address?: string;
}) {
  return (
    <div
      className={`relative aspect-[1.586] w-full max-w-[420px] select-none ${
        tilt ? "[transform:rotate(-4deg)]" : ""
      }`}
    >
      {/* Card body */}
      <div
        className="absolute inset-0 overflow-hidden rounded-[22px] border border-white/10"
        style={{
          background:
            "linear-gradient(145deg, #1d1d1c 0%, #121211 45%, #0c0c0b 100%)",
          boxShadow:
            "0 40px 80px -24px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.04) inset, 0 1px 0 rgba(255,255,255,0.08) inset",
        }}
      >
        {/* Holographic sheen */}
        <div
          aria-hidden="true"
          className="absolute -inset-x-20 -top-40 h-64 rotate-[18deg] opacity-[0.16]"
          style={{
            background:
              "linear-gradient(90deg, transparent, #3987e5 30%, #9085e9 55%, transparent 80%)",
            filter: "blur(28px)",
          }}
        />
        {/* Fine guilloché arcs */}
        <svg
          aria-hidden="true"
          className="absolute -right-16 -top-16 h-72 w-72 opacity-[0.08]"
          viewBox="0 0 200 200"
          fill="none"
        >
          {Array.from({ length: 9 }).map((_, i) => (
            <circle
              key={i}
              cx="100"
              cy="100"
              r={30 + i * 9}
              stroke="white"
              strokeWidth="0.7"
            />
          ))}
        </svg>

        <div className="relative flex h-full flex-col justify-between p-6 sm:p-7">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <LogoMark size={20} />
              <span className="text-sm font-semibold tracking-tight text-ink">
                PolyScore
              </span>
            </div>
            <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-ink-2">
              Passport
            </span>
          </div>

          {/* Chip */}
          <div className="flex items-center gap-4">
            <div
              className="h-9 w-12 rounded-md border border-white/20"
              style={{
                background:
                  "linear-gradient(135deg, #d8b45a 0%, #a8853c 50%, #c9a54e 100%)",
                boxShadow: "0 1px 2px rgba(0,0,0,0.5) inset",
              }}
            >
              <div className="grid h-full grid-cols-2 gap-px p-1.5 opacity-40">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="rounded-[2px] border border-black/50" />
                ))}
              </div>
            </div>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-ink-2 opacity-60">
              <path d="M6 9a8 8 0 0 1 0 6M10 6.5a12 12 0 0 1 0 11M14 4a16 16 0 0 1 0 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </div>

          <div className="flex items-end justify-between">
            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] text-muted">
                {address}
              </p>
              <p className="mt-1.5 text-[11px] uppercase tracking-[0.18em] text-ink-2">
                Financial identity · Polymarket
              </p>
            </div>
            <div className="text-right">
              <p
                className="text-4xl font-semibold tabular-nums tracking-tight"
                style={{
                  background:
                    "linear-gradient(120deg, #fff 30%, #9ec5f4 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                {score}
              </p>
              <p className="mt-0.5 text-xs font-semibold tracking-[0.2em] text-good-text">
                {grade}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
