import Link from "next/link";
import { Leaf } from "lucide-react";

const COLS = [
  { title: "Platform", links: ["Marketplace", "Market Prices", "AI Assistant", "Logistics", "Storage"] },
  { title: "Company", links: ["About", "Careers", "Press", "Impact Report", "Contact"] },
  { title: "Developers", links: ["API Docs", "M-Pesa Integration", "Status", "Open Data"] },
  { title: "Legal", links: ["Privacy", "Terms", "Data Protection (Kenya)", "Cookies"] },
];

export function Footer() {
  return (
    <footer className="border-t border-black/5 bg-leaf-50/50 dark:border-white/10 dark:bg-white/[0.02]">
      <div className="section py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 font-display text-lg font-extrabold">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-leaf-600 text-white">
                <Leaf className="h-5 w-5" />
              </span>
              Farm<span className="grad-text">Link</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-soil-600 dark:text-leaf-200/60">
              Connecting Africa's farmers directly to markets. Fairer prices, smarter logistics,
              and AI in every farmer's pocket.
            </p>
            <p className="mt-4 text-xs text-soil-500 dark:text-leaf-200/40">
              🌍 Live in Kenya · Expanding to Uganda, Tanzania, Rwanda, Nigeria & South Africa
            </p>
          </div>
          {COLS.map((c) => (
            <div key={c.title}>
              <h4 className="text-sm font-semibold">{c.title}</h4>
              <ul className="mt-3 space-y-2">
                {c.links.map((l) => (
                  <li key={l}>
                    <span className="cursor-pointer text-sm text-soil-600 transition hover:text-leaf-600 dark:text-leaf-200/60 dark:hover:text-leaf-300">
                      {l}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-black/5 pt-6 text-xs text-soil-500 sm:flex-row dark:border-white/10 dark:text-leaf-200/40">
          <p>© 2026 FarmLink Technologies Ltd. Nairobi, Kenya.</p>
          <p>Built for low-bandwidth Africa · PWA-ready · EN / SW</p>
        </div>
      </div>
    </footer>
  );
}
