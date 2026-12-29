import { GLOBE_RADIUS, projectGlobe } from "@/lib/globe";

const { shades, routes } = projectGlobe();

const shadeColors = [
  { nodes: "#4a5468", edges: "#2c3444" },
  { nodes: "#7f8aa1", edges: "#414c61" },
  { nodes: "#d8cdb9", edges: "#6f6a62" },
];

const r = GLOBE_RADIUS;
const light = { x: 0.674 * r, y: -0.739 * r };

const frame = {
  viewBox: "-500 -500 1000 1000",
  className: "absolute inset-0 size-full overflow-visible",
};

export function GlobeBody() {
  return (
    <svg {...frame}>
      <defs>
        <filter id="globe-haze" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="58" />
        </filter>
        <filter id="globe-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="13" />
        </filter>
        <radialGradient
          id="globe-surface"
          gradientUnits="userSpaceOnUse"
          cx={light.x}
          cy={light.y}
          r={r * 1.75}
        >
          <stop offset="0" stopColor="#2b251f" />
          <stop offset="0.16" stopColor="#191a20" />
          <stop offset="0.5" stopColor="#0f1219" />
          <stop offset="1" stopColor="#0a0c11" />
        </radialGradient>
        <linearGradient
          id="globe-rim"
          gradientUnits="userSpaceOnUse"
          x1={light.x}
          y1={light.y}
          x2={-light.x * 0.12}
          y2={-light.y * 0.12}
        >
          <stop offset="0" stopColor="#ffe9c4" />
          <stop offset="0.3" stopColor="var(--signal)" stopOpacity="0.85" />
          <stop offset="1" stopColor="var(--signal)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle
        cx={light.x * 0.2}
        cy={light.y * 0.2}
        r={r * 0.96}
        fill="var(--signal)"
        opacity="0.38"
        filter="url(#globe-haze)"
      />
      <circle
        cx={light.x * 0.05}
        cy={light.y * 0.05}
        r={r * 0.976}
        fill="var(--signal)"
        opacity="0.85"
        filter="url(#globe-glow)"
      />
      <circle r={r} fill="url(#globe-surface)" />
      <circle r={r - 1} fill="none" stroke="url(#globe-rim)" strokeWidth="2" />
    </svg>
  );
}

export function GlobeNetwork() {
  return (
    <svg {...frame} fill="none" strokeLinecap="round">
      {shades.map(({ nodes, edges }, index) => (
        <g key={index}>
          <path d={edges} stroke={shadeColors[index].edges} />
          <path d={nodes} stroke={shadeColors[index].nodes} strokeWidth="4.5" />
        </g>
      ))}
      {routes.map(({ full, travelled, head }) => (
        <g key={full} stroke="var(--signal)">
          <path d={full} strokeOpacity="0.16" strokeWidth="1.2" />
          {travelled && (
            <path d={travelled} strokeOpacity="0.75" strokeWidth="1.8" />
          )}
          {head && (
            <g stroke="none" transform={`translate(${head.join(" ")})`}>
              <circle r="10" fill="var(--signal)" fillOpacity="0.22" />
              <circle r="3.6" fill="#ffe9c4" />
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}
