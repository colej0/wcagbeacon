const SAFE_PATH = /^\/[A-Za-z0-9._~!$&'()*+,;=:@/?%-]*$/;

/** Returns an internal path only, so ?next= can never send users off-site. */
export function safeInternalPath(next: string | null | undefined, fallback = "/dashboard"): string {
  if (!next) return fallback;
  let value = next.trim();
  try {
    value = decodeURIComponent(value);
  } catch {
    return fallback;
  }
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value.includes("\\") || value.includes("://") || value.includes("\0")) return fallback;
  if (!SAFE_PATH.test(value)) return fallback;
  return value;
}
