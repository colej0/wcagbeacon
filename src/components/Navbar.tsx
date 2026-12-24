import Link from "next/link";

export function Navbar() {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 rounded"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-700 text-sm font-extrabold text-white"
          >
            WB
          </span>
          <span>WCAGBeacon</span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-4 sm:gap-6 text-sm font-medium text-slate-700">
          <Link href="/wcag-checker" className="hover:text-indigo-700 hidden sm:inline">
            WCAG Checker
          </Link>
          <Link href="/for/agencies" className="hover:text-indigo-700 hidden md:inline">
            For Agencies
          </Link>
          <a
            href="https://chromewebstore.google.com/detail/wcagbeacon-%E2%80%94-accessibilit/jaicnikjaapmjkdcaccihjndklekmhml"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-indigo-800 hover:bg-indigo-100"
          >
            Add to Chrome
          </a>
          <Link href="/pricing" className="hover:text-indigo-700">
            Pricing
          </Link>
          <Link href="/dashboard" className="hover:text-indigo-700">
            Dashboard
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-800 hover:bg-slate-50"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-indigo-700 px-3.5 py-1.5 text-white hover:bg-indigo-800"
          >
            Start Free
          </Link>
        </nav>
      </div>
    </header>
  );
}
