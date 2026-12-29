import type { SequenceDiagram as SequenceDiagramData } from "@/content/case-studies/types";

const STEP = 58;
const HEAD = 44;

function wrap(label: string, limit: number) {
  return label.split(" ").reduce<string[]>((lines, word) => {
    const current = lines[lines.length - 1];
    if (current === undefined || `${current} ${word}`.length > limit) {
      return [...lines, word];
    }
    return [...lines.slice(0, -1), `${current} ${word}`];
  }, []);
}

function Drawing({
  diagram,
  id,
  width,
  actorWidth,
  className,
}: {
  diagram: SequenceDiagramData;
  id: string;
  width: number;
  actorWidth: number;
  className: string;
}) {
  const lanes = [actorWidth / 2 + 1, width - actorWidth / 2 - 1];
  const limit = Math.floor((lanes[1] - lanes[0] - 24) / 6.4);
  const messages = diagram.messages.map((message, index) => ({
    ...message,
    lines: wrap(message.label, limit),
    y: HEAD + 48 + index * STEP,
  }));
  const height = messages[messages.length - 1].y + 30;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      strokeWidth="1.5"
      role="img"
      aria-label={diagram.description}
      className={className}
    >
      <defs>
        {["quiet", "signal"].map((tone) => (
          <marker
            key={tone}
            id={`${id}-${tone}`}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path
              d="M1.5 1.5 8.5 5l-7 3.5"
              strokeWidth="1.6"
              className={tone === "signal" ? "stroke-signal" : "stroke-muted-foreground"}
            />
          </marker>
        ))}
      </defs>

      {diagram.actors.map((actor, index) => (
        <g key={actor}>
          <path
            d={`M${lanes[index]} ${HEAD}V${height}`}
            strokeDasharray="3 5"
            className="stroke-line"
          />
          <rect
            x={lanes[index] - actorWidth / 2}
            y="1"
            width={actorWidth}
            height={HEAD - 4}
            rx="10"
            strokeDasharray={index === 1 ? "4 4" : undefined}
            className={
              index === 1
                ? "fill-background stroke-muted-foreground/70"
                : "fill-secondary stroke-line"
            }
          />
          <text
            x={lanes[index]}
            y={HEAD / 2 + 4}
            textAnchor="middle"
            className="fill-foreground text-[14px] font-semibold"
          >
            {actor}
          </text>
        </g>
      ))}

      {messages.map(({ from, label, lines, emphasis, y }) => {
        const [start, end] = from === 0 ? lanes : [lanes[1], lanes[0]];
        const nudge = from === 0 ? 4 : -4;
        return (
          <g key={label}>
            <path
              d={`M${start + nudge} ${y}H${end - nudge}`}
              strokeWidth={emphasis ? 2 : 1.5}
              markerEnd={`url(#${id}-${emphasis ? "signal" : "quiet"})`}
              className={emphasis ? "stroke-signal" : "stroke-muted-foreground"}
            />
            {lines.map((line, index) => (
              <text
                key={line}
                x={width / 2}
                y={y - 9 - (lines.length - 1 - index) * 15}
                textAnchor="middle"
                className={`text-[13px] ${emphasis ? "fill-signal font-semibold" : "fill-foreground/85"}`}
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function SequenceDiagram({
  diagram,
  id,
}: {
  diagram: SequenceDiagramData;
  id: string;
}) {
  return (
    <>
      <Drawing
        diagram={diagram}
        id={`${id}-wide`}
        width={640}
        actorWidth={148}
        className="hidden w-full max-w-[42rem] sm:block"
      />
      <Drawing
        diagram={diagram}
        id={`${id}-tall`}
        width={340}
        actorWidth={104}
        className="w-full sm:hidden"
      />
    </>
  );
}
