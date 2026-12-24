import Link from "next/link";
import { ScannerWidget } from "@/components/ScannerWidget";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string }>;
}) {
  const params = await searchParams;
  const initialUrl = typeof params.url === "string" ? params.url : "";

  const appUrl = process.env.APP_URL || "https://wcagbeacon.onrender.com";

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "WCAGBeacon",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web, Chrome",
    url: appUrl,
    description:
      "Automated WCAG 2.2 accessibility checker, flat-rate multi-site regression monitor, and white-label client reporting for web agencies.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is the difference between the server scan and the Chrome extension?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The server scan runs axe-core against static HTML for fast, scheduled multi-site checks. The WCAGBeacon Chrome extension runs axe-core inside your live browser tab for full rendered DOM and computed color-contrast checks.",
        },
      },
      {
        "@type": "Question",
        name: "Does an automated scan certify ADA or WCAG legal compliance?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "No. Automated checks detect common WCAG 2.2 A/AA code issues and catch regressions after deploys, but do not constitute legal advice or replace manual accessibility testing.",
        },
      },
      {
        "@type": "Question",
        name: "How does WCAGBeacon pricing work for agencies?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "WCAGBeacon charges flat per-tier site monitoring instead of per-page meters: Free (1 site), Starter ($29/mo for 5 sites), Agency ($79/mo for 25 sites with white-label reports), and Agency Plus ($149/mo for 100 sites).",
        },
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="max-w-3xl">
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800 border border-indigo-200">
          WCAG 2.2 A/AA &bull; Powered by open-source axe-core
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Find and fix accessibility issues before your clients do.
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Run a free no-login WCAG 2.2 scan below, or monitor up to 100 client websites for accessibility regressions with flat-rate pricing and white-label reports.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href="https://chromewebstore.google.com/detail/wcagbeacon-%E2%80%94-accessibilit/jaicnikjaapmjkdcaccihjndklekmhml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-xl border border-indigo-300 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-800 hover:bg-indigo-50"
          >
            Add to Chrome — free extension
          </a>
          <span className="text-sm text-slate-600">
            Full rendered browser scans with computed color contrast, right in your tab.
          </span>
        </div>
      </div>

      <div className="mt-8">
        <ScannerWidget initialUrl={initialUrl} />
      </div>

      <section aria-labelledby="compare-modes-heading" className="mt-16">
        <h2 id="compare-modes-heading" className="text-2xl font-bold text-slate-900">
          Two complementary scan modes — honest about what each checks
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
              Web App &amp; Scheduled Monitor
            </span>
            <h3 className="mt-3 text-lg font-bold text-slate-900">
              Static HTML + axe-core scan (server)
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Ideal for automated regression monitoring across dozens of client sites. Checks document landmarks, missing alt text, form labels, heading hierarchy, ARIA attributes, and WCAG 2.2 A/AA markup rules on a schedule.
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Note: Server HTML scans do not execute client-side JavaScript or compute visual CSS color contrast, and clearly report when a target site blocks automated server requests.
            </p>
          </div>
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-6">
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-900">
              WCAGBeacon Chrome Extension
            </span>
            <h3 className="mt-3 text-lg font-bold text-slate-900">
              Full rendered browser scan (includes computed color contrast &amp; JS-rendered UI)
            </h3>
            <p className="mt-2 text-sm text-slate-700">
              Runs axe-core directly inside your active Chrome tab with zero remote code and minimal permissions. Evaluates computed color contrast, SPAs, authenticated pages, and highlights failing elements right on the page.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <a
                href="https://chromewebstore.google.com/detail/wcagbeacon-%E2%80%94-accessibilit/jaicnikjaapmjkdcaccihjndklekmhml"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
              >
                Add to Chrome
              </a>
              <Link
                href="/support"
                className="text-sm font-semibold text-indigo-700 underline hover:text-indigo-900"
              >
                Learn about the Chrome extension &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="agency-cta-heading" className="mt-16 rounded-2xl bg-slate-900 p-8 text-white sm:p-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h2 id="agency-cta-heading" className="text-2xl font-bold">
              Built for web agencies tired of per-page metering and discredited overlays
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Monitor 5, 25, or 100 client websites with regression diffs and printable white-label reports — starting at $29/mo, with no sales calls required.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/pricing"
              className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100"
            >
              View Pricing
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Start Free
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
