import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "WCAGBeacon terms of service and automated accessibility testing disclaimer.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">Terms of Service</h1>
      <p className="text-sm text-slate-500">Last updated: December 23, 2026</p>

      <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900">1. Service Scope &amp; No Legal Advice</h2>
        <p>
          WCAGBeacon provides automated accessibility scanning, regression monitoring, and reporting tools based on open-source axe-core rules. Automated scans identify common WCAG 2.2 code issues, but cannot test every accessibility requirement. WCAGBeacon does not provide legal advice, legal certification, or any warranty of compliance with the ADA, Section 508, or the European Accessibility Act (EAA).
        </p>
      </section>

      <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900">2. Acceptable Use</h2>
        <p>
          You may scan only publicly accessible websites you own, maintain, or are authorized to evaluate. Attempting to abuse the scanner to probe private networks, loopback addresses, or overload third-party servers is strictly prohibited.
        </p>
      </section>

      <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900">3. Billing &amp; Cancellation</h2>
        <p>
          Paid subscriptions renew automatically each billing period until canceled. You may cancel anytime and retain access through the end of the current billing period.
        </p>
      </section>

      <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900">4. Contact</h2>
        <p>
          Questions about these terms? Email{" "}
          <a href="mailto:linewire@mail.grokbot.com" className="font-semibold text-indigo-700 underline">
            linewire@mail.grokbot.com
          </a>
          .
        </p>
      </section>
    </div>
  );
}
