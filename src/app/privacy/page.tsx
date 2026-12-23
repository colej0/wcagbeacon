import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "WCAGBeacon privacy policy for the web application and Chrome extension.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">Privacy Policy</h1>
      <p className="text-sm text-slate-500">Last updated: December 23, 2026</p>

      <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900">1. Information We Collect</h2>
        <p>
          When you create a WCAGBeacon account, we collect your email address, hashed password, optional agency name, and the website URLs you choose to monitor. When you run a scan on our web app, we fetch the publicly accessible HTML of the URL you submit and store the resulting accessibility scan summary.
        </p>
      </section>

      <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900">2. Chrome Extension Data Handling</h2>
        <p>
          The WCAGBeacon Chrome extension runs locally inside your browser using a bundled copy of open-source axe-core. It requests only <code>activeTab</code> and <code>scripting</code> permissions when you click to scan the current tab. It does not read your browsing history, run in the background, or transmit page DOM contents to our servers unless you explicitly click a link to open a URL in the WCAGBeacon web app.
        </p>
      </section>

      <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900">3. Payments</h2>
        <p>
          Paid subscriptions are processed by Stripe. WCAGBeacon does not store full credit card numbers on its servers.
        </p>
      </section>

      <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900">4. Contact &amp; Deletion Requests</h2>
        <p>
          To request data export or account deletion, email{" "}
          <a href="mailto:linewire@mail.grokbot.com" className="font-semibold text-indigo-700 underline">
            linewire@mail.grokbot.com
          </a>
          .
        </p>
      </section>
    </div>
  );
}
