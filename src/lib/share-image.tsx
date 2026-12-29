import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { GLOBE_RADIUS, projectGlobe } from "@/lib/globe";
import { site } from "@/site.config";

export const shareImageSize = { width: 1200, height: 630 };

const loadFont = (file: string) => readFile(join(process.cwd(), "assets", file));

const [spaceGrotesk, inter] = await Promise.all([
  loadFont("SpaceGrotesk-Medium.ttf"),
  loadFont("Inter-Regular.ttf"),
]);

function globeImage() {
  const { shades, routes } = projectGlobe();
  const r = GLOBE_RADIUS;
  const light = { x: 0.674 * r, y: -0.739 * r };
  const colors = [
    ["#4a5468", "#2c3444"],
    ["#7f8aa1", "#414c61"],
    ["#d8cdb9", "#6f6a62"],
  ];
  const network = shades
    .map(
      ({ nodes, edges }, i) =>
        `<path d="${edges}" stroke="${colors[i][1]}" stroke-width="1.3"/><path d="${nodes}" stroke="${colors[i][0]}" stroke-width="5"/>`,
    )
    .join("");
  const paths = routes
    .map(({ full, travelled, head }) =>
      [
        `<path d="${full}" stroke="${site.accent}" stroke-opacity=".2" stroke-width="1.4"/>`,
        travelled &&
          `<path d="${travelled}" stroke="${site.accent}" stroke-width="2.2"/>`,
        head &&
          `<circle cx="${head[0]}" cy="${head[1]}" r="11" fill="${site.accent}" fill-opacity=".25"/><circle cx="${head[0]}" cy="${head[1]}" r="4.2" fill="#ffe9c4"/>`,
      ]
        .filter(Boolean)
        .join(""),
    )
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" fill="none" stroke-linecap="round">
    <defs>
      <radialGradient id="haze" gradientUnits="userSpaceOnUse" cx="${light.x * 0.22}" cy="${light.y * 0.22}" r="${r * 1.28}">
        <stop offset=".66" stop-color="${site.accent}" stop-opacity=".62"/>
        <stop offset=".8" stop-color="${site.accent}" stop-opacity=".18"/>
        <stop offset="1" stop-color="${site.accent}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="surface" gradientUnits="userSpaceOnUse" cx="${light.x}" cy="${light.y}" r="${r * 1.75}">
        <stop offset="0" stop-color="#2b251f"/><stop offset=".16" stop-color="#191a20"/>
        <stop offset=".5" stop-color="#0f1219"/><stop offset="1" stop-color="#0a0c11"/>
      </radialGradient>
      <linearGradient id="rim" gradientUnits="userSpaceOnUse" x1="${light.x}" y1="${light.y}" x2="${-light.x * 0.12}" y2="${-light.y * 0.12}">
        <stop offset="0" stop-color="#ffe9c4"/>
        <stop offset=".3" stop-color="${site.accent}" stop-opacity=".85"/>
        <stop offset="1" stop-color="${site.accent}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <circle cx="${light.x * 0.22}" cy="${light.y * 0.22}" r="${r * 1.28}" fill="url(#haze)"/>
    <circle r="${r}" fill="url(#surface)"/>
    <circle r="${r - 1}" stroke="url(#rim)" stroke-width="2.6"/>
    ${network}${paths}
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export function shareImage({ title, subtitle }: { title: string; subtitle: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#0a0c11",
          color: "#eceae5",
          fontFamily: "Space Grotesk",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img
          src={globeImage()}
          width={980}
          height={980}
          style={{ position: "absolute", right: -330, top: -90 }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 730,
            padding: "72px 0 64px 72px",
          }}
        >
          <div style={{ display: "flex", fontSize: 32 }}>{site.name}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontSize: title.length > 30 ? 66 : 88,
                lineHeight: 1.03,
                letterSpacing: "-0.035em",
              }}
            >
              {title}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 26,
                fontFamily: "Inter",
                fontSize: 27,
                lineHeight: 1.45,
                color: "#b9bdc6",
              }}
            >
              {subtitle}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...shareImageSize,
      fonts: [
        { name: "Space Grotesk", data: spaceGrotesk, weight: 500 },
        { name: "Inter", data: inter, weight: 400 },
      ],
    },
  );
}
