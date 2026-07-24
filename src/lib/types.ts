// Raw Polymarket data-api shapes (fields we consume)

export interface PmPosition {
  proxyWallet: string;
  asset: string;
  conditionId: string;
  size: number;
  avgPrice: number;
  initialValue: number;
  currentValue: number;
  cashPnl: number;
  percentPnl: number;
  totalBought: number;
  realizedPnl: number;
  percentRealizedPnl: number;
  curPrice: number;
  redeemable: boolean;
  title: string;
  slug: string;
  icon?: string;
  eventSlug: string;
  outcome: string;
  outcomeIndex: number;
  endDate?: string;
}

export type PmActivityType =
  | "TRADE"
  | "SPLIT"
  | "MERGE"
  | "REDEEM"
  | "REWARD"
  | "CONVERSION";

export interface PmActivity {
  proxyWallet: string;
  timestamp: number; // unix seconds
  conditionId: string;
  type: PmActivityType;
  size: number;
  usdcSize: number;
  price: number;
  side?: "BUY" | "SELL";
  title?: string;
  slug?: string;
  eventSlug?: string;
  outcome?: string;
  outcomeIndex?: number;
  name?: string;
  pseudonym?: string;
}

export interface PmLeaderboardEntry {
  rank: string;
  proxyWallet: string;
  userName: string;
  vol: number;
  pnl: number;
  profileImage?: string;
}

// Computed domain shapes

export interface ScoreComponent {
  key: string;
  label: string;
  weight: number; // fraction of total, sums to 1
  score: number; // 0-100
  detail: string;
}

export type RiskGrade = "AAA" | "AA" | "A" | "BBB" | "BB" | "B" | "CCC" | "D";
export type PortfolioHealth =
  | "Excellent"
  | "Good"
  | "Average"
  | "Risky"
  | "Critical";
export type RiskLevel = "Low" | "Moderate" | "Elevated" | "High";

export interface TimelinePoint {
  month: string; // e.g. "2026-03"
  label: string; // e.g. "Mar 2026"
  score: number;
}

export interface AdvancedMetrics {
  sharpeRatio: number | null;
  sortinoRatio: number | null;
  maxDrawdown: number; // fraction 0-1
  volatility: number | null; // monthly return std
  winRate: number | null; // resolved-market win fraction
  lossRate: number | null;
  profitConsistency: number; // 0-1 fraction of profitable months
  capitalEfficiency: number | null; // pnl / peak deployed capital
  avgHoldDays: number | null;
  tradeFrequency: number; // trades per active month
  positionConcentration: number; // HHI 0-1 of current exposure
  marketDiversity: number; // distinct categories traded
  successStreak: number; // best consecutive resolved wins
  currentStreak: number;
  recoveryScore: number | null; // 0-1, how fully drawdowns recovered
  behavioralConsistency: number; // 0-1, sizing regularity
  convictionScore: number | null; // avg entry distance from 0.5
  executionQuality: number | null; // 0-1 heuristic from entry pricing vs resolution
}

export interface CategoryExposure {
  category: string;
  trades: number;
  volume: number;
  share: number; // fraction of volume
}

export type IntegritySeverity = "info" | "caution" | "severe";

export interface IntegrityFlag {
  key: string;
  severity: IntegritySeverity;
  label: string;
  detail: string;
}

export type Confidence = "high" | "medium" | "low";

export interface WalletSummary {
  address: string;
  userName: string | null;
  score: number; // 300-950
  grade: RiskGrade;
  rawGrade: RiskGrade; // grade before any integrity cap was applied
  confidence: Confidence;
  integrityFlags: IntegrityFlag[];
  portfolioHealth: PortfolioHealth;
  riskLevel: RiskLevel;
  traderDna: string[];
  yearsActive: number;
  marketsTraded: number;
  predictionAccuracy: number | null; // 0-1
  maxDrawdown: number; // 0-1
  totalPnl: number;
  roi: number | null;
  totalVolume: number;
  portfolioValue: number;
  activeSince: string | null; // ISO date
  lastActive: string | null;
  tradeCount: number;
  summary: string;
}

export interface WalletProfile {
  summary: WalletSummary;
  components: ScoreComponent[];
  metrics: AdvancedMetrics;
  timeline: TimelinePoint[];
  categories: CategoryExposure[];
  openPositions: PmPosition[];
  dataPoints: { activityEvents: number; positions: number; truncated: boolean };
  computedAt: string;
}
