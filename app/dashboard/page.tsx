"use client";

import {
  Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
} from "recharts";
import {
  Wallet, TrendingUp, Star, CreditCard, Plus, Package, ArrowUpRight,
  ShieldCheck, Truck, Clock, CheckCircle2,
} from "lucide-react";
import { FARMER, SALES_TREND, ORDERS, LISTINGS, type Order } from "@/lib/data";
import { Reveal } from "@/components/ui";
import { ksh, compact } from "@/lib/utils";

const STATUS_STYLE: Record<Order["status"], string> = {
  Pending: "bg-soil-100 text-soil-600 dark:bg-white/10 dark:text-leaf-200/70",
  "Paid (Escrow)": "bg-maize-400/20 text-maize-600",
  "In Transit": "bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300",
  Delivered: "bg-leaf-100 text-leaf-700 dark:bg-leaf-500/15 dark:text-leaf-300",
};

const STATUS_ICON: Record<Order["status"], typeof Clock> = {
  Pending: Clock,
  "Paid (Escrow)": ShieldCheck,
  "In Transit": Truck,
  Delivered: CheckCircle2,
};

export default function Dashboard() {
  const myListings = LISTINGS.slice(0, 5);

  const cards = [
    { label: "Wallet balance", value: ksh(FARMER.walletKes), sub: "M-Pesa linked", icon: Wallet, accent: "text-leaf-600" },
    { label: "In escrow", value: ksh(FARMER.pendingKes), sub: "3 active orders", icon: ShieldCheck, accent: "text-maize-600" },
    { label: "Credit score", value: String(FARMER.creditScore), sub: `Loan up to ${compact(FARMER.loanEligibleKes)}`, icon: CreditCard, accent: "text-emerald-600" },
    { label: "Farm rating", value: FARMER.rating.toFixed(1), sub: `${FARMER.reviews} reviews`, icon: Star, accent: "text-maize-500" },
  ];

  return (
    <div className="section py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-soil-500 dark:text-leaf-200/50">Welcome back,</p>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{FARMER.name}</h1>
          <p className="mt-1 text-soil-600 dark:text-leaf-200/60">
            {FARMER.farm} · {FARMER.county} county
          </p>
        </div>
        <button className="btn-primary">
          <Plus className="h-4 w-4" /> New listing
        </button>
      </div>

      {/* Stat cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => (
          <Reveal key={c.label} delay={i * 0.05}>
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <span className={`grid h-10 w-10 place-items-center rounded-xl bg-leaf-50 dark:bg-white/5 ${c.accent}`}>
                  <c.icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-4 text-2xl font-extrabold">{c.value}</p>
              <p className="text-sm font-medium">{c.label}</p>
              <p className="text-xs text-soil-500 dark:text-leaf-200/50">{c.sub}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Sales chart */}
        <Reveal className="lg:col-span-2">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Sales analytics</h2>
                <p className="text-sm text-soil-500 dark:text-leaf-200/50">Last 6 months</p>
              </div>
              <span className="chip bg-leaf-100 text-leaf-700 dark:bg-leaf-500/15 dark:text-leaf-300">
                <ArrowUpRight className="h-3.5 w-3.5" /> +23% MoM
              </span>
            </div>
            <div className="mt-6 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SALES_TREND} margin={{ left: -10, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,120,120,0.15)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="rgba(120,120,120,0.5)" />
                  <YAxis tickFormatter={(v) => compact(v)} tick={{ fontSize: 11 }} stroke="rgba(120,120,120,0.5)" />
                  <Tooltip
                    cursor={{ fill: "rgba(34,197,94,0.08)" }}
                    contentStyle={{ borderRadius: 12, border: "none", background: "#0f1f14", color: "#fff", fontSize: 12 }}
                    formatter={(v: number) => [ksh(v), "Sales"]}
                  />
                  <Bar dataKey="sales" radius={[8, 8, 0, 0]} fill="#16a34a" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Reveal>

        {/* Inventory */}
        <Reveal delay={0.1}>
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Package className="h-5 w-5 text-leaf-600" /> My inventory
            </h2>
            <div className="mt-4 space-y-3">
              {myListings.map((l) => (
                <div key={l.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{l.emoji}</span>
                    <div>
                      <p className="text-sm font-semibold">{l.crop}</p>
                      <p className="text-xs text-soil-500 dark:text-leaf-200/50">{l.quantityKg.toLocaleString()} kg · Grade {l.grade}</p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-leaf-600">{ksh(l.pricePerKg)}/kg</p>
                </div>
              ))}
            </div>
            <button className="btn-ghost mt-5 w-full">Manage all listings</button>
          </div>
        </Reveal>
      </div>

      {/* Orders */}
      <Reveal>
        <div className="card mt-6 overflow-hidden">
          <div className="flex items-center justify-between border-b border-black/5 p-6 dark:border-white/10">
            <h2 className="text-lg font-bold">Recent orders</h2>
            <span className="text-sm text-leaf-600">View all</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-soil-400">
                <tr className="border-b border-black/5 dark:border-white/10">
                  <th className="px-6 py-3 font-medium">Order</th>
                  <th className="px-6 py-3 font-medium">Buyer</th>
                  <th className="px-6 py-3 font-medium">Produce</th>
                  <th className="px-6 py-3 font-medium">Qty</th>
                  <th className="px-6 py-3 font-medium">Total</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {ORDERS.map((o) => {
                  const Icon = STATUS_ICON[o.status];
                  return (
                    <tr key={o.id} className="border-b border-black/5 last:border-0 hover:bg-black/[0.02] dark:border-white/10 dark:hover:bg-white/5">
                      <td className="px-6 py-4 font-mono text-xs">{o.id}</td>
                      <td className="px-6 py-4 font-medium">{o.buyer}</td>
                      <td className="px-6 py-4">{o.emoji} {o.crop}</td>
                      <td className="px-6 py-4 text-soil-500 dark:text-leaf-200/50">{o.qtyKg.toLocaleString()} kg</td>
                      <td className="px-6 py-4 font-semibold">{ksh(o.totalKes)}</td>
                      <td className="px-6 py-4">
                        <span className={`chip ${STATUS_STYLE[o.status]}`}>
                          <Icon className="h-3.5 w-3.5" /> {o.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
