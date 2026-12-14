import heartIllustration from "./heart-illustration.json";
import { ringPath } from "./science-geometry";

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
<text data-for="smooth-er" x="150" y="298" text-anchor="end">Smooth endoplasmic <tspan x="150" dy="17">reticulum</tspan></text>
<text data-for="ribosome" x="150" y="372" text-anchor="end">Ribosomes</text>
<text data-for="mito-1" x="150" y="436" text-anchor="end">Mitochondrion</text>
<text data-for="cytoplasm" x="150" y="528" text-anchor="end">Cytoplasm</text>
<text data-for="membrane" x="735" y="124">Cell membrane</text>
<text data-for="golgi" x="735" y="176">Golgi apparatus</text>
<text data-for="rough-er" x="735" y="320">Rough endoplasmic <tspan x="735" dy="17">reticulum</tspan></text>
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
    id: "body",
    title: "Human body: major organs",
    note: "Illustration with organs in position",
    code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 620">
<text x="500" y="30" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#0F1B3D">Human body: major organs</text>
<path data-part="body" data-anchor="372,178" d="M 477 112 L 477 140 C 432 146 388 154 372 178 L 350 305 C 346 320 372 322 378 306 L 392 218 L 410 300 L 406 455 L 414 590 C 415 602 457 602 458 590 L 489 470 L 511 470 L 542 590 C 543 602 585 602 586 590 L 594 455 L 590 300 L 608 218 L 622 306 C 628 322 654 320 650 305 L 628 178 C 612 154 568 146 523 140 L 523 112 Z" fill="#FDEBDD" stroke="#0F1B3D" stroke-width="4" stroke-linejoin="round"/>
<circle cx="500" cy="88" r="32" fill="#FDEBDD" stroke="#0F1B3D" stroke-width="4"/>
<ellipse data-part="brain" cx="500" cy="84" rx="25" ry="20" fill="#F6B8C8" stroke="#0F1B3D" stroke-width="2.5"/>
<path data-part="trachea" d="M 500 116 L 500 175 M 500 175 L 482 192 M 500 175 L 518 192" fill="none" stroke="#9DB7D5" stroke-width="9" stroke-linecap="round"/>
<path data-part="lung-1" d="M 470 165 C 438 160 414 184 412 232 C 411 266 430 290 456 290 C 465 290 468 276 468 252 Z" fill="#BFD7EA" stroke="#0F1B3D" stroke-width="2.5"/>
<path data-part="lung-2" d="M 530 165 C 562 160 586 184 588 232 C 589 266 570 290 544 290 C 535 290 532 276 532 252 Z" fill="#BFD7EA" stroke="#0F1B3D" stroke-width="2.5"/>
<path data-part="heart" d="M 500 244 C 485 232 468 246 474 266 C 478 280 492 290 500 298 C 510 290 524 280 528 266 C 534 246 516 232 500 244 Z" fill="#F08080" stroke="#0F1B3D" stroke-width="2.5"/>
<path data-part="liver" d="M 424 312 C 424 298 456 300 494 306 C 512 310 514 326 504 340 C 488 362 452 364 434 350 C 424 342 422 326 424 312 Z" fill="#C98B5E" stroke="#0F1B3D" stroke-width="2.5"/>
<path data-part="stomach" d="M 524 314 C 548 306 576 318 580 340 C 584 366 552 376 534 362 C 522 354 530 338 524 328 Z" fill="#F2B84B" stroke="#0F1B3D" stroke-width="2.5"/>
<path data-part="kidney-1" d="M 440 372 C 424 374 420 400 432 414 C 440 422 452 416 452 406 C 446 400 448 394 452 388 C 454 378 448 370 440 372 Z" fill="#B0615B" stroke="#0F1B3D" stroke-width="2.5"/>
<path data-part="kidney-2" d="M 560 372 C 576 374 580 400 568 414 C 560 422 548 416 548 406 C 554 400 552 394 548 388 C 546 378 552 370 560 372 Z" fill="#B0615B" stroke="#0F1B3D" stroke-width="2.5"/>
<path data-part="intestines" d="M 468 382 C 520 372 536 394 500 402 C 464 410 464 426 506 430 C 540 434 538 444 480 446" fill="none" stroke="#E7A76B" stroke-width="16" stroke-linecap="round"/>
<g id="dg-labels" font-family="sans-serif" font-size="15" fill="#0F1B3D">
<text data-for="brain" x="300" y="84" text-anchor="end">Brain</text>
<text data-for="trachea" x="300" y="148" text-anchor="end">Trachea</text>
<text data-for="lung-1" x="300" y="215" text-anchor="end">Lung</text>
<text data-for="liver" x="300" y="335" text-anchor="end">Liver</text>
<text data-for="kidney-1" x="300" y="405" text-anchor="end">Kidney</text>
<text data-for="lung-2" x="700" y="205">Lung</text>
<text data-for="heart" x="700" y="268">Heart</text>
<text data-for="stomach" x="700" y="338">Stomach</text>
<text data-for="kidney-2" x="700" y="405">Kidney</text>
<text data-for="intestines" x="700" y="450">Intestines</text>
</g>
</svg>`,
  },
  {
    id: "heart",
    title: "Human heart",
    note: "Detailed cutaway with chambers, valves and vessels",
    code: heartIllustration,
  },
  {
    id: "simple-circuit",
    title: "Simple electric circuit",
    note: "Move the battery, wire and resistor",
    code: `<svg data-source="openstax-circuit" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540">
<text x="400" y="45" text-anchor="middle" font-family="sans-serif" font-size="25" font-weight="bold" fill="#172340">Simple electric circuit</text>
<g data-part="wire"><path d="M 240 260 V 185 H 560 V 400 H 240 V 320" fill="none" stroke="#32455e" stroke-width="9"/></g>
<g data-part="battery"><rect x="212" y="258" width="56" height="64" fill="#edf1f5"/><path d="M 205 276 H 275 M 220 302 H 260" stroke="#172340" stroke-width="6"/><text x="205" y="267" font-family="sans-serif" font-size="16" fill="#172340">+</text></g>
<g data-part="resistor"><rect x="345" y="165" width="110" height="40" rx="4" fill="#f3c769" stroke="#172340" stroke-width="3"/><path d="M 375 165 V 205 M 405 165 V 205 M 435 165 V 205" stroke="#9b6125" stroke-width="5"/></g>
<g id="dg-labels" font-family="sans-serif" font-size="17" fill="#172340"><text data-for="battery" x="160" y="300" text-anchor="end">Battery</text><text data-for="resistor" x="400" y="110" text-anchor="middle">Resistor</text><text data-for="wire" x="650" y="360">Wire</text></g>
<text x="400" y="500" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#172340">Original schematic · science reference: OpenStax College Physics 2e, 20.2</text></svg>`,
  },
  {
    id: "earth-layers",
    title: "Layers of Earth",
    note: "Move the crust, mantle and core",
    code: `<svg data-source="nasa-earth" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540">
<text x="400" y="42" text-anchor="middle" font-family="sans-serif" font-size="25" font-weight="bold" fill="#172340">Layers of Earth</text>
<text x="400" y="70" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#172340">Schematic · layer thicknesses not to scale</text>
<path data-part="crust" d="${ringPath(400,270,175,175,160,160)}" fill-rule="evenodd" fill="#77a786" stroke="#172340" stroke-width="2"/>
<path data-part="mantle" d="${ringPath(400,270,160,160,100,100)}" fill-rule="evenodd" fill="#e7a45c" stroke="#172340" stroke-width="2"/>
<path data-part="outer-core" d="${ringPath(400,270,100,100,48,48)}" fill-rule="evenodd" fill="#dc7051" stroke="#172340" stroke-width="2"/>
<circle data-part="inner-core" cx="400" cy="270" r="48" fill="#f2cc70" stroke="#172340" stroke-width="2"/>
<g id="dg-labels" font-family="sans-serif" font-size="17" fill="#172340"><text data-for="crust" x="145" y="155">Crust</text><text data-for="mantle" x="115" y="290">Mantle</text><text data-for="outer-core" x="615" y="210">Outer core</text><text data-for="inner-core" x="615" y="320">Inner core</text></g>
<text x="400" y="510" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#172340">Original schematic · science reference: NASA Earth Facts</text></svg>`,
  },
  {
    id: "water",
    title: "Water molecule",
    note: "PubChem molecular structure with movable atoms",
    code: `<svg data-source="pubchem-water" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540">
<text x="400" y="52" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="bold" fill="#172340">Water molecule (H₂O)</text>
<text x="400" y="82" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#172340">Schematic based on PubChem CID 962 · not to scale</text>
<g id="dg-labels" font-family="sans-serif" font-size="17" fill="#172340">
<path d="M 400 240 L 270 340 M 400 240 L 530 340" stroke="#697a92" stroke-width="16" stroke-linecap="round"/>
<text data-for="oxygen" x="400" y="135" text-anchor="middle">Oxygen atom</text>
<text data-for="hydrogen-1" x="155" y="410" text-anchor="middle">Hydrogen atom</text>
<text data-for="hydrogen-2" x="645" y="410" text-anchor="middle">Hydrogen atom</text>
</g>
<g data-part="oxygen"><circle cx="400" cy="240" r="68" fill="#e77770" stroke="#172340" stroke-width="3"/><text x="400" y="250" text-anchor="middle" font-family="sans-serif" font-size="30" font-weight="bold" fill="#172340">O</text></g>
<g data-part="hydrogen-1"><circle cx="270" cy="340" r="40" fill="#e6eff9" stroke="#172340" stroke-width="3"/><text x="270" y="350" text-anchor="middle" font-family="sans-serif" font-size="26" font-weight="bold" fill="#172340">H</text></g>
<g data-part="hydrogen-2"><circle cx="530" cy="340" r="40" fill="#e6eff9" stroke="#172340" stroke-width="3"/><text x="530" y="350" text-anchor="middle" font-family="sans-serif" font-size="26" font-weight="bold" fill="#172340">H</text></g>
<text x="400" y="500" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#172340">Structure source: PubChem CID 962 · pubchem.ncbi.nlm.nih.gov/compound/962</text>
</svg>`,
  },
  {
    id: "plant",
    title: "Plant cell",
    note: "Wall, vacuole and chloroplasts",
    code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 620">
<text x="500" y="30" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#0F1B3D">Plant cell</text>
<rect data-part="cell-wall" x="250" y="100" width="500" height="430" rx="36" fill="#E4F2D9" stroke="#3C7A3A" stroke-width="8"/>
<rect data-part="membrane" x="268" y="118" width="464" height="394" rx="28" fill="#F3FAEC" stroke="#7DB36B" stroke-width="3"/>
<rect data-part="vacuole" x="380" y="190" width="240" height="250" rx="60" fill="#CFE8F7" stroke="#5B9BD5" stroke-width="3"/>
<circle data-part="nucleus" cx="330" cy="250" r="42" fill="#DDE6FF" stroke="#0F1B3D" stroke-width="3"/>
<circle data-part="nucleolus" cx="322" cy="244" r="14" fill="#9FB5FF" stroke="#0F1B3D" stroke-width="2"/>
<g data-part="chloroplast-1"><ellipse cx="320" cy="400" rx="38" ry="22" fill="#7BC47F" stroke="#0F1B3D" stroke-width="2.5"/><ellipse cx="320" cy="400" rx="24" ry="10" fill="#4FA05A"/></g>
<g data-part="chloroplast-2"><ellipse cx="680" cy="230" rx="38" ry="22" fill="#7BC47F" stroke="#0F1B3D" stroke-width="2.5"/><ellipse cx="680" cy="230" rx="24" ry="10" fill="#4FA05A"/></g>
<g><ellipse cx="690" cy="400" rx="38" ry="22" fill="#7BC47F" stroke="#0F1B3D" stroke-width="2.5"/><ellipse cx="690" cy="400" rx="24" ry="10" fill="#4FA05A"/></g>
<g data-part="mitochondrion" transform="translate(325 335) rotate(-12)"><ellipse rx="34" ry="18" fill="#FFD9A8" stroke="#0F1B3D" stroke-width="2.5"/><path d="M -22 0 q 6 -10 11 0 t 11 0 t 11 0" fill="none" stroke="#E08A3C" stroke-width="2"/></g>
<g data-part="golgi" fill="none" stroke="#F2B84B" stroke-width="6" stroke-linecap="round"><path d="M 440 150 q 60 -18 120 0"/><path d="M 446 162 q 54 -16 108 0"/><path d="M 452 174 q 48 -14 96 0"/></g>
<g id="dg-labels" font-family="sans-serif" font-size="16" fill="#0F1B3D">
<text data-for="cell-wall" x="200" y="110" text-anchor="end">Cell wall</text>
<text data-for="membrane" x="200" y="160" text-anchor="end">Cell membrane</text>
<text data-for="nucleus" x="200" y="250" text-anchor="end">Nucleus</text>
<text data-for="nucleolus" x="200" y="290" text-anchor="end">Nucleolus</text>
<text data-for="mitochondrion" x="200" y="340" text-anchor="end">Mitochondrion</text>
<text data-for="chloroplast-1" x="200" y="410" text-anchor="end">Chloroplast</text>
<text data-for="golgi" x="800" y="160">Golgi apparatus</text>
<text data-for="chloroplast-2" x="800" y="235">Chloroplast</text>
<text data-for="vacuole" x="800" y="320">Large central vacuole</text>
</g>
</svg>`,
  },
  {
    id: "eye",
    title: "Human eye",
    note: "Cross-section from the side",
    code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 620">
<text x="500" y="30" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#0F1B3D">Human eye</text>
<circle data-part="sclera" cx="500" cy="330" r="175" fill="#FBEFE3" stroke="#0F1B3D" stroke-width="5"/>
<circle data-part="vitreous" cx="505" cy="330" r="140" fill="#E6F4FA" stroke="#9BC8DD" stroke-width="2"/>
<path data-part="retina" d="M 603 207 A 160 160 0 0 1 603 453" fill="none" stroke="#E8A0A0" stroke-width="14"/>
<ellipse data-part="lens" cx="355" cy="330" rx="24" ry="50" fill="#D6EAF8" stroke="#0F1B3D" stroke-width="3"/>
<rect data-part="iris" x="328" y="232" width="20" height="52" rx="8" fill="#6BA5D8" stroke="#0F1B3D" stroke-width="2.5"/>
<rect x="328" y="376" width="20" height="52" rx="8" fill="#6BA5D8" stroke="#0F1B3D" stroke-width="2.5"/>
<path data-part="cornea" d="M 318 235 C 250 268 250 392 318 425" fill="none" stroke="#A9D6E5" stroke-width="12"/>
<path data-part="optic-nerve" d="M 672 345 L 790 345" fill="none" stroke="#F2D17A" stroke-width="34"/>
<g id="dg-labels" font-family="sans-serif" font-size="16" fill="#0F1B3D">
<text data-for="cornea" x="200" y="330" text-anchor="end">Cornea</text>
<text data-for="iris" x="200" y="250" text-anchor="end">Iris</text>
<text data-for="lens" x="200" y="400" text-anchor="end">Lens</text>
<text data-for="sclera" x="800" y="160">Sclera</text>
<text data-for="vitreous" x="800" y="250">Vitreous humor</text>
<text data-for="retina" x="800" y="420">Retina</text>
<text data-for="optic-nerve" x="800" y="340">Optic nerve</text>
</g>
</svg>`,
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
