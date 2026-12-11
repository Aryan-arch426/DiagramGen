"use client";

import { isHeartReferenceRequest } from "@/lib/curated";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import Lenis from "lenis";
import { Moon, PenLine, Sun, TriangleAlert, Upload } from "lucide-react";
import Loader from "./Loader";
import Account from "./Account";
import DiagramView from "./DiagramView";
import ScienceExplorer from "./ScienceExplorer";
import { DiagramTypes, Footer, Gallery, HowItWorks } from "./Sections";
import { GALLERY } from "@/lib/gallery";
import { profileFile, schemaText, type Table } from "@/lib/csv";
import { layoutProblems, renderDiagram, requestDiagram } from "@/lib/mermaid";
import type { SceneMode } from "./Scene";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

const EXAMPLES = [
  { label: "ML pipeline", prompt: "Churn model: CSV from S3, cleaning in pandas, XGBoost training, SHAP explanations, dashboard for the business team" },
  { label: "Login flow", prompt: "A user logs in with OAuth: the app redirects to the auth server, gets a code, exchanges it for a token, then calls the API" },
  { label: "RAG app", prompt: "RAG pipeline: PDFs are chunked, embedded, stored in a vector database, retrieved for each question, and passed to an LLM to answer with citations" },
  { label: "Order states", prompt: "Order lifecycle: placed, paid, packed, shipped, delivered, with cancel and refund paths" },
  { label: "Animal cell", prompt: "An animal cell with the nucleus, nucleolus, mitochondria, rough and smooth endoplasmic reticulum, Golgi apparatus, ribosomes, lysosomes and the cell membrane, each part labeled" },
];

type Status = "idle" | "thinking" | "repairing" | "done" | "error";
type Result = { code: string; svg: string; demo: boolean; repairs: number; seconds: number; tables: Table[] };

const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

function Words({ text, delay = 0, reduced }: { text: string; delay?: number; reduced: boolean }) {
  return (
    <span className="block">
      {text.split(" ").map((w, i) => (
        <span key={i} className="mr-[0.22em] inline-block overflow-hidden pb-[0.14em] align-bottom">
          <motion.span
            className="inline-block"
            initial={reduced ? false : { y: "110%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, delay: delay + i * 0.08, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export default function App({ authConfigured, googleEnabled, emailEnabled }: { authConfigured: boolean; googleEnabled: boolean; emailEnabled: boolean }) {
  const [tab, setTab] = useState<"describe" | "csv">("describe");
  const [prompt, setPrompt] = useState("");
  const [tables, setTables] = useState<Table[]>([]);
  const [csvErr, setCsvErr] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [topology, setTopology] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [dark, setDark] = useState(false);
  const scroll = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const last = useRef<{ prompt: string; schema?: string; tables: Table[] } | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const activeRequest = useRef<AbortController | null>(null);
  const reqId = useRef(0); // each request gets a number; an answer that is no longer the latest is dropped
  const heroRef = useRef<HTMLElement>(null);
  const [heroOn, setHeroOn] = useState(true);

  useEffect(() => {
    const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(rm);
    setDark(document.documentElement.classList.contains("dark")); // layout.tsx's inline script already chose the theme
    const move = (e: PointerEvent) => {
      pointer.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
    };
    const onScroll = () => { scroll.current = Math.min(scrollY / innerHeight, 1.5); };
    addEventListener("pointermove", move);
    addEventListener("scroll", onScroll, { passive: true });
    if (rm) return () => { removeEventListener("pointermove", move); removeEventListener("scroll", onScroll); };
    const lenis = new Lenis({ lerp: 0.1 });
    let id = requestAnimationFrame(function raf(t) { lenis.raf(t); id = requestAnimationFrame(raf); });
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
      removeEventListener("pointermove", move);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setHeroOn(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const run = useCallback(async (p: string, schema?: string, t: Table[] = []) => {
    last.current = { prompt: p, schema, tables: t };
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    const id = ++reqId.current;
    setTopology(hash(p) % 4);
    setStatus("thinking");
    setError("");
    setAttempt(0);
    const t0 = Date.now();
    requestAnimationFrame(() => document.getElementById("output")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    try {
      let { code, demo } = await requestDiagram({ prompt: p, schema }, controller.signal);
      if (id !== reqId.current) return;
      let svg = "";
      let repairs = 0;
      let best: { code: string; svg: string; n: number } | null = null; // the drawing with the fewest layout problems so far
      for (;;) {
        try {
          svg = await renderDiagram(code);
          // a drawing that parses can still be bad: overlapping organs, labels on top of each other, parts too tiny to see
          const issues = code.trimStart().startsWith("<svg") ? layoutProblems(svg) : [];
          if (!best || issues.length < best.n) best = { code, svg, n: issues.length };
          if (!issues.length || repairs >= 2) break;
          throw new Error(`The drawing has layout problems: ${issues.join("; ")}. Redraw the whole SVG and fix every one: enlarge small parts and prevent labels from overlapping while preserving scientifically necessary overlaps and connections.`);
        } catch (e) {
          if (controller.signal.aborted) return;
          if (repairs >= 2) {
            if (best) break; // later attempts only broke things: keep the best drawing we had
            throw new Error("The diagram still had a syntax error after 2 automatic fixes. Try rewording your description.");
          }
          repairs++;
          setAttempt(repairs);
          setStatus("repairing");
          const fixed = await requestDiagram({ prompt: p, schema, previousCode: code, error: e instanceof Error ? e.message : String(e) }, controller.signal);
          if (id !== reqId.current) return;
          code = fixed.code;
        }
      }
      if (best) ({ code, svg } = best);
      if (id !== reqId.current) return;
      setResult({ code, svg, demo: !!demo, repairs, seconds: Math.round((Date.now() - t0) / 100) / 10, tables: t });
      setStatus("done");
    } catch (e) {
      if (id !== reqId.current) return;
      setStatus("error");
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
    }
  }, []);

  const redraw = useCallback(async (code: string) => {
    try {
      const svg = await renderDiagram(code);
      setResult((r) => (r ? { ...r, code, svg } : r));
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : "Invalid Mermaid code";
    }
  }, []);

  const openGallery = async (id: string) => {
    activeRequest.current?.abort();
    ++reqId.current; // drop any model answer still in flight
    const g = GALLERY.find((x) => x.id === id);
    if (!g) return;
    try {
      const svg = await renderDiagram(g.code);
      setTopology(hash(g.id) % 4);
      setResult({ code: g.code, svg, demo: false, repairs: 0, seconds: 0, tables: [] });
      setStatus("done");
      requestAnimationFrame(() => document.getElementById("output")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch {
      setStatus("error");
      setError("That showcase diagram failed to load. Try another one.");
    }
  };

  const pick = (p: string) => {
    setTab("describe");
    setPrompt(p);
    setTopology(hash(p) % 4);
    scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => box.current?.focus({ preventScroll: true }), 400);
  };

  const submit = () => {
    if (status === "thinking" || status === "repairing") return;
    const note = prompt.trim();
    if (tab === "describe") {
      // Exact topic searches open the sourced illustration; more specific prompts still use generation.
      if (isHeartReferenceRequest(note)) void openGallery("heart");
      else if (/^(?:a )?(?:water molecule|h2o)(?: diagram)?[.!?]?$/i.test(note)) void openGallery("water");
      else if (/^(?:a )?(?:simple (?:electric )?circuit)(?: diagram)?[.!?]?$/i.test(note)) void openGallery("simple-circuit");
      else if (/^(?:the )?(?:layers of (?:the )?earth|earth layers)(?: diagram)?[.!?]?$/i.test(note)) void openGallery("earth-layers");
      else if (note) void run(note);
      return;
    }
    if (!tables.length) { setCsvErr("Choose at least one CSV file first."); return; }
    run(`Draw a data model for these tables.${note ? ` Note from the user: ${note}` : ""}`, schemaText(tables), tables);
  };

  const onFiles = async (list: FileList | null) => {
    const picked = Array.from(list ?? []).filter((f) => /\.csv$/i.test(f.name)).slice(0, 5);
    if (!picked.length) { setCsvErr("Choose .csv files."); return; }
    setCsvErr("");
    try { setTables(await Promise.all(picked.map(profileFile))); }
    catch { setCsvErr("Couldn't read one of those files."); }
  };

  const toggleDark = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("dg-theme", next ? "dark" : "light"); } catch { /* private mode: the choice just won't persist */ }
    setDark(next);
  };

  const busy = status === "thinking" || status === "repairing";
  const sceneMode: SceneMode = status;

  return (
    <main>
      <section ref={heroRef} className="grid-paper relative min-h-[100svh] overflow-hidden">
        <div className="scene-in pointer-events-none absolute inset-y-0 right-[-14%] w-[80%] max-md:right-0 max-md:w-full max-md:opacity-35">
          <Scene mode={sceneMode} topology={topology} scroll={scroll} pointer={pointer} reduced={reduced} dark={dark} active={heroOn} />
        </div>

        <header className="absolute inset-x-0 top-0 z-20 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <a href="#" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
            <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden>
              <path d="M9 21 16 10 23 21" className="fill-none stroke-ink" strokeWidth="2" />
              <rect x="5" y="18" width="8" height="8" rx="2" className="fill-paper stroke-ink" strokeWidth="2" />
              <rect x="19" y="18" width="8" height="8" rx="2" className="fill-paper stroke-ink" strokeWidth="2" />
              <rect x="12" y="5" width="8" height="8" rx="2" className="fill-blue stroke-ink" strokeWidth="2" />
            </svg>
            DiagramGen
          </a>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <a href="#science" className="hover:text-blue">Explore science</a>
            <a href="#how" className="hover:text-blue max-sm:hidden">How it works</a>
            <a href="#types" className="hover:text-blue max-sm:hidden">Diagram types</a>
            <Account configured={authConfigured} googleEnabled={googleEnabled} emailEnabled={emailEnabled} />
            <button
              onClick={toggleDark}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              className="rounded-lg p-1.5 hover:bg-wash"
            >
              {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
            </button>
          </nav>
        </header>

        <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-center px-6 pb-16 pt-28">
          <h1 className="max-w-3xl font-display text-[clamp(3rem,8.5vw,7.5rem)] font-extrabold leading-[0.92] tracking-[-0.04em]">
            <Words text="Describe it." reduced={reduced} />
            <Words text="Get the diagram." delay={0.25} reduced={reduced} />
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/75">
            Plain English or CSV files in. A flowchart, a data model or a labeled drawing of a cell out, ready to edit and export.
          </p>
          <div className="hard mt-10 w-full max-w-2xl rounded-2xl border border-ink bg-paper/95 p-4 backdrop-blur-sm">
            <div role="tablist" className="mb-3 flex gap-1">
              {([["describe", "Describe"], ["csv", "From CSV"]] as const).map(([id, label]) => (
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

            {tab === "csv" && (
              <div className="mb-3">
                <label
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-ink/40 px-4 py-4 text-sm hover:bg-wash focus-within:outline-2"
                >
                  <input type="file" accept=".csv,text/csv" multiple className="sr-only" onChange={(e) => onFiles(e.target.files)} />
                  <Upload size={18} aria-hidden />
                  <span>
                    <strong>Choose CSV files</strong> or drop them here (up to 5).
                    <span className="block text-pencil">Row values stay in your browser. Only column names and statistics are sent.</span>
                  </span>
                </label>
                {tables.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                    {tables.map((t) => (
                      <li key={t.name} className="rounded-lg bg-wash px-2.5 py-1">{t.name}: {t.cols.length} columns, {t.rows} rows</li>
                    ))}
                  </ul>
                )}
                {csvErr && <p className="mt-2 text-sm text-redline">{csvErr}</p>}
              </div>
            )}

            <label htmlFor="prompt" className="sr-only">{tab === "csv" ? "Notes for the model" : "Describe your diagram"}</label>
            <textarea
              id="prompt"
              ref={box}
              rows={3}
              maxLength={1500}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submit(); }}
              placeholder={tab === "csv" ? "Optional: tell the model what the tables are for" : "A user uploads a photo, a worker resizes it, the result is stored and a webhook fires"}
              className="w-full resize-none rounded-xl border border-ink/25 bg-vellum/60 p-3 text-base leading-relaxed placeholder:text-pencil"
            />

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {tab === "describe" && EXAMPLES.map((ex) => (
                <button key={ex.label} onClick={() => pick(ex.prompt)} className="rounded-full border border-ink/30 px-3 py-1 text-sm hover:bg-wash">
                  {ex.label}
                </button>
              ))}
              <button
                onClick={submit}
                disabled={busy || (tab === "describe" ? !prompt.trim() : false)}
                className="press hard-sm ml-auto inline-flex items-center gap-2 rounded-xl border border-ink bg-ink px-5 py-2.5 font-semibold text-vellum hover:bg-blue disabled:cursor-not-allowed disabled:opacity-50"
              >
                <PenLine size={17} aria-hidden /> {tab === "csv" ? "Draw data model" : "Draw diagram"}
              </button>
            </div>
            <p className="mt-2 text-xs text-pencil">Ctrl + Enter to draw. Don't paste secrets or personal data.</p>
          </div>
        </div>
      </section>

      {status !== "idle" && (
        <section id="output" className="mx-auto max-w-6xl scroll-mt-6 px-6 py-20">
          <h2 className="mb-6 font-display text-4xl font-extrabold tracking-tight md:text-5xl">Your diagram</h2>
          <div className="hard overflow-hidden rounded-2xl border border-ink bg-paper">
            {busy && <><Loader key="loader" repairing={status === "repairing"} attempt={attempt} /><div className="pb-5 text-center"><button className="rounded-lg border border-ink px-4 py-2 text-sm" onClick={() => { activeRequest.current?.abort(); ++reqId.current; setStatus(result ? "done" : "idle"); }}>Cancel generation</button></div></>}
            {status === "error" && (
              <div role="alert" className="flex min-h-[320px] flex-col items-center justify-center gap-4 px-6 py-12 text-center">
                <TriangleAlert size={32} className="text-redline" aria-hidden />
                <p className="max-w-md text-lg">{error}</p>
                <button
                  onClick={() => last.current && run(last.current.prompt, last.current.schema, last.current.tables)}
                  className="press hard-sm rounded-xl border border-ink bg-ink px-5 py-2.5 font-semibold text-vellum hover:bg-blue"
                >
                  Try again
                </button>
              </div>
            )}
            {status === "done" && result && (
              <DiagramView
                svg={result.svg}
                code={result.code}
                tables={result.tables}
                repairs={result.repairs}
                demo={result.demo}
                seconds={result.seconds}
                onRedraw={redraw}
              />
            )}
          </div>
        </section>
      )}

      <ScienceExplorer />
      <Gallery onOpen={openGallery} />
      <HowItWorks />
      <DiagramTypes onPick={pick} />
      <Footer />
    </main>
  );
}
