import { NextResponse } from "next/server";
import { z } from "zod";
import type { Plan } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { getStripePriceId, type BillingInterval } from "@/lib/plans";
import { getAppUrl, getStripeClient } from "@/lib/stripe";
import { prisma } from "@/lib/db";

const checkoutSchema = z.object({
  plan: z.enum(["STARTER", "AGENCY", "AGENCY_PLUS"]),
  interval: z.enum(["monthly", "yearly"]).default("monthly"),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  const appUrl = getAppUrl(request);

  if (!user) {
    const accept = request.headers.get("accept") || "";
    if (accept.includes("text/html")) {
      return NextResponse.redirect(`${appUrl}/login?next=/pricing`, 303);
    }
    return NextResponse.json({ error: "Please sign in to upgrade." }, { status: 401 });
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return NextResponse.json(
      { error: "Stripe billing is not yet configured on this deployment." },
      { status: 503 },
    );
  }

  let plan: Plan;
  let interval: BillingInterval;
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = await request.json().catch(() => null);
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid plan or billing interval." }, { status: 400 });
    }
    plan = parsed.data.plan;
    interval = parsed.data.interval;
  } else {
    const form = await request.formData();
    const parsed = checkoutSchema.safeParse({
      plan: form.get("plan"),
      interval: form.get("interval") || "monthly",
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid plan or billing interval." }, { status: 400 });
    }
    plan = parsed.data.plan;
    interval = parsed.data.interval;
  }

  const priceId = getStripePriceId(plan, interval);
  if (!priceId) {
    return NextResponse.json(
      { error: `Stripe price ID for ${plan} (${interval}) is not configured yet.` },
      { status: 503 },
    );
  }

  let customerId = user.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      metadata: { userId: user.id, product_line: "wcagbeacon" },
    });
    customerId = customer.id;
    await prisma.user.update({
      where: { id: user.id },
      data: { stripeCustomerId: customerId },
    });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    allow_promotion_codes: true,
    success_url: `${appUrl}/dashboard?billing=success`,
    cancel_url: `${appUrl}/pricing?billing=canceled`,
    metadata: { userId: user.id, plan, product_line: "wcagbeacon" },
    subscription_data: {
      metadata: { userId: user.id, plan, product_line: "wcagbeacon" },
    },
  });

  if (contentType.includes("application/json")) {
    return NextResponse.json({ url: session.url });
  }
  return NextResponse.redirect(session.url || `${appUrl}/pricing`, 303);
}
