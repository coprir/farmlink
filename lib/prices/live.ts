// FarmLink live market-price service (server-side).
//
// Pulls REAL-TIME global agricultural commodity futures from Yahoo Finance
// (no API key required) + a live USD→KES FX rate, converts to KES/kg, and
// computes today's % change and a real 14-day history.
//
// Kenyan horticulture crops with no global futures market (tomatoes, potatoes,
// avocado, onions, cabbage, French beans) stay as local "estimated" prices.
//
// Everything is wrapped so a network failure falls back to static data — the
// app never breaks. To plug in an official Kenyan feed later (e.g. KAMIS /
// AMIS), implement another provider with the same MarketPrice shape.

import { MARKET_PRICES, type MarketPrice, type PriceFeed, type PricePoint } from "@/lib/data";

const UA = "Mozilla/5.0 (compatible; FarmLink/1.0; +https://farmlink.africa)";
const FALLBACK_FX = 129.5;

// kg contained in the unit each contract is priced in.
// Yahoo reports `currency` as "USX" (US cents) or "USD" — we normalise to USD first.
type LiveDef = {
  crop: string;
  emoji: string;
  symbol: string; // Yahoo Finance ticker
  kgPerUnit: number; // kg in the priced unit (bushel / lb / cwt / ton)
  market: string;
};

const LIVE: LiveDef[] = [
  { crop: "Maize", emoji: "🌽", symbol: "ZC=F", kgPerUnit: 25.4012, market: "CBOT (Chicago)" },
  { crop: "Coffee (Arabica)", emoji: "☕", symbol: "KC=F", kgPerUnit: 0.453592, market: "ICE (New York)" },
  { crop: "Wheat", emoji: "🌾", symbol: "ZW=F", kgPerUnit: 27.2155, market: "CBOT (Chicago)" },
  { crop: "Soybeans", emoji: "🫘", symbol: "ZS=F", kgPerUnit: 27.2155, market: "CBOT (Chicago)" },
  { crop: "Rice", emoji: "🍚", symbol: "ZR=F", kgPerUnit: 45.3592, market: "CBOT (Chicago)" },
  { crop: "Sugar", emoji: "🍬", symbol: "SB=F", kgPerUnit: 0.453592, market: "ICE (New York)" },
  { crop: "Cocoa", emoji: "🍫", symbol: "CC=F", kgPerUnit: 1000, market: "ICE (New York)" },
  { crop: "Cotton", emoji: "🧵", symbol: "CT=F", kgPerUnit: 0.453592, market: "ICE (New York)" },
];

// Kenyan horticulture (no global futures) — kept as local estimates.
const ESTIMATED_CROPS = ["Tomatoes", "Potatoes", "Avocado", "Onions", "Cabbage", "French Beans"];

async function fetchFx(): Promise<number> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      headers: { "User-Agent": UA },
      next: { revalidate: 600 },
    });
    const data = await res.json();
    const kes = data?.rates?.KES;
    return typeof kes === "number" && kes > 50 ? kes : FALLBACK_FX;
  } catch {
    return FALLBACK_FX;
  }
}

async function fetchCommodity(def: LiveDef, fx: number): Promise<MarketPrice | null> {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      def.symbol
    )}?interval=1d&range=1mo`;
    const res = await fetch(url, { headers: { "User-Agent": UA }, next: { revalidate: 120 } });
    if (!res.ok) return null;
    const data = await res.json();
    const result = data?.chart?.result?.[0];
    const meta = result?.meta;
    if (!meta?.regularMarketPrice) return null;

    const isCents = meta.currency === "USX";
    const toKsh = (raw: number) => ((isCents ? raw / 100 : raw) / def.kgPerUnit) * fx;

    const price = toKsh(meta.regularMarketPrice);
    const prev = meta.chartPreviousClose ? toKsh(meta.chartPreviousClose) : price;
    const change = prev ? ((price - prev) / prev) * 100 : 0;

    // Real 14-day history from the daily closes.
    const ts: number[] = result?.timestamp ?? [];
    const closes: (number | null)[] = result?.indicators?.quote?.[0]?.close ?? [];
    const points: PricePoint[] = [];
    for (let i = Math.max(0, closes.length - 14); i < closes.length; i++) {
      const c = closes[i];
      if (c == null) continue;
      points.push({ day: `D-${closes.length - 1 - i}`, price: Math.round(toKsh(c) * 100) / 100 });
    }

    return {
      crop: def.crop,
      emoji: def.emoji,
      county: def.market,
      price: Math.round(price * 100) / 100,
      change: Math.round(change * 10) / 10,
      history: points.length ? points : MARKET_PRICES[0].history,
      source: "live",
      market: def.market,
    };
  } catch {
    return null;
  }
}

/** Returns the merged live + estimated price feed. Never throws. */
export async function getLivePriceFeed(): Promise<PriceFeed> {
  const fx = await fetchFx();

  const liveResults = await Promise.all(LIVE.map((d) => fetchCommodity(d, fx)));
  const livePrices = liveResults.filter((p): p is MarketPrice => p !== null);

  const estimated: MarketPrice[] = MARKET_PRICES.filter((p) =>
    ESTIMATED_CROPS.some((c) => p.crop.startsWith(c))
  ).map((p) => ({ ...p, source: "estimated" as const }));

  const live = livePrices.length > 0;

  // Live commodities first, then local estimates. If the live feed is fully
  // down, fall back to the full static set so the page still renders.
  const prices = live ? [...livePrices, ...estimated] : MARKET_PRICES.map((p) => ({ ...p, source: "estimated" as const }));

  return {
    prices,
    updatedAt: new Date().toISOString(),
    fxUsdKes: Math.round(fx * 100) / 100,
    live,
  };
}
