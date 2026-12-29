import { backoffDelay } from "@/lib/retry";

export type Vec3 = [number, number, number];

export type GlobeRoute = {
  from: number;
  to: number;
  path: Vec3[];
  failures: number;
  offset: number;
};

export type RouteState = { head: number; power: number; pulse: number };

export const CAMERA_DISTANCE = 5;
export const CAMERA_FOV = 30;
export const TILT_X = 0.42;
export const TILT_Z = -0.2;
export const START_SPIN = 0.9;
export const LIGHT: Vec3 = [0.62, 0.68, 0.39];

const NODE_COUNT = 190;
const NEIGHBOURS = 3;
const ROUTE_COUNT = 18;
const ROUTE_STEPS = 44;
const VIEW = 500;
const FOCAL = 1 / Math.tan((CAMERA_FOV * Math.PI) / 360);

export const GLOBE_RADIUS =
  FOCAL * Math.tan(Math.asin(1 / CAMERA_DISTANCE)) * VIEW;

function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const scale = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];

const normalize = (a: Vec3) => scale(a, 1 / Math.hypot(...a));

function buildNodes(random: () => number) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: NODE_COUNT }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / NODE_COUNT;
    const ring = Math.sqrt(1 - y * y);
    const angle = golden * i;
    const wobble = () => (random() - 0.5) * 0.14;
    return normalize([
      Math.cos(angle) * ring + wobble(),
      y + wobble(),
      Math.sin(angle) * ring + wobble(),
    ]);
  });
}

function buildEdges(nodes: Vec3[]) {
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  nodes.forEach((node, i) => {
    nodes
      .map((other, j) => ({ j, closeness: dot(node, other) }))
      .filter(({ j }) => j !== i)
      .sort((a, b) => b.closeness - a.closeness)
      .slice(0, NEIGHBOURS)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) return;
        seen.add(key);
        edges.push([i, j]);
      });
  });
  return edges;
}

function arc(from: Vec3, to: Vec3) {
  const angle = Math.acos(Math.min(1, Math.max(-1, dot(from, to))));
  const lift = 0.02 + angle * 0.1;
  return Array.from({ length: ROUTE_STEPS + 1 }, (_, step) => {
    const t = step / ROUTE_STEPS;
    const a = Math.sin((1 - t) * angle) / Math.sin(angle);
    const b = Math.sin(t * angle) / Math.sin(angle);
    const onSphere: Vec3 = [
      from[0] * a + to[0] * b,
      from[1] * a + to[1] * b,
      from[2] * a + to[2] * b,
    ];
    return scale(onSphere, 1.004 + lift * Math.sin(Math.PI * t));
  });
}

function buildRoutes(nodes: Vec3[], random: () => number) {
  const routes: GlobeRoute[] = [];
  while (routes.length < ROUTE_COUNT) {
    const from = Math.floor(random() * nodes.length);
    const to = Math.floor(random() * nodes.length);
    const closeness = dot(nodes[from], nodes[to]);
    if (closeness > 0.86 || closeness < 0.45) continue;
    routes.push({
      from,
      to,
      path: arc(nodes[from], nodes[to]),
      failures: routes.length % 3 === 0 ? 1 + (routes.length % 2) : 0,
      offset: random() * 14,
    });
  }
  return routes;
}

function buildGlobe() {
  const random = seededRandom(20);
  const nodes = buildNodes(random);
  return {
    nodes,
    edges: buildEdges(nodes),
    routes: buildRoutes(nodes, random),
  };
}

export const globe = buildGlobe();

const TRIP_SECONDS = 2.6;
const FADE_SECONDS = 0.45;
const PULSE_SECONDS = 1.4;
const REST_SECONDS = 4;

export function routeState(route: GlobeRoute, seconds: number): RouteState {
  const trips = Array.from({ length: route.failures + 1 }, (_, attempt) => {
    const reach = attempt < route.failures ? 0.5 + attempt * 0.18 : 1;
    const wait = attempt < route.failures ? backoffDelay(attempt) : 0;
    return { reach, travel: TRIP_SECONDS * reach, wait };
  });
  const total =
    trips.reduce((sum, { travel, wait }) => sum + travel + wait, 0) +
    PULSE_SECONDS +
    REST_SECONDS;

  let time = (seconds + route.offset) % total;
  for (const { reach, travel, wait } of trips) {
    if (time < travel) {
      return { head: (time / travel) * reach, power: 1, pulse: 0 };
    }
    time -= travel;
    const delivered = reach === 1;
    if (time < (delivered ? PULSE_SECONDS : wait)) {
      return {
        head: reach,
        power: Math.max(0, 1 - time / FADE_SECONDS),
        pulse: delivered ? time / PULSE_SECONDS : 0,
      };
    }
    time -= delivered ? 0 : wait;
  }
  return { head: 0, power: 0, pulse: 0 };
}

function orient([x, y, z]: Vec3): Vec3 {
  const [sinY, cosY] = [Math.sin(START_SPIN), Math.cos(START_SPIN)];
  const [sinZ, cosZ] = [Math.sin(TILT_Z), Math.cos(TILT_Z)];
  const [sinX, cosX] = [Math.sin(TILT_X), Math.cos(TILT_X)];
  const spunX = x * cosY + z * sinY;
  const spunZ = z * cosY - x * sinY;
  const rolledX = spunX * cosZ - y * sinZ;
  const rolledY = spunX * sinZ + y * cosZ;
  return [rolledX, rolledY * cosX - spunZ * sinX, rolledY * sinX + spunZ * cosX];
}

function project([x, y, z]: Vec3, digits = 0) {
  const k = (FOCAL / (CAMERA_DISTANCE - z)) * VIEW;
  return [(x * k).toFixed(digits), (-y * k).toFixed(digits)] as const;
}

function isOccluded([x, y, z]: Vec3) {
  const ray: Vec3 = [x, y, z - CAMERA_DISTANCE];
  const length = Math.hypot(...ray);
  const nearest = (-ray[2] * CAMERA_DISTANCE) / length;
  return (
    length > nearest && CAMERA_DISTANCE ** 2 - nearest ** 2 < 0.998
  );
}

export function projectGlobe() {
  const nodes = globe.nodes.map(orient);
  const shades = [0, 1, 2].map(() => ({ nodes: "", edges: "" }));
  const shadeOf = (point: Vec3) => {
    if (isOccluded(point)) return null;
    const lit = dot(point, LIGHT);
    return shades[lit > 0.55 ? 2 : lit > 0.05 ? 1 : 0];
  };

  nodes.forEach((node) => {
    const shade = shadeOf(node);
    if (shade) shade.nodes += `M${project(node).join(" ")}h0`;
  });

  globe.edges.forEach(([from, to]) => {
    const shade = shadeOf(nodes[from]);
    if (!shade || isOccluded(nodes[to])) return;
    shade.edges += `M${project(nodes[from]).join(" ")}L${project(nodes[to]).join(" ")}`;
  });

  const routes = globe.routes.flatMap((route) => {
    const path = route.path.map(orient);
    if (path.some(isOccluded)) return [];
    const { head } = routeState(route, 0);
    const reached = path.slice(0, Math.max(2, Math.round(head * ROUTE_STEPS)));
    const toPath = (points: Vec3[]) =>
      `M${points.map((point) => project(point, 1).join(" ")).join("L")}`;
    return [
      {
        full: toPath(path),
        travelled: head > 0.12 ? toPath(reached) : null,
        head: head > 0.12 ? project(reached[reached.length - 1], 1) : null,
      },
    ];
  });

  return { shades, routes };
}
