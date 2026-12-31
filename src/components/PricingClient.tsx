"use client";

import { useState } from "react";
import Link from "next/link";
import { PLANS, type BillingInterval } from "@/lib/plans";

export function PricingClient() {
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ordered = [PLANS.FREE, PLANS.STARTER, PLANS.AGENCY, PLANS.AGENCY_PLUS];

  async function startCheckout(planId: string) {
    setLoadingPlan(planId);
    setError(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId, interval }),
      });
      if (res.status === 401) {
        const next = `/checkout/start?plan=${planId}&interval=${interval}`;
        window.location.href = `/login?next=${encodeURIComponent(next)}`;
        return;
      }
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Checkout is not ready yet.");
      } else {
        window.location.href = data.url;
      }
    } catch {
      setError("Network error while starting checkout.");
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
          Simple, flat-rate site monitoring
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          No per-page metering traps and no enterprise sales calls. Start free and upgrade when you manage multiple client websites.
        </p>

        <div className="mt-6 inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setInterval("monthly")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              interval === "monthly" ? "bg-indigo-700 text-white" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setInterval("yearly")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              interval === "yearly" ? "bg-indigo-700 text-white" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            Annual (save ~17%)
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-6 mx-auto max-w-xl rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 text-center">
          {error}
        </div>
      )}

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {ordered.map((plan) => {
          const price = interval === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
          const isPopular = plan.id === "AGENCY";
          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-2xl border p-6 bg-white shadow-sm ${
                isPopular ? "border-indigo-600 ring-2 ring-indigo-600/20" : "border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">{plan.name}</h2>
                {isPopular && (
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                    Popular
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs text-slate-600 min-h-8">{plan.tagline}</p>
              <div className="mt-4">
                <span className="text-4xl font-extrabold text-slate-900">${price}</span>
                <span className="text-sm text-slate-500">
                  {price === 0 ? "/forever" : interval === "yearly" ? "/year" : "/month"}
                </span>
              </div>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-700 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span aria-hidden="true" className="font-bold text-indigo-700">&#10003;</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                {plan.id === "FREE" ? (
                  <Link
                    href="/signup"
                    className="block w-full rounded-xl border border-slate-300 py-2.5 text-center text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Start Free
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={loadingPlan === plan.id}
                    onClick={() => void startCheckout(plan.id)}
                    className="w-full rounded-xl bg-indigo-700 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
                  >
                    {loadingPlan === plan.id ? "Opening Checkout..." : `Choose ${plan.name}`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
