"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { PlanConfig } from "@/lib/plans";

interface ScanSummary {
  id: string;
  status: string;
  score: number | null;
  criticalCount: number;
  seriousCount: number;
  moderateCount: number;
  minorCount: number;
  newIssuesJson: unknown;
  resolvedIssuesJson: unknown;
  errorMessage: string | null;
  createdAt: string;
}

interface SiteItem {
  id: string;
  url: string;
  label: string;
  lastScore: number | null;
  lastStatus: string | null;
  lastScannedAt: string | null;
  scans: ScanSummary[];
}

interface Props {
  user: {
    email: string;
    agencyName: string | null;
    plan: string;
  };
  planConfig: PlanConfig;
  initialSites: SiteItem[];
}

export function DashboardClient({ user, planConfig, initialSites }: Props) {
  const router = useRouter();
  const [sites, setSites] = useState<SiteItem[]>(initialSites);
  const [newUrl, setNewUrl] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [adding, setAdding] = useState(false);
  const [scanningId, setScanningId] = useState<string | null>(null);
  const [agencyName, setAgencyName] = useState(user.agencyName || "");
  const [savingAgency, setSavingAgency] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refreshSites() {
    const res = await fetch("/api/sites");
    if (res.ok) {
      const data = (await res.json()) as { sites: SiteItem[] };
      setSites(data.sites);
    }
  }

  async function handleAddSite(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: newUrl, label: newLabel }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not add site.");
      } else {
        setNewUrl("");
        setNewLabel("");
        setNotice("Site added. Click 'Scan Now' to run your first accessibility check.");
        await refreshSites();
      }
    } finally {
      setAdding(false);
    }
  }

  async function handleScan(siteId: string) {
    setScanningId(siteId);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/sites/${siteId}/scan`, { method: "POST" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Scan failed.");
      } else {
        setNotice("Scan complete. Regression diffs and report link updated.");
        await refreshSites();
      }
    } finally {
      setScanningId(null);
    }
  }

  async function handleDelete(siteId: string) {
    setError(null);
    const res = await fetch(`/api/sites/${siteId}`, { method: "DELETE" });
    if (res.ok) {
      setSites((prev) => prev.filter((s) => s.id !== siteId));
    }
  }

  async function handleSaveAgency(e: React.FormEvent) {
    e.preventDefault();
    setSavingAgency(true);
    setNotice(null);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agencyName }),
      });
      if (res.ok) {
        setNotice("Agency branding updated.");
      }
    } finally {
      setSavingAgency(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Monitoring Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as <strong>{user.email}</strong> &bull; Plan:{" "}
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800 border border-indigo-200">
              {planConfig.name} ({sites.length}/{planConfig.siteLimit} sites)
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/pricing"
            className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Upgrade Plan
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Sign out
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleAddSite}
          className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">Add a monitored site</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="site-url" className="block text-xs font-semibold text-slate-700">
                Website URL
              </label>
              <input
                id="site-url"
                type="text"
                required
                placeholder="https://client-site.com"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="site-label" className="block text-xs font-semibold text-slate-700">
                Client / Label (optional)
              </label>
              <input
                id="site-label"
                type="text"
                placeholder="Acme Corp Homepage"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={adding}
            className="rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
          >
            {adding ? "Adding..." : "Add Site"}
          </button>
        </form>

        <form
          onSubmit={handleSaveAgency}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3"
        >
          <h2 className="text-lg font-bold text-slate-900">White-label branding</h2>
          <p className="text-xs text-slate-600">
            {planConfig.whiteLabel
              ? "Your custom agency name appears at the top of shareable client reports."
              : "Available on Agency ($79/mo) and Agency Plus ($149/mo) plans."}
          </p>
          <div>
            <label htmlFor="agency-name" className="block text-xs font-semibold text-slate-700">
              Agency Name
            </label>
            <input
              id="agency-name"
              type="text"
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
              placeholder="Your Agency Name"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <button
            type="submit"
            disabled={savingAgency}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            {savingAgency ? "Saving..." : "Save Branding"}
          </button>
        </form>
      </div>

      <section aria-labelledby="monitored-sites-heading" className="space-y-4">
        <h2 id="monitored-sites-heading" className="text-xl font-bold text-slate-900">
          Monitored Sites ({sites.length})
        </h2>
        {sites.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            No monitored sites yet. Add your first URL above to track scores, regressions, and generate client reports.
          </div>
        ) : (
          <div className="space-y-4">
            {sites.map((site) => {
              const latest = site.scans[0];
              const newIssues = Array.isArray(latest?.newIssuesJson) ? latest.newIssuesJson : [];
              const resolvedIssues = Array.isArray(latest?.resolvedIssuesJson)
                ? latest.resolvedIssuesJson
                : [];
              return (
                <article
                  key={site.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{site.label}</h3>
                      <p className="text-sm text-slate-600 break-all">{site.url}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {site.lastScannedAt
                          ? `Last scanned: ${new Date(site.lastScannedAt).toLocaleString()}`
                          : "Not scanned yet"}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      {site.lastStatus === "ok" && site.lastScore !== null ? (
                        <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-lg font-extrabold text-slate-900">
                          {site.lastScore}/100
                        </span>
                      ) : site.lastStatus ? (
                        <span className="rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900">
                          {site.lastStatus === "blocked" ? "Blocked / Couldn't Scan" : "Scan Error"}
                        </span>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => void handleScan(site.id)}
                        disabled={scanningId === site.id}
                        className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
                      >
                        {scanningId === site.id ? "Scanning..." : "Scan Now"}
                      </button>
                      {latest && (
                        <Link
                          href={`/reports/${latest.id}`}
                          className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                        >
                          Client Report
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleDelete(site.id)}
                        className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {latest && (
                    <div className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-700 flex flex-wrap gap-4">
                      <span>
                        Latest counts: <strong>{latest.criticalCount}</strong> critical,{" "}
                        <strong>{latest.seriousCount}</strong> serious,{" "}
                        <strong>{latest.moderateCount}</strong> moderate,{" "}
                        <strong>{latest.minorCount}</strong> minor
                      </span>
                      {newIssues.length > 0 && (
                        <span className="font-semibold text-red-700">
                          +{newIssues.length} new regression{newIssues.length === 1 ? "" : "s"}
                        </span>
                      )}
                      {resolvedIssues.length > 0 && (
                        <span className="font-semibold text-emerald-700">
                          -{resolvedIssues.length} resolved
                        </span>
                      )}
                      {latest.errorMessage && (
                        <span className="text-amber-800">{latest.errorMessage}</span>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
