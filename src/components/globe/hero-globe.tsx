"use client";

import dynamic from "next/dynamic";
import { catchError } from "next/error";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useMediaQuery, useOnScreen, useTabVisible } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const GlobeScene = dynamic(() => import("./globe-scene"), { ssr: false });

const SilentBoundary = catchError(() => null);

function canRender3D() {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  if (connection?.saveData) return false;
  const context = document
    .createElement("canvas")
    .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return context !== null;
}

export function HeroGlobe({
  body,
  network,
}: {
  body: ReactNode;
  network: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState(false);
  const [painted, setPainted] = useState(false);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const onScreen = useOnScreen(host);
  const active = useTabVisible() && onScreen;

  useEffect(() => {
    const start = () => setSupported(canRender3D());
    if (!("requestIdleCallback" in window)) {
      const timer = setTimeout(start, 800);
      return () => clearTimeout(timer);
    }
    const idle = window.requestIdleCallback(start, { timeout: 3000 });
    return () => window.cancelIdleCallback(idle);
  }, []);

  const showStill = useCallback(() => setPainted(false), []);
  const showScene = useCallback(() => setPainted(true), []);

  const enabled = supported && !reducedMotion;
  const live = enabled && painted;

  return (
    <div
      ref={host}
      aria-hidden
      data-globe={live ? "live" : "still"}
      data-rendering={live && active}
      className="hero-globe pointer-events-none absolute aspect-square select-none"
    >
      {body}
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-1000",
          live && "opacity-0",
        )}
      >
        {network}
      </div>
      {enabled && (
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-1000",
            !painted && "opacity-0",
          )}
        >
          <SilentBoundary>
            <GlobeScene
              active={active}
              onPaint={showScene}
              onStop={showStill}
            />
          </SilentBoundary>
        </div>
      )}
    </div>
  );
}
