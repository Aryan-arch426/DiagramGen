"use client";

import { Component, Suspense, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { Mesh, MeshStandardMaterial } from "three";

const structures = [
  ["right-atrium", "Right atrial wall", "The wall of the chamber receiving blood from the body."],
  ["left-atrium", "Left atrial wall", "The wall of the chamber receiving blood from the lungs."],
  ["ventricular-wall", "Ventricular wall", "A combined wall mesh surrounding both lower chambers."],
  ["right-ventricle", "Right ventricular cavity", "A surface representing the space inside the right ventricle, not its muscle wall."],
  ["left-ventricle", "Left ventricular cavity", "A surface representing the space inside the left ventricle, not its muscle wall."],
  ["ascending-aorta", "Ascending aorta", "The first segment of the aorta leaving the heart."],
  ["aortic-arch", "Aortic arch", "The curved segment of the aorta."],
  ["pulmonary-trunk", "Pulmonary trunk", "Carries blood from the right ventricle toward the lungs."],
  ["superior-vena-cava", "Superior vena cava", "Returns blood from the upper body to the right atrium."],
  ["left-coronary", "Left coronary arteries", "A grouped set of coronary vessels supplying the heart muscle."],
  ["right-coronary", "Right coronary arteries", "A grouped set of coronary vessels supplying the heart muscle."],
] as const;
const button = "rounded-lg border border-ink/30 bg-paper px-3 py-2 text-sm font-medium hover:bg-wash";

class ModelErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p role="alert" className="p-4">The heart model could not be loaded. Return to the 2D diagram or try again later.</p> : this.props.children; }
}

function HeartMeshes({ selected, hidden, onSelect, offsets }: { selected: string; hidden: string[]; onSelect: (id: string) => void; offsets: Record<string, number> }) {
  const { nodes } = useGLTF("/models/bodyparts3d/heart.glb");
  return <group>{structures.map(([id]) => {
    const mesh = nodes[id] as Mesh | undefined;
    if (!mesh?.geometry || hidden.includes(id)) return null;
    const material = mesh.material as MeshStandardMaterial;
    return <mesh key={id} geometry={mesh.geometry} position={[offsets[id] || 0, 0, 0]} onClick={(event) => { event.stopPropagation(); onSelect(id); }}>
      <meshStandardMaterial color={selected === id ? "#f4c453" : material?.color || "#bd5d59"} roughness={0.65} />
    </mesh>;
  })}</group>;
}

export default function HeartModel() {
  const [selected, setSelected] = useState("");
  const [hidden, setHidden] = useState<string[]>([]);
  const [offsets, setOffsets] = useState<Record<string, number>>({});
  const [reset, setReset] = useState(0);
  const part = structures.find(([id]) => id === selected);
  return <div className="border-t border-ink/15 p-4">
    <p className="text-sm text-pencil">Drag to rotate; scroll or pinch to zoom. Choose a structure below to move, hide or isolate it.</p>
    <div className="mt-3 h-[400px] overflow-hidden rounded-xl bg-[#edf1f5]">
      <ModelErrorBoundary key={reset}><Canvas camera={{ position: [0, 0, 5.5], fov: 40 }} fallback={<p>3D is unavailable on this device. Use the 2D diagram.</p>}>
        <ambientLight intensity={1.4} /><directionalLight position={[4, 5, 7]} intensity={2} />
        <Suspense fallback={null}><HeartMeshes selected={selected} hidden={hidden} offsets={offsets} onSelect={setSelected} /></Suspense>
        <OrbitControls enablePan />
      </Canvas></ModelErrorBoundary>
    </div>
    <div className="mt-3 flex flex-wrap gap-2">{structures.map(([id, name]) => <button key={id} className={button} aria-pressed={selected === id} onClick={() => { setSelected(id); setHidden((list) => list.filter((x) => x !== id)); }}>{name}</button>)}</div>
    {part && <div className="mt-3 rounded-lg bg-wash p-3"><p><strong>{part[1]}</strong> — {part[2]}</p><div className="mt-3 flex flex-wrap gap-2">
      <button className={button} onClick={() => setOffsets((old) => ({ ...old, [selected]: (old[selected] || 0) - 0.25 }))}>Move left</button>
      <button className={button} onClick={() => setOffsets((old) => ({ ...old, [selected]: (old[selected] || 0) + 0.25 }))}>Move right</button>
      <button className={button} onClick={() => setHidden(structures.map(([id]) => id).filter((id) => id !== selected))}>Isolate part</button>
      <button className={button} onClick={() => setHidden((old) => [...old, selected])}>Hide part</button>
    </div></div>}
    <button className={`${button} mt-3`} onClick={() => { setOffsets({}); setHidden([]); setSelected(""); setReset((n) => n + 1); }}>Restore parts and view</button>
    <p className="mt-3 text-sm text-pencil">This 3D reference model is a curated subset of BodyParts3D, adapted by OrganUI. The ventricles shown as cavities are spaces, not muscle; valves and several vessels are absent. Expert review is pending.</p>
    <p className="mt-2 text-xs text-pencil">BodyParts3D, © The Database Center for Life Science, <a className="underline" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. <a className="underline" href="https://github.com/organui/heart-3d" target="_blank" rel="noreferrer">Model preparation and source</a>.</p>
  </div>;
}
