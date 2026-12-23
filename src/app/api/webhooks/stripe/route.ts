import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripeClient } from "@/lib/stripe";
import { prisma } from "@/lib/db";
import { resolvePlanFromPriceId } from "@/lib/plans";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  const rawBody = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid webhook signature." },
      { status: 400 },
    );
  }

  try {
    if (
      event.type === "customer.subscription.created" ||
      event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.deleted"
    ) {
      const sub = event.data.object as Stripe.Subscription;
      const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      const user = await prisma.user.findFirst({ where: { stripeCustomerId: customerId } });
      if (user) {
        const priceId = sub.items.data[0]?.price?.id ?? null;
        const active = sub.status === "active" || sub.status === "trialing";
        const newPlan = active ? resolvePlanFromPriceId(priceId) : "FREE";
        const periodEndSec = (sub as unknown as { current_period_end?: number }).current_period_end;

        await prisma.subscription.upsert({
          where: { userId: user.id },
          create: {
            userId: user.id,
            stripeSubscriptionId: sub.id,
            status: sub.status,
            priceId,
            currentPeriodEnd: periodEndSec ? new Date(periodEndSec * 1000) : null,
          },
          update: {
            stripeSubscriptionId: sub.id,
            status: sub.status,
            priceId,
            currentPeriodEnd: periodEndSec ? new Date(periodEndSec * 1000) : null,
          },
        });

        await prisma.user.update({
          where: { id: user.id },
          data: { plan: newPlan },
        });
      }
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook processing error." },
      { status: 500 },
    );
  }

  return NextResponse.json({ received: true });
}
