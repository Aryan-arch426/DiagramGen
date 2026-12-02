"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Edges } from "@react-three/drei";
import * as THREE from "three";
import { useMemo, useRef, type MutableRefObject } from "react";

export type SceneMode = "idle" | "thinking" | "repairing" | "done" | "error";

type Props = {
  mode: SceneMode;
  topology: number;
  scroll: MutableRefObject<number>;
  pointer: MutableRefObject<{ x: number; y: number }>;
  reduced: boolean;
  dark: boolean;
  active: boolean; // false pauses rendering while the hero is scrolled out of view
};

const N = 14;
const MAX_EDGES = 28;
const INK = "#0F1B3D";
const BLUE = "#1F4BFF";
const RED = "#FF4B3E";

type Layout = { pos: THREE.Vector3[]; edges: [number, number][] };

/** Four shapes a diagram can take; the graph re-forms into one of them per request. */
function layout(kind: number): Layout {
  const pos: THREE.Vector3[] = [];
  const edges: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    switch (kind % 4) {
      case 0: // pipeline
        pos.push(new THREE.Vector3((i / (N - 1)) * 8 - 4, Math.sin(i * 0.75) * 1.1, Math.cos(i * 0.6) * 1.2));
        if (i) edges.push([i - 1, i]);
        break;
      case 1: { // hub and spokes
        if (i === 0) { pos.push(new THREE.Vector3(0, 0, 0)); break; }
        const a = ((i - 1) / (N - 1)) * Math.PI * 2;
        pos.push(new THREE.Vector3(Math.cos(a) * 2.9, Math.sin(a) * 2.3, ((i % 3) - 1) * 0.9));
        edges.push([0, i]);
        break;
      }
      case 2: { // tree
        const level = Math.floor(Math.log2(i + 1));
        const idx = i - (2 ** level - 1);
        const count = 2 ** level;
        pos.push(new THREE.Vector3(((idx + 0.5) / count) * 7.2 - 3.6, 2.4 - level * 1.7, (idx % 2) * 0.9 - 0.45));
        if (i) edges.push([(i - 1) >> 1, i]);
        break;
      }
      default: { // helix
        const a = i * 0.72;
        pos.push(new THREE.Vector3(Math.cos(a) * 2.1, i * 0.45 - 2.9, Math.sin(a) * 2.1));
        if (i) edges.push([i - 1, i]);
        if (i >= 3) edges.push([i - 3, i]);
      }
    }
  }
  return { pos, edges };
}

function Graph({ mode, topology, scroll, pointer, reduced, dark }: Props) {
  const group = useRef<THREE.Group>(null);
  const nodes = useRef<(THREE.Group | null)[]>([]);
  const cores = useRef<(THREE.Mesh | null)[]>([]);
  const lines = useRef<THREE.LineSegments>(null);
  const signal = useRef<THREE.Mesh>(null);
  const target = useMemo(() => layout(topology), [topology]);
  const buffer = useMemo(() => new Float32Array(MAX_EDGES * 2 * 3), []);
  // start scattered so the first paint assembles itself
  const cur = useMemo(
    () => Array.from({ length: N }, () => new THREE.Vector3((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6)),
    [],
  );
  const busy = mode === "thinking" || mode === "repairing";
  const ink = dark ? "#C9D4F5" : INK;
  const blue = dark ? "#7B97FF" : BLUE;
  const fill = dark ? "#131C38" : "#F8FAFC";
  const accent = mode === "repairing" || mode === "error" ? RED : blue;

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const k = 1 - Math.exp(-dt * (busy ? 2.2 : 3.2));

    for (let i = 0; i < N; i++) {
      cur[i].lerp(target.pos[i], k);
      const node = nodes.current[i];
      if (node) {
        const wobble = busy ? 0.14 : 0.05;
        node.position.set(
          cur[i].x,
          cur[i].y + (reduced ? 0 : Math.sin(t * (busy ? 2.4 : 0.9) + i) * wobble),
          cur[i].z,
        );
        if (!reduced) {
          node.rotation.x = t * 0.25 + i;
          node.rotation.y = t * 0.32 + i * 0.5;
        }
      }
      const core = cores.current[i];
      if (core) {
        const want =
          mode === "error" ? 0 :
          busy ? 0.25 + 0.75 * Math.max(0, Math.sin(t * 6 - i * 0.8)) :
          mode === "done" ? 0.55 :
          i === Math.floor(t * 0.8) % N ? 1 : 0.25;
        core.scale.setScalar(THREE.MathUtils.lerp(core.scale.x, want, 0.15));
        (core.material as THREE.MeshBasicMaterial).color.set(accent);
      }
    }

    const geo = lines.current?.geometry;
    if (geo) {
      target.edges.forEach(([a, b], e) => {
        buffer.set([cur[a].x, cur[a].y, cur[a].z, cur[b].x, cur[b].y, cur[b].z], e * 6);
      });
      geo.setDrawRange(0, target.edges.length * 2);
      geo.attributes.position.needsUpdate = true;
    }

    if (signal.current && target.edges.length) {
      const [a, b] = target.edges[Math.floor(t * 3) % target.edges.length];
      signal.current.position.lerpVectors(cur[a], cur[b], (t * 3) % 1);
      signal.current.scale.setScalar(THREE.MathUtils.lerp(signal.current.scale.x, busy ? 1 : 0, 0.12));
      (signal.current.material as THREE.MeshBasicMaterial).color.set(accent);
    }

    if (group.current) {
      // sway, not spin: a full turn would flatten the layout edge-on and hide the diagram shape
      group.current.rotation.y = (reduced ? 0 : Math.sin(t * 0.25) * 0.45) + pointer.current.x * 0.35 + scroll.current * 1.6;
      group.current.rotation.x = -pointer.current.y * 0.2 + scroll.current * 0.4;
    }
  });

  return (
    <group ref={group}>
      <lineSegments ref={lines} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[buffer, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={ink} transparent opacity={0.55} />
      </lineSegments>

      {Array.from({ length: N }, (_, i) => (
        <group key={i} ref={(el) => { nodes.current[i] = el; }} scale={i === 0 ? 1.3 : 1}>
          <mesh>
            <boxGeometry args={[0.62, 0.62, 0.62]} />
            <meshBasicMaterial color={fill} transparent opacity={0.6} polygonOffset polygonOffsetFactor={1} />
            <Edges color={mode === "error" ? RED : ink} />
          </mesh>
          <mesh ref={(el) => { cores.current[i] = el; }} scale={0.25}>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshBasicMaterial color={blue} />
          </mesh>
        </group>
      ))}

      <mesh ref={signal} scale={0}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshBasicMaterial color={blue} />
      </mesh>
    </group>
  );
}

export default function Scene(props: Props) {
  return (
    <Canvas
      frameloop={props.active ? "always" : "never"}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 15], fov: 38 }}
      gl={{ alpha: true, antialias: true }}
      style={{ pointerEvents: "none" }}
      aria-hidden
    >
      <Graph {...props} />
    </Canvas>
  );
}
