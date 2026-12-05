"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Component, useEffect, useState, type ReactNode } from "react";
import type { SciencePart } from "@/lib/science";

class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p role="alert" className="p-6">The 3D view is unavailable on this device. Use the 2D diagram and parts list instead.</p> : this.props.children; }
}

function CameraZoom({ zoom }: { zoom: number }) {
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
  }, [camera, zoom]);
  return null;
}

export default function EarthModel({ parts, selected, onSelect, hidden, isolate, resetKey, zoom }: { parts: SciencePart[]; selected: string | null; onSelect: (id: string) => void; hidden: string[]; isolate: boolean; resetKey: number; zoom: number }) {
  const [available] = useState(() => {
    try { const canvas = document.createElement("canvas"); return !!(canvas.getContext("webgl2") || canvas.getContext("webgl")); } catch { return false; }
  });
  if (!available) return <p role="alert" className="p-6">3D rendering is unavailable on this device. Use the 2D diagram and parts list instead.</p>;
  const radii = [2, 1.86, 1.12, 0.55];
  return <WebGLBoundary><Canvas key={resetKey} camera={{ position: [4, 3, 6], fov: 42 }} aria-label="Schematic 3D model of Earth's layers">
    <CameraZoom zoom={zoom} />
    <ambientLight intensity={1.5} /><directionalLight position={[4, 5, 5]} intensity={2} />
    {parts.map((part, index) => {
      const visible = !hidden.includes(part.id) && (!isolate || !selected || selected === part.id);
      return <mesh key={part.id} visible={visible} onClick={(event) => { event.stopPropagation(); onSelect(part.id); }}>
        <sphereGeometry args={[radii[index], 48, 32, 0, Math.PI * 1.5]} />
        <meshStandardMaterial color={part.color} side={2} transparent opacity={selected === part.id ? 1 : 0.86} />
      </mesh>;
    })}
    <OrbitControls makeDefault enablePan />
  </Canvas></WebGLBoundary>;
}
