import type { Metadata } from "next";
import { PricingClient } from "@/components/PricingClient";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Flat-rate WCAG 2.2 accessibility monitoring plans for freelancers and web agencies: Free, Starter ($29/mo), Agency ($79/mo), and Agency Plus ($149/mo).",
};

export default function PricingPage() {
  return <PricingClient />;
}
