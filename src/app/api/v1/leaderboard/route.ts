import { NextResponse } from "next/server";
import { withApi } from "@/lib/api";
import { fetchLeaderboard } from "@/lib/polymarket";

export async function GET(req: Request) {
  return withApi(req, "/api/v1/leaderboard", async () => {
    try {
      const entries = await fetchLeaderboard(12);
      return NextResponse.json(
        entries.map((e) => ({
          rank: Number(e.rank),
          address: e.proxyWallet,
          userName: e.userName?.startsWith("0x") ? null : e.userName,
          volume: e.vol,
          pnl: e.pnl,
        }))
      );
    } catch (err) {
      return NextResponse.json(
        { error: "Upstream data fetch failed", detail: String(err) },
        { status: 502 }
      );
    }
  });
}
