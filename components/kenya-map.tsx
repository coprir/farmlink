"use client";

import { motion } from "framer-motion";
import { useState } from "react";

// Stylised hotspot map (not geographically exact — a lightweight, low-bandwidth visual).
const NODES = [
  { id: "Nakuru", x: 38, y: 52, crop: "🌽 Maize", price: 48 },
  { id: "Kiambu", x: 50, y: 58, crop: "🍅 Tomatoes", price: 92 },
  { id: "Eldoret", x: 30, y: 40, crop: "🥔 Potatoes", price: 58 },
  { id: "Meru", x: 58, y: 44, crop: "☕ Coffee", price: 640 },
  { id: "Mombasa", x: 78, y: 84, crop: "🥭 Mango", price: 70 },
  { id: "Kisumu", x: 20, y: 56, crop: "🍌 Bananas", price: 38 },
  { id: "Narok", x: 40, y: 66, crop: "🧅 Onions", price: 104 },
];

export function KenyaMap() {
  const [active, setActive] = useState<string | null>("Nakuru");
  const node = NODES.find((n) => n.id === active);

  return (
    <div className="relative aspect-square w-full max-w-md">
      <div className="absolute inset-0 mesh rounded-3xl" />
      <svg viewBox="0 0 100 100" className="relative h-full w-full">
        {/* abstract country blob */}
        <path
          d="M18 30 Q30 18 46 22 Q62 16 70 30 Q84 38 80 56 Q86 74 72 86 Q54 94 38 84 Q22 80 16 64 Q10 46 18 30 Z"
          className="fill-leaf-500/10 stroke-leaf-500/40"
          strokeWidth="0.6"
        />
        {/* connection lines */}
        {NODES.map((n) => (
          <line
            key={`l-${n.id}`}
            x1={50}
            y1={58}
            x2={n.x}
            y2={n.y}
            className="stroke-leaf-500/20"
            strokeWidth="0.3"
            strokeDasharray="1 1"
          />
        ))}
        {NODES.map((n) => (
          <g key={n.id} onMouseEnter={() => setActive(n.id)} className="cursor-pointer">
            <motion.circle
              cx={n.x}
              cy={n.y}
              r={active === n.id ? 2.4 : 1.6}
              className={active === n.id ? "fill-leaf-500" : "fill-leaf-600/70"}
              animate={{ scale: active === n.id ? [1, 1.15, 1] : 1 }}
              transition={{ repeat: Infinity, duration: 2 }}
            />
            {active === n.id && (
              <circle cx={n.x} cy={n.y} r={2.4} className="fill-none stroke-leaf-500/50" strokeWidth="0.4">
                <animate attributeName="r" from="2.4" to="6" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.6" to="0" dur="2s" repeatCount="indefinite" />
              </circle>
            )}
          </g>
        ))}
      </svg>

      {node && (
        <motion.div
          key={node.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="card absolute bottom-3 left-3 right-3 flex items-center justify-between p-3 text-sm"
        >
          <div>
            <p className="font-semibold">{node.id}</p>
            <p className="text-soil-500 dark:text-leaf-200/50">{node.crop}</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-leaf-600">KES {node.price}/kg</p>
            <p className="text-xs text-soil-500 dark:text-leaf-200/50">live price</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
