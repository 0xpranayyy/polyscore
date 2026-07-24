import { walletResponse } from "@/lib/api";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params;
  return walletResponse(req, "/api/v1/wallet/[address]", address, (p) => ({
    ...p.summary,
    components: p.components,
    dataPoints: p.dataPoints,
    computedAt: p.computedAt,
  }));
}
