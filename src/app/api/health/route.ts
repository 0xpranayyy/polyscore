import { NextResponse } from "next/server";
import { getHealth } from "@/lib/health";

// Intentionally bypasses rate limiting and request logging — orchestrators
// and uptime monitors need this to always respond, not compete for quota.
export async function GET() {
  const health = await getHealth();
  return NextResponse.json(health, { status: health.ok ? 200 : 503 });
}
