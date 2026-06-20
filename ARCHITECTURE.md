# FarmLink — System Architecture & Product Blueprint

This document covers the full design behind the FarmLink demo: architecture, data model, APIs, AI, monetization, security, SEO, deployment, mobile strategy, UX copy, and the MVP roadmap.

---

## 1. Product architecture

```
                       ┌─────────────────────────────────────────────┐
                       │                 Clients                      │
                       │  PWA (Next.js)  ·  Android/iOS (React Native)│
                       │  SMS/USSD (feature phones)  ·  WhatsApp bot  │
                       └───────────────┬─────────────────────────────┘
                                       │  HTTPS / WSS
                          ┌────────────▼────────────┐
                          │   Cloudflare CDN + WAF   │
                          └────────────┬────────────┘
                          ┌────────────▼────────────┐
                          │   API Gateway (Node/     │
                          │   Express + tRPC/REST)   │
                          │   Auth · Rate-limit · RBAC│
                          └──┬───────┬───────┬───────┘
            ┌────────────────┘       │       └────────────────┐
   ┌────────▼────────┐   ┌───────────▼─────────┐   ┌──────────▼─────────┐
   │ Core Services    │   │ AI Services         │   │ Fintech Services    │
   │ • Users/Auth     │   │ • Chat agronomist   │   │ • Wallet / Ledger   │
   │ • Listings       │   │ • Price forecast    │   │ • M-Pesa Daraja     │
   │ • Orders         │   │ • Disease vision    │   │ • Flutterwave       │
   │ • Marketplace    │   │ • Demand forecast   │   │ • Escrow            │
   │ • Logistics      │   │ • Recommendations   │   │ • Credit scoring    │
   │ • Storage        │   │ (OpenAI/Anthropic + │   │ • Invoicing         │
   │ • Notifications  │   │  TF/ONNX models)    │   │                     │
   └────────┬─────────┘   └──────────┬──────────┘   └──────────┬─────────┘
            │                        │                          │
   ┌────────▼────────────────────────▼──────────────────────────▼────────┐
   │  Data layer:  PostgreSQL (primary)  ·  Redis (cache/queues)          │
   │  PostGIS (geo)  ·  TimescaleDB (price series)  ·  S3/GCS (media)      │
   │  Pinecone/pgvector (RAG)  ·  Kafka/PubSub (events)                    │
   └──────────────────────────────────────────────────────────────────────┘
```

**Principles**: API-first, event-driven, offline-first clients, multi-region read replicas, and graceful degradation to SMS/USSD where data is scarce.

---

## 2. Database schema (PostgreSQL / Prisma)

```prisma
model User {
  id            String   @id @default(cuid())
  phone         String   @unique         // primary identity in Kenya
  email         String?  @unique
  name          String
  role          Role     @default(FARMER)
  county        String?
  language      Lang     @default(EN)
  verified      Boolean  @default(false)
  rating        Float    @default(0)
  createdAt     DateTime @default(now())
  farm          Farm?
  listings      Listing[]
  ordersBuyer   Order[]  @relation("buyer")
  wallet        Wallet?
  creditScore   CreditScore?
}

enum Role { FARMER BUYER TRANSPORTER WAREHOUSE ADMIN }
enum Lang { EN SW }
enum Grade { A B C }

model Farm {
  id        String  @id @default(cuid())
  userId    String  @unique
  user      User    @relation(fields: [userId], references: [id])
  name      String
  county    String
  lat       Float?
  lng       Float?
  sizeAcres Float?
}

model Listing {
  id          String   @id @default(cuid())
  farmerId    String
  farmer      User     @relation(fields: [farmerId], references: [id])
  crop        String
  quantityKg  Int
  pricePerKg  Decimal
  grade       Grade
  organic     Boolean  @default(false)
  harvestDate DateTime?
  county      String
  photos      String[]                 // S3 keys
  status      ListingStatus @default(ACTIVE)
  createdAt   DateTime @default(now())
  orders      Order[]
}

enum ListingStatus { ACTIVE SOLD EXPIRED HIDDEN }

model Order {
  id          String   @id @default(cuid())
  listingId   String
  listing     Listing  @relation(fields: [listingId], references: [id])
  buyerId     String
  buyer       User     @relation("buyer", fields: [buyerId], references: [id])
  quantityKg  Int
  totalKes    Decimal
  status      OrderStatus @default(PENDING)
  escrowId    String?
  shipmentId  String?
  createdAt   DateTime @default(now())
}

enum OrderStatus { PENDING PAID_ESCROW IN_TRANSIT DELIVERED RELEASED CANCELLED DISPUTED }

model Wallet {
  id        String  @id @default(cuid())
  userId    String  @unique
  balance   Decimal @default(0)
  currency  String  @default("KES")
  txns      Transaction[]
}

model Transaction {
  id        String   @id @default(cuid())
  walletId  String
  wallet    Wallet   @relation(fields: [walletId], references: [id])
  type      TxType
  amount    Decimal
  ref       String?                    // M-Pesa receipt etc.
  createdAt DateTime @default(now())
}

enum TxType { DEPOSIT WITHDRAWAL ESCROW_HOLD ESCROW_RELEASE PAYOUT FEE LOAN_DISBURSE LOAN_REPAY }

model Escrow {
  id        String  @id @default(cuid())
  orderId   String  @unique
  amount    Decimal
  state     EscrowState @default(HELD)
}
enum EscrowState { HELD RELEASED REFUNDED }

model Shipment {
  id            String  @id @default(cuid())
  orderId       String  @unique
  transporterId String
  originLat     Float
  originLng     Float
  destLat       Float
  destLng       Float
  status        ShipmentStatus @default(BOOKED)
  etaMinutes    Int?
}
enum ShipmentStatus { BOOKED PICKED_UP IN_TRANSIT DELIVERED }

model Warehouse {
  id          String  @id @default(cuid())
  name        String
  county      String
  capacityKg  Int
  availableKg Int
  coldChain   Boolean @default(false)
  pricePerKgWeek Decimal
}

model PricePoint {                      // TimescaleDB hypertable
  crop      String
  county    String
  price     Decimal
  recordedAt DateTime @default(now())
  @@index([crop, county, recordedAt])
}

model CreditScore {
  id        String @id @default(cuid())
  userId    String @unique
  score     Int                         // 300–850
  loanLimit Decimal
  updatedAt DateTime @updatedAt
}
```

---

## 3. API structure (REST + WebSocket)

```
AUTH
  POST   /api/auth/otp/request          # phone OTP (Africa's Talking)
  POST   /api/auth/otp/verify           # → JWT (access + refresh)
  POST   /api/auth/oauth/google
  GET    /api/me

LISTINGS / MARKETPLACE
  GET    /api/listings?crop&county&grade&minPrice&maxPrice&verified&sort
  POST   /api/listings                  # farmer creates (multipart photos)
  PATCH  /api/listings/:id
  GET    /api/listings/:id
  GET    /api/recommendations           # personalised buyer feed

ORDERS / ESCROW
  POST   /api/orders                    # buyer requests
  POST   /api/orders/:id/pay            # → M-Pesa STK push → escrow
  POST   /api/orders/:id/confirm        # buyer confirms delivery → release
  GET    /api/orders?role=farmer|buyer

PRICES
  GET    /api/prices?crop&county
  GET    /api/prices/:crop/history?days=14
  GET    /api/prices/:crop/forecast     # AI 14-day forecast

AI
  POST   /api/assistant                 # chat (EN/SW)
  POST   /api/ai/diagnose               # image → disease + treatment
  GET    /api/ai/demand-forecast?crop&county

LOGISTICS / STORAGE
  GET    /api/transporters?county&refrigerated&minCapacity
  POST   /api/shipments                 # book + route optimise
  WS     /ws/track/:shipmentId          # live GPS
  GET    /api/warehouses?county&coldChain
  POST   /api/warehouses/:id/book

FINTECH
  GET    /api/wallet
  POST   /api/wallet/withdraw           # → M-Pesa B2C
  GET    /api/credit/score
  POST   /api/loans/apply
  GET    /api/invoices/:orderId         # PDF

PAYMENTS (webhooks)
  POST   /api/webhooks/mpesa/stk
  POST   /api/webhooks/mpesa/b2c
  POST   /api/webhooks/flutterwave

ADMIN
  GET    /api/admin/metrics
  GET    /api/admin/fraud/flags
  GET    /api/admin/users
```

---

## 4. Frontend component structure

```
components/
  nav.tsx, footer.tsx, theme-toggle.tsx
  ui.tsx            # AnimatedCounter, Reveal, GradeBadge, Sparkline
  price-ticker.tsx  # marquee of live prices
  kenya-map.tsx     # interactive hotspot map
  ai-chat.tsx       # streaming chat widget (reused on / and /assistant)
app/
  layout.tsx        # Nav + Footer shell, theme provider, fonts, metadata
  page.tsx          # composed landing sections
  <feature>/page.tsx
lib/
  data.ts           # typed domain models + demo dataset
  ai.ts             # demo agronomist engine (EN/SW intent routing)
  utils.ts          # cn(), ksh(), compact(), relativeDate()
```

Design tokens live in `tailwind.config.ts` (leaf / soil / maize palette) and `globals.css` (`.glass`, `.card`, `.btn-*`, `.mesh`).

---

## 5. Dashboard wireframes (described)

- **Farmer dashboard** — 4 KPI cards (wallet, escrow, credit score, rating) → sales bar chart + inventory list → orders table with status pills. New-listing CTA top-right.
- **Buyer marketplace** — sticky filter bar (search, county, grade, sort, verified toggle) → quick crop chips → responsive product card grid (2→3→4 cols).
- **Prices** — 2/3 chart panel (area chart + AI forecast callout) beside 1/3 selectable crop list.
- **Logistics** — segmented control (Transport / Storage) → highlight strip → transporter or warehouse cards with capacity, rate, ETA, book CTA.
- **Admin** (future) — metrics grid, fraud flag queue, transaction monitor, AI health panel.

---

## 6. Landing page design

Hero (headline + dual CTA + trust badges) over a soft `mesh` gradient, paired with the interactive Kenya price map → live price ticker → animated stat counters → 6-feature grid → live AI demo → testimonials → gradient CTA band. All sections reveal on scroll via `<Reveal>`; motion respects `prefers-reduced-motion`.

---

## 7. Authentication flows

1. **Phone-first OTP** (primary in Kenya): enter phone → SMS OTP via Africa's Talking → JWT. No email required.
2. **OAuth** (Google) for buyers/agribusiness.
3. **USSD/SMS fallback** for feature phones: `*384*FARMLINK#` menu maps to the same core services.
4. **RBAC**: `FARMER | BUYER | TRANSPORTER | WAREHOUSE | ADMIN`; JWT carries role + verified claim; middleware guards every route. Refresh-token rotation; device binding for payouts.

---

## 8. AI assistant workflows

```
User message ──► language detect (EN/SW) ──► intent router
   ├── price        → query TimescaleDB + forecast model → answer + chips
   ├── disease      → request photo → vision model (TF/ONNX, 38 classes)
   │                  → treatment from agronomy KB (RAG over pgvector)
   ├── fertilizer   → soil/crop/county rules + KB
   ├── planting     → crop calendar × weather (climate API)
   └── general      → LLM (OpenAI/Anthropic) with FarmLink system prompt + RAG
```

- **Demo mode** (this repo) uses the deterministic engine in `lib/ai.ts` so it works offline.
- **Disease vision**: MobileNet/EfficientNet fine-tuned on PlantVillage + local field images, exported to ONNX, served at the edge for low latency; on-device TF Lite option for offline.
- **Forecasting**: gradient-boosted + seasonal model on historical `PricePoint` series, retrained nightly.
- **Guardrails**: scoped system prompt, RAG citations, refusal on medical/financial overreach, Swahili eval set.

---

## 9. Monetization

| Stream | Model |
|--------|-------|
| Transaction fee | 2–4% on marketplace GMV (buyer-side) |
| Logistics take-rate | 8–12% of transport bookings |
| Storage take-rate | 10% of warehouse bookings |
| Fintech | Spread on working-capital loans; payout/withdrawal fees |
| Premium farmer | Verified badge, analytics, priority placement (KES/month) |
| Buyer SaaS | Supermarket/hotel procurement dashboards (seat-based) |
| Data & insights | Anonymised price/demand intelligence for agribusiness & gov |
| Carbon credits | Marketplace fee on verified regenerative-practice credits |
| Inputs marketplace | Commission on seed/fertilizer/insurance sales |

North-star: **farmer income uplift**. Unit economics improve with logistics density (shared cargo) and credit attach rate.

---

## 10. Deployment strategy

- **Containers**: Docker images per service; `docker-compose` for local; Kubernetes (GKE/EKS) for prod.
- **Regions**: primary `africa-south1` / `eu-west`; read replicas near users; Cloudflare CDN + image resizing at edge.
- **CI/CD**: GitHub Actions → lint/test/build → preview deploy (Vercel for web) → canary → prod. DB migrations via Prisma Migrate with backward-compatible expand/contract.
- **Observability**: OpenTelemetry traces, Grafana/Prometheus, Sentry, structured logs; SLOs on order success, payment latency, AI p95.
- **Front end** can deploy to Vercel; API + workers to Cloud Run / GKE; Postgres on Cloud SQL with PITR backups.

---

## 11. Mobile responsiveness strategy

- Mobile-first Tailwind breakpoints; touch targets ≥44px; bottom-reachable CTAs.
- **PWA**: installable, service-worker caching, offline marketplace browse + queued actions that sync on reconnect.
- Low-bandwidth: GPU gradients instead of hero photos, lazy images with blur placeholders, route-level code splitting, < 100KB critical JS target, `next/font` self-hosting.
- Feature-phone parity through USSD/SMS for core flows.

---

## 12. SEO strategy

- SSR/SSG for marketplace + price pages; per-crop, per-county landing pages (programmatic SEO: "Maize prices in Nakuru today").
- Structured data: `Product`, `Offer`, `LocalBusiness`, `FAQPage` JSON-LD.
- Localised metadata (EN/SW), sitemap + hreflang, fast Core Web Vitals, canonical URLs, OpenGraph cards.
- Content engine: market reports, farming guides, success stories → organic acquisition.

---

## 13. Security architecture

- **AuthN/Z**: JWT (short-lived) + rotating refresh, RBAC middleware, device binding for payouts, step-up OTP for withdrawals.
- **Payments**: M-Pesa webhook signature + IP allow-list, idempotency keys, double-entry ledger, escrow state machine, reconciliation jobs.
- **Data**: TLS everywhere, encryption at rest, PII minimisation, Kenya **Data Protection Act 2019** compliance, audit logs.
- **App**: input validation (zod), rate limiting, WAF, OWASP Top-10 hardening, secrets in vault, dependency scanning, least-privilege IAM.
- **Fraud**: ML anomaly detection on transactions, velocity checks, seller/buyer trust scores, manual review queue in admin.

---

## 14. UX copy examples

- Hero: **"Grow more. Earn more. Cut the middlemen."**
- Empty marketplace: *"No listings match your filters — try widening your search or clearing filters."*
- M-Pesa success: *"Paid. Funds are held safely in escrow until you confirm delivery."*
- AI disease result: *"Looks like early blight. Remove affected leaves, apply a copper-based fungicide, and avoid overhead watering. Want a treatment plan for your county?"*
- Swahili greeting: *"Habari! Mimi ni msaidizi wako wa kilimo wa FarmLink."*
- Loan offer: *"Your harvest history qualifies you for up to KES 250,000 in working capital. Repay after your next sale."*

---

## 15. Investor-ready positioning

> **FarmLink is the operating system for African agricultural trade.** We connect 50M+ smallholder farmers directly to buyers, finance and logistics — replacing a fragmented broker chain that captures 40–60% of food value.

- **Problem**: middlemen depress farm-gate prices; 30–40% post-harvest loss; no price transparency; thin credit.
- **Solution**: marketplace + escrow + AI agronomist + logistics + embedded finance in one app, usable on any phone.
- **Why now**: M-Pesa ubiquity, smartphone growth, climate pressure on yields, mature LLM/vision models.
- **Market**: SSA agriculture ~$280B; serviceable digitisable trade in target six countries in the tens of billions.
- **Moat**: liquidity flywheel (farmers↔buyers), proprietary price/yield data, embedded credit, logistics density.
- **Business model**: take-rate + fintech spread + SaaS + data (see §9).
- **Traction (demo metrics)**: 128K farmers, 9,200T traded, 38 counties, +47% avg income uplift.
- **Ask**: seed round to deepen Kenya density and launch Uganda + Tanzania.

---

## 16. MVP roadmap

**Phase 0 — Demo (this repo)** ✅ Landing, marketplace, prices, AI assistant, dashboard, logistics — all interactive in demo mode.

**Phase 1 — Kenya MVP (0–3 mo)**: phone-OTP auth, real listings/orders, M-Pesa STK + escrow, SMS notifications, farmer + buyer apps (PWA).

**Phase 2 — Trust & logistics (3–6 mo)**: verification/KYC, ratings, transporter marketplace + live tracking, warehouse booking, admin + fraud tools.

**Phase 3 — AI & fintech (6–9 mo)**: live LLM agronomist, disease vision, price forecasting, credit scoring + working-capital loans, invoicing.

**Phase 4 — Scale (9–18 mo)**: React Native apps, USSD parity, demand forecasting, multi-region infra, launch Uganda + Tanzania, then Rwanda, Nigeria, South Africa.

**Phase 5 — Frontier**: satellite crop monitoring, blockchain traceability, carbon-credit marketplace, export-certification workflows.
