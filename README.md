# 🌍 FarmLink — Africa's AI Agricultural Marketplace

> Connecting farmers, buyers, transporters and agri-service providers into one seamless, AI-powered ecosystem. Built mobile-first for low-bandwidth African networks.

FarmLink eliminates exploitative middlemen, improves farmer profits, digitises agricultural trade, optimises logistics, and modernises Africa's agricultural supply chain — starting in Kenya and scaling across the continent.

![Stack](https://img.shields.io/badge/Next.js-15-black) ![TS](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-3-06b6d4) ![Demo](https://img.shields.io/badge/mode-demo--ready-22c55e)

---

## ✨ This demo

A fully interactive, **production-shaped front end** that runs with **zero API keys** in demo mode:

| Page | What it shows |
|------|---------------|
| `/` | Animated landing — hero, interactive Kenya price map, live ticker, AI demo, testimonials |
| `/marketplace` | Buyer marketplace with live search/filter by crop, county, grade, price, verification |
| `/prices` | **Real-time** global commodity prices (live CBOT/ICE futures + live FX → KES/kg), 14-day history charts, AI forecasts, auto-refresh every 60s |
| `/assistant` | Conversational AI agronomist (price prediction, disease, fertilizer, planting) — EN/SW |
| `/dashboard` | Farmer dashboard — wallet, escrow, credit score, sales analytics, inventory, orders |
| `/logistics` | Transport marketplace + cold-chain warehouse booking |

Highlights: glassmorphism, Framer Motion microinteractions, dark/light mode, animated dashboards, mobile-first responsive layouts, and a low-bandwidth GPU-cheap visual system.

## 🚀 Run it

```bash
npm install
npm run dev          # → http://localhost:3600
```

No keys needed. To go live, copy `.env.example` → `.env` and fill in M-Pesa, AI, and maps keys.

### Live market-price feed

`/prices` and the homepage ticker pull **real-time data** from `GET /api/prices` — no API key required:

- **Commodity futures** (Maize/Corn, Coffee, Wheat, Soybeans, Rice, Sugar, Cocoa, Cotton) from Yahoo Finance, converted to KES/kg using a **live USD→KES FX rate**, with real 14-day history and today's % change. Tagged `LIVE`.
- **Kenyan horticulture** (tomatoes, potatoes, avocado, onions, cabbage, French beans) — no global futures market exists, so these are local model estimates. Tagged `EST`.
- Cached 120s, auto-refreshes client-side every 60s, and falls back to static data if the upstream feed is unavailable.

These are *global benchmark* prices. To serve Kenyan county-level retail prices, add a provider in [`lib/prices/live.ts`](lib/prices/live.ts) (e.g. KAMIS/AMIS) returning the same `MarketPrice` shape.

## 🧱 Tech stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion, Recharts, lucide-react
- **Backend (production):** Node.js + Express, PostgreSQL, Prisma ORM, Redis, BullMQ
- **AI:** OpenAI / Anthropic (chat & forecasting), TensorFlow / ONNX (crop-disease vision)
- **Payments:** Safaricom M-Pesa Daraja, Flutterwave; in-app wallet + escrow
- **Infra:** Docker, Cloudflare CDN, GCP/AWS multi-region, GitHub Actions CI/CD
- **Notifications:** Africa's Talking SMS, WhatsApp Business, web push, email

See **[ARCHITECTURE.md](ARCHITECTURE.md)** for the full product architecture, database schema, API surface, AI workflows, monetization, security, SEO, deployment, and MVP roadmap.

## 📂 Structure

```
farmlink/
├── app/                    # Next.js App Router
│   ├── page.tsx            # Landing
│   ├── marketplace/        # Buyer marketplace
│   ├── prices/             # Live market prices
│   ├── assistant/          # AI agronomist
│   ├── dashboard/          # Farmer dashboard
│   ├── logistics/          # Transport + storage
│   └── api/assistant/      # AI endpoint (demo + live)
├── components/             # Nav, footer, UI, charts, AI chat, map
├── lib/                    # Mock data, AI engine, utils
└── ARCHITECTURE.md         # Full system design
```

## 🌱 Demo accounts

The demo is open — no login required. The farmer dashboard is pre-populated as **Joseph Kiprotich, Cherono Highland Farm, Uasin Gishu**.

---

© 2026 FarmLink Technologies Ltd · Nairobi, Kenya · Built for low-bandwidth Africa
