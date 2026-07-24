import { walletResponse } from "@/lib/api";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params;
  return walletResponse(req, "/api/v1/wallet/[address]/portfolio", address, (p) => ({
    address: p.summary.address,
    portfolioValue: p.summary.portfolioValue,
    portfolioHealth: p.summary.portfolioHealth,
    totalPnl: p.summary.totalPnl,
    roi: p.summary.roi,
    categories: p.categories,
    openPositions: p.openPositions,
    computedAt: p.computedAt,
  }));
}
