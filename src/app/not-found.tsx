import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";

export default function NotFound() {
  return (
    <div className="container-site flex flex-col items-center py-32 text-center">
      <p className="font-mono text-sm text-muted">404</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        This page has no reputation here
      </h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-ink-2">
        The page you&apos;re looking for doesn&apos;t exist. If you were
        looking for a wallet, paste its address below.
      </p>
      <div className="mt-8 flex w-full max-w-xl justify-center">
        <SearchBox large />
      </div>
      <Link href="/" className="btn-ghost mt-6">
        Back to home
      </Link>
    </div>
  );
}
