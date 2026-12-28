import type { Metadata } from "next";
import Link from "next/link";
import { ScannerWidget } from "@/components/ScannerWidget";
import { ExtensionCtaBanner } from "@/components/ExtensionCtaBanner";
import { FaqSection, JsonLd, faqJsonLd, type FaqItem } from "@/components/FaqSection";

export const metadata: Metadata = {
  title: "ADA Title II Accessibility Checker (WCAG 2.1 AA)",
  description:
    "Free automated WCAG scan for state and local government websites preparing for the DOJ ADA Title II web rule, which adopts WCAG 2.1 Level AA. Compliance dates: April 26, 2027 and April 26, 2028.",
  alternates: { canonical: "/title-ii-accessibility-checker" },
};

const faqs: FaqItem[] = [
  {
    question: "What is the ADA Title II web accessibility rule?",
    answer:
      "On April 24, 2024, the U.S. Department of Justice published a final rule under Title II of the Americans with Disabilities Act. It sets specific requirements for web content and mobile apps provided by state and local governments and adopts WCAG 2.1 Level AA as the technical standard.",
  },
  {
    question: "What are the Title II web compliance dates?",
    answer:
      "Under the Department of Justice interim final rule published on April 20, 2026, state and local government entities with a total population of 50,000 or more must comply by April 26, 2027. Public entities with a total population under 50,000, and special district governments, must comply by April 26, 2028.",
  },
  {
    question: "Who does Title II apply to?",
    answer:
      "Title II applies to state and local governments and their agencies, such as cities, counties, school districts, public universities, and public libraries. It covers web content and mobile apps they provide or make available, including content provided through a contractor.",
  },
  {
    question: "Does a WCAGBeacon scan certify Title II compliance?",
    answer:
      "No. Automated checks find common WCAG code defects and help track regressions, but many WCAG criteria need human review. A scan is not legal advice, a legal determination, or a substitute for a full manual audit.",
  },
  {
    question: "Can WCAGBeacon monitor several government sites?",
    answer:
      "Yes. Paid plans monitor multiple sites on a schedule, from 5 sites on Starter to 100 sites on Agency Plus, and track new versus resolved issues between scans.",
  },
];

export default function TitleIICheckerPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
      <JsonLd data={faqJsonLd(faqs)} />

      <div className="max-w-3xl">
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800 border border-indigo-200">
          DOJ Title II web rule &bull; WCAG 2.1 Level AA
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
          ADA Title II Accessibility Checker
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Run a free automated WCAG scan on a state or local government website to find common code-level
          accessibility issues ahead of the Title II web rule compliance dates.
        </p>
      </div>

      <ScannerWidget />

      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 text-sm leading-relaxed text-slate-700">
        <h2 className="text-lg font-bold text-slate-900">ADA Title II web rule at a glance</h2>
        <p>
          Title II of the ADA requires state and local governments to make their services, programs, and
          activities accessible to people with disabilities, including services offered online. The Department of
          Justice final rule published on April 24, 2024 added specific technical requirements for web content and
          mobile apps and adopted WCAG 2.1 Level AA as the standard.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <caption className="sr-only">ADA Title II web rule compliance dates</caption>
            <thead>
              <tr className="border-b border-slate-200 text-slate-900">
                <th scope="col" className="py-2 pr-4 font-semibold">Public entity</th>
                <th scope="col" className="py-2 font-semibold">Compliance date</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="py-2 pr-4">State or local government with a total population of 50,000 or more</td>
                <td className="py-2 font-semibold text-slate-900">April 26, 2027</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">Public entity with a total population under 50,000, or any special district government</td>
                <td className="py-2 font-semibold text-slate-900">April 26, 2028</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          These dates reflect the DOJ interim final rule published in the Federal Register on April 20, 2026,
          which extended the original deadlines. Before the compliance dates, existing ADA obligations such as
          effective communication still apply to online services. Source:{" "}
          <a
            href="https://www.ada.gov/resources/small-entity-compliance-guide/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-indigo-700 underline hover:text-indigo-900"
          >
            ADA.gov small entity compliance guide
          </a>
          .
        </p>
        <p>
          WCAGBeacon runs automated WCAG 2.2 A/AA axe-core checks, which include the WCAG 2.1 Level A and AA
          criteria in the Title II standard, and reports each issue with its selector and a plain-English fix.
        </p>
        <p className="text-xs text-slate-500">
          Disclaimer: Automated checks find common code defects and do not replace a full manual accessibility
          audit. WCAGBeacon does not provide legal advice or certify ADA compliance.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Prioritize by impact</h2>
          <p className="mt-1 text-sm text-slate-600">
            Violations are grouped as critical, serious, moderate, and minor so teams can fix the barriers that
            affect users most first.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Check contrast</h2>
          <p className="mt-1 text-sm text-slate-600">
            WCAG 1.4.3 requires 4.5:1 contrast for normal text. Test color pairs with the{" "}
            <Link href="/contrast-checker" className="font-semibold text-indigo-700 underline hover:text-indigo-900">
              color contrast checker
            </Link>
            .
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Document progress</h2>
          <p className="mt-1 text-sm text-slate-600">
            Scheduled scans track new and resolved issues over time, and printable reports help document
            remediation work for stakeholders.
          </p>
        </div>
      </section>

      <ExtensionCtaBanner />

      <FaqSection items={faqs} />
    </div>
  );
}
