import { ScoreGauge } from "@/components/ScoreGauge";

/** Phone-frame mockup showing the mobile passport. */
export function PhoneShot() {
  return (
    <div
      className="relative w-[264px] select-none rounded-[42px] border border-white/12 bg-[#0d0d0c] p-2.5 shadow-2xl shadow-black/70"
      style={{
        boxShadow:
          "0 48px 96px -32px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.05) inset",
      }}
    >
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-4 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-black"
      />
      <div className="overflow-hidden rounded-[32px] bg-page">
        <div className="px-5 pb-6 pt-10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[13px] font-semibold">nostradamus.eth</p>
              <p className="font-mono text-[9px] text-muted">0x7a3f…c942</p>
            </div>
            <span className="rounded-full bg-good/15 px-2 py-0.5 text-[9px] font-semibold text-good-text">
              AAA
            </span>
          </div>
          <div className="mt-3 flex justify-center">
            <ScoreGauge score={873} grade="AAA" size={140} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {(
              [
                ["Accuracy", "71%"],
                ["Drawdown", "8%"],
                ["Sharpe", "2.31"],
                ["Health", "Excellent"],
              ] as const
            ).map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-hairline bg-surface px-3 py-2.5"
              >
                <p className="text-[9px] text-muted">{label}</p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                  {value}
                </p>
              </div>
            ))}
          </div>
          <div className="btn-accent mt-4 w-full !py-2.5 !text-xs">
            Share passport
          </div>
        </div>
      </div>
    </div>
  );
}
