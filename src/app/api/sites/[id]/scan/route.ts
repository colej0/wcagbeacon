import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  diffViolations,
  runAccessibilityScan,
  type NormalizedViolation,
} from "@/lib/scanner";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const site = await prisma.site.findFirst({ where: { id, userId: user.id } });
  if (!site) {
    return NextResponse.json({ error: "Site not found." }, { status: 404 });
  }

  const previousScan = await prisma.scan.findFirst({
    where: { siteId: site.id, status: "ok" },
    orderBy: { createdAt: "desc" },
  });

  const result = await runAccessibilityScan(site.url);
  const diff =
    result.status === "ok" && previousScan?.violationsJson
      ? diffViolations(
          previousScan.violationsJson as unknown as NormalizedViolation[],
          result.violations,
        )
      : { newIssues: [], resolvedIssues: [] };

  const saved = await prisma.scan.create({
    data: {
      siteId: site.id,
      url: result.url,
      finalUrl: result.finalUrl,
      status: result.status,
      httpStatus: result.httpStatus,
      scanMode: result.scanMode,
      score: result.score,
      criticalCount: result.counts.critical,
      seriousCount: result.counts.serious,
      moderateCount: result.counts.moderate,
      minorCount: result.counts.minor,
      passesCount: result.counts.passes,
      incompleteCount: result.counts.incomplete,
      violationsJson: result.violations as unknown as object,
      newIssuesJson: diff.newIssues as unknown as object,
      resolvedIssuesJson: diff.resolvedIssues as unknown as object,
      errorMessage: result.errorMessage ?? null,
      durationMs: result.durationMs,
    },
  });

  await prisma.site.update({
    where: { id: site.id },
    data: {
      lastScore: result.score,
      lastStatus: result.status,
      lastScannedAt: new Date(),
    },
  });

  return NextResponse.json({ scan: saved, diff, result });
}
