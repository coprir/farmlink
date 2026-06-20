import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight, Sparkles, ShieldCheck, Truck, Wallet, LineChart, Warehouse,
  Leaf, Bot, BadgeCheck, Globe, Quote,
} from "lucide-react";
import { PriceTicker } from "@/components/price-ticker";
import { KenyaMap } from "@/components/kenya-map";
import { AIChat } from "@/components/ai-chat";
import { AnimatedCounter, Reveal } from "@/components/ui";
import { STATS, TESTIMONIALS } from "@/lib/data";

const FEATURES = [
  { icon: Leaf, title: "Sell direct, keep more", desc: "List produce and reach supermarkets, hotels and exporters directly. No exploitative middlemen.", color: "text-leaf-600" },
  { icon: Bot, title: "AI agronomist", desc: "Price forecasts, disease diagnosis from a photo, fertilizer plans and planting schedules — in EN & SW.", color: "text-emerald-600" },
  { icon: LineChart, title: "Live market prices", desc: "Real-time county-level crop prices with 14-day history and AI trend prediction.", color: "text-maize-600" },
  { icon: Truck, title: "Smart logistics", desc: "Book verified transporters, share cargo, optimise routes and track delivery in real time.", color: "text-soil-600" },
  { icon: Wallet, title: "M-Pesa & escrow", desc: "Instant M-Pesa payouts, an in-app wallet, escrow protection and farmer credit scoring.", color: "text-leaf-600" },
  { icon: Warehouse, title: "Storage & cold-chain", desc: "Find and book nearby warehouses and cold storage to cut post-harvest loss.", color: "text-emerald-600" },
];

export default function Home() {
  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <Image
          src="/hero.png"
          alt="Kenyan highland farmland at golden hour"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-white via-white/90 to-white/65 dark:from-[#0a0f0a] dark:via-[#0a0f0a]/90 dark:to-[#0a0f0a]/65" />
        <div className="absolute inset-0 mesh opacity-70" />
        <div className="section relative grid gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="flex flex-col justify-center">
            <Reveal>
              <span className="chip w-fit bg-leaf-100 text-leaf-700 dark:bg-leaf-500/15 dark:text-leaf-300">
                <Sparkles className="h-3.5 w-3.5" /> Africa's AI agricultural marketplace
              </span>
            </Reveal>
            <Reveal delay={0.05}>
              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                Grow more. <span className="grad-text">Earn more.</span>
                <br /> Cut the middlemen.
              </h1>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-5 max-w-lg text-lg text-soil-600 dark:text-leaf-200/70">
                FarmLink connects farmers, buyers, transporters and agri-services into one
                seamless, AI-powered ecosystem — built for African farms and low-bandwidth networks.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/dashboard" className="btn-primary">
                  Start selling <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/marketplace" className="btn-ghost">
                  Browse marketplace
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-soil-500 dark:text-leaf-200/50">
                <span className="inline-flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-leaf-600" /> M-Pesa verified</span>
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-leaf-600" /> Escrow protected</span>
                <span className="inline-flex items-center gap-1.5"><Globe className="h-4 w-4 text-leaf-600" /> EN / Swahili</span>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="flex items-center justify-center">
            <KenyaMap />
          </Reveal>
        </div>
      </section>

      <PriceTicker />

      {/* STATS */}
      <section className="section py-16">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.05}>
              <div className="card p-6 text-center">
                <p className="font-display text-4xl font-extrabold grad-text">
                  <AnimatedCounter to={s.value} suffix={s.suffix} />
                </p>
                <p className="mt-1 text-sm text-soil-500 dark:text-leaf-200/50">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="section py-12">
        <Reveal>
          <h2 className="text-center font-display text-3xl font-extrabold sm:text-4xl">
            One platform, the <span className="grad-text">whole supply chain</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-soil-600 dark:text-leaf-200/60">
            From seed to sale — FarmLink digitises every step of African agricultural trade.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.05}>
              <div className="card group h-full p-6 transition hover:-translate-y-1 hover:shadow-xl">
                <span className={`grid h-12 w-12 place-items-center rounded-xl bg-leaf-50 dark:bg-white/5 ${f.color}`}>
                  <f.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
                <p className="mt-2 text-sm text-soil-600 dark:text-leaf-200/60">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* AI DEMO */}
      <section className="section py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <span className="chip bg-leaf-100 text-leaf-700 dark:bg-leaf-500/15 dark:text-leaf-300">
              <Bot className="h-3.5 w-3.5" /> Try it live
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
              An <span className="grad-text">AI agronomist</span> in every farmer's pocket
            </h2>
            <p className="mt-4 max-w-md text-soil-600 dark:text-leaf-200/60">
              Ask about prices, diagnose crop diseases from a photo, get fertilizer and planting
              advice — in English or Swahili. It works on a basic smartphone over 2G.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {["Predict crop prices 2 weeks out", "Diagnose disease from a leaf photo", "Fertilizer & planting plans by county", "Weather & climate-risk alerts"].map((x) => (
                <li key={x} className="flex items-center gap-2">
                  <BadgeCheck className="h-5 w-5 text-leaf-600" /> {x}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <AIChat compact />
          </Reveal>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section py-16">
        <Reveal>
          <h2 className="text-center font-display text-3xl font-extrabold sm:text-4xl">
            Real farmers, <span className="grad-text">real income</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.08}>
              <figure className="card h-full p-6">
                <Quote className="h-7 w-7 text-leaf-300" />
                <blockquote className="mt-3 text-sm leading-relaxed text-soil-700 dark:text-leaf-100/80">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className={`h-10 w-10 rounded-full bg-gradient-to-br ${t.avatar}`} />
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-soil-500 dark:text-leaf-200/50">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="section pb-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-leaf-700 px-8 py-16 text-center text-white">
            <div className="mesh absolute inset-0 opacity-40" />
            <div className="relative">
              <h2 className="font-display text-3xl font-extrabold sm:text-4xl">
                Ready to transform your harvest?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-leaf-50/80">
                Join 128,000+ farmers and buyers trading fairly across Kenya and Africa.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/dashboard" className="btn bg-white text-leaf-700 hover:bg-leaf-50">
                  Create free account <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/marketplace" className="btn border border-white/30 text-white hover:bg-white/10">
                  Explore marketplace
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
