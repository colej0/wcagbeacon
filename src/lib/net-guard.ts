import { lookup, type LookupAddress, type LookupOptions } from "node:dns";
import { isIP } from "node:net";
import { promisify } from "node:util";

const lookupAsync = promisify(lookup) as (
  hostname: string,
  options: LookupOptions & { all: true },
) => Promise<LookupAddress[]>;

const BLOCKED_HOSTS = new Set([
  "localhost",
  "localhost.localdomain",
  "metadata.google.internal",
  "metadata.google.com",
  "instance-data",
  "169.254.169.254",
]);

export function isPrivateIp(ip: string): boolean {
  const value = ip.toLowerCase().replace(/^\[|\]$/g, "");
  if (!isIP(value)) return true;
  if (value === "::1" || value === "0.0.0.0" || value === "::") return true;
  if (
    value.startsWith("127.") ||
    value.startsWith("10.") ||
    value.startsWith("192.168.") ||
    value.startsWith("169.254.") ||
    value.startsWith("0.")
  ) {
    return true;
  }
  const mapped = value.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isPrivateIp(mapped[1]);

  const octets = value.split(".").map(Number);
  if (octets.length === 4 && octets.every((p) => Number.isInteger(p) && p >= 0 && p <= 255)) {
    if (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) return true;
    if (octets[0] === 100 && octets[1] >= 64 && octets[1] <= 127) return true;
    if (octets[0] === 192 && octets[1] === 0 && octets[2] === 0) return true;
    if (octets[0] >= 224) return true;
  }
  if (
    value.startsWith("fc") ||
    value.startsWith("fd") ||
    value.startsWith("fe80:") ||
    value.startsWith("fe9") ||
    value.startsWith("fea") ||
    value.startsWith("feb") ||
    value.startsWith("ff")
  ) {
    return true;
  }
  return false;
}

export function isBlockedHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "").replace(/^\[|\]$/g, "");
  if (!host) return true;
  if (BLOCKED_HOSTS.has(host)) return true;
  if (
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".lan") ||
    host.endsWith(".home.arpa")
  ) {
    return true;
  }
  if (isIP(host) && isPrivateIp(host)) return true;
  return false;
}

export function normalizeTargetUrl(raw: string): URL {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("Please enter a website URL.");
  }
  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    throw new Error("Enter a valid http:// or https:// URL.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Only http:// and https:// URLs are supported.");
  }
  if (url.username || url.password) {
    throw new Error("URLs containing credentials are not allowed.");
  }
  if (isBlockedHostname(url.hostname)) {
    throw new Error("Private, loopback, and internal hosts are blocked.");
  }
  return url;
}

export async function assertPublicUrl(raw: string): Promise<URL> {
  const url = normalizeTargetUrl(raw);
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host)) {
    if (isPrivateIp(host)) {
      throw new Error("Private, loopback, and link-local IP addresses are blocked.");
    }
    return url;
  }
  let results: LookupAddress[];
  try {
    results = await lookupAsync(host, { all: true, verbatim: true });
  } catch {
    throw new Error(`Could not resolve DNS for ${host}.`);
  }
  if (!results.length || results.some((r) => isPrivateIp(r.address))) {
    throw new Error("Host resolves to a private or blocked IP address.");
  }
  return url;
}
