"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "./Logo";

const LINKS = [
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/compare", label: "Compare" },
  { href: "/docs", label: "API Docs" },
];

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const close = () => setOpen(false);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled || open
          ? "border-hairline bg-page/85 backdrop-blur-xl"
          : "border-transparent bg-transparent"
      }`}
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="container-site flex h-16 items-center justify-between">
        <Link
          href="/"
          aria-label="PolyScore home"
          className="group shrink-0 tap-scale"
        >
          <span className="inline-block transition-transform duration-300 group-hover:rotate-[18deg]">
            <Wordmark />
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {LINKS.map((l) => {
            const active = pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative rounded-lg px-3 py-1.5 text-sm transition-colors duration-200 ${
                  active
                    ? "bg-surface-2 text-ink"
                    : "text-ink-2 hover:bg-surface hover:text-ink"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/#score" className="btn-primary tap-scale !px-4 !py-2 text-sm">
            Score a wallet
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Toggle menu"
          className="tap-scale flex h-9 w-9 items-center justify-center rounded-lg border border-hairline text-ink-2 transition-colors hover:border-hairline-2 md:hidden"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3 3l10 10M13 3L3 13"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{
                transition: "opacity 0.2s ease, transform 0.2s ease",
                opacity: open ? 1 : 0,
                transform: open ? "rotate(0deg)" : "rotate(-45deg)",
              }}
            />
            <path
              d="M2 4.5h12M2 8h12M2 11.5h12"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{
                transition: "opacity 0.2s ease, transform 0.2s ease",
                opacity: open ? 0 : 1,
                transform: open ? "rotate(45deg)" : "rotate(0deg)",
              }}
            />
          </svg>
        </button>
      </div>

      <nav
        aria-label="Mobile"
        className="overflow-hidden border-hairline bg-page/95 backdrop-blur-xl transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden"
        style={{
          display: "grid",
          gridTemplateRows: open ? "1fr" : "0fr",
          borderTopWidth: open ? 1 : 0,
        }}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className="space-y-1 px-6 py-4">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={close}
                  className="block rounded-lg px-3 py-2.5 text-sm text-ink-2 transition-colors hover:bg-surface hover:text-ink"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <Link href="/#score" onClick={close} className="btn-primary tap-scale w-full">
                Score a wallet
              </Link>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
