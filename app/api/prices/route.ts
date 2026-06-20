import { NextResponse } from "next/server";
import { getLivePriceFeed } from "@/lib/prices/live";
import { MARKET_PRICES } from "@/lib/data";

export const runtime = "nodejs";
export const revalidate = 120; // cache the live feed for 2 min (futures are delayed anyway)

// GET /api/prices → real-time commodity feed (Yahoo Finance) + local estimates.
export async function GET() {
  try {
    const feed = await getLivePriceFeed();
    return NextResponse.json(feed, {
      headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300" },
    });
  } catch {
    // Hard fallback — never break the page.
    return NextResponse.json({
      prices: MARKET_PRICES.map((p) => ({ ...p, source: "estimated" as const })),
      updatedAt: new Date().toISOString(),
      fxUsdKes: 129.5,
      live: false,
    });
  }
}
