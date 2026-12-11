"use client";

import { useState } from "react";
import { HEART_PARTS, HEART_SOURCE } from "@/lib/heart-content";

const button = "rounded-lg border border-ink/30 bg-paper px-3 py-2 text-sm font-medium hover:bg-wash";

/** A published textbook image; its pixels have not been segmented into parts. */
export default function HeartReference() {
  const [scale, setScale] = useState(1);
  const [selected, setSelected] = useState("");
  const part = HEART_PARTS.find((item) => item.name === selected);
  return <div className="border-t border-ink/15 p-4">
    <h3 className="text-lg font-semibold">Internal structures of the heart</h3>
    <p className="mt-1 text-sm text-pencil">Anterior cutaway from a published anatomy textbook. Zoom and scroll to inspect the labels.</p>
    <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Textbook image zoom">
      <button className={button} onClick={() => setScale((v) => Math.min(3, v + 0.25))}>Zoom in</button>
      <button className={button} onClick={() => setScale((v) => Math.max(1, v - 0.25))}>Zoom out</button>
      <button className={button} onClick={() => setScale(1)}>Reset view</button>
    </div>
    <div className="mt-3 max-h-[70vh] overflow-auto rounded-lg bg-white" tabIndex={0} aria-label="Scrollable textbook heart image">
      {/* Local, attributed textbook image. It remains a single raster image. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/illustrations/openstax-heart-anterior.webp" alt="Anterior heart cutaway with labeled chambers, valves, great vessels and heart wall structures." style={{ width: `${scale * 100}%`, maxWidth: "none", minWidth: 540 }} />
    </div>
    <p className="mt-3 text-sm text-pencil">The textbook illustration is a single image, so its parts cannot be moved. Select <strong>3D heart</strong> for the structures available to move in the separate anatomical model.</p>
    <div className="mt-4"><h4 className="font-semibold">Learn about a structure</h4><div className="mt-2 flex flex-wrap gap-2" aria-label="Heart structure descriptions">{HEART_PARTS.map((item) => <button key={item.name} aria-pressed={selected === item.name} className={button} onClick={() => setSelected(item.name)}>{item.name}</button>)}</div>
      {part && <p aria-live="polite" className="mt-3 text-sm"><strong>{part.name}:</strong> {part.description}</p>}
    </div>
    <p className="mt-4 text-xs text-pencil">“Internal Structures of the Heart,” Figure 19.9, <a className="underline" href="https://openstax.org/books/anatomy-and-physiology/pages/19-1-heart-anatomy" target="_blank" rel="noreferrer">Anatomy and Physiology</a>, OpenStax, Rice University, <a className="underline" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Converted to WebP; the illustration content is unchanged. Descriptions checked against <a className="underline" href={HEART_SOURCE} target="_blank" rel="noreferrer">OpenStax Anatomy and Physiology 2e</a>.</p>
  </div>;
}
