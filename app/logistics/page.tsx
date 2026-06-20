"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Truck, Snowflake, Star, BadgeCheck, MapPin, Package, Warehouse as WarehouseIcon,
  Route, Users, Clock,
} from "lucide-react";
import { TRANSPORTERS, WAREHOUSES } from "@/lib/data";
import { Reveal } from "@/components/ui";
import { ksh, cn } from "@/lib/utils";

export default function Logistics() {
  const [tab, setTab] = useState<"transport" | "storage">("transport");

  return (
    <div className="section py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Logistics & Storage</h1>
          <p className="mt-1 text-soil-600 dark:text-leaf-200/60">
            Book verified transporters, share cargo, and find cold-chain storage near you.
          </p>
        </div>
        <div className="flex rounded-full border border-black/10 p-1 dark:border-white/15">
          {(["transport", "storage"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium capitalize transition",
                tab === t ? "bg-leaf-600 text-white" : "text-soil-600 dark:text-leaf-200/60"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* highlights */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { icon: Route, title: "Route optimisation", desc: "AI plots the cheapest fuel-efficient route." },
          { icon: Users, title: "Shared cargo", desc: "Split a truck with nearby farmers, split the cost." },
          { icon: MapPin, title: "Live tracking", desc: "Follow your produce from farm to buyer in real time." },
        ].map((h, i) => (
          <Reveal key={h.title} delay={i * 0.05}>
            <div className="card flex items-start gap-3 p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-leaf-50 text-leaf-600 dark:bg-white/5">
                <h.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-semibold">{h.title}</h3>
                <p className="text-sm text-soil-600 dark:text-leaf-200/60">{h.desc}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      {tab === "transport" ? (
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {TRANSPORTERS.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card p-5"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-leaf-600 text-white">
                    <Truck className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="flex items-center gap-1.5 font-bold">
                      {t.name}
                      {t.verified && <BadgeCheck className="h-4 w-4 text-leaf-600" />}
                    </h3>
                    <p className="text-xs text-soil-500 dark:text-leaf-200/50">{t.vehicle} · {t.county}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-medium">
                  <Star className="h-4 w-4 fill-maize-400 text-maize-400" /> {t.rating}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 text-center text-sm">
                <div className="rounded-xl bg-black/[0.03] p-3 dark:bg-white/5">
                  <p className="flex items-center justify-center gap-1 text-xs text-soil-500 dark:text-leaf-200/50"><Package className="h-3 w-3" /> Capacity</p>
                  <p className="font-bold">{(t.capacityKg / 1000).toFixed(1)}T</p>
                </div>
                <div className="rounded-xl bg-black/[0.03] p-3 dark:bg-white/5">
                  <p className="text-xs text-soil-500 dark:text-leaf-200/50">Rate</p>
                  <p className="font-bold">{ksh(t.ratePerKm)}/km</p>
                </div>
                <div className="rounded-xl bg-black/[0.03] p-3 dark:bg-white/5">
                  <p className="flex items-center justify-center gap-1 text-xs text-soil-500 dark:text-leaf-200/50"><Clock className="h-3 w-3" /> ETA</p>
                  <p className="font-bold">{t.eta}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className={cn("chip", t.refrigerated ? "bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300" : "bg-soil-100 text-soil-600 dark:bg-white/10 dark:text-leaf-200/60")}>
                  <Snowflake className="h-3.5 w-3.5" /> {t.refrigerated ? "Cold-chain" : "Standard"}
                </span>
                <button className="btn-primary">Book transport</button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {WAREHOUSES.map((w, i) => {
            const pct = Math.round((w.availableKg / w.capacityKg) * 100);
            return (
              <motion.div
                key={w.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card p-5"
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-leaf-600 text-white">
                    <WarehouseIcon className="h-6 w-6" />
                  </span>
                  {w.coldChain && (
                    <span className="chip bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
                      <Snowflake className="h-3.5 w-3.5" /> Cold-chain
                    </span>
                  )}
                </div>
                <h3 className="mt-3 font-bold">{w.name}</h3>
                <p className="flex items-center gap-1 text-xs text-soil-500 dark:text-leaf-200/50">
                  <MapPin className="h-3 w-3" /> {w.county}
                </p>

                <div className="mt-4">
                  <div className="flex justify-between text-xs text-soil-500 dark:text-leaf-200/50">
                    <span>{(w.availableKg / 1000).toFixed(0)}T available</span>
                    <span>{pct}% free</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                    <div className="h-full rounded-full bg-leaf-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <p className="text-lg font-bold text-leaf-600">{ksh(w.pricePerKgWeek)}</p>
                    <p className="text-xs text-soil-500 dark:text-leaf-200/50">per kg / week</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-medium">
                    <Star className="h-4 w-4 fill-maize-400 text-maize-400" /> {w.rating}
                  </span>
                </div>
                <button className="btn-primary mt-4 w-full">Book storage</button>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
