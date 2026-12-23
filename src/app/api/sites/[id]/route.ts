import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function DELETE(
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
  await prisma.site.delete({ where: { id: site.id } });
  return NextResponse.json({ ok: true });
}
