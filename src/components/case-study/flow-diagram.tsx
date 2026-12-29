import type {
  DiagramEdge,
  DiagramNode,
  FlowDiagram as FlowDiagramData,
  Side,
} from "@/content/case-studies/types";
import { cn } from "@/lib/utils";

type Point = [x: number, y: number];
type Box = { x: number; y: number; width: number; height: number };
type Layout = "wide" | "tall";

const CORNER = 12;
const NODE_HEIGHT = 66;
const LOOP = { wide: 38, tall: 17 };

const directions: Record<Side, Point> = {
  top: [0, -1],
  right: [1, 0],
  bottom: [0, 1],
  left: [-1, 0],
};

function layoutBoxes(nodes: DiagramNode[], layout: Layout) {
  const columns = Math.max(...nodes.map((node) => node[layout][0])) + 1;
  const canvas = layout === "wide" ? 928 : 340;
  const inset = layout === "wide" ? 0 : LOOP.tall + 3;
  const width = layout === "tall" ? 136 : columns > 3 ? 148 : 184;
  const gap = (canvas - inset * 2 - width * columns) / Math.max(1, columns - 1);
  const rowGap = layout === "wide" ? 58 : 46;

  return new Map<string, Box>(
    nodes.map((node) => {
      const [column, row] = node[layout];
      return [
        node.id,
        {
          x: inset + column * (width + gap),
          y: row * (NODE_HEIGHT + rowGap),
          width,
          height: NODE_HEIGHT,
        },
      ];
    }),
  );
}

function anchor({ x, y, width, height }: Box, side: Side): Point {
  const [dx, dy] = directions[side];
  return [x + (width / 2) * (1 + dx), y + (height / 2) * (1 + dy)];
}

function route(from: Box, to: Box, sides: [Side, Side], layout: Layout): Point[] {
  const start = anchor(from, sides[0]);
  const end = anchor(to, sides[1]);
  const startsAcross = directions[sides[0]][0] !== 0;
  const endsAcross = directions[sides[1]][0] !== 0;

  if (sides[0] === sides[1]) {
    const [dx, dy] = directions[sides[0]];
    if (startsAcross) {
      const x = (dx > 0 ? Math.max : Math.min)(start[0], end[0]) + dx * LOOP[layout];
      return [start, [x, start[1]], [x, end[1]], end];
    }
    const y = (dy > 0 ? Math.max : Math.min)(start[1], end[1]) + dy * LOOP[layout];
    return [start, [start[0], y], [end[0], y], end];
  }

  if (startsAcross !== endsAcross) {
    return [start, startsAcross ? [end[0], start[1]] : [start[0], end[1]], end];
  }

  if (startsAcross) {
    if (Math.abs(start[1] - end[1]) < 1) return [start, end];
    const x = (start[0] + end[0]) / 2;
    return [start, [x, start[1]], [x, end[1]], end];
  }

  if (Math.abs(start[0] - end[0]) < 1) return [start, end];
  const y = (start[1] + end[1]) / 2;
  return [start, [start[0], y], [end[0], y], end];
}

function toPath(points: Point[]) {
  return points
    .map(([x, y], index) => {
      if (index === 0) return `M${x} ${y}`;
      if (index === points.length - 1) return `L${x} ${y}`;
      const [previous, next] = [points[index - 1], points[index + 1]];
      const pull = ([px, py]: Point): Point => {
        const length = Math.hypot(px - x, py - y);
        const reach = Math.min(CORNER, length / 2);
        return [x + ((px - x) / length) * reach, y + ((py - y) / length) * reach];
      };
      return `L${pull(previous).join(" ")}Q${x} ${y} ${pull(next).join(" ")}`;
    })
    .join("");
}

function labelPosition(points: Point[]) {
  const segments = points.slice(1).map((end, index) => {
    const start = points[index];
    return {
      length: Math.hypot(end[0] - start[0], end[1] - start[1]),
      middle: [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2] as Point,
    };
  });
  return segments.reduce((a, b) => (b.length > a.length ? b : a)).middle;
}

function mainPath(edges: DiagramEdge[], routes: Map<DiagramEdge, Point[]>) {
  const main = edges.filter(({ kind }) => kind === "main");
  const chained = main.every(
    (edge, index) => index === 0 || main[index - 1].to === edge.from,
  );
  if (main.length === 0 || !chained) return null;
  return toPath(main.flatMap((edge) => routes.get(edge) ?? []));
}

function NodeShape({ kind, box }: { kind: DiagramNode["kind"]; box: Box }) {
  const { x, y, width, height } = box;

  if (kind === "store") {
    const lid = 7;
    const [left, right, top, bottom] = [x, x + width, y + lid, y + height - lid];
    return (
      <>
        <path
          d={`M${left} ${top}A${width / 2} ${lid} 0 0 1 ${right} ${top}V${bottom}A${width / 2} ${lid} 0 0 1 ${left} ${bottom}Z`}
          className="fill-card stroke-line"
        />
        <path
          d={`M${left} ${top}A${width / 2} ${lid} 0 0 0 ${right} ${top}`}
          className="stroke-line"
        />
      </>
    );
  }

  return (
    <>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="10"
        strokeDasharray={kind === "external" ? "4 4" : undefined}
        className={cn(
          kind === "external"
            ? "fill-background stroke-muted-foreground/70"
            : "fill-secondary stroke-line",
        )}
      />
      {kind === "queue" &&
        [10, 17, 24].map((offset) => (
          <path
            key={offset}
            d={`M${x + width - offset} ${y + 20}v${height - 40}`}
            strokeWidth="2.5"
            className="stroke-signal"
          />
        ))}
    </>
  );
}

function Drawing({
  diagram,
  layout,
  id,
  className,
}: {
  diagram: FlowDiagramData;
  layout: Layout;
  id: string;
  className: string;
}) {
  const boxes = layoutBoxes(diagram.nodes, layout);
  const boxOf = (node: string) => {
    const box = boxes.get(node);
    if (!box) throw new Error(`Diagram edge points to unknown node "${node}"`);
    return box;
  };
  const routes = new Map(
    diagram.edges.map((edge) => [
      edge,
      route(
        boxOf(edge.from),
        boxOf(edge.to),
        layout === "tall" ? (edge.tall ?? edge.wide) : edge.wide,
        layout,
      ),
    ]),
  );
  const packet = mainPath(diagram.edges, routes);

  const all = [...boxes.values()];
  const loopsAbove = diagram.edges.some(
    ({ wide }) => layout === "wide" && wide[0] === "top" && wide[1] === "top",
  );
  const top = loopsAbove ? -LOOP.wide - 14 : -2;
  const width = layout === "wide" ? 928 : 340;
  const height = Math.max(...all.map((box) => box.y + box.height)) + 2 - top;

  return (
    <svg
      viewBox={`-1 ${top} ${width + 2} ${height}`}
      fill="none"
      strokeWidth="1.5"
      strokeLinejoin="round"
      strokeLinecap="round"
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

      {diagram.edges.map((edge) => {
        const retry = edge.kind === "retry";
        return (
          <path
            key={`${edge.from}-${edge.to}-${edge.kind}`}
            d={toPath(routes.get(edge) ?? [])}
            strokeDasharray={retry ? "5 5" : undefined}
            markerEnd={`url(#${id}-${retry ? "signal" : "quiet"})`}
            className={retry ? "stroke-signal" : "stroke-muted-foreground"}
          />
        );
      })}

      {packet && (
        <path
          d={packet}
          pathLength="100"
          strokeWidth="6"
          className="packet stroke-signal"
        />
      )}

      {diagram.nodes.map(({ id: node, kind, label, detail }) => {
        const box = boxOf(node);
        const center = box.x + box.width / 2 - (kind === "queue" ? 8 : 0);
        const middle = box.y + box.height / 2 + (kind === "store" ? 3 : 0);
        return (
          <g key={node}>
            <NodeShape kind={kind} box={box} />
            <text
              x={center}
              y={middle + (detail ? -4 : 5)}
              textAnchor="middle"
              className="fill-foreground text-[14px] font-semibold"
            >
              {label}
            </text>
            {detail && (
              <text
                x={center}
                y={middle + 15}
                textAnchor="middle"
                className="fill-muted-foreground font-mono text-[11.5px]"
              >
                {detail}
              </text>
            )}
          </g>
        );
      })}

      {layout === "wide" &&
        diagram.edges.map((edge) => {
          if (!edge.label) return null;
          const [x, y] = labelPosition(routes.get(edge) ?? []);
          const plate = edge.label.length * 6.95 + 14;
          return (
            <g key={`${edge.from}-${edge.to}-label`}>
              <rect
                x={x - plate / 2}
                y={y - 11}
                width={plate}
                height="22"
                className="fill-background"
              />
              <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                className={cn(
                  "font-mono text-[11.5px]",
                  edge.kind === "retry" ? "fill-signal" : "fill-muted-foreground",
                )}
              >
                {edge.label}
              </text>
            </g>
          );
        })}
    </svg>
  );
}

export function FlowDiagram({ diagram, id }: { diagram: FlowDiagramData; id: string }) {
  return (
    <>
      <Drawing
        diagram={diagram}
        layout="wide"
        id={`${id}-wide`}
        className="hidden w-full lg:block"
      />
      <Drawing
        diagram={diagram}
        layout="tall"
        id={`${id}-tall`}
        className="mx-auto w-full max-w-[26rem] lg:hidden"
      />
    </>
  );
}
