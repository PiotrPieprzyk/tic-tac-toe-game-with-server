"use client";

import { alignTransform, arrowD, pathD, type Pt } from "@/engine/geometry";
import type { EdgeLabel, Lane, Layout } from "@/engine/types";
import type { Bind } from "@/engine/use-focus";

export type NodeVM = { id: string; label: string; kind: string; x: number; y: number; w: number; h: number; cls: string; badge?: string; marks?: string[] };
export type GroupVM = { id: string; label: string; kind?: string; x: number; y: number; w: number; h: number; lx: number; ly: number; cls: string; interactive: boolean };
export type EdgeVM = { id: string; d: string; a: string; a2: string; cls: string; lit: boolean };
export type LabelVM = { key: string; t: string; x: number; y: number; tf?: string; cls: string };

export type CanvasModel = {
  W: number;
  H: number;
  nodes: NodeVM[];
  groups: GroupVM[];
  edges: EdgeVM[];
  labels: LabelVM[];
  lanes: Lane[];
  /** Filled dot where a state machine starts. */
  start?: Pt;
};

/** Edge view models in paint order: lit edges last, so they draw over the dimmed ones. */
export function edgeVMs(
  edges: { id: string; style?: string }[],
  L: Layout,
  ecls: (id: string) => string,
  isLit: (id: string) => boolean,
): EdgeVM[] {
  return edges
    .filter((e) => L.edges[e.id])
    .map((e) => {
      const pts = L.edges[e.id];
      return {
        id: e.id,
        d: pathD(pts, L.r),
        a: e.style === "attach" ? "" : arrowD(pts, L.ar),
        a2: e.style === "two" ? arrowD(pts.slice().reverse(), L.ar) : "",
        cls: `${ecls(e.id)} s-${e.style || "n"}`,
        lit: isLit(e.id),
      };
    })
    .sort((a, b) => Number(a.lit) - Number(b.lit));
}

export function labelVMs(labels: EdgeLabel[] | undefined, ecls: (edgeId: string) => string): LabelVM[] {
  return (labels || []).map((l, i) => ({
    key: `${l.e}-${i}`,
    t: l.t,
    x: l.x,
    y: l.y,
    tf: alignTransform(l.al),
    cls: `${l.em ? "em " : ""}${ecls(l.e)}`,
  }));
}

/**
 * One diagram drawn in absolute pixels, as in the design: lanes and groups at the back, edges in
 * one SVG, then edge labels, group labels and nodes (the only focusable parts).
 */
export function Canvas({ model, bind, small, children }: { model: CanvasModel; bind: Bind; small?: boolean; children?: React.ReactNode }) {
  const { W, H } = model;
  return (
    <div className={`canvas${small ? " small" : ""}`} style={{ width: W, height: H }}>
      {model.lanes.map((b) => (
        <div key={b.t}>
          <div className="lane" style={{ left: b.x, top: b.y, width: b.w, height: b.h }} />
          <div className="lanel" style={{ left: b.x, top: b.y + 10 }}>
            {b.t}
          </div>
        </div>
      ))}
      {model.groups.map((g) => (
        <div key={g.id} className={`grp k-${g.kind || "plain"} ${g.cls}`} style={{ left: g.x, top: g.y, width: g.w, height: g.h }} />
      ))}
      {children}
      <svg className="layer" aria-hidden="true" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {model.edges.map((e) => (
          <g key={e.id} className={`edge ${e.cls}`}>
            <path className="halo" d={e.d} />
            <path className="ln" d={e.d} />
            {e.a && <path className="ah" d={e.a} />}
            {e.a2 && <path className="ah" d={e.a2} />}
          </g>
        ))}
        {model.start && <circle cx={model.start[0]} cy={model.start[1]} r={4} fill="var(--color-ink)" />}
      </svg>
      {model.labels.map((l) => (
        <div key={l.key} className={`elab ${l.cls}`} style={{ left: l.x, top: l.y, transform: l.tf }}>
          {l.t}
        </div>
      ))}
      {model.groups
        .filter((g) => g.interactive)
        .map((g) => (
          <button key={g.id} type="button" className={`glab ${g.cls}`} style={{ left: g.lx, top: g.ly }} {...bind(g.id)}>
            <span>{g.label}</span>
          </button>
        ))}
      {model.nodes.map((n) => (
        <button
          key={n.id}
          type="button"
          className={`node k-${n.kind} ${n.cls}`}
          style={{ left: n.x, top: n.y, width: n.w, height: n.h }}
          {...bind(n.id)}
        >
          {n.label}
          {n.badge && <span className="bd">{n.badge}</span>}
          {n.marks && n.marks.length > 0 && (
            <span className="mk" aria-label={`What if scenarios ${n.marks.join(", ")}`}>
              {n.marks.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
