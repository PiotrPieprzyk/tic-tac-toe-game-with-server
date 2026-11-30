// The shapes of src/data/*.json (written by scripts/extract-design.mjs from the design files).
import type { Pt } from "./geometry";

export type Row = { k: string; v: string };

/** Anything that can be hovered and opens a card. */
export type Item = {
  id: string;
  label: string;
  kind?: string;
  kicker?: string;
  hover?: string;
  /** Source shown at the bottom of the card, as written in the design. */
  src?: string;
  /** `src` resolved to a repository path, when it could be. */
  srcPath?: string;
  /** In-page link instead of a source file (Overview lens cards). */
  href?: string;
  arrow?: string;
  rows?: Row[];
};
export type GroupItem = Item & { members: string[] };
export type FilterItem = Item & { ids: string[] };
export type Edge = { id: string; from: string[]; to: string[]; lab?: string; style?: "attach" | "two" | "bad" };
export type EdgeLabel = { e: string; t: string; x: number; y: number; al?: string; em?: boolean };
export type Lane = { t: string; x: number; y: number; w: number; h: number };

/** One drawing at one width: positions in px. Nodes are [x, y, w, h?], groups [x, y, w, h, labelX?]. */
export type Layout = {
  W: number;
  H: number;
  nh: number;
  r: number;
  ar: number;
  nodes: Record<string, number[]>;
  groups?: Record<string, number[]>;
  edges: Record<string, Pt[]>;
  labels?: EdgeLabel[];
  lanes?: Lane[];
};

export type Toggle = {
  label: string;
  showBad?: boolean;
  badges?: Record<string, string>;
  notes?: Record<string, string>;
  panel?: { title: string; items: { t: string; d: string }[] };
};

export type GraphData = {
  NODES: Item[];
  EDGES: Edge[];
  GROUPS: GroupItem[];
  FILTERS: FilterItem[];
  LISTS: { title: string; note?: string; ids: string[] }[];
  HL: Record<string, string[]>;
  BADFOCUS: string[];
  TOGGLE: Toggle | null;
  LD: Layout;
  LM: Layout;
};

export type CostScenario = {
  label: string;
  views: string;
  total: string;
  badges: Record<string, string>;
  notes: Record<string, string>;
};
export type CostPanel = { kicker: string; total: string; items: { t: string; d: string }[]; extra: string };
export type CostData = {
  BASE_BADGES: Record<string, string>;
  BASE_NOTES: Record<string, string>;
  SCEN: CostScenario[];
  PANELS: CostPanel[];
};

/** What a card or a bottom sheet shows. */
export type CardModel = {
  kicker: string;
  title: string;
  body: string;
  rows: Row[];
  src: string;
  srcPath?: string;
  href?: string;
  arrow?: string;
  warn?: boolean;
};
