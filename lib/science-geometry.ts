/** A closed SVG ring, including an empty center when isolated. */
export function ringPath(cx: number, cy: number, outerX: number, outerY: number, innerX: number, innerY: number): string {
  const ellipse = (rx: number, ry: number) => `M ${cx - rx} ${cy} a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
  return `${ellipse(outerX, outerY)} ${ellipse(innerX, innerY)}`;
}
