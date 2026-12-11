type Mermaid = typeof import("mermaid").default;

let ready: Promise<Mermaid> | null = null;
let n = 0;

function load() {
  return (ready ??= import("mermaid").then((m) => {
    const mermaid = m.default;
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      suppressErrorRendering: true,
      theme: "base",
      htmlLabels: false, // keeps labels as SVG text so PNG export is not tainted
      flowchart: { htmlLabels: false, curve: "basis" },
      themeVariables: {
        fontFamily: "Inter Tight, system-ui, sans-serif",
        fontSize: "15px",
        primaryColor: "#F8FAFC",
        primaryBorderColor: "#0F1B3D",
        primaryTextColor: "#0F1B3D",
        secondaryColor: "#DDE6FF",
        tertiaryColor: "#EDF1F5",
        lineColor: "#0F1B3D",
        edgeLabelBackground: "#EDF1F5",
        noteBkgColor: "#DDE6FF",
        noteTextColor: "#0F1B3D",
      },
    } as Parameters<Mermaid["initialize"]>[0]);
    return mermaid;
  }));
}

/** Returns SVG markup, or throws with the parser's message. */
export async function renderMermaid(code: string): Promise<string> {
  const mermaid = await load();
  await mermaid.parse(code);
  const { svg } = await mermaid.render(`dg-${++n}`, code);
  return svg;
}

const SVGNS = "http://www.w3.org/2000/svg";

type P = { x: number; y: number };
type M = { a: number; b: number; c: number; d: number; e: number; f: number };
// plain matrix arithmetic instead of DOMPoint.matrixTransform: older Safari does not accept SVG matrices there
const apply = (m: M, x: number, y: number): P => ({ x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f });
const pt = (el: Element, x: number, y: number): P => {
  const m = (el as unknown as SVGGraphicsElement).getCTM();
  return m ? apply(m, x, y) : { x, y };
};

/** A hidden, laid-out copy of an SVG at 1:1 scale, so measurements come out in viewBox units. */
function makeProbe(root: Element) {
  const [, , vw, vh] = (root.getAttribute("viewBox") ?? "").split(/[\s,]+/).map(Number);
  const probe = document.importNode(root, true) as unknown as SVGSVGElement;
  probe.setAttribute("width", String(vw));
  probe.setAttribute("height", String(vh));
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-99999px;top:0;visibility:hidden;pointer-events:none";
  host.appendChild(probe);
  document.body.appendChild(host);
  return { probe, vw, vh, remove: () => host.remove() };
}

type Box = { name: string; x0: number; y0: number; x1: number; y1: number };
/** A rectangle around a shape in the SVG's own coordinates (groups and rotations included). */
const box = (el: SVGGraphicsElement, name: string): Box => {
  const b = el.getBBox();
  const c = [pt(el, b.x, b.y), pt(el, b.x + b.width, b.y), pt(el, b.x, b.y + b.height), pt(el, b.x + b.width, b.y + b.height)];
  const xs = c.map((p) => p.x);
  const ys = c.map((p) => p.y);
  return { name, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
};
const area = (b: Box) => Math.max(0, b.x1 - b.x0) * Math.max(0, b.y1 - b.y0);
const overlap = (a: Box, b: Box) => ({ w: Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h: Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) });

/** The point on a shape's edge that faces `from`: exact for ellipses and circles, the rectangle's edge for anything else. */
function edgePoint(el: Element, b: Box, from: P): P {
  const cx = (b.x0 + b.x1) / 2;
  const cy = (b.y0 + b.y1) / 2;
  const rx = (b.x1 - b.x0) / 2;
  const ry = (b.y1 - b.y0) / 2;
  if (!(rx > 0 && ry > 0)) return { x: cx, y: cy };
  const dx = from.x - cx;
  const dy = from.y - cy;
  const k = /^(ellipse|circle)$/i.test(el.nodeName) ? Math.hypot(dx / rx, dy / ry) : Math.max(Math.abs(dx) / rx, Math.abs(dy) / ry);
  return k > 0 ? { x: cx + dx / k, y: cy + dy / k } : { x: cx, y: cy };
}

/**
 * Draws a line from every <text data-for="x"> label to the shape tagged data-part="x".
 * The model only names things; sizes and positions are measured here, in a hidden copy,
 * because they exist only once the browser has laid the SVG out.
 * A shape can add data-anchor="x,y" (in its parent's coordinates) when its center is the wrong spot, e.g. a membrane.
 */
function drawLeaders(root: Element) {
  const labelsG = root.querySelector("#dg-labels");
  if (!labelsG || !root.querySelector("text[data-for]")) return;
  const { probe, vw, vh, remove } = makeProbe(root);
  try {
    const inv = (probe.querySelector("#dg-labels") as unknown as SVGGraphicsElement).getCTM()!.inverse();
    const parts = [...probe.querySelectorAll("[data-part]")];
    const doc = root.ownerDocument;
    const g = doc.createElementNS(SVGNS, "g");
    g.setAttribute("data-leaders", "1");
    g.setAttribute("stroke", "#0F1B3D");
    g.setAttribute("stroke-width", "1.2");
    g.setAttribute("fill", "none");

    probe.querySelectorAll<SVGGraphicsElement>("text[data-for]").forEach((label) => {
      try {
      const part = parts.find((p) => p.getAttribute("data-part") === label.getAttribute("data-for")) as SVGGraphicsElement | undefined;
      if (!part) return; // a label with no matching part just gets no line
      const lb = label.getBBox();
      const mx = lb.x + lb.width / 2;
      const my = lb.y + lb.height / 2;
      const labelCenter = pt(label, mx, my);
      const pbox = box(part, "");
      const a = part.getAttribute("data-anchor")?.split(/[\s,]+/).map(Number);
      let target: P;
      if (area(pbox) >= 0.08 * vw * vh && (labelCenter.x < pbox.x0 || labelCenter.x > pbox.x1 || labelCenter.y < pbox.y0 || labelCenter.y > pbox.y1)) {
        // a big container (membrane, cell wall, body outline): end the line on its edge, facing the label, not on a corner the model picked
        target = edgePoint(part, pbox, labelCenter);
      } else if (a && a.length === 2 && a.every(Number.isFinite)) target = pt(part.parentNode as Element, a[0], a[1]);
      else target = { x: (pbox.x0 + pbox.x1) / 2, y: (pbox.y0 + pbox.y1) / 2 };
      // start from whichever edge midpoint of the label is closest to the part
      const edges = ([[lb.x - 5, my], [lb.x + lb.width + 5, my], [mx, lb.y - 3], [mx, lb.y + lb.height + 3]] as [number, number][])
        .map(([x, y]) => pt(label, x, y));
      const dist = (p: P) => Math.hypot(p.x - target.x, p.y - target.y);
      const nearest = edges.reduce((best, e) => (dist(e) < dist(best) ? e : best));
      const s = apply(inv, nearest.x, nearest.y);
      const t = apply(inv, target.x, target.y);
      const line = doc.createElementNS(SVGNS, "path");
      line.setAttribute("d", `M${s.x.toFixed(1)} ${s.y.toFixed(1)}L${t.x.toFixed(1)} ${t.y.toFixed(1)}`);
      const dot = doc.createElementNS(SVGNS, "circle");
      dot.setAttribute("cx", t.x.toFixed(1));
      dot.setAttribute("cy", t.y.toFixed(1));
      dot.setAttribute("r", "2.5");
      dot.setAttribute("fill", "#0F1B3D");
      dot.setAttribute("stroke", "none");
      g.append(line, dot);
      } catch {
        /* a part that cannot be measured is skipped; the other lines still draw */
      }
    });
    labelsG.insertBefore(g, labelsG.firstChild);
  } finally {
    remove();
  }
}

/**
 * Mistakes a person would notice in a drawing: parts on top of each other, parts too small to see,
 * labels printed over one another, labels with nothing to point at. An empty list means it looks fine.
 */
export function layoutProblems(svg: string): string[] {
  const root = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;
  if (root.nodeName !== "svg" || !root.querySelector("text[data-for]")) return [];
  const { probe, vw, vh, remove } = makeProbe(root);
  try {
    probe.querySelectorAll("[data-leaders]").forEach((n) => n.remove());
    const labels = [...probe.querySelectorAll<SVGGraphicsElement>("text[data-for]")];
    const partEls = [...probe.querySelectorAll<SVGGraphicsElement>("[data-part]")];
    const title = (name: string) => labels.find((l) => l.getAttribute("data-for") === name)?.textContent?.trim() || name;
    const problems: string[] = [];

    const parts: Box[] = [];
    for (const name of new Set(labels.map((l) => l.getAttribute("data-for")!))) {
      const el = partEls.find((p) => p.getAttribute("data-part") === name);
      if (!el) problems.push(`the label "${title(name)}" has no shape tagged data-part="${name}"`);
      else parts.push(box(el, name));
    }
    for (const b of parts) {
      const size = Math.max(b.x1 - b.x0, b.y1 - b.y0);
      if (size < 30) problems.push(`${title(b.name)} is too small to see (${Math.round(size)} units): make it at least 40 units across`);
      if (b.x0 < -10 || b.y0 < -10 || b.x1 > vw + 10 || b.y1 > vh + 10) problems.push(`${title(b.name)} is outside the canvas`);
    }
    // Anatomical structures can overlap in a cutaway while remaining correctly connected.
    for (let i = 0; i < parts.length && root.getAttribute("data-anatomy") !== "true"; i++) {
      for (let j = i + 1; j < parts.length; j++) {
        const { w, h } = overlap(parts[i], parts[j]);
        if (w <= 0 || h <= 0) continue;
        const small = Math.min(area(parts[i]), area(parts[j]));
        const big = Math.max(area(parts[i]), area(parts[j]));
        // a part inside a much bigger one (organ in a body outline) is fine, and so is one wholly inside a slightly bigger one
        // (cell wall around its membrane); two similar-sized parts partly on top of each other is not
        const covered = (w * h) / small;
        const wholly = covered > 0.95 && big >= small * 1.05;
        if (!wholly && covered > 0.5 && big < small * 3) problems.push(`${title(parts[i].name)} and ${title(parts[j].name)} overlap: move them apart`);
      }
    }
    const boxes = labels.map((l, i) => box(l, String(i)));
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const { w, h } = overlap(boxes[i], boxes[j]);
        if (w > 1 && h > 1) problems.push(`the labels "${labels[i].textContent?.trim()}" and "${labels[j].textContent?.trim()}" overlap: space them out`);
      }
    }
    // labels belong in columns beside the drawing: find the main shape (largest one that is not a full-canvas background)
    const shapes = [...probe.querySelectorAll<SVGGraphicsElement>("path,rect,circle,ellipse,polygon,polyline")].filter((el) => !el.closest("#dg-labels"));
    const main = shapes.map((el) => box(el, "")).filter((b) => area(b) < 0.9 * vw * vh).reduce<Box | null>((m, b) => (!m || area(b) > area(m) ? b : m), null);
    if (main) {
      const onTop = labels.filter((_, i) => {
        const { w, h } = overlap(boxes[i], main);
        return w > 2 && h > 2;
      });
      if (onTop.length) {
        const names = onTop.slice(0, 3).map((l) => l.textContent?.trim()).join(", ");
        problems.push(`${onTop.length} label(s) sit on top of the drawing (${names}): put every label in the left or right column, outside the drawing, with space between labels`);
      }
    }
    return problems.slice(0, 6);
  } finally {
    remove();
  }
}

/**
 * Makes a model-written drawing look finished. Labels are placed here, not by the model: each one goes in a column beside
 * the drawing, ordered top to bottom by the part it names, so lines never cross and labels never collide. Then every filled
 * part gets a soft shadow, line ends are rounded and labels share one typeface. A wide, flat subject (a row of planets)
 * keeps the model's own label positions, because columns would not suit it.
 */
function tidyDrawing(root: Element) {
  const labelsG = root.querySelector("#dg-labels");
  if (!labelsG || !root.querySelector("text[data-for]")) return;
  const { probe, vw, vh, remove } = makeProbe(root);
  try {
    const labels = [...probe.querySelectorAll<SVGGraphicsElement>("text[data-for]")];
    const rootLabels = [...root.querySelectorAll("text[data-for]")];
    const partEls = [...probe.querySelectorAll<SVGGraphicsElement>("[data-part]")];
    const rootParts = [...root.querySelectorAll("[data-part]")];
    const [minX] = (root.getAttribute("viewBox") ?? "").split(/[\s,]+/).map(Number);

    // one line per label, so each can be placed on its own; leader lines the model drew itself would end up in the wrong place
    labels.forEach((l, i) => {
      const text = (l.textContent ?? "").replace(/\s+/g, " ").trim();
      l.textContent = text;
      rootLabels[i].textContent = text;
    });
    labelsG.querySelectorAll("path,line,polyline,circle,rect").forEach((n) => n.remove());

    // extent of the drawing: every shape outside the label group, ignoring a full-canvas background
    const shapes = [...probe.querySelectorAll<SVGGraphicsElement>("path,rect,circle,ellipse,polygon,polyline,line")].filter((el) => !el.closest("#dg-labels") && !el.closest("defs"));
    const boxes = shapes.map((el) => box(el, "")).filter((b) => area(b) < 0.9 * vw * vh);
    if (boxes.length) {
      const sx0 = Math.min(...boxes.map((b) => b.x0));
      const sx1 = Math.max(...boxes.map((b) => b.x1));
      const sy0 = Math.min(...boxes.map((b) => b.y0));
      const sy1 = Math.max(...boxes.map((b) => b.y1));
      if ((sx1 - sx0) / Math.max(1, sy1 - sy0) <= 2.2) {
        const items = labels.flatMap((l, i) => {
          const part = partEls.find((p) => p.getAttribute("data-part") === l.getAttribute("data-for"));
          if (!part) return [];
          const b = box(part, "");
          return [{ i, w: l.getBBox().width * 1.12, tx: (b.x0 + b.x1) / 2, ty: (b.y0 + b.y1) / 2 }];
        });
        items.sort((a, b) => a.tx - b.tx); // the left half of the parts gets the left column: balanced, and each label sits beside its part
        const half = Math.ceil(items.length / 2);
        const top = Math.max(sy0, 72);
        const bottom = Math.min(sy1, vh - 16);
        let shift = 0;
        let extra = 0;
        for (const side of ["left", "right"] as const) {
          const list = (side === "left" ? items.slice(0, half) : items.slice(half)).sort((a, b) => a.ty - b.ty);
          const gap = Math.max(20, Math.min(28, (bottom - top) / Math.max(1, list.length - 1)));
          const ys = list.map((it) => Math.min(Math.max(it.ty, top), bottom));
          for (let k = 1; k < ys.length; k++) ys[k] = Math.max(ys[k], ys[k - 1] + gap); // push down until labels no longer touch
          if (ys.length && ys[ys.length - 1] > bottom) {
            ys[ys.length - 1] = bottom; // ran off the bottom: pull back up from the last one
            for (let k = ys.length - 2; k >= 0; k--) ys[k] = Math.min(ys[k], ys[k + 1] - gap);
          }
          const x = side === "left" ? sx0 - 44 : sx1 + 44;
          const widest = Math.max(0, ...list.map((it) => it.w));
          if (side === "left") shift = Math.min(shift, x - widest - 16);
          else extra = Math.max(extra, x + widest + 16 - vw);
          list.forEach((it, k) => {
            const p = apply((labels[it.i] as SVGGraphicsElement).getCTM()!.inverse(), x, ys[k] + 5);
            const el = rootLabels[it.i];
            el.setAttribute("x", p.x.toFixed(1));
            el.setAttribute("y", p.y.toFixed(1));
            el.setAttribute("text-anchor", side === "left" ? "end" : "start");
            ["dx", "dy", "font-size", "font-family"].forEach((a) => el.removeAttribute(a));
          });
        }
        // a column that would leave the canvas widens it instead
        if (shift < 0 || extra > 0) root.setAttribute("viewBox", `${minX + shift} 0 ${vw - shift + extra} ${vh}`);
      }
    }

    // polish: one typeface for the labels, rounded line ends, a soft shadow under each filled part
    labelsG.setAttribute("font-family", "system-ui, -apple-system, 'Segoe UI', sans-serif");
    labelsG.setAttribute("font-size", "16");
    labelsG.setAttribute("font-weight", "500");
    root.querySelectorAll("path,rect,circle,ellipse,polygon,polyline,line").forEach((el) => {
      if (el.closest("#dg-labels")) return;
      if (!el.hasAttribute("stroke-linejoin")) el.setAttribute("stroke-linejoin", "round");
      if (!el.hasAttribute("stroke-linecap")) el.setAttribute("stroke-linecap", "round");
    });
    const doc = root.ownerDocument;
    const filter = doc.createElementNS(SVGNS, "filter");
    filter.setAttribute("id", "dg-soft");
    filter.setAttribute("x", "-15%");
    filter.setAttribute("y", "-15%");
    filter.setAttribute("width", "130%");
    filter.setAttribute("height", "135%");
    const shadow = doc.createElementNS(SVGNS, "feDropShadow");
    shadow.setAttribute("dx", "0");
    shadow.setAttribute("dy", "3");
    shadow.setAttribute("stdDeviation", "3");
    shadow.setAttribute("flood-color", "#0F1B3D");
    shadow.setAttribute("flood-opacity", "0.2");
    filter.appendChild(shadow);
    const defs = doc.createElementNS(SVGNS, "defs");
    defs.appendChild(filter);
    root.insertBefore(defs, root.firstChild);
    partEls.forEach((p, i) => {
      const own = rootParts[i];
      // big containers (outline, membrane) stay flat; tubes and lines with no fill get no shadow
      if (area(box(p, "")) < 0.08 * vw * vh && own.getAttribute("fill") !== "none") own.setAttribute("filter", "url(#dg-soft)");
    });
  } finally {
    remove();
  }
}

/** Model-written SVG: must be well-formed, is sanitized, and always gets a viewBox. Throws a readable error otherwise. */
async function renderSvg(code: string): Promise<string> {
  const { default: DOMPurify } = await import("dompurify");
  const start = code.indexOf("<svg");
  const end = code.lastIndexOf("</svg>");
  if (start < 0 || end < 0) throw new Error("No complete <svg> element found.");
  const clean = DOMPurify.sanitize(code.slice(start, end + 6), {
    USE_PROFILES: { svg: true, svgFilters: true },
    FORBID_TAGS: ["foreignObject", "script", "image", "style"], // inline SVG <style> would restyle the whole page
  });
  const xml = /^<svg[^>]*xmlns=/.test(clean) ? clean : clean.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
  const doc = new DOMParser().parseFromString(xml, "image/svg+xml");
  const root = doc.documentElement;
  if (doc.querySelector("parsererror") || root.nodeName !== "svg") {
    throw new Error("The SVG is not well-formed: " + (doc.querySelector("parsererror")?.textContent ?? "bad root").slice(0, 200));
  }
  if (!root.getAttribute("viewBox")) {
    const w = parseFloat(root.getAttribute("width") ?? "") || 800;
    const h = parseFloat(root.getAttribute("height") ?? "") || 600;
    root.setAttribute("viewBox", `0 0 ${w} ${h}`);
  }
  root.removeAttribute("width");
  root.removeAttribute("height");
  try {
    tidyDrawing(root);
  } catch {
    /* the model's own label positions are a fine fallback */
  }
  try {
    drawLeaders(root);
  } catch {
    /* the drawing is still fine without leader lines */
  }
  return new XMLSerializer().serializeToString(root);
}

/** Mermaid text or a standalone SVG drawing; returns SVG markup. */
export function renderDiagram(code: string): Promise<string> {
  return /^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(code) ? renderSvg(code) : renderMermaid(code);
}

export async function requestDiagram(body: {
  prompt: string;
  schema?: string;
  previousCode?: string;
  error?: string;
}, signal?: AbortSignal): Promise<{ code: string; demo?: boolean }> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Something went wrong. Try again.");
  return data;
}
