import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPlanConfig } from "@/lib/plans";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      agencyName: user.agencyName,
      plan: user.plan,
      planConfig: getPlanConfig(user.plan),
    },
  });
}
