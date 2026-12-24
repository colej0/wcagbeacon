import type { Metadata } from "next";
import { ScannerWidget } from "@/components/ScannerWidget";

export const metadata: Metadata = {
  title: "Free WCAG 2.2 Accessibility Checker",
  description:
    "Check any public webpage against WCAG 2.2 A and AA automated axe-core rules. Get a 0-100 health score, affected CSS selectors, and plain-English fix steps.",
};

export default function WcagCheckerPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
      <div className="max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
          Free WCAG 2.2 Accessibility Checker
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Test any URL against WCAG 2.2 Level A &amp; AA rules using open-source axe-core. See critical, serious, moderate, and minor violations grouped with exact HTML snippets and plain-English fixes.
        </p>
      </div>

      <ScannerWidget />

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Semantic Landmarks &amp; Headings</h2>
          <p className="mt-1 text-sm text-slate-600">
            Verifies document titles, language attributes, main landmarks, and logical heading order for screen reader navigation.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Forms, Links &amp; Alt Text</h2>
          <p className="mt-1 text-sm text-slate-600">
            Flags unlabeled form controls, empty links or buttons, and missing image alt attributes with exact CSS selectors.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Honest Coverage Disclosure</h2>
          <p className="mt-1 text-sm text-slate-600">
            Server scans analyze static HTML. Pair with the{" "}
            <a href="https://chromewebstore.google.com/detail/wcagbeacon-%E2%80%94-accessibilit/jaicnikjaapmjkdcaccihjndklekmhml" target="_blank" rel="noopener noreferrer" className="font-semibold text-indigo-700 underline hover:text-indigo-900">
              WCAGBeacon Chrome extension
            </a>{" "}
            for computed color contrast and JavaScript-rendered UI.
          </p>
        </div>
      </section>
    </div>
  );
}
