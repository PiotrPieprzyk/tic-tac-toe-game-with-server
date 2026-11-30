// The shop's case page draws its diagrams in design files and extracts the layouts. This page has no
// design files: each section's data module places its boxes here, in px, and routes edges with the
// helpers below. The result has the same shape (Layout) as the shop's extracted JSON.
import type { Pt } from "@/engine/geometry";
import type { EdgeLabel, Lane, Layout } from "@/engine/types";

export type Box = number[]; // [x, y, w, h?]
export type Route = Pt[] | ((box: (id: string) => Box, nh: number) => Pt[]);

type Spec = {
  W: number;
  H: number;
  mobile?: boolean;
  nodes: Record<string, Box>;
  groups?: Record<string, number[]>;
  edges: Record<string, Route>;
  labels?: EdgeLabel[];
  lanes?: Lane[];
};

export function layout(s: Spec): Layout {
  const nh = s.mobile ? 40 : 44;
  const box = (id: string): Box => {
    const b = s.nodes[id] ?? s.groups?.[id];
    if (!b) throw new Error(`layout: no box "${id}"`);
    return [b[0], b[1], b[2], b[3] ?? nh];
  };
  const edges: Record<string, Pt[]> = {};
  for (const [id, r] of Object.entries(s.edges)) edges[id] = typeof r === "function" ? r(box, nh) : r;
  return { W: s.W, H: s.H, nh, r: 6, ar: s.mobile ? 6 : 7, nodes: s.nodes, groups: s.groups, edges, labels: s.labels, lanes: s.lanes };
}

const cx = (b: Box) => b[0] + b[2] / 2;
const cy = (b: Box) => b[1] + b[3] / 2;

/** Side to side: leaves `a` level with its centre (+ da), enters `b` level with its centre (+ db), one bend half way. */
export const h =
  (a: string, b: string, da = 0, db = 0): Route =>
  (box) => {
    const A = box(a);
    const B = box(b);
    const right = cx(B) > cx(A);
    const x1 = right ? A[0] + A[2] : A[0];
    const x2 = right ? B[0] : B[0] + B[2];
    const y1 = cy(A) + da;
    const y2 = cy(B) + db;
    if (y1 === y2) return [[x1, y1], [x2, y2]];
    const xm = Math.round((x1 + x2) / 2);
    return [[x1, y1], [xm, y1], [xm, y2], [x2, y2]];
  };

/** Top to bottom (or up): leaves `a` at its centre (+ da), enters `b` at its centre (+ db), one bend half way. */
export const v =
  (a: string, b: string, da = 0, db = 0): Route =>
  (box) => {
    const A = box(a);
    const B = box(b);
    const down = cy(B) > cy(A);
    const y1 = down ? A[1] + A[3] : A[1];
    const y2 = down ? B[1] : B[1] + B[3];
    const x1 = cx(A) + da;
    const x2 = cx(B) + db;
    if (x1 === x2) return [[x1, y1], [x2, y2]];
    const ym = Math.round((y1 + y2) / 2);
    return [[x1, y1], [x1, ym], [x2, ym], [x2, y2]];
  };

/** Leaves `a` sideways, turns once and enters `b` from above or below (at its centre + db). */
export const hv =
  (a: string, b: string, da = 0, db = 0): Route =>
  (box) => {
    const A = box(a);
    const B = box(b);
    const x2 = cx(B) + db;
    const x1 = x2 > cx(A) ? A[0] + A[2] : A[0];
    const y1 = cy(A) + da;
    const y2 = cy(B) > y1 ? B[1] : B[1] + B[3];
    return [[x1, y1], [x2, y1], [x2, y2]];
  };

/** Leaves `a` from above or below (at its centre + da), turns once and enters `b` sideways. */
export const vh =
  (a: string, b: string, da = 0, db = 0): Route =>
  (box) => {
    const A = box(a);
    const B = box(b);
    const x1 = cx(A) + da;
    const y2 = cy(B) + db;
    const y1 = y2 > cy(A) ? A[1] + A[3] : A[1];
    const x2 = cx(B) > x1 ? B[0] : B[0] + B[2];
    return [[x1, y1], [x1, y2], [x2, y2]];
  };
