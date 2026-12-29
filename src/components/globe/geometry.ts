import { globe, type Vec3 } from "@/lib/globe";

const TUBE_RADIUS = 0.0036;
const TUBE_SIDES = 4;

const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

const unit = (a: Vec3): Vec3 => {
  const length = Math.hypot(...a);
  return [a[0] / length, a[1] / length, a[2] / length];
};

function buildTubes() {
  const position: number[] = [];
  const along: number[] = [];
  const route: number[] = [];
  const index: number[] = [];

  globe.routes.forEach(({ path }, routeIndex) => {
    const side = unit(cross(path[0], path[path.length - 1]));
    path.forEach((point, step) => {
      const up = unit(point);
      const first = position.length / 3;
      for (let corner = 0; corner < TUBE_SIDES; corner++) {
        const axis = corner % 2 ? up : side;
        const offset = corner < 2 ? TUBE_RADIUS : -TUBE_RADIUS;
        position.push(...point.map((value, i) => value + axis[i] * offset));
        along.push(step / (path.length - 1));
        route.push(routeIndex);
        if (step === path.length - 1) continue;
        const a = first + corner;
        const b = first + ((corner + 1) % TUBE_SIDES);
        index.push(a, b, a + TUBE_SIDES, b, b + TUBE_SIDES, a + TUBE_SIDES);
      }
    });
  });

  return {
    position: new Float32Array(position),
    along: new Float32Array(along),
    route: new Float32Array(route),
    index: new Uint16Array(index),
  };
}

export const nodePositions = new Float32Array(globe.nodes.flat());

export const edgePositions = new Float32Array(
  globe.edges.flatMap(([from, to]) => [
    ...globe.nodes[from],
    ...globe.nodes[to],
  ]),
);

export const tubes = buildTubes();

export function pointOnPath(path: Vec3[], progress: number): Vec3 {
  const exact = progress * (path.length - 1);
  const step = Math.min(Math.floor(exact), path.length - 2);
  const blend = exact - step;
  const [from, to] = [path[step], path[step + 1]];
  return [
    from[0] + (to[0] - from[0]) * blend,
    from[1] + (to[1] - from[1]) * blend,
    from[2] + (to[2] - from[2]) * blend,
  ];
}
