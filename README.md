<div align="center">

<img src="app/icon.svg" width="76" height="76" alt="DiagramGen logo" />

# DiagramGen

### From plain English to diagrams worth sharing.

**Describe an idea. Upload a CSV. Get an editable visual.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20DiagramGen-4263eb?style=for-the-badge&logo=vercel&logoColor=white)](https://diagramgen-beta.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Mermaid](https://img.shields.io/badge/Diagrams-Mermaid%20%2B%20SVG-ff3670?style=flat-square)](https://mermaid.js.org/)

[**Try the live app →**](https://diagramgen-beta.vercel.app) · [Report a bug](https://github.com/iamnikhil-adev/diagramgen/issues) · [Request a feature](https://github.com/iamnikhil-adev/diagramgen/issues)

</div>

---

## ✦ The idea

Turning a rough idea into a clear diagram shouldn't mean wrestling with syntax, dragging boxes around, or learning another diagramming language.

**DiagramGen** is an AI-assisted diagramming workspace that turns natural-language descriptions and CSV datasets into editable diagrams. It chooses between Mermaid for structured relationships and custom SVG for visual illustrations, then renders the result in an interactive editor.

Whether you're mapping an ML pipeline, explaining an OAuth flow, modelling a relational database, or illustrating a biological cell, start with the idea—not the drawing tool.

## At a glance

<table>
<tr>
<td align="center" width="25%"><h2>6</h2><sub>diagram families showcased</sub></td>
<td align="center" width="25%"><h2>5</h2><sub>CSV files per upload</sub></td>
<td align="center" width="25%"><h2>2</h2><sub>automatic repair attempts</sub></td>
<td align="center" width="25%"><h2>3×</h2><sub>maximum zoom level</sub></td>
</tr>
<tr>
<td align="center"><h2>500</h2><sub>rows profiled per CSV</sub></td>
<td align="center"><h2>1 MB</h2><sub>read limit per CSV file</sub></td>
<td align="center"><h2>1,500</h2><sub>characters per prompt</sub></td>
<td align="center"><h2>2</h2><sub>export formats: SVG + PNG</sub></td>
</tr>
</table>

<sub>These are implementation limits and supported capabilities—not claims about user counts, benchmark scores, or production traffic.</sub>

## ✧ See how it works

<div align="center">
  <img src="docs/assets/workflow.svg" alt="DiagramGen workflow: describe, draft, validate and explore" width="100%" />
  <p><em>From a prompt or dataset to an editable diagram—with a validation and repair loop in between.</em></p>
</div>

### 1. Describe
Write what you want in everyday language. Use a suggested prompt or describe a completely different diagram.

### 2. Draft
The generation layer selects a suitable output format:
- **Mermaid** for flowcharts, sequences, ER diagrams, state machines, timelines, class diagrams and mind maps.
- **Standalone SVG** for labelled illustrations such as cells, organs, circuits, plants and other physical systems.

### 3. Validate
The browser parses and renders the generated source. SVG output is sanitized before it is displayed. If rendering or supported layout checks fail, the error is sent back to the model for up to **2 automatic repair attempts**.

### 4. Explore
Pan around, zoom in, switch labels on or off (for supported illustrations), edit the source, redraw, and export.

## ✧ Diagram gallery

The app includes a built-in showcase of ready-to-open examples. These examples are stored in the project, so opening them does not require a model request.

| Diagram family | Example use case | Rendering format |
|---|---|---|
| **Flowchart** | ML pipelines, onboarding, decision trees | Mermaid |
| **Sequence diagram** | OAuth login, API interactions | Mermaid |
| **ER / data model** | Customers, orders, products and keys | Mermaid |
| **State machine** | Ticket lifecycle, order states | Mermaid |
| **Illustration** | Animal cell, human eye, plant cell | Custom SVG |
| **Mind map** | Data analyst skills, concept maps | Mermaid |

The generation prompt also supports additional Mermaid forms such as class diagrams, Gantt charts and timelines.

## ✧ CSV → data model

DiagramGen can profile CSV files in the browser and use their structure to generate an ER-style data model.

**Current CSV handling limits**
- Upload up to **5 CSV files** in one request.
- Read up to **1 MB per file**.
- Profile up to the first **500 rows**.
- Infer basic column types: integer, number, boolean, date, text or empty.
- Calculate missing-value percentages and unique-value counts.
- Send table names, column names and aggregate statistics to the model—not raw row values.

The data profile view shows the sampled row count, column type, missing percentage and unique count for each column.

> **Privacy note:** CSV parsing and profiling happen in the browser. The implementation sends schema/profile information to the generation API, not the CSV row contents. Do not upload sensitive files unless you have reviewed your own deployment, provider configuration and applicable privacy requirements.

## ✧ Product visuals

<div align="center">
  <img src="docs/assets/architecture.svg" alt="DiagramGen architecture: browser UI, API orchestration, model providers and rendering" width="100%" />
  <p><em>High-level architecture based on the current source code.</em></p>
</div>

### Product demo video

Watch a walkthrough recorded from the **real deployed DiagramGen website**. It shows a prompt being entered and a diagram being generated by the live application.

<div align="center">

<!-- DiagramGen demo video -->
https://github.com/user-attachments/assets/69072b80-67bc-4091-9290-12c0de6280e2


## ✧ Feature set

| Capability | What it does |
|---|---|
| Natural-language generation | Turns a prompt of up to 1,500 characters into a diagram request |
| Multiple diagram types | Supports Mermaid diagram families and custom SVG illustrations |
| CSV profiling | Profiles up to 5 files, 1 MB each, sampling up to 500 rows |
| Smart format selection | Uses Mermaid for relationships and SVG for visual subjects |
| Automatic repair | Sends syntax/layout errors back to the model for up to 2 fixes |
| SVG sanitization | Sanitizes model-generated SVG and blocks unsafe/unsupported elements |
| Layout checks | Checks custom SVG drawings for undersized parts, clipping, overlapping shapes and labels |
| Interactive canvas | Drag to pan, zoom with controls or Ctrl/Cmd + scroll; touch pinch is supported |
| Source editor | Inspect, copy, edit and redraw Mermaid or SVG source |
| Label controls | Toggle generated illustration labels where supported |
| Export | Download the current diagram as SVG or PNG |
| Dark mode | Switch between light and dark interface themes; the choice is stored locally |
| Showcase gallery | Open built-in examples without spending a model request |
| Reduced-motion support | Respects the operating system's reduced-motion preference |

## ✧ Architecture

At a high level, the application follows this flow:

```mermaid
flowchart LR
    A["Prompt or CSV"] --> B["Next.js browser UI"]
    B --> C["POST /api/generate"]
    C --> D{"Provider configured?"}
    D -->|Yes| E["Gemini model chain"]
    E -->|Unavailable| F["Groq fallback"]
    D -->|No| G["Local demo flowchart"]
    E --> H["Mermaid or SVG source"]
    F --> H
    G --> I["Browser renderer"]
    H --> I
    I --> J["Parse + sanitize + validate"]
    J -->|Needs repair| K["Up to 2 repair attempts"]
    K --> I
    J -->|Valid| L["Interactive diagram"]
    L --> M["Edit / SVG / PNG"]
```

### Request and rendering details

1. The browser sends a prompt and, when applicable, a compact CSV schema profile to the Next.js route.
2. The API validates input and applies per-IP and daily request guards.
3. Configured Gemini models are attempted in order. Groq is used as a fallback when configured.
4. The model returns Mermaid source or a standalone SVG.
5. The browser renders Mermaid or sanitizes and parses SVG. Custom SVG drawings also go through layout checks and label/layout polish.
6. If supported checks fail, the API is called again with the previous source and error context—up to two repairs.
7. The final result is available in the interactive canvas and source editor.

### Provider behaviour

- **Gemini:** configured with `GEMINI_API_KEY`; the default model chain is `gemini-flash-lite-latest,gemini-flash-latest`.
- **Groq:** configured with `GROQ_API_KEY`; the default model is `openai/gpt-oss-120b`.
- Provider model names can be overridden through environment variables.
- Each provider HTTP request has a **15-second timeout**.
- If no provider key is configured, the API returns a simple deterministic flowchart demo. This fallback is not AI generation.

## ✧ Tech stack

| Layer | Technologies |
|---|---|
| Framework | Next.js 16, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Diagram syntax | Mermaid 12 |
| Custom illustrations | SVG |
| Animation & interaction | Motion, Lenis |
| Canvas / 3D scene | Three.js, React Three Fiber, Drei |
| SVG safety | DOMPurify |
| Icons | Lucide React |
| Testing | Node.js test runner |

## ✧ Getting started

### Prerequisites
- Node.js (use a current LTS release)
- npm
- A Gemini or Groq API key for AI-powered generation (optional for demo mode)

### 1. Clone the repository

```bash
git clone https://github.com/iamnikhil-adev/diagramgen.git
cd diagramgen
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a local environment file:

```bash
cp .env.example .env.local
```

Add at least one provider key:

```env
# Recommended: Gemini
GEMINI_API_KEY=your_gemini_api_key

# Optional fallback
GROQ_API_KEY=your_groq_api_key
```

Optional configuration:

```env
# Comma-separated Gemini models, tried in order
GEMINI_MODEL=gemini-flash-lite-latest,gemini-flash-latest

# Groq model override
GROQ_MODEL=openai/gpt-oss-120b

# Per-server-instance daily model-call cap (default: 400)
DAILY_LIMIT=400
```

Get keys from [Google AI Studio](https://aistudio.google.com/apikey) or [Groq Console](https://console.groq.com/keys).

**No API key?** The app can still run in demo mode. It builds a basic flowchart from the prompt, but AI generation and model-assisted repairs are unavailable.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Build for production

```bash
npm run build
npm run start
```

## ✧ Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the Next.js production server |
| `npm test` | Run the CSV parser tests |

## ✧ Configuration & operational limits

The following values are enforced by the current implementation. Serverless deployments may have per-instance behaviour, so they should not be interpreted as global quotas across all instances.

| Setting / limit | Current behaviour |
|---|---|
| Prompt length | 1–1,500 characters |
| CSV uploads | Up to 5 files per selection |
| CSV file read | First 1 MB of each file |
| CSV profiling | Up to 500 rows |
| Schema payload | Up to 6,000 characters |
| Previous generated source | Up to 14,000 characters |
| Error context | Up to 800 characters |
| Per-IP guard | Blocks after more than 10 requests in a rolling 10-minute window (per server instance) |
| Daily model-call cap | 400 by default, configurable with `DAILY_LIMIT` (per server instance) |
| Provider timeout | 15 seconds per HTTP request |
| Automatic repair | Up to 2 attempts |
| Canvas zoom | 0.4× to 3× |

The in-memory rate and daily counters are intentionally lightweight. For a high-traffic production deployment, replace them with shared persistent rate-limit/quota storage so limits are consistent across serverless instances.

## ✧ Project structure

```text
diagramgen/
├── app/
│   ├── api/generate/route.ts   # Provider orchestration and generation API
│   ├── globals.css             # Design tokens, themes and motion styles
│   ├── icon.svg                # App icon
│   ├── layout.tsx              # Root layout and metadata
│   └── page.tsx                # App entry point
├── components/
│   ├── App.tsx                 # Main app state and generation workflow
│   ├── DiagramView.tsx         # Canvas, source editor and export controls
│   ├── Loader.tsx              # Generation / repair states
│   ├── Scene.tsx               # Animated visual scene
│   └── Sections.tsx            # Landing page, diagram types and gallery
├── docs/
│   └── assets/
│       ├── architecture.svg    # Source-derived architecture visual
│       └── workflow.svg        # Generation workflow visual
├── lib/
│   ├── csv.ts                  # CSV parsing and browser-side profiling
│   ├── csv.test.ts             # CSV parser tests
│   ├── export.ts               # SVG and PNG export
│   ├── gallery.ts              # Built-in showcase diagrams
│   ├── mermaid.ts              # Rendering, SVG sanitization and validation
│   └── prompt.ts               # Model instructions and output selection
├── .env.example
├── package.json
└── tsconfig.json
```

## ✧ Security & privacy notes

- Never commit `.env.local`, API keys, or provider credentials.
- Model-generated SVG is sanitized before insertion into the page.
- SVG scripts, external images, inline styles and `foreignObject` are excluded by the current sanitizer configuration.
- CSV row values are profiled locally; only schema and aggregate profile information are sent for data-model generation.
- The API validates request content type and input lengths and applies basic in-memory request limits.
- Generated diagrams can still be factually or structurally wrong. Review important outputs before using them in production documentation or decisions.

## ✧ Roadmap ideas

These are potential next steps, not features currently claimed as implemented:

- [x] Add an end-to-end demo recording of the deployed product.\n- [ ] Add dedicated screenshots of CSV profiling and the source editor.
- [ ] Add downloadable example datasets and generated diagram fixtures.
- [ ] Add persistent, shared rate limiting and quota tracking.
- [ ] Add export options for PDF and editable diagram formats.
- [ ] Add diagram version history and shareable links.
- [ ] Add automated end-to-end tests for generation, repair and export flows.
- [ ] Add accessibility checks for generated diagram labels and keyboard navigation.

## ✧ Contributing

Issues and pull requests are welcome.

1. Fork the repository.
2. Create a focused branch: `git checkout -b feat/your-feature`.
3. Make and test your changes.
4. Open a pull request with a clear description and screenshots for UI changes.

For bugs or feature ideas, [open an issue](https://github.com/iamnikhil-adev/diagramgen/issues).

## ✧ A note on generated diagrams

DiagramGen accelerates the first draft; it does not replace subject-matter review. AI-generated diagrams may omit relationships, mislabel components, or contain incorrect details. Validate important diagrams before sharing or relying on them.


---

## ✧ Authors

DiagramGen is a collaborative project by **Aryan Bundela** and **Nikhil Chandwani**.

DiagramGen was built through a close collaboration between **Aryan Bundela** and **Nikhil Chandwani**. Both contributors worked across the product and shared responsibility for bringing the application together. The areas below describe each person's primary focus—not exclusive ownership of those parts.

| Contributor | Primary areas of contribution |
|---|---|
| **Aryan Bundela** | Product experience and interface design; interactive diagram workspace and canvas experience; landing-page visuals, motion and 3D presentation; built-in diagram gallery and example experience; usability refinement, visual consistency and product testing. |
| **Nikhil Chandwani** | AI generation architecture and provider integration (Gemini/Groq); API request validation, provider fallback and operational safeguards; CSV schema profiling and data-to-diagram flow; Mermaid/SVG rendering, validation, sanitization and repair pipeline; export and integration work. |

**Shared work:** product direction, feature planning, architecture decisions, integration, debugging, testing and final polish. Contributions were made collaboratively and were approximately equal overall.

<div align="center">

**Made to turn thoughts into structure.**

[Live Demo](https://diagramgen-beta.vercel.app) · [Source Code](https://github.com/iamnikhil-adev/diagramgen) · [Issues](https://github.com/iamnikhil-adev/diagramgen/issues)

</div>


---

## ✧ Releases

The first stable project release is available:

- **[DiagramGen v1.0.0 — Initial Release](https://github.com/iamnikhil-adev/diagramgen/releases/tag/v1.0.0)**
- **Git tag:** `v1.0.0`
- **Release status:** Published
- **Target branch:** `main`

You can download the source snapshot from the release page, or use GitHub's automatically generated archives:

- [Download source as ZIP](https://github.com/iamnikhil-adev/diagramgen/archive/refs/tags/v1.0.0.zip)
- [Download source as TAR.GZ](https://github.com/iamnikhil-adev/diagramgen/archive/refs/tags/v1.0.0.tar.gz)

The release currently provides source archives rather than prebuilt application binaries. Follow the setup instructions above to install dependencies and run DiagramGen.

## ✧ Packages

DiagramGen is distributed as a **Next.js application**, not as a reusable npm library or SDK. There is no separate npm install command for the application.

To run it, clone the repository and follow the [Getting started](#-getting-started) instructions. You will need Node.js, npm, and a Gemini or Groq API key for AI-powered generation.

No separately published GitHub Package or container image is currently provided. The [GitHub Packages page](https://github.com/iamnikhil-adev/diagramgen/packages) is where future published packages or container images will appear.

---

## ✧ License

DiagramGen is licensed under the **ISC License**. You are free to use, copy, modify, and distribute the software, subject to the conditions in the license.

See the [LICENSE](LICENSE) file for the full license text.

Copyright © 2026 Aryan Bundela and Nikhil Chandwani.

## Science explorer

The Explore science section contains original simplified 2D schematics for animal cells, simple circuits, atomic structure and Earth layers. Select parts from the diagram or the parts list, isolate a part, hide labels, zoom, and export SVG or PNG. The diagrams are conceptual and are not expert reviewed or drawn to scale. The existing prompt and CSV workspace supports custom requests. Generated diagrams require scientific review and do not have automatic part segmentation.

The Earth layers topic includes an original schematic 3D cutaway using Three.js. Drag to rotate, scroll or pinch to zoom, select or hide layers, isolate a selection, or restore the model. Other topics show an unavailable message in 3D. Rendering requires WebGL. Raster-image segmentation is not included. The heart showcase is an adapted illustration by ZooFari and Rehua from Wikimedia Commons, licensed CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:Heart_diagram_(en).svg; https://creativecommons.org/licenses/by-sa/3.0/). Its labels can be toggled or edited in source; independent heart-part isolation is not implemented. Existing checks do not establish anatomical accuracy.

**Wikimedia heart asset license:** The adapted heart SVG is separately licensed under CC BY-SA 3.0; the repository's ISC license does not replace that license. The illustration was adapted for label controls. When sharing the illustration or an adaptation, retain attribution to ZooFari and Rehua, link to the source and license, indicate changes, and distribute adaptations of the illustration under the same CC BY-SA license. See the license for its complete terms.

The topic records in `lib/science.ts` include subject, suggested grade range, objective, part explanations and links to educational sources. Curriculum mapping, comprehensive syllabus coverage, localization, and independently reviewed content remain future work.

To run on another device on the same trusted Wi-Fi, run `npm run dev -- --hostname 0.0.0.0` and open `http://<computer-ip>:3000` on the phone. Network firewalls may need to allow the connection. API keys stay in `.env.local`, never in `.env.example`.

## Interactive diagram examples

In the existing result viewer, explicitly tagged SVG parts can be dragged, moved using buttons, and restored. SVG and PNG exports preserve their moved positions. The assembled labels and connectors are hidden after movement until the parts are restored. Tagged shapes may still be incomplete or scientifically inaccurate; this is not automatic image segmentation.

Exact searches for “human heart”, “water molecule”, “simple circuit”, and “layers of Earth” open the corresponding showcase example. The water molecule is an original, not-to-scale schematic of the composition and bonds in [PubChem CID 962](https://pubchem.ncbi.nlm.nih.gov/compound/962). The circuit and Earth examples are original schematics informed by OpenStax and NASA respectively; they are not imported datasets and are not expert reviewed.

The heart's **3D heart** tab uses the BodyParts3D 4.0 subset prepared by OrganUI, bundled locally in `public/models/bodyparts3d`. Credit: BodyParts3D, © The Database Center for Life Science, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the bundled attribution and manifest, the [original model](https://github.com/organui/heart-3d), and the [dataset license](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html). The model was checked against the published SHA-256. Its eleven named groups can be selected, moved with buttons, hidden, isolated and restored. Ventricular cavity surfaces represent spaces rather than muscles; ventricular walls are combined, and valves and several vessels are missing. OrganUI reports that expert anatomy review is pending. It is a reference model, not a segmentation of the detailed 2D heart. WebGL is required.

Z-Anatomy and additional datasets for biology, physics, chemistry, and Earth science have not yet been integrated. The full Z-Anatomy archive requires conversion and individual asset/license checks. The existing 2D heart cutaway remains a separately attributed illustration and its parts cannot be moved independently.

The heart showcase opens a WebP conversion of the “Internal Structures of the Heart” illustration, Figure 19.9 from OpenStax *Anatomy and Physiology* (first edition), copyright Rice University, OpenStax, CC BY 4.0: https://openstax.org/books/anatomy-and-physiology/pages/19-1-heart-anatomy. The illustration content is unchanged. The textbook image is a single raster image and is not separable. It provides zoom and source-checked descriptions; the separately sourced 3D model provides movement for its available structures. The textbook image and the 3D model are different representations.

## Security and performance notes

DiagramGen is public; optional Google sign-in does not restrict diagram generation or provide server-side account storage. Provider keys stay on the server. The generation API rejects cross-site browser requests and limits request bodies to 64 KiB. This does not authenticate direct API clients: configure access controls and a shared rate limiter at the hosting layer before exposing paid quotas. The current in-memory daily and IP limits are per instance, and forwarded IP headers are only trustworthy behind a correctly configured proxy. Origin checking requires the externally visible scheme and host to match the request URL passed to Next.js; verify reverse-proxy configuration.

The heart textbook illustration is converted from a 777,730-byte JPEG to a 180,990-byte WebP at the same dimensions, a 76.7% reduction. Local production-server requests on the development machine were 19–35 ms for the original and 11–19 ms for WebP over three requests each; these small samples are not representative network benchmarks. Generation can be cancelled; cancellation is best effort and depends on the hosting platform propagating the client disconnect. No generation-speed improvement is claimed.

CI runs for pull requests to any branch as well as pushes to main. It runs the test suite and production build.

## Optional Google sign-in

Students can browse and generate diagrams as guests. Google sign-in identifies the browser session; diagrams and user accounts are not stored by this application, and sign-in does not restrict the generation endpoint. Sign-out removes the current browser session; server-side revocation is unavailable with JWT sessions.

1. In Google Cloud, configure the OAuth consent screen and create a Web application OAuth client. Add `http://localhost:3191/api/auth/callback/google` as an authorized redirect URI for this local server. Use the actual local port, and add your HTTPS production callback URL separately.
2. Add `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` to `.env.local`. The Gemini API key is not an OAuth client credential.
3. Generate a random 32-byte secret with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` and add it as `AUTH_SECRET` in `.env.local`. Use a stable private secret in production and configure the same variables on the host.
4. Set `AUTH_URL=http://localhost:3191` locally (or your canonical HTTPS origin in production). The URL and Google callback must match the actual site. Restart the server. Sign-in remains unavailable if configuration is missing; the app remains usable as a guest.

See the [Auth.js Google provider setup](https://authjs.dev/getting-started/providers/google). Never commit credentials.

## Optional email and password accounts

Create a Supabase project, enable email/password authentication and **Confirm email**, and configure its site URL to the application's `AUTH_URL`. Add `http://localhost:3191/login` and `http://localhost:3191/reset-password` to the allowed redirect URLs for local testing; add corresponding HTTPS URLs for production. Supabase's default email service has restrictions; configure an appropriate SMTP provider for real users.

Set `SUPABASE_URL` and the project's public publishable/anon key as `SUPABASE_ANON_KEY` in `.env.local` and on the host. Never use a Supabase secret or service-role key. Keep `AUTH_SECRET` and `AUTH_URL` configured even if Google sign-in is disabled, then restart. The public Supabase URL and anon key are made available to the reset page; Supabase Row Level Security must be configured for any database data.

Accounts and password verification are handled by Supabase. Auth.js issues its own encrypted JWT session after Supabase validates the password and confirmed email. Google and email accounts are independent; they are not automatically linked. Diagram generation remains available to guests and diagrams are not saved. The per-instance account endpoint limiter is not distributed; configure shared rate limiting and bot protection for production. Password change or account disablement in Supabase does not automatically revoke an existing Auth.js JWT session. Registration, confirmation email, recovery and login require a configured Supabase project and have not been verified end-to-end without one.
