import { walletResponse } from "@/lib/api";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params;
  return walletResponse(req, "/api/v1/wallet/[address]/reputation", address, (p) => ({
    address: p.summary.address,
    score: p.summary.score,
    grade: p.summary.grade,
    rawGrade: p.summary.rawGrade,
    confidence: p.summary.confidence,
    integrityFlags: p.summary.integrityFlags,
    traderDna: p.summary.traderDna,
    components: p.components,
    computedAt: p.computedAt,
  }));
}
