import { NextResponse } from "next/server";
import { withApi } from "@/lib/api";
import { db } from "@/lib/db";
import { generateApiKey, hashApiKey } from "@/lib/ratelimit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Self-serve API key issuance. No email verification or ownership proof —
 * this is a beta convenience, not an auth system. Good enough to move
 * callers from the 30 req/min anonymous tier to the 120 req/min free tier
 * and to let /admin attribute usage to a project. Do not treat a key as
 * identity-verified.
 */
export async function POST(req: Request) {
  return withApi(req, "/api/v1/keys", async () => {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { email, label } = (body ?? {}) as { email?: string; label?: string };
    if (typeof email !== "string" || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "A valid `email` is required" }, { status: 400 });
    }

    const raw = generateApiKey();
    const key = await db.apiKey.create({
      data: {
        keyHash: hashApiKey(raw),
        email: email.trim().toLowerCase(),
        label:
          typeof label === "string" && label.trim()
            ? label.trim().slice(0, 80)
            : "Untitled project",
        tier: "free",
      },
    });

    return NextResponse.json(
      {
        apiKey: raw,
        tier: key.tier,
        limitPerMinute: 120,
        createdAt: key.createdAt,
        warning:
          "This key is shown once and is not recoverable — store it now. Send it as the `x-api-key` header.",
      },
      { status: 201 }
    );
  });
}
