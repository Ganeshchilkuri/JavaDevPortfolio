import type { CaseStudy } from "@/content/case-studies/types";
import { cn } from "@/lib/utils";

const rows = [52, 96, 140, 184, 228];

function ConnectorArt() {
  const curve = (y: number, side: "in" | "out") =>
    side === "in"
      ? `M150 ${y}C190 ${y} 176 140 214 140`
      : `M266 140C304 140 290 ${y} 330 ${y}`;

  return (
    <>
      {rows.map((y, index) => {
        const inFlight = index === 1;
        const out = index === 3;
        return (
          <g key={y}>
            {[40, 330].map((x, side) => {
              const lit = side === 0 ? inFlight : out;
              return (
                <g key={x}>
                  <rect
                    x={x}
                    y={y - 15}
                    width="110"
                    height="30"
                    rx="8"
                    className="fill-secondary stroke-line"
                  />
                  <circle
                    cx={x + 17}
                    cy={y}
                    r="5.5"
                    className={lit ? "fill-signal" : "fill-line"}
                  />
                  <path
                    d={`M${x + 32} ${y}h${[52, 40, 58, 46, 34][(index + side * 2) % 5]}`}
                    strokeWidth="4"
                    className={lit ? "stroke-foreground" : "stroke-line"}
                  />
                </g>
              );
            })}
            <path d={curve(y, "in")} className={inFlight ? "stroke-signal" : "stroke-line"} />
            <path d={curve(y, "out")} className={out ? "stroke-signal" : "stroke-line"} />
          </g>
        );
      })}
      <path
        d={`M150 96C190 96 176 140 214 140L266 140C304 140 290 184 330 184`}
        pathLength="100"
        strokeWidth="7"
        className="packet stroke-signal"
      />
      <rect
        x="214"
        y="114"
        width="52"
        height="52"
        rx="13"
        className="fill-card stroke-signal"
        strokeWidth="2"
      />
      <path d="M230 134h18l-5-5M250 146h-18l5 5" className="stroke-signal" strokeWidth="2" />
    </>
  );
}

function BackoffArt() {
  const unit = 26.4;
  const attempts = [0, 1, 3, 7, 15].map((time) => 42 + time * unit);
  const baseline = 192;

  return (
    <>
      <path d={`M24 ${baseline}h432`} className="stroke-line" />
      {attempts.slice(1).map((x, index) => {
        const from = attempts[index];
        const radius = (x - from) / 2;
        const last = index === attempts.length - 2;
        const d = `M${from} ${baseline}A${radius} ${radius} 0 0 1 ${x} ${baseline}`;
        return (
          <g key={x}>
            <path
              d={d}
              strokeWidth="2"
              className={last ? "stroke-signal" : "stroke-muted-foreground/60"}
            />
            {last && (
              <path
                d={d}
                pathLength="100"
                strokeWidth="7"
                className="packet stroke-signal"
              />
            )}
          </g>
        );
      })}
      {attempts.map((x, index) => {
        const delivered = index === attempts.length - 1;
        return (
          <g key={x}>
            {delivered && (
              <circle cx={x} cy={baseline} r="15" className="fill-signal/20" stroke="none" />
            )}
            <circle
              cx={x}
              cy={baseline}
              r={delivered ? 8 : 5.5}
              strokeWidth="2"
              className={
                delivered
                  ? "fill-signal stroke-signal"
                  : "fill-card stroke-muted-foreground"
              }
            />
          </g>
        );
      })}
    </>
  );
}

function MigrationArt() {
  const invalid = 4;
  const batches = [
    { x: 266, className: "fill-muted-foreground/70" },
    { x: 332, className: "fill-signal" },
    { x: 398, className: "stroke-line" },
  ];

  return (
    <>
      {Array.from({ length: 9 }, (_, row) => {
        const y = 48 + row * 22;
        const rejected = row === invalid;
        return [0, 1, 2].map((column) => (
          <rect
            key={`${row}-${column}`}
            x={36 + column * 48}
            y={y}
            width={column === 2 ? 34 : 42}
            height="12"
            rx="3"
            strokeDasharray={rejected ? "3 3" : undefined}
            className={rejected ? "stroke-muted-foreground" : "fill-line"}
          />
        ));
      })}
      <path d="M214 30v220" strokeDasharray="2 7" className="stroke-muted-foreground" />
      <path d="M222 140h26m-8-7 8 7-8 7" strokeWidth="2" className="stroke-signal" />
      {batches.map(({ x, className }) =>
        Array.from({ length: 12 }, (_, index) => (
          <rect
            key={`${x}-${index}`}
            x={x + (index % 2) * 24}
            y={74 + Math.floor(index / 2) * 23}
            width="18"
            height="17"
            rx="4"
            className={className}
          />
        )),
      )}
    </>
  );
}

function RankingArt() {
  const sources = [44, 82, 120, 160, 198, 236];
  const bars = [214, 176, 146, 112, 82, 54];

  return (
    <>
      {sources.map((y) => (
        <g key={y}>
          <path d={`M44 ${y}C120 ${y} 112 140 176 140`} className="stroke-line" />
          <circle cx="40" cy={y} r="6" className="fill-secondary stroke-muted-foreground" />
        </g>
      ))}
      <path
        d="M44 82C120 82 112 140 176 140"
        pathLength="100"
        strokeWidth="7"
        className="packet stroke-signal"
      />
      <circle cx="180" cy="140" r="9" className="fill-card stroke-signal" strokeWidth="2" />
      {bars.map((width, index) => (
        <rect
          key={width}
          x="226"
          y={44 + index * 34}
          width={width}
          height="20"
          rx="5"
          className={index === 0 ? "fill-signal" : "fill-line"}
          opacity={index === 0 ? 1 : 1 - index * 0.11}
        />
      ))}
    </>
  );
}

const artworks = {
  connector: ConnectorArt,
  backoff: BackoffArt,
  migration: MigrationArt,
  ranking: RankingArt,
};

export function CaseStudyArt({
  name,
  className,
}: {
  name: NonNullable<CaseStudy["art"]>;
  className?: string;
}) {
  const Artwork = artworks[name];
  return (
    <svg
      viewBox="0 0 480 280"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("w-full", className)}
    >
      <Artwork />
    </svg>
  );
}
