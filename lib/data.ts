// FarmLink demo dataset — deterministic mock data so the app runs with zero backend.
// In production these are served by the Node/Express + Prisma API (see ARCHITECTURE.md).

export type Grade = "A" | "B" | "C";

export type Listing = {
  id: string;
  crop: string;
  emoji: string;
  farmer: string;
  county: string;
  quantityKg: number;
  pricePerKg: number;
  grade: Grade;
  harvestInDays: number; // negative = already harvested
  verified: boolean;
  organic: boolean;
  rating: number;
  image: string; // gradient token
};

export const COUNTIES = [
  "Nakuru", "Kiambu", "Meru", "Nyandarua", "Uasin Gishu", "Bungoma",
  "Kisii", "Narok", "Trans Nzoia", "Machakos", "Kakamega", "Bomet",
];

export const CROPS = [
  { name: "Maize", emoji: "🌽" },
  { name: "Tomatoes", emoji: "🍅" },
  { name: "Potatoes", emoji: "🥔" },
  { name: "Avocado", emoji: "🥑" },
  { name: "French Beans", emoji: "🫛" },
  { name: "Cabbage", emoji: "🥬" },
  { name: "Onions", emoji: "🧅" },
  { name: "Mango", emoji: "🥭" },
  { name: "Coffee", emoji: "☕" },
  { name: "Tea", emoji: "🍵" },
  { name: "Bananas", emoji: "🍌" },
  { name: "Kale (Sukuma)", emoji: "🥗" },
];

const FARMERS = [
  "Wanjiku Farms", "Kiprono Greens", "Achieng Produce", "Mwangi Holdings",
  "Cherono Highland", "Otieno Fresh", "Naliaka Organics", "Kamau & Sons",
  "Chebet Valley", "Njeri Gardens", "Barasa Agri", "Wambui Harvest",
];

const GRADIENTS = [
  "from-leaf-400 to-leaf-700",
  "from-maize-400 to-soil-600",
  "from-emerald-400 to-teal-700",
  "from-lime-400 to-leaf-700",
  "from-amber-400 to-soil-700",
  "from-green-400 to-emerald-700",
];

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

export const LISTINGS: Listing[] = Array.from({ length: 24 }).map((_, i) => {
  const crop = pick(CROPS, i * 3 + 1);
  const grade: Grade = (["A", "A", "B", "A", "B", "C"] as Grade[])[i % 6];
  const base = [42, 80, 55, 150, 120, 35, 95, 70, 620, 410, 38, 28][i % 12];
  return {
    id: `LST-${1000 + i}`,
    crop: crop.name,
    emoji: crop.emoji,
    farmer: pick(FARMERS, i * 5 + 2),
    county: pick(COUNTIES, i * 7 + 3),
    quantityKg: [500, 1200, 800, 250, 2000, 3500, 600, 1500][i % 8],
    pricePerKg: base + ((i * 7) % 18),
    grade,
    harvestInDays: [-2, 3, 0, 7, -5, 12, 1, -1][i % 8],
    verified: i % 3 !== 0,
    organic: i % 4 === 0,
    rating: 4 + ((i % 10) / 10),
    image: pick(GRADIENTS, i),
  };
});

// Live market prices — current + 14-day history per crop (KES/kg)
export type PricePoint = { day: string; price: number };
export type PriceSource = "live" | "estimated";
export type MarketPrice = {
  crop: string;
  emoji: string;
  county: string;
  price: number;
  change: number; // % vs yesterday
  history: PricePoint[];
  source?: PriceSource; // "live" = real market feed, "estimated" = local model
  market?: string; // e.g. "CBOT (Chicago)" for live commodities
};

export type PriceFeed = {
  prices: MarketPrice[];
  updatedAt: string; // ISO
  fxUsdKes: number;
  live: boolean; // true if the live feed responded
};

function series(start: number, vol: number, drift: number): PricePoint[] {
  const out: PricePoint[] = [];
  let p = start;
  for (let d = 13; d >= 0; d--) {
    const wiggle = Math.sin(d * 1.3) * vol + drift * (14 - d);
    p = Math.max(5, Math.round(start + wiggle));
    out.push({ day: `D-${d}`, price: p });
  }
  return out;
}

export const MARKET_PRICES: MarketPrice[] = [
  { crop: "Maize", emoji: "🌽", county: "Nakuru", price: 48, change: 2.4, history: series(45, 3, 0.3) },
  { crop: "Tomatoes", emoji: "🍅", county: "Kiambu", price: 92, change: -4.1, history: series(98, 9, -0.5) },
  { crop: "Potatoes", emoji: "🥔", county: "Nyandarua", price: 58, change: 1.2, history: series(56, 4, 0.2) },
  { crop: "Avocado", emoji: "🥑", county: "Murang'a", price: 162, change: 6.8, history: series(150, 8, 0.9) },
  { crop: "Onions", emoji: "🧅", county: "Narok", price: 104, change: -2.0, history: series(108, 6, -0.3) },
  { crop: "Cabbage", emoji: "🥬", county: "Bomet", price: 36, change: 3.5, history: series(33, 3, 0.25) },
  { crop: "Coffee (AA)", emoji: "☕", county: "Meru", price: 640, change: 0.9, history: series(632, 14, 0.6) },
  { crop: "French Beans", emoji: "🫛", county: "Kirinyaga", price: 128, change: 5.2, history: series(118, 7, 0.8) },
];

// Farmer dashboard stats
export const FARMER = {
  name: "Joseph Kiprotich",
  farm: "Cherono Highland Farm",
  county: "Uasin Gishu",
  walletKes: 184_500,
  pendingKes: 47_200,
  creditScore: 712,
  loanEligibleKes: 250_000,
  rating: 4.8,
  reviews: 213,
};

export const SALES_TREND = [
  { month: "Jan", sales: 142000 },
  { month: "Feb", sales: 168000 },
  { month: "Mar", sales: 151000 },
  { month: "Apr", sales: 198000 },
  { month: "May", sales: 224000 },
  { month: "Jun", sales: 261000 },
];

export type Order = {
  id: string;
  buyer: string;
  crop: string;
  emoji: string;
  qtyKg: number;
  totalKes: number;
  status: "Pending" | "Paid (Escrow)" | "In Transit" | "Delivered";
  county: string;
};

export const ORDERS: Order[] = [
  { id: "ORD-7781", buyer: "Naivas Supermarket", crop: "Potatoes", emoji: "🥔", qtyKg: 1200, totalKes: 69600, status: "In Transit", county: "Nairobi" },
  { id: "ORD-7780", buyer: "Java House", crop: "Avocado", emoji: "🥑", qtyKg: 300, totalKes: 48600, status: "Paid (Escrow)", county: "Nairobi" },
  { id: "ORD-7775", buyer: "Carrefour Kenya", crop: "Tomatoes", emoji: "🍅", qtyKg: 800, totalKes: 73600, status: "Delivered", county: "Mombasa" },
  { id: "ORD-7774", buyer: "Mama Mboga Collective", crop: "Cabbage", emoji: "🥬", qtyKg: 2000, totalKes: 72000, status: "Pending", county: "Kisumu" },
  { id: "ORD-7770", buyer: "Sarova Hotels", crop: "French Beans", emoji: "🫛", qtyKg: 450, totalKes: 57600, status: "Delivered", county: "Nakuru" },
];

export type Transporter = {
  id: string;
  name: string;
  vehicle: string;
  capacityKg: number;
  ratePerKm: number;
  refrigerated: boolean;
  rating: number;
  county: string;
  verified: boolean;
  eta: string;
};

export const TRANSPORTERS: Transporter[] = [
  { id: "TR-21", name: "Kibet Logistics", vehicle: "Isuzu FRR 5T", capacityKg: 5000, ratePerKm: 95, refrigerated: true, rating: 4.9, county: "Uasin Gishu", verified: true, eta: "2h 40m" },
  { id: "TR-18", name: "Fast Mboga Movers", vehicle: "Canter 3T", capacityKg: 3000, ratePerKm: 72, refrigerated: false, rating: 4.6, county: "Nakuru", verified: true, eta: "3h 10m" },
  { id: "TR-33", name: "Coastal Cool Chain", vehicle: "Reefer 8T", capacityKg: 8000, ratePerKm: 140, refrigerated: true, rating: 4.8, county: "Mombasa", verified: true, eta: "5h 05m" },
  { id: "TR-09", name: "Boda Bulk Co-op", vehicle: "Shared Pickup 1.5T", capacityKg: 1500, ratePerKm: 48, refrigerated: false, rating: 4.3, county: "Kiambu", verified: false, eta: "1h 50m" },
];

export type Warehouse = {
  id: string;
  name: string;
  county: string;
  capacityKg: number;
  availableKg: number;
  coldChain: boolean;
  pricePerKgWeek: number;
  rating: number;
};

export const WAREHOUSES: Warehouse[] = [
  { id: "WH-1", name: "Eldoret Grain Hub", county: "Uasin Gishu", capacityKg: 500000, availableKg: 180000, coldChain: false, pricePerKgWeek: 1.2, rating: 4.7 },
  { id: "WH-2", name: "Limuru Cold Store", county: "Kiambu", capacityKg: 80000, availableKg: 21000, coldChain: true, pricePerKgWeek: 3.5, rating: 4.9 },
  { id: "WH-3", name: "Mombasa Export Depot", county: "Mombasa", capacityKg: 300000, availableKg: 96000, coldChain: true, pricePerKgWeek: 4.1, rating: 4.6 },
];

export const TESTIMONIALS = [
  { name: "Grace Wanjiru", role: "Smallholder farmer, Nyandarua", quote: "I used to sell potatoes to brokers at KES 22/kg. On FarmLink I reach Naivas directly at KES 58/kg. My income nearly tripled in one season.", avatar: "from-leaf-400 to-leaf-700" },
  { name: "David Omondi", role: "Procurement, Java House", quote: "We source avocados and herbs from 40 verified FarmLink farmers. Quality grading and escrow mean zero disputes and fresher produce.", avatar: "from-maize-400 to-soil-600" },
  { name: "Fatuma Hassan", role: "Transporter, Mombasa", quote: "The shared-cargo feature keeps my reefer truck full both ways. I've cut empty return trips by 60%.", avatar: "from-emerald-400 to-teal-700" },
];

export const STATS = [
  { label: "Farmers onboarded", value: 128_400, suffix: "+" },
  { label: "Produce traded", value: 9_200, suffix: "T" },
  { label: "Counties live", value: 38, suffix: "" },
  { label: "Avg. income uplift", value: 47, suffix: "%" },
];
