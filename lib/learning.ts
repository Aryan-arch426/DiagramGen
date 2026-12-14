export type LearningShape = { type: "ellipse" | "rect" | "path"; x: number; y: number; width: number; height: number; color: string; d?: string };
export type LearningPart = { id: string; name: string; explanation: string; shapes: LearningShape[] };
export type LearningDiagram = { type: "schematic"; title: string; explanation: string; parts: LearningPart[]; relationships: { from: string; to: string; description: string }[] };

function validText(value: unknown, max: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}

export function validateLearningDiagram(value: unknown): LearningDiagram {
  if (!value || typeof value !== "object") throw new Error("Diagram must be an object.");
  const diagram = value as Record<string, unknown>;
  if (!validText(diagram.title, 120) || !validText(diagram.explanation, 1000) || !Array.isArray(diagram.parts) || diagram.parts.length < 1 || diagram.parts.length > 12 || !Array.isArray(diagram.relationships) || diagram.relationships.length > 24) throw new Error("Invalid diagram information.");
  const ids = new Set<string>();
  const parts = diagram.parts.map((item): LearningPart => {
    if (!item || typeof item !== "object") throw new Error("Invalid part.");
    const part = item as Record<string, unknown>;
    if (!validText(part.id, 40) || !/^[a-z][a-z0-9-]*$/.test(part.id) || ids.has(part.id) || !validText(part.name, 100) || !validText(part.explanation, 600) || !Array.isArray(part.shapes) || part.shapes.length < 1 || part.shapes.length > 12) throw new Error("Invalid part information.");
    ids.add(part.id);
    const shapes = part.shapes.map((item): LearningShape => {
      if (!item || typeof item !== "object") throw new Error("Invalid shape.");
      const shape = item as Record<string, unknown>;
      if ((shape.type !== "ellipse" && shape.type !== "rect" && shape.type !== "path") || ![shape.x, shape.y, shape.width, shape.height].every((n) => typeof n === "number" && Number.isFinite(n)) || typeof shape.x !== "number" || typeof shape.y !== "number" || typeof shape.width !== "number" || typeof shape.height !== "number" || shape.x < 0 || shape.y < 0 || shape.width <= 0 || shape.height <= 0 || shape.x + shape.width > 800 || shape.y + shape.height > 500 || typeof shape.color !== "string" || !/^#[0-9a-f]{6}$/i.test(shape.color)) throw new Error("Invalid shape geometry.");
      if (shape.type === "path" && (typeof shape.d !== "string" || shape.d.length > 2500 || !/^[Mm][MmZzLlHhVvCcSsQqTtAa0-9eE+.,\s-]*$/.test(shape.d))) throw new Error("Invalid path data.");
      return { type: shape.type, x: shape.x, y: shape.y, width: shape.width, height: shape.height, color: shape.color, ...(shape.type === "path" ? { d: shape.d as string } : {}) };
    });
    return { id: part.id, name: part.name, explanation: part.explanation, shapes };
  });
  const relationships = diagram.relationships.map((item) => {
    if (!item || typeof item !== "object") throw new Error("Invalid relationship.");
    const relationship = item as Record<string, unknown>;
    if (typeof relationship.from !== "string" || typeof relationship.to !== "string" || !ids.has(relationship.from) || !ids.has(relationship.to) || !validText(relationship.description, 300)) throw new Error("Invalid relationship references.");
    return { from: relationship.from, to: relationship.to, description: relationship.description };
  });
  return { type: "schematic", title: diagram.title, explanation: diagram.explanation, parts, relationships };
}
