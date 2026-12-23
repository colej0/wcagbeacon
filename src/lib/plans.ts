import type { Plan } from "@prisma/client";

export type BillingInterval = "monthly" | "yearly";

export interface PlanConfig {
  id: Plan;
  name: string;
  tagline: string;
  monthlyPrice: number;
  yearlyPrice: number;
  siteLimit: number;
  whiteLabel: boolean;
  apiAccess: boolean;
  features: string[];
  stripeMonthlyEnv?: string;
  stripeYearlyEnv?: string;
}

export const PLANS: Record<Plan, PlanConfig> = {
  FREE: {
    id: "FREE",
    name: "Free",
    tagline: "For testing one site and trying automated checks",
    monthlyPrice: 0,
    yearlyPrice: 0,
    siteLimit: 1,
    whiteLabel: false,
    apiAccess: false,
    features: [
      "1 monitored site",
      "On-demand WCAG 2.2 HTML scans",
      "Shareable client report link",
      "Chrome extension for rendered & color-contrast scans",
    ],
  },
  STARTER: {
    id: "STARTER",
    name: "Starter",
    tagline: "For freelancers and small teams maintaining client sites",
    monthlyPrice: 29,
    yearlyPrice: 288,
    siteLimit: 5,
    whiteLabel: false,
    apiAccess: false,
    features: [
      "Up to 5 monitored sites",
      "Scheduled regression scans & diff tracking",
      "Scan history & new vs. resolved issue tracking",
      "Printable & shareable client reports",
    ],
    stripeMonthlyEnv: "STRIPE_PRICE_STARTER_MONTHLY",
    stripeYearlyEnv: "STRIPE_PRICE_STARTER_YEARLY",
  },
  AGENCY: {
    id: "AGENCY",
    name: "Agency",
    tagline: "Flat-rate multi-site monitoring with white-label reports",
    monthlyPrice: 79,
    yearlyPrice: 780,
    siteLimit: 25,
    whiteLabel: true,
    apiAccess: false,
    features: [
      "Up to 25 monitored sites",
      "White-label reports with your custom agency name",
      "Scheduled regression monitoring & issue diffs",
      "Printable PDF-ready client reports",
    ],
    stripeMonthlyEnv: "STRIPE_PRICE_AGENCY_MONTHLY",
    stripeYearlyEnv: "STRIPE_PRICE_AGENCY_YEARLY",
  },
  AGENCY_PLUS: {
    id: "AGENCY_PLUS",
    name: "Agency Plus",
    tagline: "High-volume monitoring for growing agencies and care plans",
    monthlyPrice: 149,
    yearlyPrice: 1500,
    siteLimit: 100,
    whiteLabel: true,
    apiAccess: true,
    features: [
      "Up to 100 monitored sites",
      "White-label reports with your custom agency name",
      "REST API access & scheduled regression diffs",
      "Priority scan queue",
    ],
    stripeMonthlyEnv: "STRIPE_PRICE_AGENCY_PLUS_MONTHLY",
    stripeYearlyEnv: "STRIPE_PRICE_AGENCY_PLUS_YEARLY",
  },
};

export function getPlanConfig(plan: Plan): PlanConfig {
  return PLANS[plan] ?? PLANS.FREE;
}

export function getStripePriceId(plan: Plan, interval: BillingInterval): string | null {
  const cfg = PLANS[plan];
  const envKey = interval === "yearly" ? cfg.stripeYearlyEnv : cfg.stripeMonthlyEnv;
  if (!envKey) return null;
  return process.env[envKey]?.trim() || null;
}

export function resolvePlanFromPriceId(priceId: string | null | undefined): Plan {
  if (!priceId) return "FREE";
  const entries: Array<[Plan, string | undefined]> = [
    ["STARTER", process.env.STRIPE_PRICE_STARTER_MONTHLY],
    ["STARTER", process.env.STRIPE_PRICE_STARTER_YEARLY],
    ["AGENCY", process.env.STRIPE_PRICE_AGENCY_MONTHLY],
    ["AGENCY", process.env.STRIPE_PRICE_AGENCY_YEARLY],
    ["AGENCY_PLUS", process.env.STRIPE_PRICE_AGENCY_PLUS_MONTHLY],
    ["AGENCY_PLUS", process.env.STRIPE_PRICE_AGENCY_PLUS_YEARLY],
  ];
  for (const [plan, envVal] of entries) {
    if (envVal && envVal.trim() === priceId) return plan;
  }
  return "FREE";
}
