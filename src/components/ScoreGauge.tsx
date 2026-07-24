"use client";

import { useEffect, useRef, useState } from "react";
import { gradeColor } from "@/lib/format";
import type { RiskGrade } from "@/lib/types";

const MIN = 300;
const MAX = 950;
const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/** 270° arc gauge with the hero score animating in on mount/scroll. */
export function ScoreGauge({
  score,
  grade,
  size = 200,
}: {
  score: number;
  grade: RiskGrade;
  size?: number;
}) {
  const targetFrac = Math.min(1, Math.max(0, (score - MIN) / (MAX - MIN)));
  const wrapRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0); // 0..1 animation progress

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setProgress(1));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const duration = 1200;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          setProgress(easeOutExpo(t));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const frac = targetFrac * progress;
  const displayScore = Math.round(MIN + (score - MIN) * progress);
  const r = 84;
  const cx = 100;
  const cy = 100;
  const startDeg = 135; // gauge sweeps 135° -> 405° (270° total)
  const sweep = 270 * frac;
  const polar = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };
  const [sx, sy] = polar(startDeg);
  const [ex, ey] = polar(startDeg + sweep);
  const [tx, ty] = polar(startDeg + 270);
  const largeVal = sweep > 180 ? 1 : 0;
  const color = gradeColor(grade);
  const scale = size / 200;

  return (
    <div ref={wrapRef} className="relative" style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 200 200"
        className="h-full w-full"
        role="img"
        aria-label={`PolyScore ${score} of 950, grade ${grade}`}
      >
        <path
          d={`M ${sx} ${sy} A ${r} ${r} 0 1 1 ${tx} ${ty}`}
          fill="none"
          stroke="var(--color-grid)"
          strokeWidth="9"
          strokeLinecap="round"
        />
        {frac > 0.005 && (
          <path
            d={`M ${sx} ${sy} A ${r} ${r} 0 ${largeVal} 1 ${ex} ${ey}`}
            fill="none"
            stroke={color}
            strokeWidth="9"
            strokeLinecap="round"
            style={{
              filter: `drop-shadow(0 0 6px color-mix(in oklab, ${color} 55%, transparent))`,
            }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div
          className="font-semibold tabular-nums tracking-tight"
          style={{ fontSize: 48 * scale }}
        >
          {displayScore}
        </div>
        <div className="text-muted" style={{ fontSize: 12 * scale }}>
          of 950
        </div>
        <div
          className="mt-1.5 rounded-full border font-semibold transition-transform duration-500"
          style={{
            color,
            borderColor: color,
            fontSize: 13 * scale,
            padding: `${2 * scale}px ${12 * scale}px`,
            transform: progress > 0.05 ? "scale(1)" : "scale(0.8)",
            opacity: progress > 0.05 ? 1 : 0,
            transition: "transform 0.4s cubic-bezier(0.16,1,0.3,1), opacity 0.4s ease",
          }}
        >
          {grade}
        </div>
      </div>
    </div>
  );
}
