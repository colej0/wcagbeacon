import type { Metadata } from "next";
import Link from "next/link";
import { ContrastCheckerClient } from "@/components/ContrastCheckerClient";
import { ExtensionCtaBanner } from "@/components/ExtensionCtaBanner";
import { FaqSection, JsonLd, faqJsonLd, type FaqItem } from "@/components/FaqSection";

export const metadata: Metadata = {
  title: "WCAG Color Contrast Checker (2.1 & 2.2)",
  description:
    "Free WCAG 2.1/2.2 color contrast checker. Enter foreground and background hex colors to get the exact contrast ratio, AA/AAA pass or fail results, and an accessible color suggestion.",
  alternates: { canonical: "/contrast-checker" },
};

const faqs: FaqItem[] = [
  {
    question: "What contrast ratio does WCAG require?",
    answer:
      "WCAG 2.1 and 2.2 Level AA (1.4.3 Contrast Minimum) requires at least 4.5:1 for normal text and 3:1 for large text, meaning 18pt (24px) or larger, or 14pt (about 18.7px) or larger when bold. Level AAA (1.4.6) requires 7:1 for normal text and 4.5:1 for large text. Non-text contrast (1.4.11) requires 3:1 for user interface components and meaningful graphics.",
  },
  {
    question: "How is the contrast ratio calculated?",
    answer:
      "The checker uses the W3C formula: contrast ratio = (L1 + 0.05) / (L2 + 0.05), where L1 is the relative luminance of the lighter color and L2 is the relative luminance of the darker color. Relative luminance is computed from linearized sRGB values. Ratios range from 1:1 (identical colors) to 21:1 (black on white).",
  },
  {
    question: "How does the auto-fix suggestion work?",
    answer:
      "When a pair falls below 4.5:1, the tool darkens the foreground toward black and lightens it toward white in small steps, then suggests whichever passing color is closest to your original foreground. If neither pure black nor pure white reaches 4.5:1 against the background, it tells you to change the background instead.",
  },
  {
    question: "Does this checker test colors on a live website?",
    answer:
      "This page checks color pairs you enter. To evaluate the computed foreground and background colors of every element on a live page, including colors set by CSS, use the free WCAGBeacon Chrome extension, which runs axe-core inside your browser tab.",
  },
  {
    question: "Do logos or disabled controls need to meet contrast requirements?",
    answer:
      "WCAG exempts text that is part of a logo or brand name, and text or controls that are inactive (disabled), from the contrast requirements. Decorative graphics also do not need to meet non-text contrast.",
  },
];

export default function ContrastCheckerPage() {
  const appUrl = (process.env.APP_URL || "https://wcagbeacon.onrender.com").replace(/\/$/, "");
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "WCAGBeacon Color Contrast Checker",
    url: `${appUrl}/contrast-checker`,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any (web browser)",
    browserRequirements: "Requires JavaScript",
    description:
      "Free WCAG 2.1 and 2.2 color contrast checker with live AA/AAA pass or fail results and accessible color suggestions.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
      <JsonLd data={appJsonLd} />
      <JsonLd data={faqJsonLd(faqs)} />

      <div className="max-w-3xl">
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800 border border-indigo-200">
          WCAG 2.1 &amp; 2.2 &bull; 1.4.3, 1.4.6 &amp; 1.4.11
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
          WCAG Color Contrast Checker
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Pick a foreground and background color to calculate the WCAG contrast ratio instantly. See pass or fail
          results for AA, AAA, and UI component contrast, preview real text, and get the nearest accessible
          foreground color when a pair fails.
        </p>
      </div>

      <ContrastCheckerClient />

      <ExtensionCtaBanner
        title="Check contrast on every element of a live page in 1 click"
        description="This tool checks one color pair at a time. The free WCAGBeacon Chrome extension runs axe-core in your browser tab and flags computed color-contrast failures across the whole rendered page, and monitoring tracks regressions after every deploy."
      />

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">AA: 4.5:1 normal, 3:1 large</h2>
          <p className="mt-1 text-sm text-slate-600">
            Success Criterion 1.4.3 is the baseline referenced by most accessibility laws and procurement rules,
            including the ADA Title II web rule and EN 301 549.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">AAA: 7:1 normal, 4.5:1 large</h2>
          <p className="mt-1 text-sm text-slate-600">
            Success Criterion 1.4.6 is an enhanced level. It is not required for AA conformance, but it improves
            readability for people with low vision.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">UI &amp; graphics: 3:1</h2>
          <p className="mt-1 text-sm text-slate-600">
            Success Criterion 1.4.11 requires 3:1 contrast for visual information needed to identify controls,
            their states, and meaningful parts of graphics.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700 space-y-2">
        <h2 className="text-lg font-bold text-slate-900">Related free tools</h2>
        <p>
          Scan a full page with the{" "}
          <Link href="/wcag-checker" className="font-semibold text-indigo-700 underline hover:text-indigo-900">
            WCAG 2.2 checker
          </Link>
          , or review requirements for the{" "}
          <Link href="/eaa-compliance-checker" className="font-semibold text-indigo-700 underline hover:text-indigo-900">
            European Accessibility Act
          </Link>{" "}
          and{" "}
          <Link href="/title-ii-accessibility-checker" className="font-semibold text-indigo-700 underline hover:text-indigo-900">
            ADA Title II
          </Link>
          .
        </p>
      </section>

      <FaqSection items={faqs} />
    </div>
  );
}
