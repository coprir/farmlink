import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "FarmLink — Africa's AI Agricultural Marketplace",
  description:
    "FarmLink connects farmers, buyers, transporters and agri-service providers across Africa. Sell direct, cut out middlemen, get AI price forecasts, M-Pesa escrow, and smart logistics.",
  keywords: ["agriculture", "Kenya", "marketplace", "farmers", "M-Pesa", "agritech", "Africa"],
  openGraph: {
    title: "FarmLink — Africa's AI Agricultural Marketplace",
    description: "Sell direct. Cut the middlemen. Grow your income with AI.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#16a34a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <Providers>
          <Nav />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
