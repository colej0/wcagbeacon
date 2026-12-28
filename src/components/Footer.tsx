import Link from "next/link";

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white mt-16">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-5">
          <div>
            <p className="text-base font-bold text-slate-900">WCAGBeacon</p>
            <p className="mt-2 text-sm text-slate-600">
              Automated WCAG 2.2 accessibility scanning, multi-site regression monitoring, and white-label client reports.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Free Tools</p>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              <li><Link href="/wcag-checker" className="hover:text-indigo-700">WCAG 2.2 Checker</Link></li>
              <li><Link href="/ada-compliance-checker" className="hover:text-indigo-700">ADA Compliance Checker</Link></li>
              <li><Link href="/contrast-checker" className="hover:text-indigo-700">Color Contrast Checker</Link></li>
              <li><Link href="/eaa-compliance-checker" className="hover:text-indigo-700">EAA Checker</Link></li>
              <li><Link href="/title-ii-accessibility-checker" className="hover:text-indigo-700">Title II Checker</Link></li>
              <li><Link href="/for/agencies" className="hover:text-indigo-700">For Web Agencies</Link></li>
              <li>
                <a href="https://chromewebstore.google.com/detail/wcagbeacon-%E2%80%94-accessibilit/jaicnikjaapmjkdcaccihjndklekmhml" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-700">
                  Add to Chrome
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Product</p>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              <li><Link href="/pricing" className="hover:text-indigo-700">Pricing</Link></li>
              <li><Link href="/dashboard" className="hover:text-indigo-700">Dashboard</Link></li>
              <li><Link href="/signup" className="hover:text-indigo-700">Create Free Account</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Compare</p>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              <li><Link href="/vs/accessibe" className="hover:text-indigo-700">WCAGBeacon vs accessiBe</Link></li>
              <li><Link href="/vs/userway" className="hover:text-indigo-700">WCAGBeacon vs UserWay</Link></li>
              <li><Link href="/vs/wave" className="hover:text-indigo-700">WCAGBeacon vs WAVE</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Legal &amp; Support</p>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              <li><Link href="/privacy" className="hover:text-indigo-700">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-indigo-700">Terms of Service</Link></li>
              <li><Link href="/support" className="hover:text-indigo-700">Support</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-slate-200 pt-6 text-xs text-slate-500 space-y-1">
          <p>
            Disclaimer: Automated accessibility testing catches common WCAG 2.2 code issues and helps guide remediation, but does not constitute legal advice, legal certification, or a full manual accessibility audit.
          </p>
          <p>&copy; {new Date().getFullYear()} WCAGBeacon. Support: linewire@mail.grokbot.com</p>
        </div>
      </div>
    </footer>
  );
}
