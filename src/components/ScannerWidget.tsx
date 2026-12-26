"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { ImpactLevel, NormalizedViolation, ScanResult } from "@/lib/scanner";

const CHROME_STORE_URL =
  "https://chromewebstore.google.com/detail/wcagbeacon-%E2%80%94-accessibilit/jaicnikjaapmjkdcaccihjndklekmhml";

interface ApiScanResponse extends ScanResult {
  reportId?: string | null;
  error?: string;
}

const IMPACT_BADGE: Record<ImpactLevel, string> = {
  critical: "bg-red-100 text-red-900 border-red-300",
  serious: "bg-orange-100 text-orange-900 border-orange-300",
  moderate: "bg-amber-100 text-amber-900 border-amber-300",
  minor: "bg-slate-100 text-slate-800 border-slate-300",
};

export function ScannerWidget({ initialUrl = "" }: { initialUrl?: string }) {
  const [url, setUrl] = useState(initialUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApiScanResponse | null>(null);

  async function runScan(targetUrl: string) {
    const trimmed = targetUrl.trim();
    if (!trimmed) {
      setError("Please enter a website URL to scan.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = (await res.json()) as ApiScanResponse;
      if (!res.ok) {
        setError(data.error || "Could not scan that URL.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error while contacting the scanner. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialUrl) {
      void runScan(initialUrl);
    }
  }, [initialUrl]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runScan(url);
  }

  const grouped: Record<ImpactLevel, NormalizedViolation[]> = {
    critical: [],
    serious: [],
    moderate: [],
    minor: [],
  };
  if (result?.violations) {
    for (const v of result.violations) {
      grouped[v.impact].push(v);
    }
  }

  return (
    <section aria-label="Accessibility scanner" className="w-full">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="scan-url-input" className="block text-sm font-semibold text-slate-900">
              Website URL to scan
            </label>
            <input
              id="scan-url-input"
              type="text"
              inputMode="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-indigo-700 px-6 py-3 text-base font-semibold text-white hover:bg-indigo-800 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
          >
            {loading ? "Scanning..." : "Scan Free"}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-800">
              Mode: Static HTML + axe-core scan (server)
            </span>
            <span>
              Need computed color contrast &amp; JS-rendered UI?{" "}
              <a
                href={CHROME_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-700 underline hover:text-indigo-900"
              >
                Add WCAGBeacon to Chrome
              </a>
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setUrl("https://example.com");
              void runScan("https://example.com");
            }}
            className="font-medium text-indigo-700 underline hover:text-indigo-900"
          >
            Try example.com
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
        >
          <p className="font-semibold">Scan could not be started</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {result && result.status !== "ok" && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-amber-200 px-3 py-0.5 text-xs font-bold uppercase tracking-wide text-amber-950">
              {result.status === "blocked" ? "Blocked / Couldn't Scan" : "Scan Error"}
            </span>
            {result.httpStatus && (
              <span className="text-xs font-medium text-amber-900">HTTP {result.httpStatus}</span>
            )}
            <span className="text-xs text-amber-900">{result.scanModeLabel}</span>
          </div>
          <h2 className="mt-2 text-lg font-bold">
            We could not scan {result.finalUrl} from our server
          </h2>
          <p className="mt-1 text-sm">{result.errorMessage}</p>
          <p className="mt-3 text-sm font-medium">
            We never report a fake 100/100 pass when a site blocks automated server fetches. To run a{" "}
            <strong>Full rendered browser scan (includes computed color contrast &amp; JS-rendered UI)</strong>,
            scan the page directly in your browser using the WCAGBeacon Chrome extension.
          </p>
          <div className="mt-4">
            <a
              href={CHROME_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
            >
              Add WCAGBeacon to Chrome
            </a>
          </div>
        </div>
      )}

      {result && result.status === "ok" && (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800 border border-indigo-200">
                    {result.scanModeLabel}
                  </span>
                  <span className="text-xs text-slate-500">{result.durationMs} ms</span>
                </div>
                <h2 className="mt-2 text-xl font-bold text-slate-900 break-all">
                  {result.finalUrl}
                </h2>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Health Score
                  </p>
                  <p
                    className={`text-4xl font-extrabold ${
                      (result.score ?? 0) >= 90
                        ? "text-emerald-700"
                        : (result.score ?? 0) >= 70
                          ? "text-amber-700"
                          : "text-red-700"
                    }`}
                  >
                    {result.score ?? 0}
                    <span className="text-lg font-medium text-slate-500">/100</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-center">
                <p className="text-2xl font-bold text-red-900">{result.counts.critical}</p>
                <p className="text-xs font-medium text-red-800">Critical</p>
              </div>
              <div className="rounded-xl border border-orange-200 bg-orange-50 p-3 text-center">
                <p className="text-2xl font-bold text-orange-900">{result.counts.serious}</p>
                <p className="text-xs font-medium text-orange-800">Serious</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center">
                <p className="text-2xl font-bold text-amber-900">{result.counts.moderate}</p>
                <p className="text-xs font-medium text-amber-800">Moderate</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                <p className="text-2xl font-bold text-slate-900">{result.counts.minor}</p>
                <p className="text-xs font-medium text-slate-700">Minor</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center col-span-2 sm:col-span-1">
                <p className="text-2xl font-bold text-emerald-900">{result.counts.passes}</p>
                <p className="text-xs font-medium text-emerald-800">Passed Rules</p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/signup"
                  className="rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800"
                >
                  Monitor this site continuously
                </Link>
                {result.reportId && (
                  <Link
                    href={`/reports/${result.reportId}`}
                    className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Open printable report
                  </Link>
                )}
              </div>
              <p className="text-xs text-slate-500 max-w-xl">{result.disclaimer}</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-indigo-200 bg-indigo-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-800">
              <span className="font-semibold text-slate-900">Check any tab in 1 click</span>
              <span className="text-slate-600"> — including full rendered DOM &amp; color contrast</span>
            </p>
            <a
              href={CHROME_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
            >
              Add to Chrome →
            </a>
          </div>

          {result.violations.length === 0 ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950">
              <h3 className="text-lg font-bold">No static HTML WCAG 2.2 violations detected</h3>
              <p className="mt-1 text-sm">
                This static HTML check passed {result.counts.passes} automated axe-core rules. Remember that static HTML checks do not evaluate computed color contrast, keyboard focus traps, or JavaScript-rendered UI — run the WCAGBeacon Chrome extension for a full rendered browser check.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {(["critical", "serious", "moderate", "minor"] as ImpactLevel[]).map((level) => {
                const list = grouped[level];
                if (list.length === 0) return null;
                return (
                  <div key={level} className="space-y-3">
                    <h3 className="text-lg font-bold capitalize text-slate-900">
                      {level} issues ({list.length})
                    </h3>
                    {list.map((v) => (
                      <article
                        key={v.id}
                        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${IMPACT_BADGE[v.impact]}`}
                              >
                                {v.impact}
                              </span>
                              <code className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono text-slate-800">
                                {v.id}
                              </code>
                              {v.wcagTags.slice(0, 4).map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-800"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                            <h4 className="mt-2 text-base font-bold text-slate-900">{v.help}</h4>
                            <p className="mt-1 text-sm text-slate-600">{v.description}</p>
                          </div>
                          <a
                            href={v.helpUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold text-indigo-700 underline hover:text-indigo-900"
                          >
                            Deque rule docs
                          </a>
                        </div>

                        <div className="mt-3 rounded-lg bg-indigo-50/70 border border-indigo-100 p-3 text-sm text-slate-800">
                          <span className="font-semibold text-indigo-950">How to fix: </span>
                          {v.plainEnglishFix}
                        </div>

                        {v.nodes.length > 0 && (
                          <div className="mt-3 space-y-2">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Affected elements ({v.nodes.length} shown)
                            </p>
                            {v.nodes.slice(0, 5).map((node, idx) => (
                              <div
                                key={idx}
                                className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs font-mono text-slate-800 overflow-x-auto"
                              >
                                <p className="font-semibold text-indigo-900">
                                  Selector: {node.target.join(" > ")}
                                </p>
                                <pre className="mt-1 whitespace-pre-wrap break-all text-slate-700">
                                  {node.html}
                                </pre>
                              </div>
                            ))}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
