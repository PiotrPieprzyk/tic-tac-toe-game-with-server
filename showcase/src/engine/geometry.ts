// Edge geometry, as in the design files: orthogonal polylines with rounded corners and a filled
// arrowhead at the end.
export type Pt = [number, number];

function clean(pts: Pt[]): Pt[] {
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    const q = out[out.length - 1];
    if (p[0] !== q[0] || p[1] !== q[1]) out.push(p);
  }
  return out;
}

/** SVG path through `raw`, each corner rounded with radius `r` (less on short segments). */
export function pathD(raw: Pt[], r: number): string {
  const pts = clean(raw);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [p0, p1, p2] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    if (rr <= 0) {
      d += ` L${p1[0]},${p1[1]}`;
      continue;
    }
    const ax = p1[0] - ((p1[0] - p0[0]) / l1) * rr;
    const ay = p1[1] - ((p1[1] - p0[1]) / l1) * rr;
    const bx = p1[0] + ((p2[0] - p1[0]) / l2) * rr;
    const by = p1[1] + ((p2[1] - p1[1]) / l2) * rr;
    d += ` L${ax},${ay} Q${p1[0]},${p1[1]} ${bx},${by}`;
  }
  const q = pts[pts.length - 1];
  return `${d} L${q[0]},${q[1]}`;
}

/** A closed arrowhead of length `s` at the last point of `raw`. */
export function arrowD(raw: Pt[], s: number): string {
  const pts = clean(raw);
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / l;
  const uy = (b[1] - a[1]) / l;
  const bx = b[0] - ux * s;
  const by = b[1] - uy * s;
  const h = s * 0.42;
  return `M${bx - uy * h},${by + ux * h} L${b[0]},${b[1]} L${bx + uy * h},${by - ux * h} Z`;
}

/** Edge labels are anchored left, centre or right of their point. */
export function alignTransform(al?: string): string | undefined {
  return al === "c" ? "translateX(-50%)" : al === "r" ? "translateX(-100%)" : undefined;
}
