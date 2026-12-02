"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const STAGES = [
  "Reading your description",
  "Choosing a diagram type",
  "Drafting nodes and edges",
  "Checking the syntax",
];

const BOXES = [
  { x: 20, y: 78 }, { x: 140, y: 18 }, { x: 140, y: 138 }, { x: 260, y: 78 },
];
const LINKS = [
  "M100 100 C122 100 118 40 140 40",
  "M100 100 C122 100 118 160 140 160",
  "M220 40 C242 40 238 100 260 100",
  "M220 160 C242 160 238 100 260 100",
];

export default function Loader({ repairing, attempt }: { repairing: boolean; attempt: number }) {
  const [stage, setStage] = useState(0);
  const [sec, setSec] = useState(0);

  useEffect(() => {
    const a = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 1800);
    const b = setInterval(() => setSec((s) => s + 1), 1000);
    return () => { clearInterval(a); clearInterval(b); };
  }, []);

  const line = repairing
    ? `Syntax error found. Asking the model to fix it (attempt ${attempt} of 2)`
    : STAGES[stage];
  const stroke = repairing ? "stroke-redline" : "stroke-ink";

  return (
    <div role="status" aria-live="polite" className="flex min-h-[420px] flex-col items-center justify-center gap-6 px-6 py-12">
      <svg viewBox="0 0 360 200" className="w-full max-w-md" aria-hidden>
        {LINKS.map((d, i) => (
          <motion.path
            key={d}
            d={d}
            className={`fill-none ${stroke}`}
            strokeWidth={2}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: [0, 1, 1, 0] }}
            transition={{ duration: 2.6, times: [0, 0.45, 0.8, 1], repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
        {BOXES.map((b, i) => (
          <g key={i}>
            <motion.rect
              x={b.x} y={b.y} width={80} height={44} rx={8}
              className={`fill-paper ${stroke}`} strokeWidth={2}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 1.3, repeat: Infinity, delay: i * 0.3 }}
            />
            <motion.rect
              x={b.x + 14} y={b.y + 19} height={6} rx={3}
              className={repairing ? "fill-redline" : "fill-blue"}
              animate={{ width: [0, 52, 52, 0] }}
              transition={{ duration: 2.6, times: [0, 0.35, 0.8, 1], repeat: Infinity, delay: i * 0.3 }}
            />
          </g>
        ))}
      </svg>

      <div className="h-6 text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={line}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className={`font-medium ${repairing ? "text-redline" : "text-ink"}`}
          >
            {line}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="h-1 w-48 overflow-hidden rounded-full bg-ink/10">
        <motion.div
          className={`h-full w-1/3 rounded-full ${repairing ? "bg-redline" : "bg-blue"}`}
          animate={{ x: ["-100%", "300%"] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <p className="text-sm text-pencil">{sec}s</p>
    </div>
  );
}
