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

/**
 * Draws a line from every <text data-for="x"> label to the shape tagged data-part="x".
 * The model only names things; sizes and positions are measured here, in a hidden copy,
 * because they exist only once the browser has laid the SVG out.
 * A shape can add data-anchor="x,y" (in its parent's coordinates) when its center is the wrong spot, e.g. a membrane.
 */
function drawLeaders(root: Element) {
  const labelsG = root.querySelector("#dg-labels");
  if (!labelsG || !root.querySelector("text[data-for]")) return;
  const [, , vw, vh] = (root.getAttribute("viewBox") ?? "").split(/[\s,]+/).map(Number);
  const probe = document.importNode(root, true) as unknown as SVGSVGElement;
  probe.setAttribute("width", String(vw)); // 1:1 scale, so getCTM maps straight to viewBox units
  probe.setAttribute("height", String(vh));
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-99999px;top:0;visibility:hidden;pointer-events:none";
  host.appendChild(probe);
  document.body.appendChild(host);
  try {
    // plain matrix arithmetic instead of DOMPoint.matrixTransform: older Safari does not accept SVG matrices there
    type P = { x: number; y: number };
    type M = { a: number; b: number; c: number; d: number; e: number; f: number };
    const apply = (m: M, x: number, y: number): P => ({ x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f });
    const pt = (el: Element, x: number, y: number): P => {
      const m = (el as unknown as SVGGraphicsElement).getCTM();
      return m ? apply(m, x, y) : { x, y };
    };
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
      const a = part.getAttribute("data-anchor")?.split(/[\s,]+/).map(Number);
      let target: P;
      if (a && a.length === 2 && a.every(Number.isFinite)) target = pt(part.parentNode as Element, a[0], a[1]);
      else {
        const b = part.getBBox();
        target = pt(part, b.x + b.width / 2, b.y + b.height / 2);
      }
      // start from whichever edge midpoint of the label is closest to the part
      const lb = label.getBBox();
      const mx = lb.x + lb.width / 2;
      const my = lb.y + lb.height / 2;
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
    host.remove();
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
}): Promise<{ code: string; demo?: boolean }> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Something went wrong. Try again.");
  return data;
}
