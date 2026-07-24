import Link from "next/link";
import { Wordmark } from "./Logo";

const COLUMNS: Array<{ title: string; links: Array<[string, string]> }> = [
  {
    title: "Product",
    links: [
      ["Wallet Passport", "/#passport"],
      ["Scoring Model", "/#scoring"],
      ["Leaderboard", "/leaderboard"],
      ["Compare Wallets", "/compare"],
    ],
  },
  {
    title: "Developers",
    links: [
      ["API Documentation", "/docs"],
      ["REST Endpoints", "/docs#endpoints"],
      ["Rate Limits", "/docs#limits"],
      ["Manage API Key", "/keys"],
      ["Data Sources", "/docs#data"],
    ],
  },
  {
    title: "Company",
    links: [
      ["Terms of Service", "/terms"],
      ["Privacy Policy", "/privacy"],
      ["Methodology", "/#scoring"],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer
      className="border-t border-hairline"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="container-site grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted">
            Credit infrastructure for prediction markets. Financial identity,
            computed from real trading behavior.
          </p>
          <Link
            href="/status"
            className="mt-6 flex w-fit items-center gap-2 text-xs text-muted transition-colors hover:text-ink-2"
          >
            <span className="animate-pulse-ring inline-block h-1.5 w-1.5 rounded-full bg-good-text" />
            View system status
          </Link>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
              {col.title}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-sm text-ink-2 transition-colors hover:text-ink"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-hairline">
        <div className="container-site flex flex-col gap-2 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} PolyScore. All rights reserved.</p>
          <p>
            Scores are computed from public Polymarket data and are not
            financial advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
