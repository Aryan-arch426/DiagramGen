function save(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function downloadSvg(svg: string) {
  save(new Blob([svg], { type: "image/svg+xml" }), "diagram.svg");
}

export async function downloadPng(svg: string) {
  const el = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;
  const vb = el.getAttribute("viewBox")?.split(/[\s,]+/).map(Number);
  if (!vb || vb.length < 4) throw new Error("This diagram can't be sized for PNG. Use SVG.");
  const [, , w, h] = vb;
  el.setAttribute("width", String(w));
  el.setAttribute("height", String(h));
  el.removeAttribute("style");
  el.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  const img = new Image();
  await new Promise<void>((ok, fail) => {
    img.onload = () => ok();
    img.onerror = () => fail(new Error("PNG export failed. Use SVG."));
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(el));
  });
  const s = 2, pad = 40;
  const c = document.createElement("canvas");
  c.width = (w + pad * 2) * s;
  c.height = (h + pad * 2) * s;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#EDF1F5";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, pad * s, pad * s, w * s, h * s);
  const blob = await new Promise<Blob | null>((ok) => {
    try { c.toBlob(ok, "image/png"); } catch { ok(null); }
  });
  if (!blob) throw new Error("This diagram type can't be exported as PNG. Use SVG.");
  save(blob, "diagram.png");
}
