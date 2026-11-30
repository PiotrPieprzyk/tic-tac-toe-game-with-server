// The highlight rules shared by the graph sections (Overview, Architecture, Infrastructure,
// Performance, Security, CI/CD), ported from the design files' renderer:
// - a node lights itself, its edges and the nodes at their other ends, and its group;
// - a group or a filter chip lights its members and the edges between them;
// - HL[id] adds extra items and edges to light for that id;
// - BADFOCUS ids show the "bad" edges while in focus, and so does a toggle with showBad (unused: the diagram shows only allowed edges).
import { edgeVMs, labelVMs, type CanvasModel } from "@/components/Canvas";
import type { CardModel, CostData, GraphData, Item, Layout } from "./types";

export type ChipVM = { id: string; label: string; cls: string; badge?: string };
export type GraphView = {
  canvas: CanvasModel;
  lists: { title: string; note: string; items: ChipVM[] }[];
  card: CardModel | null;
};

const uniq = <T,>(a: T[]) => a.filter((v, i) => a.indexOf(v) === i);

export function buildGraph(
  D: GraphData,
  L: Layout,
  f: string | null,
  toggleOn: boolean,
  cost?: { data: CostData; scenario: number },
): GraphView {
  const T = D.TOGGLE;
  const find = (id: string): Item | undefined => D.NODES.find((n) => n.id === id) || D.GROUPS.find((n) => n.id === id) || D.FILTERS.find((n) => n.id === id);
  const lab = (id: string) => find(id)?.label ?? id;

  const badOn = (toggleOn && !!T?.showBad) || (!!f && D.BADFOCUS.includes(f));
  const vis = D.EDGES.filter((e) => e.style !== "bad" || badOn);
  const lit = new Set<string>();
  const litE = new Set<string>();

  const node = f ? D.NODES.find((n) => n.id === f) : undefined;
  const group = f && !node ? D.GROUPS.find((g) => g.id === f) : undefined;
  const filter = f && !node && !group ? D.FILTERS.find((g) => g.id === f) : undefined;
  const item: Item | undefined = node || group || filter;

  if (f && node) {
    lit.add(f);
    vis.forEach((e) => {
      if (e.from.includes(f) || e.to.includes(f)) {
        litE.add(e.id);
        e.from.concat(e.to).forEach((x) => lit.add(x));
      }
    });
    D.GROUPS.forEach((g) => g.members.includes(f) && lit.add(g.id));
  } else if (f && (group || filter)) {
    const ids = group ? group.members : filter!.ids;
    lit.add(f);
    ids.forEach((x) => lit.add(x));
    vis.forEach((e) => {
      if (e.from.some((x) => ids.includes(x)) && e.to.some((x) => ids.includes(x))) litE.add(e.id);
    });
  }
  if (f) (D.HL[f] || []).forEach((x) => (lit.add(x), litE.add(x)));

  const cls = (id: string) => (!f ? "" : id === f ? "is-focus" : lit.has(id) ? "is-lit" : "is-dim");
  const ecls = (id: string) => (!f ? "" : litE.has(id) ? "is-lit" : "is-dim");
  const sc = cost ? cost.data.SCEN[cost.scenario] : undefined;
  const badge = (id: string) => {
    if (!toggleOn) return undefined;
    if (cost && sc) return sc.badges[id] || cost.data.BASE_BADGES[id] || undefined;
    return T?.badges?.[id] || undefined;
  };

  const canvas: CanvasModel = {
    W: L.W,
    H: L.H,
    nodes: D.NODES.filter((n) => L.nodes[n.id]).map((n) => {
      const p = L.nodes[n.id];
      return { id: n.id, label: n.label, kind: n.kind || "plain", x: p[0], y: p[1], w: p[2], h: p[3] || L.nh, cls: cls(n.id), badge: badge(n.id) };
    }),
    groups: D.GROUPS.filter((g) => L.groups?.[g.id]).map((g) => {
      const p = L.groups![g.id];
      return { id: g.id, label: g.label, kind: g.kind, x: p[0], y: p[1], w: p[2], h: p[3], lx: p[4] ?? p[0] + 14, ly: p[1] - 22, cls: cls(g.id), interactive: true };
    }),
    edges: edgeVMs(vis, L, ecls, (id) => litE.has(id)),
    labels: labelVMs(
      (L.labels || []).filter((l) => vis.some((e) => e.id === l.e)),
      ecls,
    ),
    lanes: L.lanes || [],
  };

  const lists = D.LISTS.map((li) => ({
    title: li.title,
    note: li.note || "",
    items: li.ids.map((id) => ({ id, label: lab(id), cls: cls(id), badge: badge(id) })),
  }));

  let card: CardModel | null = null;
  if (f && item) {
    const rows = [];
    if (node) {
      const inc: string[] = [];
      const out: string[] = [];
      vis.forEach((e) => {
        const t = e.lab ? `: ${e.lab}` : "";
        if (e.to.includes(f)) e.from.forEach((x) => inc.push(lab(x) + t));
        if (e.from.includes(f)) e.to.forEach((x) => out.push(lab(x) + t));
      });
      if (inc.length) rows.push({ k: "From", v: uniq(inc).join(" · ") });
      if (out.length) rows.push({ k: "To", v: uniq(out).join(" · ") });
    } else {
      rows.push({ k: group ? "Contains" : "Covers", v: (group ? group.members : filter!.ids).map(lab).join(" · ") });
    }
    (item.rows || []).forEach((r) => rows.push(r));
    if (toggleOn) {
      if (cost && sc) {
        const note = sc.notes[f] || cost.data.BASE_NOTES[f];
        if (note) rows.push({ k: `${T?.label} · ${sc.label}`, v: note });
      } else if (T?.notes?.[f]) {
        rows.push({ k: T.label, v: T.notes[f] });
      }
    }
    const inGroup = D.GROUPS.find((x) => x.members.includes(f));
    card = {
      kicker: item.kicker || (node ? (inGroup ? inGroup.label : "Part") : group ? "Group" : "Highlight"),
      title: item.label,
      body: item.hover || "",
      rows,
      src: item.src || "",
      srcPath: item.srcPath,
      href: item.href,
      arrow: item.arrow,
      warn: item.kind === "warn",
    };
  }

  return { canvas, lists, card };
}
