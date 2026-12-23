import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getAppUrl, getStripeClient } from "@/lib/stripe";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const stripe = getStripeClient();
  if (!stripe || !user.stripeCustomerId) {
    return NextResponse.json(
      { error: "No active billing profile found." },
      { status: 503 },
    );
  }
  const appUrl = getAppUrl(request);
  const session = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${appUrl}/dashboard`,
  });
  return NextResponse.json({ url: session.url });
}
