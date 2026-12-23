import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "WCAG Monitoring & White-Label Reports for Web Agencies",
  description:
    "Monitor 5, 25, or 100 client sites at flat-rate pricing with regression diffs and white-label printable accessibility reports.",
};

export default function AgenciesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 space-y-12">
      <div className="max-w-3xl">
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800 border border-indigo-200">
          For Web Agencies &amp; Freelancers
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
          Flat-rate accessibility monitoring &amp; white-label client reports
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Add recurring accessibility monitoring to your client care plans without per-page metering surprises or enterprise contracts.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/signup"
            className="rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Start Free (1 Site)
          </Link>
          <Link
            href="/pricing"
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Compare Agency Plans
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Flat Per-Tier Pricing</h2>
          <p className="mt-2 text-sm text-slate-600">
            Monitor up to 5 sites on Starter ($29/mo), 25 sites on Agency ($79/mo), or 100 sites on Agency Plus ($149/mo).
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Regression Diff Tracking</h2>
          <p className="mt-2 text-sm text-slate-600">
            See exactly which issues are newly introduced versus resolved after a client CMS update or theme deploy.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">White-Label Client Reports</h2>
          <p className="mt-2 text-sm text-slate-600">
            Put your agency name at the top of shareable, print-to-PDF reports on Agency and Agency Plus plans.
          </p>
        </div>
      </div>
    </div>
  );
}
