const rows = [
  "................o....o......",
  "................oo..oo......",
  "................oDooDo......",
  ".oo.............oooooo......",
  "oooo...........oooookoo.....",
  "cooo...........ooooooookwwww",
  "ccoo...........occcoocc.wllw",
  "ccoo..ooooooooooocccc...wwww",
  ".cooooooooooooooooc.........",
  "..oooooooooooooooo..........",
  "...oooooooooooooo...........",
  ".....oooccccccooo...........",
  ".....oo.oo...oo.oo..........",
  ".....Dk.Dk...Dk.Dk..........",
];

const palette: Record<string, string> = {
  o: "var(--signal)",
  D: "color-mix(in oklab, var(--signal), #3a1c05 45%)",
  c: "#f7ead2",
  k: "#1a120a",
  w: "#eceae5",
  l: "#8d94a3",
};

const paths = Object.keys(palette).map((key) => ({
  key,
  d: rows
    .flatMap((row, y) =>
      [...row.matchAll(new RegExp(`${key}+`, "g"))].map(
        (run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`,
      ),
    )
    .join(""),
}));

export function FoxSprite({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      {paths.map(({ key, d }) => (
        <path key={key} d={d} fill={palette[key]} />
      ))}
    </svg>
  );
}
