import type { Metadata } from "next";
import Link from "next/link";
import { ScannerWidget } from "@/components/ScannerWidget";
import { ExtensionCtaBanner } from "@/components/ExtensionCtaBanner";
import { FaqSection, JsonLd, faqJsonLd, type FaqItem } from "@/components/FaqSection";

export const metadata: Metadata = {
  title: "WCAGBeacon vs WAVE: Multi-Site Monitoring & Agency Reports",
  description:
    "WAVE by WebAIM is a respected free accessibility evaluation tool. See how WCAGBeacon complements single-page checks with scheduled multi-site monitoring, new vs. resolved issue tracking, and white-label agency reports.",
  alternates: { canonical: "/vs/wave" },
};

const faqs: FaqItem[] = [
  {
    question: "Is WAVE a good accessibility checker?",
    answer:
      "Yes. WAVE, from WebAIM, is a widely used and respected tool. Its online checker and browser extensions evaluate a page and present errors, alerts, and structural information in a way that supports human evaluation.",
  },
  {
    question: "How is WCAGBeacon different from WAVE?",
    answer:
      "The free WAVE tools focus on evaluating a page at a time. WCAGBeacon adds scheduled monitoring across multiple sites, compares each scan with the previous one to show new and resolved issues, and produces printable client reports, with white-label reports on Agency plans.",
  },
  {
    question: "Does WAVE offer multi-page testing?",
    answer:
      "Yes. WebAIM offers a WAVE API and testing engine for collecting data on many pages, and its site points users who need site-wide monitoring and reporting over time to Pope Tech, an enterprise system based on WAVE.",
  },
  {
    question: "Does WCAGBeacon have a browser extension?",
    answer:
      "Yes. The free WCAGBeacon Chrome extension runs axe-core inside your live browser tab for rendered checks, including computed color contrast.",
  },
];

const rows: { feature: string; beacon: string; other: string }[] = [
  {
    feature: "Best known for",
    beacon: "Scheduled multi-site monitoring and agency reporting built on axe-core",
    other: "Free, respected single-page evaluation with the online tool and browser extensions",
  },
  {
    feature: "Testing engine",
    beacon: "Open-source axe-core (server HTML scans and rendered extension scans)",
    other: "WAVE evaluation engine, which evaluates pages after CSS and JavaScript are applied",
  },
  {
    feature: "Browser extension",
    beacon: "Free WCAGBeacon Chrome extension for rendered checks including color contrast",
    other: "Free WAVE extensions for Chrome, Firefox, and Edge",
  },
  {
    feature: "Scheduled monitoring",
    beacon: "Built in on paid plans, across 5, 25, or 100 sites",
    other: "Available through the WAVE API or Pope Tech, per WebAIM",
  },
  {
    feature: "Change tracking",
    beacon: "New vs. resolved issue tracking between scans",
    other: "Single-page results in the free tools",
  },
  {
    feature: "Agency reports",
    beacon: "Printable client reports; white-label reports on Agency and Agency Plus",
    other: "AIM reports with expert manual testing available from WebAIM",
  },
  {
    feature: "Pricing",
    beacon: "Free scans and 1 monitored site; paid plans $29, $79, or $149 per month",
    other: "Free online tool and extensions; WAVE API sold by credits",
  },
];

export default function VsWavePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
      <JsonLd data={faqJsonLd(faqs)} />

      <div className="max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">WCAGBeacon vs WAVE</h1>
        <p className="mt-3 text-lg text-slate-600">
          WAVE by WebAIM is a great free tool for evaluating a single page. WCAGBeacon is built for what comes
          next: scheduled monitoring across many sites, tracking which issues are new or resolved, and sharing
          printable, white-label reports with clients.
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
                <th scope="col" className="px-4 py-3 font-semibold">WAVE</th>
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
          WAVE details are summarized from WebAIM&apos;s public WAVE pages and may change. WAVE is a registered
          trademark of WebAIM. WCAGBeacon is not affiliated with WebAIM.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Monitor many sites</h2>
          <p className="mt-1 text-sm text-slate-600">
            Add client sites once and let scheduled scans run, instead of checking pages one at a time.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">See what changed</h2>
          <p className="mt-1 text-sm text-slate-600">
            Diff tracking shows which issues are new since the last scan and which were resolved, so regressions
            after a deploy are easy to spot.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Report to clients</h2>
          <p className="mt-1 text-sm text-slate-600">
            Printable reports, with your agency name on Agency plans. See{" "}
            <Link href="/for/agencies" className="font-semibold text-indigo-700 underline hover:text-indigo-900">
              WCAGBeacon for agencies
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
