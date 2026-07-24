import { NextResponse } from "next/server";
import { withApi } from "@/lib/api";
import { isAddress } from "@/lib/polymarket";
import { getWalletProfile } from "@/lib/profile";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ walletA: string; walletB: string }> }
) {
  const { walletA, walletB } = await params;
  return withApi(req, "/api/v1/compare/[a]/[b]", async () => {
    if (!isAddress(walletA) || !isAddress(walletB)) {
      return NextResponse.json({ error: "Invalid wallet address" }, { status: 400 });
    }
    try {
      const [a, b] = await Promise.all([
        getWalletProfile(walletA),
        getWalletProfile(walletB),
      ]);
      const strip = (p: typeof a) => ({
        ...p.summary,
        components: p.components,
        metrics: p.metrics,
      });
      return NextResponse.json({
        walletA: strip(a),
        walletB: strip(b),
        verdict:
          a.summary.score === b.summary.score
            ? "tie"
            : a.summary.score > b.summary.score
              ? walletA
              : walletB,
      });
    } catch (err) {
      return NextResponse.json(
        { error: "Upstream data fetch failed", detail: String(err) },
        { status: 502 }
      );
    }
  });
}
