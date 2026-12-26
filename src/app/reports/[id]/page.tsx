import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getPlanConfig } from "@/lib/plans";
import type { NormalizedViolation } from "@/lib/scanner";
import { PrintButton } from "@/components/PrintButton";

export const dynamic = "force-dynamic";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const scan = await prisma.scan
    .findUnique({
      where: { id },
      include: {
        site: {
          include: { user: true },
        },
      },
    })
    .catch(() => null);

  if (!scan) {
    notFound();
  }

  const owner = scan.site?.user;
  const planConfig = owner ? getPlanConfig(owner.plan) : null;
  const isWhiteLabel = Boolean(planConfig?.whiteLabel && owner?.agencyName);
  const brandTitle = isWhiteLabel ? owner!.agencyName! : "WCAGBeacon";

  const violations = Array.isArray(scan.violationsJson)
    ? (scan.violationsJson as unknown as NormalizedViolation[])
    : [];
  const newIssues = Array.isArray(scan.newIssuesJson)
    ? (scan.newIssuesJson as Array<{ id: string; impact: string; help: string; selector: string }>)
    : [];
  const resolvedIssues = Array.isArray(scan.resolvedIssuesJson)
    ? (scan.resolvedIssuesJson as Array<{ id: string; impact: string; help: string; selector: string }>)
    : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
            {brandTitle} &bull; Accessibility Audit Report
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900 break-all">
            {scan.finalUrl || scan.url}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Scanned {scan.createdAt.toUTCString()} &bull; Mode: Static HTML + axe-core scan (server)
          </p>
        </div>
        <PrintButton />
      </div>

      {!isWhiteLabel ? (
        <div className="print:hidden flex flex-col gap-3 rounded-xl border border-indigo-200 bg-indigo-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-800">
            <span className="font-semibold text-slate-900">Check any tab in 1 click</span>
            <span className="text-slate-600"> — including full rendered DOM &amp; color contrast</span>
          </p>
          <a
            href="https://chromewebstore.google.com/detail/wcagbeacon-%E2%80%94-accessibilit/jaicnikjaapmjkdcaccihjndklekmhml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Add to Chrome →
          </a>
        </div>
      ) : null}

      {scan.status !== "ok" ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
          <h2 className="text-lg font-bold">Scan could not be completed ({scan.status})</h2>
          <p className="mt-1 text-sm">{scan.errorMessage}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-center">
              <p className="text-3xl font-extrabold text-indigo-700">{scan.score ?? 0}</p>
              <p className="text-xs font-medium text-slate-600">Score / 100</p>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center">
              <p className="text-2xl font-bold text-red-900">{scan.criticalCount}</p>
              <p className="text-xs font-medium text-red-800">Critical</p>
            </div>
            <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 text-center">
              <p className="text-2xl font-bold text-orange-900">{scan.seriousCount}</p>
              <p className="text-xs font-medium text-orange-800">Serious</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center">
              <p className="text-2xl font-bold text-amber-900">{scan.moderateCount}</p>
              <p className="text-xs font-medium text-amber-800">Moderate</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center col-span-2 sm:col-span-1">
              <p className="text-2xl font-bold text-emerald-900">{scan.passesCount}</p>
              <p className="text-xs font-medium text-emerald-800">Passed Rules</p>
            </div>
          </div>

          {(newIssues.length > 0 || resolvedIssues.length > 0) && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900">Regression Summary vs Previous Scan</h2>
              {newIssues.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase text-red-700">
                    New Issues ({newIssues.length})
                  </p>
                  <ul className="mt-1 list-disc pl-5 text-sm text-slate-700 space-y-1">
                    {newIssues.slice(0, 15).map((item, idx) => (
                      <li key={idx}>
                        <strong>[{item.impact}] {item.id}</strong>: {item.help} (<code>{item.selector}</code>)
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {resolvedIssues.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase text-emerald-700">
                    Resolved Issues ({resolvedIssues.length})
                  </p>
                  <ul className="mt-1 list-disc pl-5 text-sm text-slate-700 space-y-1">
                    {resolvedIssues.slice(0, 15).map((item, idx) => (
                      <li key={idx}>
                        <strong>[{item.impact}] {item.id}</strong>: {item.help} (<code>{item.selector}</code>)
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Detected Violations ({violations.length})
            </h2>
            {violations.length === 0 ? (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                No static HTML WCAG 2.2 violations were detected in this scan.
              </p>
            ) : (
              violations.map((v) => (
                <article key={v.id} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-bold uppercase text-white">
                      {v.impact}
                    </span>
                    <code className="text-xs font-mono text-slate-700">{v.id}</code>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-slate-900">{v.help}</h3>
                  <p className="mt-1 text-sm text-slate-600">{v.plainEnglishFix}</p>
                  {v.nodes?.slice(0, 3).map((node, i) => (
                    <div key={i} className="mt-2 rounded bg-slate-50 p-2.5 text-xs font-mono text-slate-700">
                      <p className="font-semibold">Selector: {node.target.join(" > ")}</p>
                      <pre className="mt-1 whitespace-pre-wrap break-all">{node.html}</pre>
                    </div>
                  ))}
                </article>
              ))
            )}
          </section>
        </>
      )}

      <p className="border-t border-slate-200 pt-4 text-xs text-slate-500">
        Disclaimer: Automated checks identify common WCAG 2.2 code issues in static HTML and do not constitute legal certification or a full manual accessibility audit.
        {!isWhiteLabel && " Generated by WCAGBeacon."}
      </p>
    </div>
  );
}
