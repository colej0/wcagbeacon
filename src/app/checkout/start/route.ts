import { NextResponse } from "next/server";
import type { Plan } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { getPlanConfig, getStripePriceId, type BillingInterval } from "@/lib/plans";
import { getAppUrl, getStripeClient } from "@/lib/stripe";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const PAID_PLANS: Plan[] = ["STARTER", "AGENCY", "AGENCY_PLUS"];

/**
 * GET /checkout/start?plan=STARTER&interval=monthly
 *
 * Continues a paid-plan choice after sign-in or sign-up. Logged-out visitors who
 * click a paid plan are sent to /login?next=/checkout/start?...; after signing in
 * or creating an account they land here and Stripe Checkout opens for that plan.
 * Creates an unpaid Checkout Session only; nothing is charged here.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const base = getAppUrl(request);
  const plan = String(url.searchParams.get("plan") || "STARTER").toUpperCase() as Plan;
  const interval: BillingInterval = url.searchParams.get("interval") === "yearly" ? "yearly" : "monthly";

  if (!PAID_PLANS.includes(plan)) {
    return NextResponse.redirect(`${base}/pricing`, 303);
  }

  const self = `/checkout/start?plan=${plan}&interval=${interval}`;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.redirect(`${base}/login?next=${encodeURIComponent(self)}`, 303);
  }
  if (user.plan === plan) {
    return NextResponse.redirect(`${base}/dashboard?billing=already-subscribed`, 303);
  }

  const stripe = getStripeClient();
  const priceId = getStripePriceId(plan, interval);
  if (!stripe || !priceId) {
    return NextResponse.redirect(`${base}/pricing?checkout=unavailable`, 303);
  }

  try {
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { userId: user.id, product_line: "wcagbeacon" },
      });
      customerId = customer.id;
      await prisma.user.update({ where: { id: user.id }, data: { stripeCustomerId: customerId } });
    }
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      allow_promotion_codes: true,
      success_url: `${base}/dashboard?billing=success`,
      cancel_url: `${base}/pricing?billing=canceled`,
      metadata: { userId: user.id, plan, product_line: "wcagbeacon" },
      subscription_data: { metadata: { userId: user.id, plan, product_line: "wcagbeacon" } },
    });
    if (!session.url) return NextResponse.redirect(`${base}/pricing?checkout=error`, 303);
    return NextResponse.redirect(session.url, 303);
  } catch (error) {
    console.error("checkout/start failed", error);
    return NextResponse.redirect(`${base}/pricing?checkout=error`, 303);
  }
}
