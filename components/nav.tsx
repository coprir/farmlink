"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Leaf, Menu, X } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/prices", label: "Market Prices" },
  { href: "/assistant", label: "AI Assistant" },
  { href: "/logistics", label: "Logistics" },
  { href: "/dashboard", label: "Dashboard" },
];

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      <div className="glass border-b border-black/5 dark:border-white/10">
        <nav className="section flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-extrabold">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-leaf-600 text-white shadow-lg shadow-leaf-600/30">
              <Leaf className="h-5 w-5" />
            </span>
            <span>
              Farm<span className="grad-text">Link</span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition hover:bg-black/5 dark:hover:bg-white/10",
                  pathname === l.href && "bg-leaf-50 text-leaf-700 dark:bg-white/10 dark:text-leaf-300"
                )}
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/dashboard" className="btn-primary hidden sm:inline-flex">
              Get started
            </Link>
            <button
              className="grid h-9 w-9 place-items-center rounded-full border border-black/10 md:hidden dark:border-white/15"
              onClick={() => setOpen((o) => !o)}
              aria-label="Menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {open && (
          <div className="border-t border-black/5 px-5 py-3 md:hidden dark:border-white/10">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10"
              >
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
