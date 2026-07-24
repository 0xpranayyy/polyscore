import { NextResponse } from "next/server";
import { withApi } from "@/lib/api";
import { db } from "@/lib/db";
import { hashApiKey } from "@/lib/ratelimit";

/**
 * Ownership model: possession of the raw key IS the proof of ownership —
 * there's no account system, so "you have the key" is the only claim we can
 * verify. Same header used for normal API calls (`x-api-key`), just against
 * a lookup/revoke endpoint instead of a scored wallet.
 */
async function findByRawKey(req: Request) {
  const raw = req.headers.get("x-api-key");
  if (!raw) return { error: "Missing x-api-key header" as const, key: null };
  const key = await db.apiKey.findUnique({ where: { keyHash: hashApiKey(raw) } });
  if (!key) return { error: "No key matches that value" as const, key: null };
  return { error: null, key };
}

export async function GET(req: Request) {
  return withApi(req, "/api/v1/keys/manage", async () => {
    const { error, key } = await findByRawKey(req);
    if (error || !key) {
      return NextResponse.json({ error: error ?? "Not found" }, { status: 404 });
    }
    return NextResponse.json({
      label: key.label,
      email: key.email,
      tier: key.tier,
      createdAt: key.createdAt,
      lastUsedAt: key.lastUsedAt,
      revoked: key.revokedAt !== null,
      revokedAt: key.revokedAt,
    });
  });
}

export async function DELETE(req: Request) {
  return withApi(req, "/api/v1/keys/manage", async () => {
    const { error, key } = await findByRawKey(req);
    if (error || !key) {
      return NextResponse.json({ error: error ?? "Not found" }, { status: 404 });
    }
    if (key.revokedAt) {
      return NextResponse.json({ revoked: true, revokedAt: key.revokedAt });
    }
    const updated = await db.apiKey.update({
      where: { id: key.id },
      data: { revokedAt: new Date() },
    });
    return NextResponse.json({ revoked: true, revokedAt: updated.revokedAt });
  });
}
