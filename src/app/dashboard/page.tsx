import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getPlanConfig } from "@/lib/plans";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const sites = await prisma.site.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      scans: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  const serializedSites = sites.map((s) => ({
    id: s.id,
    url: s.url,
    label: s.label,
    lastScore: s.lastScore,
    lastStatus: s.lastStatus,
    lastScannedAt: s.lastScannedAt ? s.lastScannedAt.toISOString() : null,
    scans: s.scans.map((sc) => ({
      id: sc.id,
      status: sc.status,
      score: sc.score,
      criticalCount: sc.criticalCount,
      seriousCount: sc.seriousCount,
      moderateCount: sc.moderateCount,
      minorCount: sc.minorCount,
      newIssuesJson: sc.newIssuesJson,
      resolvedIssuesJson: sc.resolvedIssuesJson,
      errorMessage: sc.errorMessage,
      createdAt: sc.createdAt.toISOString(),
    })),
  }));

  return (
    <DashboardClient
      user={{ email: user.email, agencyName: user.agencyName, plan: user.plan }}
      planConfig={getPlanConfig(user.plan)}
      initialSites={serializedSites}
    />
  );
}
