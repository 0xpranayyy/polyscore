import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for PolyScore.",
};

const SECTIONS: Array<[string, string[]]> = [
  [
    "1. The short version",
    [
      "PolyScore analyzes public blockchain data. We don't require accounts, we don't collect names or emails, and we don't sell data. The wallet addresses you look up are public information on Polygon and Polymarket.",
    ],
  ],
  [
    "2. Data we process",
    [
      "Public on-chain and Polymarket data: wallet addresses, trades, positions, and market outcomes — all publicly available before we touch it. We aggregate this into scores and metrics.",
      "Operational data: standard server logs (IP address, user agent, requested URLs) kept for security and abuse prevention, and short-lived caches of computed profiles (five minutes).",
    ],
  ],
  [
    "3. What we don't do",
    [
      "We don't use advertising trackers or third-party analytics cookies. We don't build profiles of visitors. We don't link wallet addresses to real-world identities, and we don't attempt de-anonymization.",
    ],
  ],
  [
    "4. Cookies",
    [
      "The site works without cookies. Any cookies present are strictly functional (for example, framework session handling) — there is no consent-nagging because there is nothing to consent to.",
    ],
  ],
  [
    "5. Data about your wallet",
    [
      "If a wallet you control appears on PolyScore, that is because its trading activity is public. Scores are recomputed from public data on demand and are not stored permanently. We cannot \"delete\" public blockchain history, but nothing about your wallet is held by us beyond short-lived caches and logs.",
    ],
  ],
  [
    "6. Third-party services",
    [
      "We fetch data from Polymarket's public APIs. Your requests to our site are not forwarded to Polymarket; our servers make those requests independently.",
    ],
  ],
  [
    "7. Changes and contact",
    [
      "We'll update this policy as the service evolves; material changes will be noted on this page. Questions: privacy@mypolyscore.xyz.",
    ],
  ],
];

export default function PrivacyPage() {
  return (
    <div className="container-site max-w-3xl py-16 sm:py-20">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-sm text-muted">Last updated: July 16, 2026</p>
      <div className="mt-10 space-y-10">
        {SECTIONS.map(([title, paras]) => (
          <section key={title}>
            <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
            {paras.map((p, i) => (
              <p key={i} className="mt-3 text-sm leading-7 text-ink-2">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
      <p className="mt-12 border-t border-hairline pt-6 text-sm text-muted">
        See also our{" "}
        <Link href="/terms" className="text-accent hover:underline">
          Terms of Service
        </Link>
        .
      </p>
    </div>
  );
}
