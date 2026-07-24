import { walletResponse } from "@/lib/api";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params;
  return walletResponse(req, "/api/v1/wallet/[address]/risk", address, (p) => ({
    address: p.summary.address,
    riskLevel: p.summary.riskLevel,
    portfolioHealth: p.summary.portfolioHealth,
    confidence: p.summary.confidence,
    integrityFlags: p.summary.integrityFlags,
    maxDrawdown: p.metrics.maxDrawdown,
    volatility: p.metrics.volatility,
    positionConcentration: p.metrics.positionConcentration,
    recoveryScore: p.metrics.recoveryScore,
    riskComponents: p.components.filter((c) =>
      ["riskMgmt", "drawdown", "diversification"].includes(c.key)
    ),
    computedAt: p.computedAt,
  }));
}
