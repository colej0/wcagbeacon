import Link from "next/link";

export const CHROME_STORE_URL =
  "https://chromewebstore.google.com/detail/wcagbeacon-%E2%80%94-accessibilit/jaicnikjaapmjkdcaccihjndklekmhml";

export function ExtensionCtaBanner({
  title = "Check any tab in 1 click",
  description = "The free WCAGBeacon Chrome extension runs axe-core inside your live browser tab, including computed color contrast and JavaScript-rendered UI that server-side HTML scans cannot see.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section
      aria-label="Install the WCAGBeacon Chrome extension"
      className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6"
    >
      <div>
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-700">{description}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-3 sm:mt-0 sm:shrink-0">
        <a
          href={CHROME_STORE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
        >
          Add to Chrome →
        </a>
        <Link
          href="/pricing"
          className="inline-flex items-center rounded-lg border border-indigo-300 bg-white px-4 py-2 text-sm font-semibold text-indigo-800 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
        >
          Start multi-site monitoring
        </Link>
      </div>
    </section>
  );
}
