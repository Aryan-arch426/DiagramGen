export type Col = { name: string; type: string; nullPct: number; unique: number };
export type Table = { name: string; rows: number; cols: Col[] };

function parse(text: string): string[][] {
  // Excel in many countries saves ";" or tab separated files: use whichever separator the header line has most of
  const header = text.split(/\r?\n/, 1)[0];
  const sep = [",", ";", "\t"].map((d) => [d, header.split(d).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((v) => v !== "")) rows.push(row);
      row = [];
      if (rows.length > 500) return rows;
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function typeOf(values: string[]): string {
  if (!values.length) return "empty";
  if (values.every((v) => /^-?\d+$/.test(v))) return "integer";
  if (values.every((v) => v !== "" && Number.isFinite(Number(v)))) return "number";
  if (values.every((v) => /^(true|false|yes|no)$/i.test(v))) return "boolean";
  if (values.every((v) => /^\d{4}-\d{2}-\d{2}|^\d{1,2}\/\d{1,2}\/\d{2,4}/.test(v) && !isNaN(Date.parse(v)))) return "date";
  return "text";
}

/** Profiles the first ~1 MB / 500 rows. Row values never leave the browser. */
export async function profileFile(file: File): Promise<Table> {
  const rows = parse(await file.slice(0, 1_000_000).text());
  const [header = [], ...body] = rows;
  const cols = header.map((raw, i) => {
    const all = body.map((r) => (r[i] ?? "").trim());
    const filled = all.filter((v) => v !== "");
    return {
      name: raw.trim() || `column_${i + 1}`,
      type: typeOf(filled),
      nullPct: all.length ? Math.round(((all.length - filled.length) / all.length) * 100) : 0,
      unique: new Set(filled).size,
    };
  });
  return { name: file.name.replace(/\.csv$/i, "").replace(/\W+/g, "_") || "table", rows: body.length, cols };
}

/** Only names and statistics are sent to the model. */
export function schemaText(tables: Table[]): string {
  return tables
    .map((t) => {
      const lines = t.cols.map((c) => {
        const key = c.unique === t.rows && c.nullPct === 0 && t.rows > 1 ? ", all values unique" : "";
        return `  - ${c.name}: ${c.type}, ${c.nullPct}% null${key}`;
      });
      return `table ${t.name} (${t.rows} sampled rows)\n${lines.join("\n")}`;
    })
    .join("\n")
    .slice(0, 6000);
}
