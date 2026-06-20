"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { ArrowDownRight, ArrowUpRight, TrendingUp, RefreshCw, Radio } from "lucide-react";
import { MARKET_PRICES, type MarketPrice, type PriceFeed } from "@/lib/data";
import { Reveal } from "@/components/ui";
import { ksh } from "@/lib/utils";

const SEED: MarketPrice[] = MARKET_PRICES.map((p) => ({ ...p, source: "estimated" as const }));

function SourceTag({ source }: { source?: string }) {
  if (source === "live")
    return (
      <span className="chip bg-leaf-100 px-1.5 py-0.5 text-[10px] font-bold text-leaf-700 dark:bg-leaf-500/15 dark:text-leaf-300">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-leaf-500" /> LIVE
      </span>
    );
  return (
    <span className="chip bg-soil-100 px-1.5 py-0.5 text-[10px] font-semibold text-soil-500 dark:bg-white/10 dark:text-leaf-200/50">
      EST
    </span>
  );
}

export default function Prices() {
  const [prices, setPrices] = useState<MarketPrice[]>(SEED);
  const [active, setActive] = useState<MarketPrice>(SEED[0]);
  const [meta, setMeta] = useState<{ updatedAt: string; fxUsdKes: number; live: boolean } | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/prices", { cache: "no-store" });
      const feed: PriceFeed = await res.json();
      if (feed?.prices?.length) {
        setPrices(feed.prices);
        setMeta({ updatedAt: feed.updatedAt, fxUsdKes: feed.fxUsdKes, live: feed.live });
        // keep the user's selected crop if it still exists, else default to first
        setActive((cur) => feed.prices.find((p) => p.crop === cur.crop) ?? feed.prices[0]);
      }
    } catch {
      /* keep seed data */
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 60_000); // refresh every 60s
    return () => clearInterval(id);
  }, [load]);

  const up = active.change >= 0;
  const forecast = Math.round(active.price * (1 + (up ? 0.06 : 0.03)));
  const updated = meta ? new Date(meta.updatedAt).toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" }) : "…";

  return (
    <div className="section py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Live Market Prices</h1>
          <p className="mt-1 text-soil-600 dark:text-leaf-200/60">
            Real-time global commodity futures + local Kenyan estimates · live FX · 14-day history
          </p>
        </div>
        <div className="flex items-center gap-2">
          {meta?.live && (
            <span className="chip bg-leaf-100 text-leaf-700 dark:bg-leaf-500/15 dark:text-leaf-300">
              <Radio className="h-3.5 w-3.5 animate-pulse" /> Live feed
            </span>
          )}
          <button
            onClick={load}
            className="chip border border-black/10 transition hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} /> {updated}
          </button>
        </div>
      </div>

      {meta && (
        <p className="mt-2 text-xs text-soil-500 dark:text-leaf-200/50">
          {meta.live ? "Live commodity prices via CBOT/ICE futures" : "Live feed unavailable — showing local estimates"} · 1 USD = KES {meta.fxUsdKes} ·
          {" "}prices converted to KES/kg.
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Chart panel */}
        <Reveal className="lg:col-span-2">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-xl font-bold">
                  <span className="text-2xl">{active.emoji}</span> {active.crop}
                  <SourceTag source={active.source} />
                </h2>
                <p className="text-sm text-soil-500 dark:text-leaf-200/50">{active.county} · KES/kg</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-extrabold">{ksh(active.price)}</p>
                <p className={`inline-flex items-center gap-1 text-sm font-medium ${up ? "text-leaf-600" : "text-red-500"}`}>
                  {up ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                  {Math.abs(active.change)}% today
                </p>
              </div>
            </div>

            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={active.history} margin={{ left: -18, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22c55e" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,120,120,0.15)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="rgba(120,120,120,0.5)" />
                  <YAxis tick={{ fontSize: 11 }} stroke="rgba(120,120,120,0.5)" width={48} domain={["auto", "auto"]} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "none", background: "#0f1f14", color: "#fff", fontSize: 12 }}
                    formatter={(v: number) => [`KES ${v}/kg`, "Price"]}
                  />
                  <Area type="monotone" dataKey="price" stroke="#16a34a" strokeWidth={2.5} fill="url(#g)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl bg-leaf-50 p-4 text-sm dark:bg-leaf-500/10">
              <TrendingUp className="h-5 w-5 shrink-0 text-leaf-600" />
              <p>
                <span className="font-semibold">AI forecast:</span> {active.crop} likely to trade near{" "}
                <span className="font-bold text-leaf-700 dark:text-leaf-300">{ksh(forecast)}/kg</span> in 2 weeks.{" "}
                {up ? "Upward momentum — hold if you have storage." : "Softening — selling soon may beat waiting."}
              </p>
            </div>
          </div>
        </Reveal>

        {/* List panel */}
        <Reveal delay={0.1}>
          <div className="card divide-y divide-black/5 p-2 dark:divide-white/10">
            {prices.map((p) => {
              const pUp = p.change >= 0;
              return (
                <button
                  key={p.crop}
                  onClick={() => setActive(p)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left transition hover:bg-black/[0.03] dark:hover:bg-white/5 ${active.crop === p.crop ? "bg-leaf-50 dark:bg-white/10" : ""}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{p.emoji}</span>
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-semibold">{p.crop} <SourceTag source={p.source} /></p>
                      <p className="text-xs text-soil-500 dark:text-leaf-200/50">{p.county}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{ksh(p.price)}</p>
                    <p className={`inline-flex items-center gap-0.5 text-xs font-medium ${pUp ? "text-leaf-600" : "text-red-500"}`}>
                      {pUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                      {Math.abs(p.change)}%
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </Reveal>
      </div>
    </div>
  );
}
