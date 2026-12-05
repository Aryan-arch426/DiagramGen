export type SciencePart = { id: string; name: string; description: string; color: string; x: number; y: number };
export type ScienceTopic = { id: string; subject: string; title: string; grades: string; objective: string; source: string; note: string; parts: SciencePart[] };

export const SCIENCE_TOPICS: ScienceTopic[] = [
  { id: "cell", subject: "Biology", title: "Animal cell", grades: "Middle and secondary school", objective: "Identify the membrane, cytoplasm and nucleus.", source: "https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells", note: "Simplified schematic; shapes and sizes vary among real cells.", parts: [
    { id: "membrane", name: "Cell membrane", description: "The boundary controls movement of substances into and out of the cell.", color: "#df9189", x: 140, y: 190 },
    { id: "cytoplasm", name: "Cytoplasm", description: "The material between the cell membrane and nucleus contains cell structures.", color: "#f9dacd", x: 280, y: 230 },
    { id: "nucleus", name: "Nucleus", description: "The nucleus contains most of the cell's DNA.", color: "#9baef0", x: 400, y: 180 },
  ] },
  { id: "circuit", subject: "Physics", title: "Simple circuit", grades: "Middle and secondary school", objective: "Identify the parts of a closed circuit.", source: "https://openstax.org/books/college-physics-2e/pages/20-2-ohms-law-resistance-and-simple-circuits", note: "Schematic representation; not an assembly guide.", parts: [
    { id: "battery", name: "Battery", description: "A battery supplies a potential difference to the circuit.", color: "#e69372", x: 160, y: 190 },
    { id: "wire", name: "Conducting wire", description: "Conductors connect the components in a closed path.", color: "#82a7c4", x: 300, y: 190 },
    { id: "resistor", name: "Resistor", description: "A resistor opposes electric current and transfers energy to its surroundings.", color: "#efc66c", x: 440, y: 190 },
  ] },
  { id: "atom", subject: "Chemistry", title: "Atomic structure", grades: "Middle and secondary school", objective: "Identify the nucleus and electrons in a simplified model.", source: "https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism", note: "Conceptual model, not to scale; electrons do not follow fixed planetary paths.", parts: [
    { id: "proton", name: "Proton", description: "A proton has positive charge and is found in the nucleus.", color: "#ed8277", x: 280, y: 180 },
    { id: "neutron", name: "Neutron", description: "A neutron has no electric charge and is found in the nucleus.", color: "#ad9acb", x: 330, y: 180 },
    { id: "electron", name: "Electron", description: "An electron has negative charge and occupies an atomic orbital.", color: "#6aaee5", x: 430, y: 130 },
  ] },
  { id: "earth", subject: "Earth and space science", title: "Layers of Earth", grades: "Middle and secondary school", objective: "Identify Earth's four principal layers.", source: "https://science.nasa.gov/earth/facts/", note: "Simplified cutaway; layer thicknesses are not to scale.", parts: [
    { id: "crust", name: "Crust", description: "Earth's thin outermost rocky layer.", color: "#77a786", x: 150, y: 190 },
    { id: "mantle", name: "Mantle", description: "The thick layer of hot rock between the crust and the core.", color: "#e7a45c", x: 260, y: 190 },
    { id: "outer-core", name: "Outer core", description: "A liquid iron-and-nickel layer surrounding the inner core.", color: "#dc7051", x: 370, y: 190 },
    { id: "inner-core", name: "Inner core", description: "A solid central region made mostly of iron and nickel.", color: "#f2cc70", x: 480, y: 190 },
  ] },
];
