import { createHmac, timingSafeEqual } from "node:crypto";

const MAX_SKEW_MS = 5 * 60 * 1000;

export function signCronPayload(secret: string, timestamp: string, body: string): string {
  return createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
}

export function verifyCronRequest(request: Request, body: string) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return { ok: false as const, status: 503, error: "CRON_SECRET is not configured" };
  }
  const timestamp = request.headers.get("x-wcagbeacon-cron-timestamp") || "";
  const signature = request.headers.get("x-wcagbeacon-cron-signature") || "";
  if (!timestamp || !signature) {
    return { ok: false as const, status: 401, error: "Missing cron signature headers" };
  }
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() - ts) > MAX_SKEW_MS) {
    return { ok: false as const, status: 401, error: "Cron timestamp is outside the 5-minute window" };
  }
  const expected = signCronPayload(secret, timestamp, body);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false as const, status: 401, error: "Invalid cron signature" };
  }
  return { ok: true as const };
}
