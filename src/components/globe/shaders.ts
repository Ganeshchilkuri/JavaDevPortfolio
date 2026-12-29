import { globe } from "@/lib/globe";

const surfaceVertex = `
uniform vec3 uLight;
uniform float uScale;
varying float vLit;
varying float vFacing;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec3 normal = normalize(world.xyz);
  vec3 toCamera = normalize(cameraPosition - world.xyz);
  vLit = smoothstep(-0.05, 0.95, dot(normal, uLight));
  vFacing = smoothstep(0.02, 0.34, dot(normal, toCamera));
  vec4 view = viewMatrix * world;
  gl_Position = projectionMatrix * view;
  gl_PointSize = uScale * (0.0105 + 0.006 * vLit) / -view.z;
}
`;

const nodeFragment = `
varying float vLit;
varying float vFacing;

void main() {
  float shape = smoothstep(0.5, 0.32, length(gl_PointCoord - 0.5));
  vec3 color = mix(vec3(0.34, 0.39, 0.48), vec3(0.87, 0.82, 0.74), vLit);
  gl_FragColor = vec4(color, shape * vFacing * mix(0.75, 1.0, vLit));
}
`;

const edgeFragment = `
varying float vLit;
varying float vFacing;

void main() {
  vec3 color = mix(vec3(0.24, 0.29, 0.38), vec3(0.62, 0.57, 0.5), vLit);
  gl_FragColor = vec4(color, vFacing * mix(0.5, 0.75, vLit));
}
`;

const routeVertex = `
attribute float aAlong;
attribute float aRoute;
uniform vec2 uRoutes[${globe.routes.length}];
varying float vAlong;
varying vec2 vRoute;

void main() {
  vAlong = aAlong;
  vRoute = uRoutes[int(aRoute + 0.5)];
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const routeFragment = `
uniform vec3 uSignal;
varying float vAlong;
varying vec2 vRoute;

void main() {
  float behind = vRoute.x - vAlong;
  float trail = step(0.0, behind) * exp(-behind * 5.5) * vRoute.y;
  gl_FragColor = vec4(uSignal, 0.12 + 0.88 * trail);
}
`;

const signalVertex = `
attribute vec3 aLook;
uniform float uScale;
varying vec3 vLook;

void main() {
  vLook = aLook;
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uScale * aLook.x / -view.z;
}
`;

const signalFragment = `
uniform vec3 uSignal;
varying vec3 vLook;

void main() {
  float radius = length(gl_PointCoord - 0.5) * 2.0;
  float core = smoothstep(0.26, 0.16, radius);
  float halo = pow(max(0.0, 1.0 - radius), 2.4) * 0.55;
  float ring = smoothstep(0.16, 0.0, abs(radius - 0.8));
  float shape = mix(core + halo, ring, vLook.z);
  vec3 color = mix(uSignal, vec3(1.0, 0.93, 0.8), core * (1.0 - vLook.z));
  gl_FragColor = vec4(color, shape * vLook.y);
}
`;

export const shaders = {
  nodes: { vertexShader: surfaceVertex, fragmentShader: nodeFragment },
  edges: { vertexShader: surfaceVertex, fragmentShader: edgeFragment },
  routes: { vertexShader: routeVertex, fragmentShader: routeFragment },
  signals: { vertexShader: signalVertex, fragmentShader: signalFragment },
};
