"use client";

import { useId, useMemo, useState } from "react";

interface Rgb {
  r: number;
  g: number;
  b: number;
}

const PRESETS: { name: string; fg: string; bg: string }[] = [
  { name: "Slate on white", fg: "#0f172a", bg: "#ffffff" },
  { name: "White on indigo", fg: "#ffffff", bg: "#4338ca" },
  { name: "Indigo link on white", fg: "#4338ca", bg: "#ffffff" },
  { name: "White on emerald", fg: "#ffffff", bg: "#047857" },
  { name: "Light gray on white (fails)", fg: "#9ca3af", bg: "#ffffff" },
  { name: "Amber on white (fails)", fg: "#f59e0b", bg: "#ffffff" },
];

export function parseHex(input: string): Rgb | null {
  let s = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(s)) {
    s = s
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
  return {
    r: parseInt(s.slice(0, 2), 16),
    g: parseInt(s.slice(2, 4), 16),
    b: parseInt(s.slice(4, 6), 16),
  };
}

export function toHex({ r, g, b }: Rgb): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
  );
}

function linearize(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** WCAG 2.x relative luminance (sRGB). */
export function relativeLuminance(rgb: Rgb): number {
  return 0.2126 * linearize(rgb.r) + 0.7152 * linearize(rgb.g) + 0.0722 * linearize(rgb.b);
}

/** WCAG contrast ratio, from 1 to 21. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

function mix(from: Rgb, to: Rgb, t: number): Rgb {
  return {
    r: Math.round(from.r + (to.r - from.r) * t),
    g: Math.round(from.g + (to.g - from.g) * t),
    b: Math.round(from.b + (to.b - from.b) * t),
  };
}

function distance(a: Rgb, b: Rgb): number {
  return Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2);
}

export interface FixSuggestion {
  hex: string;
  ratio: number;
  direction: "darker" | "lighter";
}

/**
 * Finds the closest foreground color, darkening toward black or lightening toward white,
 * that reaches the target contrast against the background.
 */
export function suggestAccessibleForeground(fg: Rgb, bg: Rgb, target = 4.5): FixSuggestion | null {
  const candidates: FixSuggestion[] = [];
  const directions: { to: Rgb; direction: "darker" | "lighter" }[] = [
    { to: { r: 0, g: 0, b: 0 }, direction: "darker" },
    { to: { r: 255, g: 255, b: 255 }, direction: "lighter" },
  ];
  for (const { to, direction } of directions) {
    for (let step = 1; step <= 255; step++) {
      const candidate = mix(fg, to, step / 255);
      const ratio = contrastRatio(candidate, bg);
      if (ratio >= target) {
        candidates.push({ hex: toHex(candidate), ratio, direction });
        break;
      }
    }
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => {
    const da = distance(parseHex(a.hex)!, fg);
    const db = distance(parseHex(b.hex)!, fg);
    return da - db;
  });
  return candidates[0];
}

const CHECKS: { label: string; threshold: number; note: string }[] = [
  { label: "WCAG AA Normal text", threshold: 4.5, note: "1.4.3 Contrast (Minimum)" },
  { label: "WCAG AA Large text", threshold: 3.0, note: "1.4.3, 18pt+ or 14pt+ bold" },
  { label: "WCAG AAA Normal text", threshold: 7.0, note: "1.4.6 Contrast (Enhanced)" },
  { label: "WCAG AAA Large text", threshold: 4.5, note: "1.4.6, 18pt+ or 14pt+ bold" },
  { label: "UI components & graphics", threshold: 3.0, note: "1.4.11 Non-text Contrast" },
];

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const id = useId();
  const parsed = parseHex(value);
  const pickerValue = parsed ? toHex(parsed) : "#000000";
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-slate-900">
        {label}
      </label>
      <div className="mt-1.5 flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} color picker`}
          value={pickerValue}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-12 shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
        />
        <input
          id={id}
          type="text"
          spellCheck={false}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={parsed ? undefined : true}
          aria-describedby={parsed ? undefined : `${id}-error`}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-mono text-base text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
        />
      </div>
      {!parsed && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-700">
          Enter a hex color such as #1e293b or #fff.
        </p>
      )}
    </div>
  );
}

function Badge({ pass }: { pass: boolean }) {
  return (
    <span
      className={`inline-flex min-w-[3.5rem] items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${
        pass ? "border-emerald-300 bg-emerald-100 text-emerald-900" : "border-red-300 bg-red-100 text-red-900"
      }`}
    >
      {pass ? "Pass" : "Fail"}
    </span>
  );
}

export function ContrastCheckerClient() {
  const [fgText, setFgText] = useState("#767676");
  const [bgText, setBgText] = useState("#ffffff");

  const fg = parseHex(fgText);
  const bg = parseHex(bgText);
  const valid = Boolean(fg && bg);

  const ratio = useMemo(() => (fg && bg ? contrastRatio(fg, bg) : null), [fg, bg]);
  const suggestion = useMemo(
    () => (fg && bg && contrastRatio(fg, bg) < 4.5 ? suggestAccessibleForeground(fg, bg, 4.5) : null),
    [fg, bg],
  );

  const fgCss = fg ? toHex(fg) : "#000000";
  const bgCss = bg ? toHex(bg) : "#ffffff";
  const ratioLabel = ratio === null ? "—" : `${(Math.floor(ratio * 100) / 100).toFixed(2)}:1`;

  function swap() {
    setFgText(bgText);
    setBgText(fgText);
  }

  return (
    <section aria-label="Color contrast checker" className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-6 lg:col-span-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <ColorField label="Foreground (text) color" value={fgText} onChange={setFgText} />
          <ColorField label="Background color" value={bgText} onChange={setBgText} />
          <button
            type="button"
            onClick={swap}
            className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
          >
            ⇄ Swap colors
          </button>

          <div>
            <p className="text-sm font-semibold text-slate-900">Preset pairs</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setFgText(p.fg);
                    setBgText(p.bg);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-800 hover:border-indigo-400 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-slate-300 text-[9px] font-bold"
                    style={{ backgroundColor: p.bg, color: p.fg }}
                  >
                    A
                  </span>
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-slate-900">Contrast ratio</p>
          <p aria-live="polite" className="mt-1 text-4xl font-extrabold tracking-tight text-slate-900">
            {ratioLabel}
          </p>
          {!valid && <p className="mt-1 text-sm text-slate-600">Fix the hex values above to calculate contrast.</p>}
          {ratio !== null && (
            <ul className="mt-4 divide-y divide-slate-100">
              {CHECKS.map((c) => (
                <li key={c.label} className="flex items-center justify-between gap-3 py-2">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{c.label}</p>
                    <p className="text-xs text-slate-500">
                      Requires {c.threshold.toFixed(1)}:1 &bull; {c.note}
                    </p>
                  </div>
                  <Badge pass={ratio >= c.threshold} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="space-y-6 lg:col-span-3">
        <div
          className="rounded-2xl border border-slate-200 p-6 shadow-sm"
          style={{ backgroundColor: bgCss, color: fgCss }}
        >
          <p className="text-xs font-semibold uppercase tracking-wide opacity-80">Live preview</p>
          <h3 className="mt-3 text-3xl font-bold">Large bold heading sample</h3>
          <p className="mt-3 text-base leading-relaxed">
            Normal body text at 16px. WCAG AA requires at least 4.5:1 for normal text and 3:1 for large text
            (24px, or about 18.7px when bold). Check that links, buttons, and form labels stay readable too.
          </p>
          <p className="mt-3 text-base">
            <span className="underline">An underlined link sample</span>
          </p>
          <div className="mt-5">
            <span
              className="inline-flex items-center rounded-lg border-2 px-4 py-2 text-sm font-semibold"
              style={{ borderColor: fgCss }}
            >
              Button sample
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-slate-900">Auto-fix suggestion</h3>
          {ratio === null ? (
            <p className="mt-1 text-sm text-slate-600">Enter two valid hex colors to see suggestions.</p>
          ) : ratio >= 4.5 ? (
            <p className="mt-1 text-sm text-slate-700">
              This pair already meets WCAG AA for normal text (4.5:1).
              {ratio < 7 && " Darken or lighten the foreground further if you want to reach AAA (7:1)."}
            </p>
          ) : suggestion ? (
            <div className="mt-2 space-y-3">
              <p className="text-sm text-slate-700">
                Nearest {suggestion.direction} foreground that reaches 4.5:1 against {bgCss}:
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold"
                  style={{ backgroundColor: bgCss, color: suggestion.hex }}
                >
                  Sample text {suggestion.hex}
                </span>
                <span className="text-sm text-slate-700">
                  Ratio {(Math.floor(suggestion.ratio * 100) / 100).toFixed(2)}:1
                </span>
                <button
                  type="button"
                  onClick={() => setFgText(suggestion.hex)}
                  className="inline-flex items-center rounded-lg bg-indigo-700 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                >
                  Use {suggestion.hex}
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-1 text-sm text-slate-700">
              No foreground color can reach 4.5:1 against {bgCss}, because this background is close to mid-tone.
              Choose a lighter or darker background instead.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
