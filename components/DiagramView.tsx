"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, Download, Image as ImageIcon, Minus, Plus, RotateCcw, Tag, Wrench } from "lucide-react";
import type { Table } from "@/lib/csv";
import { downloadPng, downloadSvg } from "@/lib/export";

type Props = {
  svg: string;
  code: string;
  tables: Table[];
  repairs: number;
  demo: boolean;
  seconds: number;
  onRedraw: (code: string) => Promise<string | null>;
};

type Tab = "diagram" | "code" | "profile";

const btn =
  "press hard-sm inline-flex items-center gap-2 rounded-lg border border-ink bg-paper px-3 py-2 text-sm font-medium hover:bg-wash";

/** Drawings keep all labels in <g id="dg-labels"> so they can be switched off. */
function withoutLabels(svg: string) {
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  doc.querySelector("#dg-labels")?.remove();
  return new XMLSerializer().serializeToString(doc.documentElement);
}

export default function DiagramView({ svg, code, tables, repairs, demo, seconds, onRedraw }: Props) {
  const [labels, setLabels] = useState(true);
  const hasLabels = svg.includes('id="dg-labels"');
  const out = () => (labels || !hasLabels ? svg : withoutLabels(svg));
  const [tab, setTab] = useState<Tab>("diagram");
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const [draft, setDraft] = useState(code);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const drag = useRef<{ x: number; y: number } | null>(null);
  const touches = useRef(new Map<number, { x: number; y: number }>()); // fingers currently down
  const pinch = useRef<{ d: number; cx: number; cy: number } | null>(null); // last distance and midpoint of two fingers
  const stage = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft(code);
    setView({ x: 0, y: 0, k: 1 });
    setErr("");
  }, [code, svg]);

  // Ctrl/Cmd + scroll zooms; plain scroll still scrolls the page
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoom(e.deltaY < 0 ? 1.1 : 0.9);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [tab]);

  // edges draw themselves, nodes fade in. Opacity and dash only: mermaid positions nodes with transform.
  useEffect(() => {
    const root = holder.current;
    if (!root) return;
    const parts = root.querySelectorAll<SVGElement>(".node,.actor,.cluster,.statediagram-state,.mindmap-node");
    // hand-drawn SVG has no mermaid classes: reveal its top-level shapes in order instead
    (parts.length ? parts : root.querySelectorAll<SVGElement>("svg > *")).forEach((el, i) => {
      el.style.animationDelay = `${Math.min(i, 40) * 40}ms`;
      el.classList.add("dg-pop");
    });
    root.querySelectorAll<SVGElement>(".flowchart-link,.messageLine0,.messageLine1,.relationshipLine,.transition").forEach((el, i) => {
      el.setAttribute("pathLength", "1");
      el.style.animationDelay = `${200 + i * 50}ms`;
      el.classList.add("dg-draw");
    });
  }, [svg, tab]);

  useEffect(() => {
    const g = holder.current?.querySelector<SVGElement>("#dg-labels");
    if (g) g.style.display = labels ? "" : "none";
  }, [labels, svg, tab]);

  const zoom = (f: number) => setView((v) => ({ ...v, k: Math.min(3, Math.max(0.4, v.k * f)) }));
  const release = (e: React.PointerEvent) => {
    touches.current.delete(e.pointerId);
    pinch.current = null;
    drag.current = null;
  };
  const flash = (m: string) => { setNote(m); setTimeout(() => setNote(""), 3500); };

  const tabs: [Tab, string][] = [["diagram", "Diagram"], ["code", "Source code"]];
  if (tables.length) tabs.push(["profile", "Data profile"]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-ink/15 px-4 py-3">
        <div role="tablist" className="mr-auto flex gap-1">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${tab === id ? "bg-ink text-vellum" : "hover:bg-wash"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-sm text-pencil">
          {seconds > 0 ? `Drawn in ${seconds}s` : "From the showcase"}
          {repairs > 0 && (
            <span className="ml-2 inline-flex items-center gap-1 text-redline">
              <Wrench size={14} aria-hidden /> auto-fixed {repairs}x
            </span>
          )}
        </span>
        <button className={btn} onClick={() => navigator.clipboard.writeText(code).then(() => flash("Code copied"))}>
          <Copy size={15} aria-hidden /> Copy code
        </button>
        <button className={btn} onClick={() => downloadSvg(out())}>
          <Download size={15} aria-hidden /> SVG
        </button>
        <button className={btn} onClick={() => downloadPng(out()).catch((e: Error) => flash(e.message))}>
          <ImageIcon size={15} aria-hidden /> PNG
        </button>
      </div>

      {demo && (
        <p className="border-b border-ink/15 bg-wash px-4 py-2 text-sm">
          Demo mode: no API key is set, so this diagram was built from your words without AI. Add a free GEMINI_API_KEY to use AI.
        </p>
      )}
      {code.includes('data-source="wikimedia-heart"') && (
        <p className="border-b border-ink/15 px-4 py-2 text-sm text-pencil">
          Heart illustration by ZooFari and Rehua, adapted for label controls.{" "}
          <a className="underline" href="https://commons.wikimedia.org/wiki/File:Heart_diagram_(en).svg" target="_blank" rel="noreferrer">Source</a>{" · "}
          <a className="underline" href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>.
        </p>
      )}
      <p aria-live="polite" className="h-0 overflow-visible px-4 text-sm font-medium text-blue">{note}</p>

      {tab === "diagram" && (
        <div className="relative">
          <div
            ref={stage}
            // touch-pan-y: a finger swiping up or down still scrolls the page instead of getting trapped here
            className="sheet flex h-[62vh] min-h-[380px] cursor-grab touch-pan-y items-center justify-center overflow-hidden active:cursor-grabbing"
            onPointerDown={(e) => {
              touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              pinch.current = null;
              drag.current = { x: e.clientX - view.x, y: e.clientY - view.y };
              if (touches.current.size === 2) {
                // the second finger landing sets the starting distance, so the pinch follows from the first movement
                const [a, b] = [...touches.current.values()];
                pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
                drag.current = null;
              }
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (touches.current.has(e.pointerId)) touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              if (touches.current.size === 2) {
                // two fingers: pinch to zoom, and the midpoint moving pans
                const [a, b] = [...touches.current.values()];
                const d = Math.hypot(a.x - b.x, a.y - b.y);
                const cx = (a.x + b.x) / 2;
                const cy = (a.y + b.y) / 2;
                const p = pinch.current;
                if (p && p.d > 0) setView((v) => ({ k: Math.min(3, Math.max(0.4, (v.k * d) / p.d)), x: v.x + cx - p.cx, y: v.y + cy - p.cy }));
                pinch.current = { d, cx, cy };
              } else if (drag.current) {
                const d = drag.current;
                setView((v) => ({ ...v, x: e.clientX - d.x, y: e.clientY - d.y }));
              }
            }}
            onPointerUp={release}
            onPointerCancel={release}
          >
            <div
              ref={holder}
              className="dg-svg w-full max-w-4xl p-2 sm:p-8"
              style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          </div>
          <div className="absolute bottom-3 right-3 flex gap-2">
            {hasLabels && (
              <button aria-pressed={labels} onClick={() => setLabels((v) => !v)} className={labels ? btn.replace("bg-paper", "bg-ink text-vellum").replace("hover:bg-wash", "hover:bg-blue") : btn}>
                <Tag size={15} aria-hidden /> Labels {labels ? "on" : "off"}
              </button>
            )}
            <button aria-label="Zoom in" className={btn} onClick={() => zoom(1.2)}><Plus size={16} /></button>
            <button aria-label="Zoom out" className={btn} onClick={() => zoom(0.8)}><Minus size={16} /></button>
            <button aria-label="Reset view" className={btn} onClick={() => setView({ x: 0, y: 0, k: 1 })}><RotateCcw size={16} /></button>
          </div>
          <p className="pointer-events-none absolute bottom-3 left-4 text-xs text-pencil max-sm:hidden">Drag to pan. Ctrl + scroll to zoom.</p>
        </div>
      )}

      {tab === "code" && (
        <div className="p-4">
          <label htmlFor="mm" className="sr-only">Diagram source code</label>
          <textarea
            id="mm"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            spellCheck={false}
            className="h-[52vh] min-h-[320px] w-full resize-y rounded-lg border border-ink/30 bg-paper p-4 font-mono text-sm leading-relaxed"
          />
          {code.trimStart().startsWith("<svg") && code.includes("data-for=") && (
            <p className="mt-2 text-sm text-pencil">Leader lines are drawn when the page renders, so they are not in this code.</p>
          )}
          <div className="mt-3 flex items-start gap-3">
            <button
              className="press hard-sm rounded-lg border border-ink bg-ink px-4 py-2 text-sm font-semibold text-vellum hover:bg-blue"
              onClick={async () => { const e = await onRedraw(draft); setErr(e ?? ""); if (!e) setTab("diagram"); }}
            >
              Redraw
            </button>
            {err && <pre className="whitespace-pre-wrap text-sm text-redline">{err.split("\n").slice(0, 4).join("\n")}</pre>}
          </div>
        </div>
      )}

      {tab === "profile" && (
        <div className="space-y-6 overflow-x-auto p-4">
          <p className="text-sm text-pencil">Profiled in your browser from the first 500 rows. Only column names and these statistics were sent to the model.</p>
          {tables.map((t) => (
            <table key={t.name} className="w-full min-w-[480px] text-left text-sm">
              <caption className="pb-2 text-left font-display text-lg font-bold">{t.name} <span className="text-sm font-normal text-pencil">{t.rows} rows sampled</span></caption>
              <thead>
                <tr className="border-b border-ink/30 text-pencil">
                  <th className="py-1 pr-4 font-medium">Column</th>
                  <th className="py-1 pr-4 font-medium">Type</th>
                  <th className="py-1 pr-4 font-medium">Missing</th>
                  <th className="py-1 font-medium">Unique values</th>
                </tr>
              </thead>
              <tbody>
                {t.cols.map((c) => (
                  <tr key={c.name} className="border-b border-ink/10">
                    <td className="py-1.5 pr-4 font-mono">{c.name}</td>
                    <td className="py-1.5 pr-4">{c.type}</td>
                    <td className="py-1.5 pr-4">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-ink/10">
                          <span className="block h-full bg-redline" style={{ width: `${c.nullPct}%` }} />
                        </span>
                        {c.nullPct}%
                      </span>
                    </td>
                    <td className="py-1.5">{c.unique}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
      )}
    </div>
  );
}
