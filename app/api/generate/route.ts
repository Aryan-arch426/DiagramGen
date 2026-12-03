import { NextResponse } from "next/server";
import { MINI, pickExample, system } from "@/lib/prompt";

export const runtime = "nodejs";
export const maxDuration = 60; // three providers at 15 seconds each must fit; Vercel Hobby allows up to 300

// shortcut: in-memory limits reset per serverless instance; move to Upstash/Vercel KV if abused
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.delete(hits.keys().next().value!); // drop the oldest, so a flood of fake IPs cannot reset everyone's count
  return recent.length > 10;
}

// site-wide guard so one busy day cannot burn the whole free quota
let day = "";
let used = 0;
function overDailyCap() {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== day) { day = d; used = 0; }
  return ++used > Number(process.env.DAILY_LIMIT ?? 400);
}

class HttpError extends Error {
  constructor(public status: number) { super(`HTTP ${status}`); }
}

async function post(url: string, headers: Record<string, string>, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new HttpError(res.status);
  return res.json();
}

type Provider = { name: string; run: (user: string, example: string) => Promise<string> };

// Order = preference. Only providers with a key are used. Model names live in env vars because vendors retire them.
function providers(): Provider[] {
  const list: Provider[] = [];
  const g = process.env.GEMINI_API_KEY;
  // Each Gemini model has its own capacity pool: when one is overloaded (503) the next usually answers.
  const models = (process.env.GEMINI_MODEL ?? "gemini-flash-lite-latest,gemini-flash-latest").split(",").map((m) => m.trim()).filter(Boolean);
  for (const model of g ? models : []) {
    list.push({
      name: model,
      run: async (user, example) => {
        const d = await post(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          { "x-goog-api-key": g! },
          {
            systemInstruction: { parts: [{ text: system(example) }] },
            contents: [{ role: "user", parts: [{ text: user }] }],
            generationConfig: { maxOutputTokens: 8192, temperature: 0.4 }, // thinking tokens share this budget with the answer
          },
        );
        return (d.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
      },
    });
  }
  const q = process.env.GROQ_API_KEY;
  if (q) {
    list.push({
      name: "groq",
      run: async (user) => {
        const d = await post(
          "https://api.groq.com/openai/v1/chat/completions",
          { authorization: `Bearer ${q}` },
          {
            model: process.env.GROQ_MODEL ?? "openai/gpt-oss-120b",
            temperature: 0.4,
            max_tokens: 6000,
            messages: [{ role: "system", content: system(MINI) }, { role: "user", content: user }],
          },
        );
        return d.choices?.[0]?.message?.content ?? "";
      },
    });
  }
  return list;
}

const clean = (t: string) =>
  t.replace(/^\s*```(?:mermaid|svg|xml)?\s*/i, "").replace(/```\s*$/, "").trim();

/** Each provider is tried once, in order. Retrying an overloaded model only adds delay; the next one usually answers. */
async function complete(list: Provider[], user: string, example: string): Promise<string> {
  for (const p of list) {
    try {
      const text = clean(await p.run(user, example));
      if (text) return text;
    } catch (e) {
      console.error(`[diagramgen] ${p.name} failed with status ${(e as { status?: number }).status ?? "timeout or network error"}`);
    }
  }
  throw new Error("all providers failed");
}

const str = (v: unknown, max: number) =>
  typeof v === "string" && v.length <= max ? v.trim() : undefined;

// No API key: build a plain flowchart from the user's words so the UI still works.
function demoDiagram(prompt: string) {
  const steps = prompt
    .split(/,|;|->|→|\bthen\b|\band\b|:/i)
    .map((s) => s.replace(/["()[\]{}]/g, "").trim())
    .filter(Boolean)
    .slice(0, 8);
  if (steps.length < 2) steps.push("Your idea", "A diagram");
  const ids = steps.map((_, i) => String.fromCharCode(65 + i));
  const nodes = steps.map((s, i) => `  ${ids[i]}["${s.slice(0, 48)}"]`).join("\n");
  const edges = ids.slice(1).map((id, i) => `  ${ids[i]} --> ${id}`).join("\n");
  return `flowchart LR\n${nodes}\n${edges}`;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) {
    return NextResponse.json({ error: "Too many requests. Wait a few minutes, or open a diagram from the showcase." }, { status: 429 });
  }

  if (!req.headers.get("content-type")?.startsWith("application/json")) return NextResponse.json({ error: "Send JSON." }, { status: 415 }); // a cross-site form post must not spend the quota
  const body = await req.json().catch(() => null);
  const prompt = str(body?.prompt, 1500);
  if (!prompt) return NextResponse.json({ error: "Describe the diagram in 1 to 1500 characters." }, { status: 400 });
  const schema = str(body?.schema, 6000);
  const previousCode = str(body?.previousCode, 14000);
  const parseError = str(body?.error, 800);

  const list = providers();
  if (!list.length) return NextResponse.json({ code: demoDiagram(prompt), demo: true });

  if (overDailyCap()) {
    return NextResponse.json({ error: "Today's free quota is used up. Open a diagram from the showcase, or try again tomorrow." }, { status: 429 });
  }

  let user = `Diagram request:\n${prompt}`;
  if (schema) user += `\n\nDataset tables (column names and statistics only):\n${schema}`;
  if (previousCode && parseError) {
    user += `\n\nYour previous code has a problem.\nPrevious code:\n${previousCode}\nProblem:\n${parseError}\nReturn the corrected code only, in the same form. Keep every part the request asked for. If the code looks cut off, redraw it from scratch with far fewer shapes.`;
  }

  try {
    return NextResponse.json({ code: await complete(list, user, pickExample(prompt)) });
  } catch {
    return NextResponse.json({ error: "Every model provider is busy right now. Try again in a minute, or open a diagram from the showcase." }, { status: 502 });
  }
}
