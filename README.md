# DiagramGen

**Live demo: https://diagramgen-beta.vercel.app**

Built with Next.js, React, Tailwind, Three.js (react-three-fiber), Motion, Mermaid and DOMPurify. The models come from the free Gemini and Groq APIs.

Describe a flow, a data model or a drawing (like an animal cell) in plain English, or drop in CSV files. Get an editable diagram you can export as SVG or PNG.

- **Flows, sequences, data models:** the model writes Mermaid code, the browser renders it.
- **Drawings:** the model writes a labeled SVG. It tags each part, and the page draws the leader lines.
- **Self-checking drawings:** after the model answers, the page measures the drawing. Parts on top of each other, parts too small to see, labels printed over each other or placed on the picture all trigger an automatic fix request (up to two). Body and organ requests start from a hand-built reference drawing.
- **CSV mode:** columns are profiled in your browser. Only column names and statistics are sent to the model.
- **Showcase:** six saved diagrams open instantly with no model call, so the site still looks good when a free quota runs out.
- **Light and dark mode.**

## Run it

```
npm install
npm run dev
```

Create `.env.local` with at least one free key. Gemini is tried first, then Groq:

```
GEMINI_API_KEY=...   # https://aistudio.google.com/apikey
GROQ_API_KEY=...     # https://console.groq.com/keys
```

With no key the app runs in demo mode: a plain flowchart built from your words, no AI.

Optional: `GEMINI_MODEL` (a comma list, tried in order: default `gemini-flash-lite-latest,gemini-flash-latest`: the lite model is listed first because it answers fast and rarely overloads), `GROQ_MODEL` (vendors retire model names, so they live in env vars) and `DAILY_LIMIT` (site-wide requests per day, default 400; a hard drawing can use up to 3 model calls because of the automatic fixes).

Order of attempts: each Gemini model, then Groq. Each is tried once, so an overloaded model costs a second or two, not a wait. Groq's free tier allows only 8,000 tokens a minute, so it gets a shorter prompt and works as a last resort.

## Test

```
npm test
```

Covers the CSV reader (quoted commas, Windows line endings, `;` and tab separators, no row values in the schema sent to the model).

## Deploy

Push to GitHub, import the repo in Vercel, add the same environment variables there. `.env.local` is not uploaded.

## How it was made

The author chose the idea and the features, reviewed and gave feedback on every iteration, tested it on real phones and browsers, and deployed it. Most of the code was written with AI assistance from Claude Code (Anthropic), working from the author's direction.

## Known limits

- Rate limits are in memory, so they reset per server instance. Move them to a shared store if the site gets abused.
- Free-tier models are sometimes overloaded or slow. Each model is tried once and the next one takes over, so a hard drawing can take 10 to 20 seconds with its automatic fixes.
- Drawings are only as good as the model. Keep the showcase for the best work.
