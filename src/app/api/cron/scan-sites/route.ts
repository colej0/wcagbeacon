import { NextResponse } from "next/server";
import { verifyCronRequest } from "@/lib/cron-auth";
import { prisma } from "@/lib/db";
import {
  diffViolations,
  runAccessibilityScan,
  type NormalizedViolation,
} from "@/lib/scanner";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const auth = verifyCronRequest(request, rawBody);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const dueSites = await prisma.site.findMany({
    where: {
      OR: [{ lastScannedAt: null }, { lastScannedAt: { lt: cutoff } }],
    },
    orderBy: { lastScannedAt: "asc" },
    take: 10,
  });

  let scanned = 0;
  let failed = 0;

  for (const site of dueSites) {
    try {
      const prev = await prisma.scan.findFirst({
        where: { siteId: site.id, status: "ok" },
        orderBy: { createdAt: "desc" },
      });
      const result = await runAccessibilityScan(site.url);
      const diff =
        result.status === "ok" && prev?.violationsJson
          ? diffViolations(
              prev.violationsJson as unknown as NormalizedViolation[],
              result.violations,
            )
          : { newIssues: [], resolvedIssues: [] };

      await prisma.scan.create({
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
      scanned++;
    } catch {
      failed++;
    }
  }

  return NextResponse.json({ ok: true, due: dueSites.length, scanned, failed });
}
