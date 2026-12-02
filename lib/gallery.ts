export type GalleryItem = { id: string; title: string; note: string; code: string };

/** Pre-made diagrams: open instantly, no model call, so the site still shows its best work when a free quota runs out. */
export const GALLERY: GalleryItem[] = [
  {
    id: "cell",
    title: "Animal cell",
    note: "Illustration with labels you can switch off",
    code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 620">
<text x="500" y="30" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#0F1B3D">Animal cell</text>
<g transform="translate(50 0)">
<ellipse data-part="membrane" data-anchor="615,152" cx="450" cy="325" rx="275" ry="215" fill="#FDE8E4" stroke="#0F1B3D" stroke-width="5"/>
<ellipse data-part="cytoplasm" data-anchor="360,500" cx="450" cy="325" rx="263" ry="203" fill="#FFF3F0" stroke="#E7A79B" stroke-width="2"/>
<circle data-part="nucleus" cx="450" cy="315" r="80" fill="#DDE6FF" stroke="#0F1B3D" stroke-width="3.5"/>
<circle cx="450" cy="315" r="67" fill="none" stroke="#9FB5FF" stroke-width="2" stroke-dasharray="4 5"/>
<circle data-part="nucleolus" cx="438" cy="305" r="22" fill="#9FB5FF" stroke="#0F1B3D" stroke-width="2.5"/>
<g data-part="centrioles" transform="translate(340 190)" fill="#BFD7EA" stroke="#0F1B3D" stroke-width="2"><rect x="0" y="0" width="30" height="10" rx="3"/><rect x="10" y="-6" width="10" height="22" rx="3" transform="rotate(90 15 5) translate(0 0)"/></g>
<g data-part="rough-er"><path d="M545 300 q20 -16 40 0 t40 0 t40 0" fill="none" stroke="#7FB69E" stroke-width="6" stroke-linecap="round"/>
<path d="M545 322 q20 -16 40 0 t40 0 t40 0" fill="none" stroke="#7FB69E" stroke-width="6" stroke-linecap="round"/>
<path d="M545 344 q20 -16 40 0 t40 0 t40 0" fill="none" stroke="#7FB69E" stroke-width="6" stroke-linecap="round"/></g>
<g fill="#0F1B3D"><circle cx="565" cy="291" r="2.8"/><circle cx="645" cy="291" r="2.8"/><circle cx="565" cy="313" r="2.8"/><circle cx="645" cy="313" r="2.8"/><circle cx="565" cy="335" r="2.8"/><circle cx="645" cy="335" r="2.8"/></g>
<path data-part="smooth-er" d="M232 300 q18 -22 40 -4 t38 8 q14 22 -8 36 t-40 6" fill="none" stroke="#C9A6E8" stroke-width="7" stroke-linecap="round"/>
<g data-part="golgi" fill="none" stroke="#F2B84B" stroke-width="7" stroke-linecap="round"><path d="M540 200 q50 -22 100 0"/><path d="M546 214 q44 -20 88 0"/><path d="M552 228 q38 -18 76 0"/><path d="M558 242 q32 -16 64 0"/></g>
<g data-part="mito-1" transform="translate(290 440) rotate(-18)"><ellipse rx="52" ry="26" fill="#FFD9A8" stroke="#0F1B3D" stroke-width="3"/><path d="M-34 0 q8 -13 15 0 t15 0 t15 0 t15 0" fill="none" stroke="#E08A3C" stroke-width="2.5"/></g>
<g data-part="mito-2" transform="translate(610 430) rotate(14)"><ellipse rx="52" ry="26" fill="#FFD9A8" stroke="#0F1B3D" stroke-width="3"/><path d="M-34 0 q8 -13 15 0 t15 0 t15 0 t15 0" fill="none" stroke="#E08A3C" stroke-width="2.5"/></g>
<g fill="#CFEFD5" stroke="#0F1B3D" stroke-width="2.5"><circle cx="400" cy="455" r="15"/><circle data-part="lysosome" cx="480" cy="470" r="13"/><circle cx="270" cy="230" r="14"/></g>
<g fill="#0F1B3D"><circle data-part="ribosome" cx="305" cy="355" r="3"/><circle cx="330" cy="385" r="3"/><circle cx="355" cy="372" r="3"/><circle cx="545" cy="390" r="3"/><circle cx="575" cy="372" r="3"/><circle cx="520" cy="408" r="3"/></g>
<g id="dg-labels" font-family="sans-serif" font-size="15" fill="#0F1B3D">
<text data-for="nucleus" x="450" y="66" text-anchor="middle">Nucleus</text>
<text data-for="centrioles" x="150" y="154" text-anchor="end">Centrioles</text>
<text data-for="nucleolus" x="150" y="239" text-anchor="end">Nucleolus</text>
<text data-for="smooth-er" x="150" y="298" text-anchor="end">Smooth endoplasmic<tspan x="150" dy="17">reticulum</tspan></text>
<text data-for="ribosome" x="150" y="372" text-anchor="end">Ribosomes</text>
<text data-for="mito-1" x="150" y="436" text-anchor="end">Mitochondrion</text>
<text data-for="cytoplasm" x="150" y="528" text-anchor="end">Cytoplasm</text>
<text data-for="membrane" x="735" y="124">Cell membrane</text>
<text data-for="golgi" x="735" y="176">Golgi apparatus</text>
<text data-for="rough-er" x="735" y="320">Rough endoplasmic<tspan x="735" dy="17">reticulum</tspan></text>
<text data-for="mito-2" x="735" y="444">Mitochondrion</text>
<text data-for="lysosome" x="735" y="510">Lysosome</text>
</g>
</g>
</svg>`,
  },
  {
    id: "churn",
    title: "Churn model pipeline",
    note: "Flowchart for a data science project",
    code: `flowchart LR
  A["CSV from S3"] --> B["Clean with pandas"]
  B --> C["Feature engineering"]
  C --> D["Train XGBoost"]
  D --> E["Explain with SHAP"]
  D --> F["Evaluate on holdout"]
  E --> G["Business dashboard"]
  F --> G`,
  },
  {
    id: "oauth",
    title: "OAuth login",
    note: "Sequence diagram",
    code: `sequenceDiagram
  participant U as User
  participant A as App
  participant S as Auth server
  participant P as API
  U->>A: Click log in
  A->>S: Redirect with client id
  S->>U: Ask for consent
  U->>S: Approve
  S->>A: Authorization code
  A->>S: Exchange code for token
  S-->>A: Access token
  A->>P: Request with token
  P-->>A: Data`,
  },
  {
    id: "shop",
    title: "Online shop data model",
    note: "Entity relationship diagram",
    code: `erDiagram
  CUSTOMER ||--o{ ORDER : places
  ORDER ||--|{ ORDER_ITEM : contains
  PRODUCT ||--o{ ORDER_ITEM : "appears in"
  CUSTOMER {
    int customer_id PK
    string name
    string email
  }
  ORDER {
    int order_id PK
    int customer_id FK
    date ordered_at
  }
  ORDER_ITEM {
    int order_id FK
    int product_id FK
    int quantity
  }
  PRODUCT {
    int product_id PK
    string title
    float price
  }`,
  },
  {
    id: "rag",
    title: "RAG pipeline",
    note: "Ingest and answer paths",
    code: `flowchart LR
  subgraph Ingest
    D["PDF documents"] --> C["Chunk text"] --> E["Embed chunks"] --> V[("Vector store")]
  end
  subgraph Answer
    Q["User question"] --> QE["Embed question"] --> R["Retrieve top chunks"]
    R --> L["LLM writes answer"] --> O["Answer with citations"]
  end
  V --> R`,
  },
  {
    id: "ticket",
    title: "Support ticket states",
    note: "State machine",
    code: `stateDiagram-v2
  [*] --> Open
  Open --> InProgress: Agent picks up
  InProgress --> WaitingOnCustomer: Needs info
  WaitingOnCustomer --> InProgress: Customer replies
  InProgress --> Resolved: Fix confirmed
  Resolved --> Reopened: Issue returns
  Reopened --> InProgress
  Resolved --> [*]`,
  },
];
