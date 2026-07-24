import { walletResponse } from "@/lib/api";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params;
  return walletResponse(req, "/api/v1/wallet/[address]/metrics", address, (p) => ({
    address: p.summary.address,
    metrics: p.metrics,
    computedAt: p.computedAt,
  }));
}
