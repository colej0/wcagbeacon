import type { Metadata } from "next";
import { ScannerWidget } from "@/components/ScannerWidget";

export const metadata: Metadata = {
  title: "Free ADA Website Compliance Checker",
  description:
    "Run an automated WCAG 2.2 accessibility audit to find common ADA Title II & III website issues without discredited overlay widgets.",
};

export default function AdaCheckerPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
      <div className="max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
          ADA Website Accessibility Checker
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Identify code-level WCAG 2.2 A/AA accessibility barriers in your actual HTML instead of relying on overlay widgets. Fix real markup issues and track regressions over time.
        </p>
      </div>

      <ScannerWidget />

      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 text-sm text-slate-700">
        <h2 className="text-lg font-bold text-slate-900">Why &ldquo;find and fix&rdquo; beats accessibility overlays</h2>
        <p>
          Overlay widgets claim one-line compliance, yet automated widgets cannot fix broken form labels, invalid ARIA roles, or missing structural semantics at the source. WCAGBeacon helps your team locate concrete WCAG 2.2 issues in code and monitor pages so regressions do not slip back in after deploys.
        </p>
        <p className="text-xs text-slate-500">
          Disclaimer: Automated testing detects common WCAG 2.2 issues and supports remediation workflows, but does not constitute legal advice or legal ADA certification.
        </p>
      </section>
    </div>
  );
}
