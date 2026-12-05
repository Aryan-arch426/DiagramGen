"use client";

import { useRef, useState } from "react";
import { downloadPng, downloadSvg } from "@/lib/export";
import type { LearningDiagram } from "@/lib/learning";

const button = "rounded-lg border border-ink/30 bg-paper px-3 py-2 text-sm font-medium hover:bg-wash disabled:opacity-50";

export default function LearningWorkspace() {
  const [prompt, setPrompt] = useState("");
  const [diagram, setDiagram] = useState<LearningDiagram | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [isolated, setIsolated] = useState(false);
  const [labels, setLabels] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [answering, setAnswering] = useState(false);
  const requestId = useRef(0);
  const answerId = useRef(0);
  const svg = useRef<SVGSVGElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const part = diagram?.parts.find((item) => item.id === selected);

  async function send(body: object) {
    const response = await fetch("/api/generate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The request failed. Please try again.");
    return data;
  }
  async function generate() {
    const id = ++requestId.current;
    answerId.current++;
    setBusy(true); setAnswering(false); setError(""); setAnswer(""); setDiagram(null); setSelected(null); setIsolated(false); setZoom(1);
    try {
      const result = await send({ mode: "learn", prompt });
      if (id === requestId.current) setDiagram(result.diagram);
    } catch (err) { if (id === requestId.current) setError(err instanceof Error ? err.message : "Generation failed."); }
    finally { if (id === requestId.current) setBusy(false); }
  }
  async function ask() {
    if (!diagram) return;
    const id = ++answerId.current;
    setAnswering(true); setAnswer(""); setError("");
    try {
      const result = await send({ mode: "question", prompt: diagram.title, question, partId: selected, diagram });
      if (id === answerId.current) setAnswer(result.answer);
    } catch (err) { if (id === answerId.current) setError(err instanceof Error ? err.message : "The answer is unavailable."); }
    finally { if (id === answerId.current) setAnswering(false); }
  }
  function select(id: string) { answerId.current++; setAnswering(false); setSelected(id); setIsolated(false); setAnswer(""); }
  function reset() { setZoom(1); if (viewport.current) { viewport.current.scrollLeft = 0; viewport.current.scrollTop = 0; } }
  async function save(format: "svg" | "png") {
    if (!svg.current) return;
    const copy = svg.current.cloneNode(true) as SVGSVGElement;
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    try { const code = new XMLSerializer().serializeToString(copy); if (format === "svg") downloadSvg(code); else await downloadPng(code); }
    catch { setError("Export failed. Try SVG instead."); }
  }
  return <section id="learn" className="mx-auto max-w-6xl px-6 py-20">
    <h2 className="font-display text-4xl font-extrabold">Learn with a diagram</h2>
    <p className="mt-3 max-w-3xl">Describe a topic to create a simplified, interactive diagram. AI-generated diagrams and explanations may contain errors. Check important details with a trusted source.</p>
    <div className="mt-5 flex flex-wrap gap-2"><label className="min-w-0 flex-1"><span className="sr-only">Describe a learning diagram</span><input className="w-full rounded-lg border border-ink/30 bg-paper p-3" value={prompt} maxLength={1500} onChange={(e) => setPrompt(e.target.value)} placeholder="For example, the water cycle" /></label><button className={button} disabled={!prompt.trim() || busy} onClick={generate}>{busy ? "Creating…" : "Create diagram"}</button></div>
    {error && <p role="alert" className="mt-3 text-redline">{error}</p>}
    {diagram && <div className="hard mt-6 rounded-2xl border border-ink bg-paper p-4">
      <h3 className="text-2xl font-bold">{diagram.title}</h3><p className="mt-2">{diagram.explanation}</p><p className="mt-2 text-sm text-pencil">AI-generated diagram. Parts are separated from this drawing. Review scientific details before using it for study.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(220px,1fr)]"><div>
        <div ref={viewport} className="max-h-[500px] overflow-auto rounded-xl bg-[#edf1f5]" aria-label="Diagram viewport"><svg ref={svg} viewBox="0 0 800 500" role="img" aria-label={diagram.title} style={{ width: `${zoom * 100}%`, minWidth: 400 }}><rect width="800" height="500" fill="#edf1f5" />
          {diagram.parts.map((item) => <g key={item.id} style={{ display: isolated && selected !== item.id ? "none" : undefined, cursor: "pointer" }} onClick={() => select(item.id)}>{item.shapes.map((shape, index) => shape.type === "path" ? <path key={index} d={shape.d} fill={shape.color} stroke={selected === item.id ? "#124bff" : "#172340"} strokeWidth={selected === item.id ? 5 : 2} /> : shape.type === "ellipse" ? <ellipse key={index} cx={shape.x + shape.width / 2} cy={shape.y + shape.height / 2} rx={shape.width / 2} ry={shape.height / 2} fill={shape.color} stroke={selected === item.id ? "#124bff" : "#172340"} strokeWidth={selected === item.id ? 5 : 2} /> : <rect key={index} x={shape.x} y={shape.y} width={shape.width} height={shape.height} fill={shape.color} stroke={selected === item.id ? "#124bff" : "#172340"} strokeWidth={selected === item.id ? 5 : 2} />)}{labels && <text x={item.shapes[0].x + item.shapes[0].width / 2} y={Math.max(18, item.shapes[0].y - 5)} textAnchor="middle" fill="#172340" fontSize="16">{item.name}</text>}</g>)}
        </svg></div>
        <p className="mt-2 text-sm text-pencil">Zoom in and scroll the diagram area to pan.</p><div className="mt-2 flex flex-wrap gap-2"><button className={button} aria-pressed={labels} onClick={() => setLabels(!labels)}>Labels {labels ? "on" : "off"}</button><button className={button} onClick={() => setZoom((n) => Math.min(3, n + 0.25))}>Zoom in</button><button className={button} onClick={() => setZoom((n) => Math.max(1, n - 0.25))}>Zoom out</button><button className={button} onClick={reset}>Reset view</button><button className={button} onClick={() => save("svg")}>SVG</button><button className={button} onClick={() => save("png")}>PNG</button></div>
      </div><div><h4 className="font-bold">Parts</h4><div className="mt-2 flex flex-wrap gap-2">{diagram.parts.map((item) => <button key={item.id} className={button} aria-pressed={selected === item.id} onClick={() => select(item.id)}>{item.name}</button>)}</div>{part && <div className="mt-4 rounded-lg bg-wash p-3"><h5 className="font-bold">{part.name}</h5><p className="mt-2">{part.explanation}</p><button className={`${button} mt-3`} onClick={() => setIsolated(!isolated)}>{isolated ? "Restore diagram" : "Isolate part"}</button></div>}{diagram.relationships.length > 0 && <div className="mt-4"><h4 className="font-bold">Connections</h4><ul className="mt-2 list-disc pl-5">{diagram.relationships.map((link, i) => <li key={i}>{link.description}</li>)}</ul></div>}</div></div>
      <div className="mt-5 border-t border-ink/20 pt-4"><label htmlFor="diagram-question" className="font-bold">Ask about {part ? part.name : "this diagram"}</label><div className="mt-2 flex flex-wrap gap-2"><input id="diagram-question" className="min-w-0 flex-1 rounded-lg border border-ink/30 bg-paper p-2" value={question} maxLength={500} onChange={(e) => setQuestion(e.target.value)} placeholder="How do these parts connect?"/><button className={button} disabled={!question.trim() || answering} onClick={ask}>{answering ? "Answering…" : "Ask"}</button></div>{answer && <p aria-live="polite" className="mt-3 rounded-lg bg-wash p-3">{answer}</p>}</div>
    </div>}
  </section>;
}
