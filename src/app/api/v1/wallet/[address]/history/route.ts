import { walletResponse } from "@/lib/api";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params;
  return walletResponse(req, "/api/v1/wallet/[address]/history", address, (p) => ({
    address: p.summary.address,
    timeline: p.timeline,
    computedAt: p.computedAt,
  }));
}
