"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { GALLERY } from "@/lib/gallery";
import { renderDiagram } from "@/lib/mermaid";
import {
  motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue,
} from "motion/react";
import { Database, MessagesSquare, Network, Repeat, Shapes, Workflow } from "lucide-react";

const STEPS = [
  { title: "Describe", body: "Write the flow in plain words, or drop in CSV files for a data model. Only column names and statistics leave your browser." },
  { title: "Draft", body: "A model picks the form that fits: Mermaid code for flows and data models, or a hand-built SVG for drawings like a cell. Both are plain text you can edit." },
  { title: "Check", body: "Your browser parses the result and strips anything unsafe. If it fails, the error goes back to the model for a fix, up to twice." },
  { title: "Draw", body: "You get a diagram you can pan, zoom and tweak in code, then export as SVG or PNG." },
];

function Step({ i, title, body, progress }: { i: number; title: string; body: string; progress: MotionValue<number> }) {
  const n = STEPS.length;
  // input ranges must stay inside 0..1 or the scroll-linked animation throws
  const c = (v: number) => Math.min(1, Math.max(0, v));
  const opacity = useTransform(progress, [c(i / n - 0.08), c(i / n), c((i + 1) / n - 0.02), c((i + 1) / n + 0.06)], [0.2, 1, 1, 0.2]);
  const dot = useTransform(progress, [c(i / n - 0.02), c(i / n + 0.02)], [0, 1]);
  return (
    <li className="relative pl-12">
      <span className="absolute left-0 top-1.5 h-4 w-4 rounded-full border-2 border-ink bg-vellum">
        <motion.span style={{ opacity: dot }} className="absolute inset-0 rounded-full bg-blue" />
      </span>
      {/* only the words fade as you scroll past; the marker dot stays solid to show progress */}
      <motion.div style={{ opacity }}>
        <h3 className="font-display text-3xl font-bold tracking-tight md:text-4xl">{title}</h3>
        <p className="mt-2 max-w-md text-lg leading-relaxed text-ink/75">{body}</p>
      </motion.div>
    </li>
  );
}

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section id="how" ref={ref} className="relative h-[320vh]">
      <div className="sticky top-0 flex min-h-screen items-center">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 md:grid-cols-[1fr_1.1fr]">
          <h2 className="font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.03em] md:text-7xl">
            From a sentence to a diagram in four steps.
          </h2>
          <div className="relative">
            <div className="absolute bottom-2 left-[7px] top-3 w-0.5 bg-ink/15" />
            <motion.div style={{ scaleY: scrollYProgress }} className="absolute bottom-2 left-[7px] top-3 w-0.5 origin-top bg-blue" />
            <ol className="relative space-y-14">
              {STEPS.map((s, i) => <Step key={s.title} i={i} {...s} progress={scrollYProgress} />)}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

const TYPES = [
  { icon: Workflow, name: "Flowchart", prompt: "The steps of a loan application: submit, credit check, manual review for borderline scores, approve or reject, notify the applicant" },
  { icon: MessagesSquare, name: "Sequence", prompt: "Sequence diagram: a browser, an API and a database during login with a refresh token" },
  { icon: Database, name: "Data model", prompt: "ER diagram: customers, orders, order items and products, with primary and foreign keys" },
  { icon: Repeat, name: "State machine", prompt: "State diagram of a support ticket: open, in progress, waiting on customer, resolved, reopened" },
  { icon: Shapes, name: "Illustration", prompt: "A labeled drawing of an animal cell with the nucleus, mitochondria, Golgi apparatus, endoplasmic reticulum and membrane" },
  { icon: Network, name: "Mind map", prompt: "Mind map of the skills for a data analyst: SQL, statistics, visualization, communication, domain knowledge" },
];

function Tilt({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sx = useSpring(rx, { stiffness: 220, damping: 18 });
  const sy = useSpring(ry, { stiffness: 220, damping: 18 });
  return (
    <motion.button
      onClick={onClick}
      style={{ rotateX: sx, rotateY: sy, transformPerspective: 900 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 14);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 14);
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}
      className="hard-sm rounded-2xl border border-ink bg-paper p-6 text-left hover:bg-wash"
    >
      {children}
    </motion.button>
  );
}

export function DiagramTypes({ onPick }: { onPick: (prompt: string) => void }) {
  return (
    <section id="types" className="mx-auto max-w-6xl px-6 py-32">
      <h2 className="max-w-3xl font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.03em] md:text-6xl">
        Any diagram, one box.
      </h2>
      <p className="mt-4 max-w-xl text-lg text-ink/75">Pick one to load an example into the prompt. These are a few starting points: ask for anything else, like a water cycle or a circuit, and the model decides how to draw it.</p>
      <div className="mt-12 grid gap-5 md:grid-cols-3" style={{ perspective: 1200 }}>
        {TYPES.map(({ icon: Icon, name, prompt }) => (
          <Tilt key={name} onClick={() => onPick(prompt)}>
            <Icon size={28} className="text-blue" aria-hidden />
            <h3 className="mt-6 font-display text-2xl font-bold">{name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">{prompt}</p>
          </Tilt>
        ))}
      </div>
    </section>
  );
}

export function Gallery({ onOpen }: { onOpen: (id: string) => void }) {
  const ref = useRef<HTMLElement>(null);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});

  // render thumbnails only when the section nears the viewport; mermaid is heavy and renders one at a time
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      (async () => {
        for (const g of GALLERY) {
          try {
            const svg = await renderDiagram(g.code);
            setThumbs((t) => ({ ...t, [g.id]: svg }));
          } catch { /* a thumbnail that fails stays a placeholder */ }
        }
      })();
    }, { rootMargin: "500px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="gallery" ref={ref} className="mx-auto max-w-6xl px-6 pb-8 pt-28">
      <h2 className="max-w-3xl font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.03em] md:text-6xl">
        Made with DiagramGen.
      </h2>
      <p className="mt-4 max-w-xl text-lg text-ink/75">Open any of these instantly. They are saved, so they work even when the live model is busy.</p>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {GALLERY.map((g) => (
          <button key={g.id} onClick={() => onOpen(g.id)} className="hard-sm press overflow-hidden rounded-2xl border border-ink bg-paper text-left hover:bg-wash">
            <div aria-hidden className="dg-thumb sheet flex h-44 items-center justify-center border-b border-ink/15 p-3">
              {thumbs[g.id]
                ? <div className="h-full w-full" dangerouslySetInnerHTML={{ __html: thumbs[g.id] }} />
                : <div className="h-full w-full animate-pulse rounded-lg bg-ink/5" />}
            </div>
            <div className="p-4">
              <h3 className="font-display text-xl font-bold">{g.title}</h3>
              <p className="mt-1 text-sm text-ink/70">{g.note}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-ink/15 px-6 py-10 text-center text-sm text-ink/60">
      Diagrams are written by an AI model and can contain mistakes. Check them before you share.
    </footer>
  );
}
