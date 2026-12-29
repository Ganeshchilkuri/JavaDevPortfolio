"use client";

import { useEffect, useState } from "react";
import { FoxSprite } from "./fox-sprite";

const VISIBLE_MS = 2600;

export function PixelFox() {
  const [deliveries, setDeliveries] = useState(0);
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    if (!celebrating) return;
    const timer = setTimeout(() => setCelebrating(false), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [celebrating, deliveries]);

  return (
    <div className="flex items-end gap-3">
      <span role="status" className="mb-4 font-mono text-xs text-signal">
        {celebrating && "200 OK, delivered"}
      </span>
      <button
        type="button"
        aria-label="Send the courier fox"
        onClick={() => {
          setDeliveries((count) => count + 1);
          setCelebrating(true);
        }}
        className="block rounded-sm"
      >
        <span
          key={deliveries}
          className={`block ${deliveries > 0 ? "motion-safe:animate-[hop_560ms_ease-out]" : ""}`}
        >
          <FoxSprite className="h-11 w-auto" />
        </span>
      </button>
    </div>
  );
}
