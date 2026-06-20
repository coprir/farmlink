"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, BadgeCheck, Leaf, Star, MapPin } from "lucide-react";
import { LISTINGS, COUNTIES, CROPS, type Grade } from "@/lib/data";
import { GradeBadge } from "@/components/ui";
import { ProduceImage } from "@/components/produce-image";
import { ksh, relativeDate, cn } from "@/lib/utils";

export default function Marketplace() {
  const [q, setQ] = useState("");
  const [county, setCounty] = useState("All");
  const [grade, setGrade] = useState<"All" | Grade>("All");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState<"price-asc" | "price-desc" | "rating">("rating");

  const results = useMemo(() => {
    let r = LISTINGS.filter((l) => {
      if (q && !`${l.crop} ${l.farmer} ${l.county}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (county !== "All" && l.county !== county) return false;
      if (grade !== "All" && l.grade !== grade) return false;
      if (verifiedOnly && !l.verified) return false;
      return true;
    });
    r = [...r].sort((a, b) => {
      if (sort === "price-asc") return a.pricePerKg - b.pricePerKg;
      if (sort === "price-desc") return b.pricePerKg - a.pricePerKg;
      return b.rating - a.rating;
    });
    return r;
  }, [q, county, grade, verifiedOnly, sort]);

  return (
    <div className="section py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Marketplace</h1>
          <p className="mt-1 text-soil-600 dark:text-leaf-200/60">
            {results.length} fresh listings from verified farmers across Kenya
          </p>
        </div>
        <span className="chip bg-leaf-100 text-leaf-700 dark:bg-leaf-500/15 dark:text-leaf-300">
          <span className="h-2 w-2 animate-pulse rounded-full bg-leaf-500" /> Live feed
        </span>
      </div>

      {/* Filters */}
      <div className="card mt-6 flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soil-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search crop, farmer or county…"
            className="w-full rounded-full bg-black/[0.04] py-2.5 pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-leaf-500/40 dark:bg-white/[0.06]"
          />
        </div>
        <select value={county} onChange={(e) => setCounty(e.target.value)} className="rounded-full bg-black/[0.04] px-4 py-2.5 text-sm outline-none dark:bg-white/[0.06]">
          <option value="All">All counties</option>
          {COUNTIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={grade} onChange={(e) => setGrade(e.target.value as Grade | "All")} className="rounded-full bg-black/[0.04] px-4 py-2.5 text-sm outline-none dark:bg-white/[0.06]">
          <option value="All">All grades</option>
          <option value="A">Grade A</option>
          <option value="B">Grade B</option>
          <option value="C">Grade C</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="rounded-full bg-black/[0.04] px-4 py-2.5 text-sm outline-none dark:bg-white/[0.06]">
          <option value="rating">Top rated</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
        <button
          onClick={() => setVerifiedOnly((v) => !v)}
          className={cn(
            "chip border px-3 py-2.5 text-sm font-medium transition",
            verifiedOnly ? "border-leaf-500 bg-leaf-50 text-leaf-700 dark:bg-leaf-500/15 dark:text-leaf-300" : "border-black/10 dark:border-white/15"
          )}
        >
          <BadgeCheck className="h-4 w-4" /> Verified only
        </button>
      </div>

      {/* Quick crop chips */}
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        {CROPS.map((c) => (
          <button
            key={c.name}
            onClick={() => setQ(c.name)}
            className="chip shrink-0 border border-black/10 transition hover:bg-leaf-50 dark:border-white/15 dark:hover:bg-white/10"
          >
            {c.emoji} {c.name}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {results.map((l, i) => (
          <motion.article
            key={l.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.03, 0.3) }}
            className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="relative h-36 overflow-hidden">
              <ProduceImage crop={l.crop} emoji={l.emoji} gradient={l.image} className="h-full w-full transition duration-500 group-hover:scale-105" />
              <div className="absolute left-3 top-3 flex gap-1.5">
                {l.verified && (
                  <span className="chip bg-white/90 text-leaf-700">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified
                  </span>
                )}
                {l.organic && (
                  <span className="chip bg-white/90 text-emerald-700">
                    <Leaf className="h-3.5 w-3.5" /> Organic
                  </span>
                )}
              </div>
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold">{l.crop}</h3>
                  <p className="flex items-center gap-1 text-xs text-soil-500 dark:text-leaf-200/50">
                    <MapPin className="h-3 w-3" /> {l.county} · {l.farmer}
                  </p>
                </div>
                <GradeBadge grade={l.grade} />
              </div>
              <div className="mt-3 flex items-end justify-between">
                <div>
                  <p className="text-xl font-extrabold text-leaf-600">{ksh(l.pricePerKg)}<span className="text-xs font-medium text-soil-400">/kg</span></p>
                  <p className="text-xs text-soil-500 dark:text-leaf-200/50">{l.quantityKg.toLocaleString()} kg available</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium">
                  <Star className="h-3.5 w-3.5 fill-maize-400 text-maize-400" /> {l.rating.toFixed(1)}
                </span>
              </div>
              <p className="mt-2 text-xs text-soil-500 dark:text-leaf-200/50">
                {l.harvestInDays <= 0 ? "Harvested · ready now" : `Harvest ${relativeDate(l.harvestInDays)}`}
              </p>
              <button className="btn-primary mt-4 w-full">Request order</button>
            </div>
          </motion.article>
        ))}
      </div>

      {results.length === 0 && (
        <div className="card mt-10 flex flex-col items-center p-12 text-center">
          <SlidersHorizontal className="h-8 w-8 text-soil-400" />
          <p className="mt-3 font-medium">No listings match your filters</p>
          <p className="text-sm text-soil-500">Try widening your search or clearing filters.</p>
        </div>
      )}
    </div>
  );
}
