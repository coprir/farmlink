"use client";

import { useState } from "react";
import { cropSlug } from "@/lib/utils";

// Shows the generated produce photo; falls back to the emoji-on-gradient if the
// image is missing (keeps the app resilient + low-bandwidth friendly).
export function ProduceImage({
  crop,
  emoji,
  gradient,
  className = "",
}: {
  crop: string;
  emoji: string;
  gradient: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = `/produce/${cropSlug(crop)}.png`;

  if (failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br ${gradient} ${className}`}>
        <span className="text-6xl drop-shadow">{emoji}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={crop}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
