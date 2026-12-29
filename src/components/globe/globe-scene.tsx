"use client";

import { PerformanceMonitor } from "@react-three/drei/core/PerformanceMonitor";
import {
  createRoot,
  extend,
  type ReconcilerRoot,
  type RootState,
  useFrame,
  useThree,
} from "@react-three/fiber";
import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  Points,
  ShaderMaterial,
  SphereGeometry,
} from "three";
import {
  CAMERA_DISTANCE,
  CAMERA_FOV,
  globe,
  LIGHT,
  routeState,
  START_SPIN,
  TILT_X,
  TILT_Z,
} from "@/lib/globe";
import { site } from "@/site.config";
import {
  edgePositions,
  nodePositions,
  pointOnPath,
  tubes,
} from "./geometry";
import { shaders } from "./shaders";

extend({
  BufferAttribute,
  BufferGeometry,
  Group,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  Points,
  ShaderMaterial,
  SphereGeometry,
});

const SPIN_PER_SECOND = 0.045;
const LONGEST_FRAME = 0.05;
const DPR_RANGE: [number, number] = [1, 1.75];
const FOCAL = 1 / Math.tan((CAMERA_FOV * Math.PI) / 360);
const ROUTE_COUNT = globe.routes.length;

const uniforms = {
  uLight: { value: LIGHT },
  uScale: { value: 1 },
  uSignal: {
    value: [1, 3, 5].map(
      (start) => parseInt(site.accent.slice(start, start + 2), 16) / 255,
    ),
  },
  uRoutes: { value: new Float32Array(ROUTE_COUNT * 2) },
};

const materials = {
  nodes: { ...shaders.nodes, uniforms, transparent: true, depthWrite: false },
  edges: { ...shaders.edges, uniforms, transparent: true, depthWrite: false },
  routes: {
    ...shaders.routes,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  },
  signals: {
    ...shaders.signals,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  },
};

const signalPositions = new Float32Array(ROUTE_COUNT * 6);
const signalLooks = new Float32Array(ROUTE_COUNT * 6);

function animate(
  { size, viewport }: RootState,
  seconds: number,
  world: Group,
  signals: BufferGeometry,
) {
  world.rotation.y = START_SPIN + seconds * SPIN_PER_SECOND;
  uniforms.uScale.value = (size.height * viewport.dpr * FOCAL) / 2;

  globe.routes.forEach((route, index) => {
    const { head, power, pulse } = routeState(route, seconds);
    uniforms.uRoutes.value.set([head, power], index * 2);

    const packet = index * 3;
    const ring = (ROUTE_COUNT + index) * 3;
    signalPositions.set(pointOnPath(route.path, head), packet);
    signalLooks.set([0.085, power, 0], packet);
    signalPositions.set(globe.nodes[route.to], ring);
    signalLooks.set(
      [0.03 + pulse * 0.13, pulse > 0 ? (1 - pulse) * 0.9 : 0, 1],
      ring,
    );
  });

  signals.attributes.position.needsUpdate = true;
  signals.attributes.aLook.needsUpdate = true;
}

function World({
  active,
  onFirstFrame,
}: {
  active: boolean;
  onFirstFrame: () => void;
}) {
  const world = useRef<Group>(null);
  const signals = useRef<BufferGeometry>(null);
  const seconds = useRef(0);
  const started = useRef(false);
  const setDpr = useThree((state) => state.setDpr);
  const setFrameloop = useThree((state) => state.setFrameloop);

  useEffect(
    () => setFrameloop(active ? "always" : "never"),
    [active, setFrameloop],
  );

  useFrame((state, delta) => {
    if (!world.current || !signals.current) return;
    seconds.current += Math.min(delta, LONGEST_FRAME);
    animate(state, seconds.current, world.current, signals.current);
    if (started.current) return;
    started.current = true;
    onFirstFrame();
  });

  return (
    <>
      <PerformanceMonitor onDecline={() => setDpr(DPR_RANGE[0])} />
      <mesh renderOrder={-1}>
        <sphereGeometry args={[0.982, 48, 32]} />
        <meshBasicMaterial colorWrite={false} />
      </mesh>
      <group rotation={[TILT_X, 0, 0]}>
        <group rotation={[0, 0, TILT_Z]}>
          <group ref={world} rotation={[0, START_SPIN, 0]}>
            <lineSegments frustumCulled={false}>
              <bufferGeometry>
                <bufferAttribute
                  attach="attributes-position"
                  args={[edgePositions, 3]}
                />
              </bufferGeometry>
              <shaderMaterial args={[materials.edges]} />
            </lineSegments>
            <points frustumCulled={false}>
              <bufferGeometry>
                <bufferAttribute
                  attach="attributes-position"
                  args={[nodePositions, 3]}
                />
              </bufferGeometry>
              <shaderMaterial args={[materials.nodes]} />
            </points>
            <mesh frustumCulled={false}>
              <bufferGeometry>
                <bufferAttribute attach="index" args={[tubes.index, 1]} />
                <bufferAttribute
                  attach="attributes-position"
                  args={[tubes.position, 3]}
                />
                <bufferAttribute
                  attach="attributes-aAlong"
                  args={[tubes.along, 1]}
                />
                <bufferAttribute
                  attach="attributes-aRoute"
                  args={[tubes.route, 1]}
                />
              </bufferGeometry>
              <shaderMaterial args={[materials.routes]} />
            </mesh>
            <points frustumCulled={false}>
              <bufferGeometry ref={signals}>
                <bufferAttribute
                  attach="attributes-position"
                  args={[signalPositions, 3]}
                />
                <bufferAttribute
                  attach="attributes-aLook"
                  args={[signalLooks, 3]}
                />
              </bufferGeometry>
              <shaderMaterial args={[materials.signals]} />
            </points>
          </group>
        </group>
      </group>
    </>
  );
}

export default function GlobeScene({
  active,
  onPaint,
  onStop,
}: {
  active: boolean;
  onPaint: () => void;
  onStop: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<ReconcilerRoot<HTMLCanvasElement>>(null);

  useEffect(() => {
    const container = host.current;
    if (!container) return;

    const canvas = document.createElement("canvas");
    canvas.addEventListener("webglcontextlost", onStop);
    container.append(canvas);
    const scene = createRoot(canvas);
    root.current = scene;

    const fit = () => {
      const { clientWidth: width, clientHeight: height } = container;
      scene
        .configure({
          size: { width, height, top: 0, left: 0 },
          camera: {
            fov: CAMERA_FOV,
            position: [0, 0, CAMERA_DISTANCE],
            near: 1,
            far: 10,
          },
          dpr: DPR_RANGE,
        })
        .catch(onStop);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(container);

    return () => {
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onStop);
      root.current = null;
      scene.unmount();
      canvas.remove();
      onStop();
    };
  }, [onStop]);

  useEffect(() => {
    root.current?.render(<World active={active} onFirstFrame={onPaint} />);
  }, [active, onPaint]);

  return <div ref={host} className="absolute inset-0" />;
}
