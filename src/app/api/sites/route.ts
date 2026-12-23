import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getPlanConfig } from "@/lib/plans";
import { assertPublicUrl } from "@/lib/net-guard";

export const dynamic = "force-dynamic";

const createSiteSchema = z.object({
  url: z.string().min(1).max(2048),
  label: z.string().max(120).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sites = await prisma.site.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      scans: {
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          status: true,
          score: true,
          criticalCount: true,
          seriousCount: true,
          moderateCount: true,
          minorCount: true,
          newIssuesJson: true,
          resolvedIssuesJson: true,
          errorMessage: true,
          createdAt: true,
        },
      },
    },
  });

  return NextResponse.json({ sites, plan: getPlanConfig(user.plan) });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createSiteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid website URL." }, { status: 400 });
  }

  let validatedUrl: URL;
  try {
    validatedUrl = await assertPublicUrl(parsed.data.url);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "URL is not allowed." },
      { status: 400 },
    );
  }

  const plan = getPlanConfig(user.plan);
  const count = await prisma.site.count({ where: { userId: user.id } });
  if (count >= plan.siteLimit) {
    return NextResponse.json(
      {
        error: `Your ${plan.name} plan includes up to ${plan.siteLimit} monitored site${plan.siteLimit === 1 ? "" : "s"}. Upgrade on /pricing to monitor more.`,
      },
      { status: 403 },
    );
  }

  const normalizedUrl = validatedUrl.toString();
  const label = parsed.data.label?.trim() || validatedUrl.hostname;

  try {
    const site = await prisma.site.create({
      data: {
        userId: user.id,
        url: normalizedUrl,
        label,
      },
    });
    return NextResponse.json({ site }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "This URL is already in your monitored sites list." },
      { status: 409 },
    );
  }
}
