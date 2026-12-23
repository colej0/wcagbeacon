import vm from "node:vm";
import { JSDOM, VirtualConsole } from "jsdom";
import axe from "axe-core";
import { assertPublicUrl } from "./net-guard";

export type ImpactLevel = "critical" | "serious" | "moderate" | "minor";

export interface ViolationNode {
  target: string[];
  html: string;
  failureSummary: string;
}

export interface NormalizedViolation {
  id: string;
  impact: ImpactLevel;
  description: string;
  help: string;
  helpUrl: string;
  wcagTags: string[];
  plainEnglishFix: string;
  nodes: ViolationNode[];
}

export interface ScanResult {
  status: "ok" | "blocked" | "error";
  url: string;
  finalUrl: string;
  httpStatus: number | null;
  scanMode: "static_html_axe";
  scanModeLabel: string;
  score: number | null;
  counts: {
    critical: number;
    serious: number;
    moderate: number;
    minor: number;
    total: number;
    passes: number;
    incomplete: number;
  };
  violations: NormalizedViolation[];
  errorMessage?: string;
  durationMs: number;
  disclaimer: string;
}

export interface RegressionDiff {
  newIssues: Array<{ id: string; impact: ImpactLevel; help: string; selector: string }>;
  resolvedIssues: Array<{ id: string; impact: ImpactLevel; help: string; selector: string }>;
}

const MAX_BODY_BYTES = 2 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 15_000;
const MAX_REDIRECTS = 5;
const SCAN_DISCLAIMER =
  "Automated checks detect common WCAG 2.2 A/AA code issues in static HTML and do not constitute legal certification or replace manual accessibility testing. Use the WCAGBeacon Chrome extension for full rendered DOM and computed color-contrast checks.";

const PLAIN_FIXES: Record<string, string> = {
  "image-alt": "Add a concise alt attribute describing the image's meaning, or alt='' if the image is purely decorative.",
  "html-has-lang": "Add a valid language attribute to the root <html> element, such as <html lang='en'>.",
  "document-title": "Include a unique, descriptive <title> element inside <head> so screen readers announce the page.",
  label: "Associate every form input with a visible <label for='...'> or an accessible aria-label.",
  "link-name": "Ensure every link has visible text or an aria-label explaining where the link goes.",
  "button-name": "Give every button visible text or an aria-label so assistive technology can announce its action.",
  "heading-order": "Use heading levels (h1, h2, h3) in sequential order without skipping levels.",
  "landmark-one-main": "Wrap the page's primary content in a single <main> landmark element.",
  region: "Place all visible page content inside semantic landmarks such as <header>, <nav>, <main>, or <footer>.",
  "meta-viewport": "Do not disable pinch-to-zoom; remove user-scalable=no and maximum-scale restrictions from the viewport meta tag.",
  "aria-valid-attr": "Fix misspelled or unsupported ARIA attributes so assistive technologies interpret them correctly.",
  "aria-required-attr": "Add the required ARIA attributes for the element's role.",
  "duplicate-id": "Make every id attribute unique across the document so labels and ARIA references point to the right element.",
  "frame-title": "Add a descriptive title attribute to each <iframe> describing its embedded content.",
};

// Serialize jsdom + axe-core scans to keep RSS comfortably below Render's 512 MB limit.
let scanQueue: Promise<unknown> = Promise.resolve();

function enqueueScan<T>(task: () => Promise<T>): Promise<T> {
  const run = scanQueue.then(task, task);
  scanQueue = run.catch(() => {});
  return run;
}

function normalizeImpact(impact: string | null | undefined): ImpactLevel {
  if (impact === "critical" || impact === "serious" || impact === "moderate" || impact === "minor") {
    return impact;
  }
  return "minor";
}

export function computeScore(counts: {
  critical: number;
  serious: number;
  moderate: number;
  minor: number;
}): number {
  const penalty =
    counts.critical * 10 +
    counts.serious * 6 +
    counts.moderate * 3 +
    counts.minor * 1;
  return Math.max(0, Math.min(100, 100 - penalty));
}

async function fetchHtmlSafely(initialUrl: string): Promise<{
  ok: true;
  finalUrl: string;
  httpStatus: number;
  html: string;
} | {
  ok: false;
  status: "blocked" | "error";
  finalUrl: string;
  httpStatus: number | null;
  errorMessage: string;
}> {
  let currentUrl = (await assertPublicUrl(initialUrl)).toString();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      await assertPublicUrl(currentUrl);
      const res = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "WCAGBeaconBot/1.0 (+https://wcagbeacon.onrender.com/support)",
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        if (!loc) {
          return {
            ok: false,
            status: "error",
            finalUrl: currentUrl,
            httpStatus: res.status,
            errorMessage: `Received redirect HTTP ${res.status} without a Location header.`,
          };
        }
        currentUrl = new URL(loc, currentUrl).toString();
        continue;
      }

      if (res.status === 401 || res.status === 403 || res.status === 429 || res.status === 503) {
        return {
          ok: false,
          status: "blocked",
          finalUrl: currentUrl,
          httpStatus: res.status,
          errorMessage: `Site returned HTTP ${res.status} (bot protection or rate limit). Could not scan from the server — use the WCAGBeacon Chrome extension to run a full rendered scan directly in your browser.`,
        };
      }

      if (!res.ok) {
        return {
          ok: false,
          status: "error",
          finalUrl: currentUrl,
          httpStatus: res.status,
          errorMessage: `Site returned HTTP ${res.status}. Could not complete accessibility scan.`,
        };
      }

      const contentType = res.headers.get("content-type") || "";
      if (contentType && !contentType.toLowerCase().includes("html") && !contentType.toLowerCase().includes("xml")) {
        return {
          ok: false,
          status: "error",
          finalUrl: currentUrl,
          httpStatus: res.status,
          errorMessage: `Expected an HTML page but received "${contentType.split(";")[0]}".`,
        };
      }

      const reader = res.body?.getReader();
      if (!reader) {
        const text = await res.text();
        return { ok: true, finalUrl: currentUrl, httpStatus: res.status, html: text.slice(0, MAX_BODY_BYTES) };
      }

      const chunks: Uint8Array[] = [];
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          total += value.byteLength;
          if (total > MAX_BODY_BYTES) {
            chunks.push(value.subarray(0, Math.max(0, value.byteLength - (total - MAX_BODY_BYTES))));
            await reader.cancel();
            break;
          }
          chunks.push(value);
        }
      }
      const html = Buffer.concat(chunks).toString("utf8");

      const lower = html.slice(0, 6000).toLowerCase();
      if (
        (lower.includes("just a moment...") && lower.includes("cloudflare")) ||
        lower.includes("cf-browser-verification") ||
        lower.includes("attention required! | cloudflare")
      ) {
        return {
          ok: false,
          status: "blocked",
          finalUrl: currentUrl,
          httpStatus: res.status,
          errorMessage:
            "This site presented a bot-challenge interstitial instead of page HTML. Use the WCAGBeacon Chrome extension to run a full rendered scan in your browser.",
        };
      }

      return { ok: true, finalUrl: currentUrl, httpStatus: res.status, html };
    }

    return {
      ok: false,
      status: "error",
      finalUrl: currentUrl,
      httpStatus: null,
      errorMessage: "Too many redirects (exceeded 5 hops).",
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    return {
      ok: false,
      status: isAbort ? "blocked" : "error",
      finalUrl: currentUrl,
      httpStatus: null,
      errorMessage: isAbort
        ? "Timed out after 15 seconds while fetching the page. Try the WCAGBeacon Chrome extension for a direct browser scan."
        : err instanceof Error
          ? err.message
          : "Network error while fetching the page.",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function runAccessibilityScan(rawUrl: string): Promise<ScanResult> {
  const startedAt = Date.now();
  const validated = await assertPublicUrl(rawUrl);
  const urlString = validated.toString();

  return enqueueScan(async () => {
    const fetched = await fetchHtmlSafely(urlString);
    if (!fetched.ok) {
      return {
        status: fetched.status,
        url: urlString,
        finalUrl: fetched.finalUrl,
        httpStatus: fetched.httpStatus,
        scanMode: "static_html_axe",
        scanModeLabel: "Static HTML + axe-core scan (server)",
        score: null,
        counts: { critical: 0, serious: 0, moderate: 0, minor: 0, total: 0, passes: 0, incomplete: 0 },
        violations: [],
        errorMessage: fetched.errorMessage,
        durationMs: Date.now() - startedAt,
        disclaimer: SCAN_DISCLAIMER,
      };
    }

    const virtualConsole = new VirtualConsole();
    const dom = new JSDOM(fetched.html, {
      url: fetched.finalUrl,
      runScripts: "outside-only",
      pretendToBeVisual: false,
      virtualConsole,
    });

    try {
      const { window } = dom;
      // Inject local bundled axe-core into JSDOM VM context without executing any page <script> tags.
      vm.runInContext(axe.source, dom.getInternalVMContext());
      const windowAxe = (window as unknown as { axe: typeof axe }).axe;

      const results = await windowAxe.run(window.document.documentElement, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"],
        },
        rules: {
          "color-contrast": { enabled: false },
          "color-contrast-enhanced": { enabled: false },
          "link-in-text-block": { enabled: false },
        },
        resultTypes: ["violations", "passes", "incomplete"],
      });

      const impactOrder: Record<ImpactLevel, number> = {
        critical: 0,
        serious: 1,
        moderate: 2,
        minor: 3,
      };

      const violations: NormalizedViolation[] = results.violations
        .map((v) => {
          const impact = normalizeImpact(v.impact);
          const wcagTags = v.tags.filter((t) => t.startsWith("wcag") || t === "best-practice");
          return {
            id: v.id,
            impact,
            description: v.description,
            help: v.help,
            helpUrl: v.helpUrl,
            wcagTags,
            plainEnglishFix:
              PLAIN_FIXES[v.id] ||
              `${v.help}. Review the flagged HTML element(s) and follow the WCAG guidance link for remediation steps.`,
            nodes: v.nodes.slice(0, 10).map((n) => ({
              target: n.target.map((t) => String(t)),
              html: (n.html || "").slice(0, 400),
              failureSummary: (n.failureSummary || "").slice(0, 400),
            })),
          };
        })
        .sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact]);

      const counts = {
        critical: violations.filter((v) => v.impact === "critical").length,
        serious: violations.filter((v) => v.impact === "serious").length,
        moderate: violations.filter((v) => v.impact === "moderate").length,
        minor: violations.filter((v) => v.impact === "minor").length,
        total: violations.length,
        passes: results.passes.length,
        incomplete: results.incomplete.length,
      };

      return {
        status: "ok",
        url: urlString,
        finalUrl: fetched.finalUrl,
        httpStatus: fetched.httpStatus,
        scanMode: "static_html_axe",
        scanModeLabel: "Static HTML + axe-core scan (server)",
        score: computeScore(counts),
        counts,
        violations,
        durationMs: Date.now() - startedAt,
        disclaimer: SCAN_DISCLAIMER,
      };
    } catch (err) {
      return {
        status: "error",
        url: urlString,
        finalUrl: fetched.finalUrl,
        httpStatus: fetched.httpStatus,
        scanMode: "static_html_axe",
        scanModeLabel: "Static HTML + axe-core scan (server)",
        score: null,
        counts: { critical: 0, serious: 0, moderate: 0, minor: 0, total: 0, passes: 0, incomplete: 0 },
        violations: [],
        errorMessage:
          err instanceof Error
            ? `Scanner error: ${err.message}`
            : "Unexpected error while analyzing HTML.",
        durationMs: Date.now() - startedAt,
        disclaimer: SCAN_DISCLAIMER,
      };
    } finally {
      dom.window.close();
    }
  });
}

export function diffViolations(
  previous: NormalizedViolation[] | null | undefined,
  current: NormalizedViolation[],
): RegressionDiff {
  const flatten = (list: NormalizedViolation[] | null | undefined) => {
    const map = new Map<string, { id: string; impact: ImpactLevel; help: string; selector: string }>();
    for (const v of list ?? []) {
      const selectors = v.nodes.length ? v.nodes.map((n) => n.target.join(" > ")) : ["document"];
      for (const selector of selectors) {
        map.set(`${v.id}::${selector}`, { id: v.id, impact: v.impact, help: v.help, selector });
      }
    }
    return map;
  };

  const prevMap = flatten(previous);
  const currMap = flatten(current);

  const newIssues: RegressionDiff["newIssues"] = [];
  const resolvedIssues: RegressionDiff["resolvedIssues"] = [];

  for (const [key, item] of currMap.entries()) {
    if (!prevMap.has(key)) newIssues.push(item);
  }
  for (const [key, item] of prevMap.entries()) {
    if (!currMap.has(key)) resolvedIssues.push(item);
  }

  return {
    newIssues: newIssues.slice(0, 50),
    resolvedIssues: resolvedIssues.slice(0, 50),
  };
}
