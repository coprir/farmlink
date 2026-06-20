import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function ksh(n: number) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(n);
}

export function compact(n: number) {
  return new Intl.NumberFormat("en-KE", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

// Map a crop display name (e.g. "Coffee (AA)", "Kale (Sukuma)") to its produce image slug.
export function cropSlug(crop: string): string {
  const c = crop.toLowerCase();
  if (c.includes("french") || c.includes("bean")) return "french-beans";
  if (c.includes("kale") || c.includes("sukuma")) return "kale";
  if (c.includes("coffee")) return "coffee";
  if (c.includes("maize") || c.includes("corn")) return "maize";
  if (c.includes("potato")) return "potatoes";
  if (c.includes("tomato")) return "tomatoes";
  if (c.includes("avocado")) return "avocado";
  if (c.includes("onion")) return "onions";
  if (c.includes("cabbage")) return "cabbage";
  if (c.includes("mango")) return "mango";
  if (c.includes("banana")) return "bananas";
  if (c.includes("tea")) return "tea";
  return "tomatoes";
}

export function relativeDate(daysFromNow: number) {
  const d = new Date(2026, 5, 20);
  d.setDate(d.getDate() + daysFromNow);
  return d.toLocaleDateString("en-KE", { day: "numeric", month: "short" });
}
