/** API terminal mockup with syntax-tinted JSON. */
export function Terminal() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d0c] shadow-2xl shadow-black/60">
      <div className="flex items-center gap-2 border-b border-hairline px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a38]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a38]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a38]" />
        </span>
        <span className="ml-1 font-mono text-[11px] text-muted">
          underwrite.sh — polyscore
        </span>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.75]">
        <code>
          <span className="text-muted">$ </span>
          <span className="text-ink">curl mypolyscore.xyz/api/v1/wallet/</span>
          <span className="text-series-4">0x7a3f…c942</span>
          {"\n\n"}
          <span className="text-muted">{"{"}</span>
          {"\n  "}
          <span className="text-series-1">&quot;score&quot;</span>
          <span className="text-muted">: </span>
          <span className="text-series-3">873</span>
          <span className="text-muted">,</span>
          {"\n  "}
          <span className="text-series-1">&quot;grade&quot;</span>
          <span className="text-muted">: </span>
          <span className="text-good-text">&quot;AAA&quot;</span>
          <span className="text-muted">,</span>
          {"\n  "}
          <span className="text-series-1">&quot;riskLevel&quot;</span>
          <span className="text-muted">: </span>
          <span className="text-ink-2">&quot;Low&quot;</span>
          <span className="text-muted">,</span>
          {"\n  "}
          <span className="text-series-1">&quot;portfolioHealth&quot;</span>
          <span className="text-muted">: </span>
          <span className="text-ink-2">&quot;Excellent&quot;</span>
          <span className="text-muted">,</span>
          {"\n  "}
          <span className="text-series-1">&quot;predictionAccuracy&quot;</span>
          <span className="text-muted">: </span>
          <span className="text-series-3">0.71</span>
          <span className="text-muted">,</span>
          {"\n  "}
          <span className="text-series-1">&quot;maxDrawdown&quot;</span>
          <span className="text-muted">: </span>
          <span className="text-series-3">0.08</span>
          <span className="text-muted">,</span>
          {"\n  "}
          <span className="text-series-1">&quot;traderDna&quot;</span>
          <span className="text-muted">: [</span>
          <span className="text-ink-2">&quot;Politics Specialist&quot;</span>
          <span className="text-muted">, </span>
          <span className="text-ink-2">&quot;Long-term&quot;</span>
          <span className="text-muted">],</span>
          {"\n  "}
          <span className="text-series-1">&quot;components&quot;</span>
          <span className="text-muted">: [ … ]</span>
          {"\n"}
          <span className="text-muted">{"}"}</span>
        </code>
      </pre>
    </div>
  );
}
