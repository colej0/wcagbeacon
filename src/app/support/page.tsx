import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Support",
  description: "Get help with WCAGBeacon web scanning, site monitoring, billing, and the Chrome extension.",
};

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">WCAGBeacon Support</h1>
      <p className="text-base text-slate-600">
        Need help with site monitoring, white-label reports, Stripe billing, or the WCAGBeacon Chrome extension?
      </p>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Contact Support</h2>
        <p className="text-sm text-slate-700">
          Email us directly at{" "}
          <a href="mailto:linewire@mail.grokbot.com" className="font-semibold text-indigo-700 underline">
            linewire@mail.grokbot.com
          </a>
          . Please include your account email and the URL you are scanning if reporting an issue.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Why did a server scan say &ldquo;Blocked / Couldn&apos;t Scan&rdquo;?</h2>
        <p className="text-sm text-slate-700">
          Some websites use web application firewalls or bot-protection rules that return HTTP 403, 429, or 503 to automated server fetches. WCAGBeacon reports these honestly instead of showing a misleading 100/100 score. Use the WCAGBeacon Chrome extension to run a full rendered browser scan on those pages directly inside Chrome.
        </p>
        <p className="text-sm">
          <Link href="/" className="font-semibold text-indigo-700 underline">
            Return to the free scanner &rarr;
          </Link>
        </p>
      </div>
    </div>
  );
}
