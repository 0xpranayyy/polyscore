import type { PortfolioHealth, RiskGrade, RiskLevel } from "./types";

export const shortAddr = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

export const fmtUsd = (v: number) =>
  `${v < 0 ? "-" : ""}$${Math.abs(v).toLocaleString("en-US", {
    maximumFractionDigits: Math.abs(v) >= 1000 ? 0 : 2,
  })}`;

export const fmtPct = (v: number | null, digits = 1) =>
  v === null ? "—" : `${(v * 100).toFixed(digits)}%`;

export const fmtNum = (v: number | null, digits = 2) =>
  v === null ? "—" : v.toFixed(digits);

/** Human duration from fractional years: "3.2 years", "5 months", "16 days". */
export function fmtYears(years: number): string {
  if (years >= 1) return `${years.toFixed(1)} years`;
  const months = Math.floor(years * 12);
  if (months >= 2) return `${months} months`;
  return `${Math.max(1, Math.round(years * 365.25))} days`;
}

export function gradeColor(grade: RiskGrade): string {
  if (grade === "AAA" || grade === "AA" || grade === "A")
    return "var(--color-good)";
  if (grade === "BBB" || grade === "BB") return "var(--color-warning)";
  if (grade === "B" || grade === "CCC") return "var(--color-serious)";
  return "var(--color-critical)";
}

export function healthColor(h: PortfolioHealth): string {
  if (h === "Excellent") return "var(--color-good)";
  if (h === "Good") return "var(--color-good)";
  if (h === "Average") return "var(--color-warning)";
  if (h === "Risky") return "var(--color-serious)";
  return "var(--color-critical)";
}

export function riskColor(r: RiskLevel): string {
  if (r === "Low") return "var(--color-good)";
  if (r === "Moderate") return "var(--color-warning)";
  if (r === "Elevated") return "var(--color-serious)";
  return "var(--color-critical)";
}
