import type { Metadata } from "next";
import Link from "next/link";
import { ScannerWidget } from "@/components/ScannerWidget";
import { ExtensionCtaBanner } from "@/components/ExtensionCtaBanner";
import { FaqSection, JsonLd, faqJsonLd, type FaqItem } from "@/components/FaqSection";

export const metadata: Metadata = {
  title: "WCAGBeacon vs UserWay: Code Scanning & Agency Reports vs Overlay Widget",
  description:
    "A factual comparison of WCAGBeacon's code-level WCAG scanning, regression monitoring, and white-label agency reports with UserWay's accessibility widget approach and traffic-based pricing.",
  alternates: { canonical: "/vs/userway" },
};

const faqs: FaqItem[] = [
  {
    question: "How is WCAGBeacon different from UserWay?",
    answer:
      "UserWay's plans center on its Accessibility Widget, which adds user-facing adjustments and automated remediation to a site. WCAGBeacon does not add a widget. It scans page code with axe-core, reports issues with selectors and fix guidance, and monitors sites on a schedule so regressions are caught.",
  },
  {
    question: "Does WCAGBeacon offer white-label reports for agencies?",
    answer:
      "Yes. The Agency plan ($79/month, up to 25 sites) and Agency Plus plan ($149/month, up to 100 sites) include white-label reports with your agency name, plus printable PDF-ready client reports.",
  },
  {
    question: "How does pricing compare?",
    answer:
      "WCAGBeacon plans are flat and based on the number of monitored sites: Free for 1 site, $29/month for 5, $79/month for 25, and $149/month for 100. UserWay's published widget pricing is tiered by site traffic; for example, its Pro Widget Small plan for up to 100k page views is listed at $490 per year billed annually.",
  },
  {
    question: "Does UserWay say its widget guarantees compliance?",
    answer:
      "No. UserWay's pricing page states that the Widget helps address accessibility requirements but does not by itself guarantee conformance with WCAG, Section 508, EN 301 549, or any other standard or law.",
  },
];

const rows: { feature: string; beacon: string; other: string }[] = [
  {
    feature: "Approach",
    beacon: "Code-level WCAG scanning with axe-core; issues are fixed in your source code",
    other: "Accessibility Widget with user personalization tools and automated remediation",
  },
  {
    feature: "Issue detail",
    beacon: "Impact level, affected CSS selector, HTML snippet, and plain-English fix for each violation",
    other: "Scanning and monitoring included with widget plans, with page limits by tier",
  },
  {
    feature: "Monitoring scope",
    beacon: "Scheduled multi-site monitoring: 5, 25, or 100 sites depending on plan",
    other: "Monitoring for up to 10 pages (Pro), 50 pages (Pro Plus), or 1,000 pages (Ultimate), per UserWay's pricing page",
  },
  {
    feature: "Regression diffs",
    beacon: "New vs. resolved issue tracking between scans",
    other: "See UserWay for current monitoring details",
  },
  {
    feature: "Agency reports",
    beacon: "Printable client reports; white-label reports with your agency name on Agency plans",
    other: "Accessibility statement included with widget plans",
  },
  {
    feature: "Pricing basis",
    beacon: "Flat per plan by number of monitored sites: $0, $29, $79, or $149 per month",
    other: "Tiered by page views; Pro Widget Small (up to 100k page views) listed at $490/year billed annually",
  },
];

export default function VsUserwayPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
      <JsonLd data={faqJsonLd(faqs)} />

      <div className="max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">WCAGBeacon vs UserWay</h1>
        <p className="mt-3 text-lg text-slate-600">
          WCAGBeacon helps teams find and fix WCAG issues in their code and monitor sites for regressions, with
          white-label reports for agencies. UserWay&apos;s plans are built around its Accessibility Widget. Here is a
          factual comparison.
        </p>
      </div>

      <ScannerWidget />

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Side-by-side comparison</h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-900">
                <th scope="col" className="px-4 py-3 font-semibold">Feature</th>
                <th scope="col" className="px-4 py-3 font-semibold">WCAGBeacon</th>
                <th scope="col" className="px-4 py-3 font-semibold">UserWay</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.feature} className="border-b border-slate-100 align-top">
                  <th scope="row" className="px-4 py-3 font-semibold text-slate-900">{r.feature}</th>
                  <td className="px-4 py-3 text-slate-700">{r.beacon}</td>
                  <td className="px-4 py-3 text-slate-700">{r.other}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Competitor details are summarized from UserWay&apos;s public pricing page and may change. UserWay is a
          trademark of its owner. WCAGBeacon is not affiliated with UserWay.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Built for fixing code</h2>
          <p className="mt-1 text-sm text-slate-600">
            Reports point developers to the exact elements that fail automated WCAG checks, so remediation happens
            in the site itself.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">White-label client reports</h2>
          <p className="mt-1 text-sm text-slate-600">
            Agencies can share printable reports under their own name. Learn more on{" "}
            <Link href="/for/agencies" className="font-semibold text-indigo-700 underline hover:text-indigo-900">
              WCAGBeacon for agencies
            </Link>
            .
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Flat multi-site plans</h2>
          <p className="mt-1 text-sm text-slate-600">
            Pricing depends on how many sites you monitor, not on traffic. See{" "}
            <Link href="/pricing" className="font-semibold text-indigo-700 underline hover:text-indigo-900">
              pricing
            </Link>
            .
          </p>
        </div>
      </section>

      <ExtensionCtaBanner />

      <FaqSection items={faqs} />
    </div>
  );
}
