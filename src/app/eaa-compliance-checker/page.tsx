import type { Metadata } from "next";
import Link from "next/link";
import { ScannerWidget } from "@/components/ScannerWidget";
import { ExtensionCtaBanner } from "@/components/ExtensionCtaBanner";
import { FaqSection, JsonLd, faqJsonLd, type FaqItem } from "@/components/FaqSection";

export const metadata: Metadata = {
  title: "European Accessibility Act (EAA) Website Checker",
  description:
    "Free automated WCAG accessibility check to help find common code issues on websites covered by the European Accessibility Act (Directive (EU) 2019/882), which has applied since 28 June 2025.",
  alternates: { canonical: "/eaa-compliance-checker" },
};

const faqs: FaqItem[] = [
  {
    question: "When did the European Accessibility Act start to apply?",
    answer:
      "The European Accessibility Act, Directive (EU) 2019/882, applies from 28 June 2025 to the products and services it covers, including e-commerce, consumer banking, e-books, and certain transport and electronic communications services.",
  },
  {
    question: "Which technical standard is used for EAA websites?",
    answer:
      "The harmonised European standard EN 301 549 sets accessibility requirements for ICT, including websites and mobile apps, and incorporates the Web Content Accessibility Guidelines. WCAG 2.1 Level AA is the commonly referenced baseline. Meeting WCAG does not by itself settle every EAA obligation, which can also cover information, support services, and documentation.",
  },
  {
    question: "Are small businesses exempt from the EAA?",
    answer:
      "The EAA does not apply to microenterprises providing services. A microenterprise is generally defined as an enterprise with fewer than 10 employees and an annual turnover or balance sheet total of no more than EUR 2 million. Check the rules as implemented in the relevant EU country.",
  },
  {
    question: "Does a WCAGBeacon scan prove EAA compliance?",
    answer:
      "No. Automated checks find common WCAG code defects such as missing labels, missing alt text, and structural issues. They do not replace a full manual audit with assistive technology, and they are not legal advice or a compliance certification.",
  },
  {
    question: "Why monitor a site after fixing issues?",
    answer:
      "Content updates, redesigns, and third-party scripts can reintroduce accessibility issues. Scheduled WCAGBeacon scans compare each run with the previous one so new and resolved issues are visible over time.",
  },
];

export default function EaaCheckerPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
      <JsonLd data={faqJsonLd(faqs)} />

      <div className="max-w-3xl">
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800 border border-indigo-200">
          Directive (EU) 2019/882 &bull; Applies since 28 June 2025
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
          European Accessibility Act (EAA) Website Checker
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Run a free automated WCAG scan on any public URL to find common code-level accessibility issues on
          websites and online services covered by the European Accessibility Act.
        </p>
      </div>

      <ScannerWidget />

      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 text-sm leading-relaxed text-slate-700">
        <h2 className="text-lg font-bold text-slate-900">What the European Accessibility Act requires</h2>
        <p>
          The European Accessibility Act (Directive (EU) 2019/882) sets common accessibility requirements for
          certain products and services sold in the EU. It has applied since 28 June 2025. Covered services
          include e-commerce, consumer banking services, e-books, and parts of passenger transport and electronic
          communications services, including their websites and mobile apps.
        </p>
        <p>
          For websites and apps, the harmonised standard EN 301 549 is the usual reference, and it incorporates
          the Web Content Accessibility Guidelines. WCAG 2.1 Level AA is the commonly cited baseline. Some
          content is outside the scope, such as websites that are archives of content not updated or edited after
          28 June 2025, and the Act does not apply to microenterprises providing services.
        </p>
        <p>
          WCAGBeacon checks pages against automated WCAG 2.2 A/AA axe-core rules, which include the WCAG 2.1
          criteria. Use the results to find and fix issues in your own code, then keep monitoring so regressions
          are caught after deploys.
        </p>
        <p className="text-xs text-slate-500">
          Disclaimer: Automated checks find common code defects and do not replace a full manual accessibility
          audit. WCAGBeacon does not provide legal advice or certify compliance with the European Accessibility
          Act.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Find issues in your code</h2>
          <p className="mt-1 text-sm text-slate-600">
            Each violation lists the affected CSS selector, an HTML snippet, and a plain-English fix, so developers
            can correct the source markup.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Check color contrast</h2>
          <p className="mt-1 text-sm text-slate-600">
            Test individual color pairs with the{" "}
            <Link href="/contrast-checker" className="font-semibold text-indigo-700 underline hover:text-indigo-900">
              color contrast checker
            </Link>
            , or check computed contrast across a rendered page with the Chrome extension.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Track changes over time</h2>
          <p className="mt-1 text-sm text-slate-600">
            Scheduled monitoring shows new versus resolved issues across multiple sites, with printable reports you
            can share with clients or stakeholders.
          </p>
        </div>
      </section>

      <ExtensionCtaBanner />

      <FaqSection items={faqs} />
    </div>
  );
}
