import { NextResponse } from "next/server";
import { z } from "zod";
import { assertPublicUrl } from "@/lib/net-guard";
import { runAccessibilityScan } from "@/lib/scanner";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const scanInputSchema = z.object({
  url: z.string().min(1, "URL is required").max(2048),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = scanInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please enter a valid URL." },
      { status: 400 },
    );
  }

  try {
    await assertPublicUrl(parsed.data.url);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "URL is not allowed." },
      { status: 400 },
    );
  }

  const result = await runAccessibilityScan(parsed.data.url);

  let reportId: string | null = null;
  if (process.env.DATABASE_URL) {
    try {
      const saved = await prisma.scan.create({
        data: {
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
          errorMessage: result.errorMessage ?? null,
          durationMs: result.durationMs,
        },
      });
      reportId = saved.id;
    } catch {
      // Allow free scanner to work even before DB is provisioned.
    }
  }

  return NextResponse.json({ ...result, reportId });
}
