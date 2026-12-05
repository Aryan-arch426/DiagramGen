"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { SCIENCE_TOPICS } from "@/lib/science";
import { ringPath } from "@/lib/science-geometry";
import { downloadPng, downloadSvg } from "@/lib/export";

const EarthModel = dynamic(() => import("./EarthModel"), { ssr: false, loading: () => <p className="p-6">Loading 3D model…</p> });
const button = "rounded-lg border border-ink/30 bg-paper px-3 py-2 text-sm font-medium hover:bg-wash disabled:opacity-50";

export default function ScienceExplorer() {
  const [topicId, setTopicId] = useState("earth");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All subjects");
  const [mode, setMode] = useState<"2d" | "3d">("2d");
  const [selected, setSelected] = useState<string | null>(null);
  const [isolated, setIsolated] = useState(false);
  const [hidden, setHidden] = useState<string[]>([]);
  const [labels, setLabels] = useState(true);
  const [scale, setScale] = useState(1);
  const [resetKey, setResetKey] = useState(0);
  const [modelZoom, setModelZoom] = useState(1);
  const [error, setError] = useState("");
  const svgRef = useRef<SVGSVGElement>(null);
  const topic = SCIENCE_TOPICS.find((item) => item.id === topicId)!;
  const part = topic.parts.find((item) => item.id === selected);
  const filtered = SCIENCE_TOPICS.filter((item) => (subject === "All subjects" || item.subject === subject) && `${item.title} ${item.subject}`.toLowerCase().includes(search.toLowerCase()));
  const chooseTopic = (id: string) => { setTopicId(id); setMode("2d"); setSelected(null); setHidden([]); setIsolated(false); setScale(1); setError(""); };
  const choosePart = (id: string) => { setSelected(id); setHidden((old) => old.filter((partId) => partId !== id)); setIsolated(false); };
  const showPart = (id: string) => !hidden.includes(id) && (!isolated || !selected || selected === id);
  const exportImage = async (format: "svg" | "png") => {
    if (!svgRef.current) return;
    const copy = svgRef.current.cloneNode(true) as SVGSVGElement;
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const xml = new XMLSerializer().serializeToString(copy);
    try { if (format === "svg") downloadSvg(xml); else await downloadPng(xml); } catch { setError("Export failed. Try SVG instead."); }
  };
  return <section id="science" className="mx-auto max-w-6xl px-6 py-20">
    <h2 className="font-display text-4xl font-extrabold md:text-5xl">Explore science</h2>
    <p className="mt-4 max-w-2xl text-ink/75">Explore original, simplified diagrams and an interactive model. For a detailed heart cutaway, open Human heart in the showcase below.</p>
    <div className="mt-8 grid gap-3 sm:grid-cols-2">
      <label className="text-sm font-medium">Search topics<input value={search} onChange={(e) => setSearch(e.target.value)} className="mt-1 w-full rounded-lg border border-ink/30 bg-paper p-2" placeholder="Search science topics" /></label>
      <label className="text-sm font-medium">Subject<select value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 w-full rounded-lg border border-ink/30 bg-paper p-2"><option>All subjects</option>{[...new Set(SCIENCE_TOPICS.map((item) => item.subject))].map((s) => <option key={s}>{s}</option>)}</select></label>
    </div>
    <div className="mt-4 flex flex-wrap gap-2">{filtered.map((item) => <button key={item.id} className={button} aria-pressed={topicId === item.id} onClick={() => chooseTopic(item.id)}>{item.title}</button>)}{!filtered.length && <p>No topics match your search.</p>}</div>
    <div className="hard mt-6 overflow-hidden rounded-2xl border border-ink bg-paper">
      <div className="border-b border-ink/20 p-5"><p className="text-sm text-pencil">{topic.subject} · {topic.grades}</p><h3 className="mt-1 text-2xl font-bold">{topic.title}</h3><p className="mt-1">{topic.objective}</p><p className="mt-2 text-sm text-pencil">{topic.note}</p></div>
      <div className="flex flex-wrap gap-2 p-4"><button className={button} aria-pressed={mode === "2d"} onClick={() => setMode("2d")}>2D diagram</button><button className={button} aria-pressed={mode === "3d"} onClick={() => setMode("3d")}>3D model</button></div>
      <div className="grid gap-4 p-4 md:grid-cols-[minmax(0,2fr)_minmax(220px,1fr)]">
        <div>
          {mode === "3d" ? topic.id === "earth" ? <><div className="h-[400px] overflow-hidden rounded-xl bg-[#edf1f5]"><EarthModel parts={topic.parts} selected={selected} onSelect={choosePart} hidden={hidden} isolate={isolated} resetKey={resetKey} zoom={modelZoom} /></div><div className="mt-3 flex flex-wrap gap-2"><button className={button} onClick={() => setModelZoom((value) => Math.min(2, value * 1.25))}>Zoom in</button><button className={button} onClick={() => setModelZoom((value) => Math.max(0.5, value / 1.25))}>Zoom out</button><button className={button} onClick={() => { setModelZoom(1); setResetKey((key) => key + 1); }}>Reset view</button></div><p className="mt-2 text-sm text-pencil">Drag to rotate, scroll or pinch to zoom. Use the parts list to select or hide layers. The opening shows the interior.</p></> : <p className="rounded-xl bg-wash p-6">A 3D model for this topic is not available yet. The 2D diagram is available.</p> : <>
            <div className="overflow-auto rounded-xl bg-[#edf1f5] p-3"><svg ref={svgRef} viewBox="0 0 620 360" role="img" aria-label={`${topic.title} schematic`} style={{ width: `${scale * 100}%`, minWidth: 400 }}><rect width="620" height="360" fill="#edf1f5"/><text x="310" y="35" textAnchor="middle" fontSize="20" fill="#172340">{topic.title} · schematic</text>
              {topic.id === "earth" ? topic.parts.map((p, i) => <g key={p.id} onClick={() => choosePart(p.id)} style={{ cursor: "pointer", display: showPart(p.id) ? undefined : "none" }}>{i < 3 ? <path d={ringPath(300, 175, [115, 105, 65][i], [115, 105, 65][i], [105, 65, 30][i], [105, 65, 30][i])} fillRule="evenodd" fill={p.color} stroke={selected === p.id ? "#124bff" : "#172340"} strokeWidth={selected === p.id ? 5 : 2} /> : <circle cx="300" cy="175" r="30" fill={p.color} stroke={selected === p.id ? "#124bff" : "#172340"} strokeWidth={selected === p.id ? 5 : 2} />}</g>) : topic.id === "cell" ? topic.parts.map((p, i) => <g key={p.id} onClick={() => choosePart(p.id)} style={{ cursor: "pointer", display: showPart(p.id) ? undefined : "none" }}>{i === 0 ? <path d={ringPath(300, 175, 160, 110, 145, 95)} fillRule="evenodd" fill={p.color} stroke={selected === p.id ? "#124bff" : "#172340"} strokeWidth={selected === p.id ? 5 : 2} /> : <ellipse cx={i === 2 ? 330 : 300} cy="175" rx={i === 2 ? 58 : 145} ry={i === 2 ? 48 : 95} fill={p.color} stroke={selected === p.id ? "#124bff" : "#172340"} strokeWidth={selected === p.id ? 5 : 2} />}</g>) : topic.id === "circuit" ? <><path d="M140 100 H470 V250 H140 Z" fill="none" stroke={selected === "wire" ? "#124bff" : "#172340"} strokeWidth="8" onClick={() => choosePart("wire")} style={{ display: showPart("wire") ? undefined : "none", cursor: "pointer" }} /><g onClick={() => choosePart("battery")} style={{ display: showPart("battery") ? undefined : "none", cursor: "pointer" }}><rect x="120" y="140" width="40" height="70" fill="#edf1f5"/><path d="M110 165 H170 M120 185 H160" stroke={selected === "battery" ? "#124bff" : "#172340"} strokeWidth="5" /></g><g onClick={() => choosePart("resistor")} style={{ display: showPart("resistor") ? undefined : "none", cursor: "pointer" }}><rect x="270" y="83" width="75" height="34" fill="#efc66c" stroke={selected === "resistor" ? "#124bff" : "#172340"} strokeWidth="4" /></g></> : <><ellipse cx="310" cy="175" rx="155" ry="85" fill="none" stroke="#77849b" strokeDasharray="6 5"/><text x="310" y="285" textAnchor="middle" fontSize="13" fill="#172340">Electron cloud shown schematically</text>{topic.parts.map((p, i) => <g key={p.id} onClick={() => choosePart(p.id)} style={{ cursor: "pointer", display: showPart(p.id) ? undefined : "none" }}><circle cx={[285, 330, 445][i]} cy={[175, 175, 135][i]} r={[27, 27, 16][i]} fill={p.color} stroke={selected === p.id ? "#124bff" : "#172340"} strokeWidth={selected === p.id ? 5 : 2} /></g>)}</>}
              {labels && topic.parts.map((p, i) => showPart(p.id) && <g key={p.id}><circle cx={85 + i * (450 / Math.max(1, topic.parts.length - 1))} cy="304" r="5" fill={p.color} stroke="#172340" /><text x={85 + i * (450 / Math.max(1, topic.parts.length - 1))} y="325" textAnchor="middle" fontSize="14" fill="#172340">{p.name}</text></g>)}<text x="310" y="350" textAnchor="middle" fontSize="11" fill="#172340">DiagramGen · original educational schematic · ISC</text></svg></div>
            <div className="mt-3 flex flex-wrap gap-2"><button className={button} onClick={() => setLabels(!labels)} aria-pressed={labels}>Labels {labels ? "on" : "off"}</button><button className={button} onClick={() => setScale(Math.min(2, scale + 0.25))}>Zoom in</button><button className={button} onClick={() => setScale(Math.max(1, scale - 0.25))}>Zoom out</button><button className={button} onClick={() => setScale(1)}>Reset view</button><button className={button} onClick={() => exportImage("svg")}>SVG</button><button className={button} onClick={() => exportImage("png")}>PNG</button></div>
          </>}
        </div>
        <div><h4 className="font-bold">Parts</h4><p className="mt-1 text-sm text-pencil">Select a part to learn more.</p><div className="mt-3 flex flex-wrap gap-2">{topic.parts.map((p) => <button key={p.id} className={button} aria-pressed={selected === p.id} onClick={() => choosePart(p.id)}>{p.name}</button>)}</div>{part && <div className="mt-4 rounded-xl bg-wash p-4"><h5 className="font-bold">{part.name}</h5><p className="mt-2 text-sm">{part.description}</p><div className="mt-3 flex flex-wrap gap-2"><button className={button} onClick={() => setIsolated(!isolated)}>{isolated ? "Show all parts" : "Isolate part"}</button>{mode === "3d" && <button className={button} onClick={() => setHidden((old) => old.includes(part.id) ? old.filter((id) => id !== part.id) : [...old, part.id])}>{hidden.includes(part.id) ? "Show part" : "Hide part"}</button>}</div></div>}<button className={`${button} mt-3`} onClick={() => { setSelected(null); setHidden([]); setIsolated(false); setResetKey((k) => k + 1); }}>Restore all parts</button><p className="mt-4 text-sm"><a className="underline" href={topic.source} target="_blank" rel="noreferrer">Read the science source</a></p><p className="mt-2 text-xs text-pencil">Original DiagramGen schematic. Source explains the science; the illustration is simplified and is not expert reviewed.</p></div>
      </div>{error && <p role="alert" className="p-4 text-redline">{error}</p>}
    </div>
  </section>;
}
