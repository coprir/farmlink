"use client";

import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { MARKET_PRICES, type MarketPrice, type PriceFeed } from "@/lib/data";
import { ksh } from "@/lib/utils";

export function PriceTicker() {
  const [prices, setPrices] = useState<MarketPrice[]>(MARKET_PRICES);

  useEffect(() => {
    let alive = true;
    fetch("/api/prices")
      .then((r) => r.json())
      .then((feed: PriceFeed) => {
        if (alive && feed?.prices?.length) setPrices(feed.prices);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const items = [...prices, ...prices]; // duplicate for seamless loop
  return (
    <div className="relative overflow-hidden border-y border-black/5 bg-white/40 py-3 dark:border-white/10 dark:bg-white/[0.02]">
      <div className="flex w-max animate-ticker gap-8 px-4">
        {items.map((p, i) => {
          const up = p.change >= 0;
          return (
            <div key={i} className="flex items-center gap-2 whitespace-nowrap text-sm">
              <span className="text-base">{p.emoji}</span>
              <span className="font-semibold">{p.crop}</span>
              <span className="text-soil-500 dark:text-leaf-200/50">{ksh(p.price)}/kg</span>
              <span
                className={`inline-flex items-center gap-0.5 font-medium ${
                  up ? "text-leaf-600" : "text-red-500"
                }`}
              >
                {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                {Math.abs(p.change)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
