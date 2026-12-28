import type { Metadata } from "next";
import Link from "next/link";
import { ScannerWidget } from "@/components/ScannerWidget";
import { ExtensionCtaBanner } from "@/components/ExtensionCtaBanner";
import { FaqSection, JsonLd, faqJsonLd, type FaqItem } from "@/components/FaqSection";

export const metadata: Metadata = {
  title: "WCAGBeacon vs accessiBe: Code-Level Scanning vs Overlay Widget",
  description:
    "A factual comparison of WCAGBeacon's code-level WCAG scanning and regression monitoring with accessiBe's accessWidget overlay, including the FTC's 2025 order and how each is priced.",
  alternates: { canonical: "/vs/accessibe" },
};

const faqs: FaqItem[] = [
  {
    question: "What did the FTC order against accessiBe involve?",
    answer:
      "In January 2025 the FTC alleged that accessiBe marketed accessWidget as able to make any website WCAG compliant, and that those claims were false, misleading, or unsubstantiated. The FTC approved a final order in April 2025 requiring accessiBe to pay $1 million. The order bars claims that its automated products can make a website WCAG compliant, or keep it compliant, without supporting evidence.",
  },
  {
    question: "Does WCAGBeacon fix accessibility issues automatically?",
    answer:
      "No. WCAGBeacon scans pages with open-source axe-core and reports each issue with its CSS selector, HTML snippet, and a plain-English fix. Your team or developer makes the changes in the source code, and later scans show whether the issue was resolved.",
  },
  {
    question: "How is WCAGBeacon priced compared with accessiBe?",
    answer:
      "WCAGBeacon charges a flat price per plan based on the number of monitored sites: Free for 1 site, Starter at $29/month for 5 sites, Agency at $79/month for 25 sites with white-label reports, and Agency Plus at $149/month for 100 sites. accessiBe's published accessWidget pricing is tiered by a domain's monthly visits, starting at $59/month for up to 5,000 visits.",
  },
  {
    question: "Can an automated scan guarantee compliance?",
    answer:
      "No automated tool can guarantee legal compliance. Automated checks find many common WCAG code issues, but a full evaluation also needs manual testing, including keyboard and screen reader testing.",
  },
];

const rows: { feature: string; beacon: string; other: string }[] = [
  {
    feature: "Approach",
    beacon: "Scans your page code with axe-core and reports issues to fix at the source",
    other: "accessWidget is a JavaScript overlay added to the site that applies automated adjustments",
  },
  {
    feature: "What you get",
    beacon: "Violations grouped by impact, with CSS selectors, HTML snippets, and fix guidance",
    other: "Automated adjustments, an on-site accessibility widget, and accessibility reports",
  },
  {
    feature: "Regression tracking",
    beacon: "Scheduled scans with new vs. resolved issue tracking between runs",
    other: "Ongoing automated scan and fixes, per accessiBe's pricing page",
  },
  {
    feature: "Agency reporting",
    beacon: "Printable client reports; white-label reports on Agency and Agency Plus",
    other: "Multi-account and user management on higher tiers",
  },
  {
    feature: "Pricing basis",
    beacon: "Flat per plan by number of monitored sites: $0, $29, $79, or $149 per month",
    other: "Tiered by monthly visits to the domain: from $59/month (Micro) to $479/month (Scale), per accessiBe's pricing page",
  },
  {
    feature: "Free option",
    beacon: "Free no-login scans, 1 monitored site, and a free Chrome extension",
    other: "See accessiBe's site for current trial offers",
  },
];

export default function VsAccessibePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
      <JsonLd data={faqJsonLd(faqs)} />

      <div className="max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">WCAGBeacon vs accessiBe</h1>
        <p className="mt-3 text-lg text-slate-600">
          WCAGBeacon finds WCAG issues in your actual page code and monitors sites for regressions. accessiBe&apos;s
          accessWidget is a JavaScript overlay that applies automated adjustments on top of a site. Here is how
          the two approaches compare.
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
                <th scope="col" className="px-4 py-3 font-semibold">accessiBe (accessWidget)</th>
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
          Competitor details are summarized from accessiBe&apos;s public pricing page and may change. accessiBe and
          accessWidget are trademarks of their owner. WCAGBeacon is not affiliated with accessiBe.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 text-sm leading-relaxed text-slate-700">
        <h2 className="text-lg font-bold text-slate-900">The FTC&apos;s 2025 accessiBe order</h2>
        <p>
          In January 2025, the U.S. Federal Trade Commission alleged that accessiBe marketed accessWidget as an
          automated, AI-powered plugin that could make any website compliant with WCAG, and that these claims were
          false, misleading, or unsubstantiated. The FTC approved a final order in April 2025 that required
          accessiBe to pay $1 million and bars claims that its automated products can make a website WCAG
          compliant, or keep it compliant over time, unless the claims are supported by evidence.
        </p>
        <p>
          WCAGBeacon does not claim to make a site compliant automatically. It reports detectable issues so they
          can be fixed in code, and it tracks whether those issues come back.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Fix the source</h2>
          <p className="mt-1 text-sm text-slate-600">
            Issues are tied to specific elements in your HTML, so fixes persist for every visitor instead of
            depending on a script running in the browser.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Flat pricing for agencies</h2>
          <p className="mt-1 text-sm text-slate-600">
            Plans are priced by the number of monitored sites, not by traffic. See{" "}
            <Link href="/pricing" className="font-semibold text-indigo-700 underline hover:text-indigo-900">pricing</Link>{" "}
            and{" "}
            <Link href="/for/agencies" className="font-semibold text-indigo-700 underline hover:text-indigo-900">WCAGBeacon for agencies</Link>.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Rendered checks</h2>
          <p className="mt-1 text-sm text-slate-600">
            The free Chrome extension runs axe-core in your live tab, including computed color contrast, which
            static server scans cannot evaluate.
          </p>
        </div>
      </section>

      <ExtensionCtaBanner />

      <FaqSection items={faqs} />
    </div>
  );
}
