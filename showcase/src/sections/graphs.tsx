"use client";

// Sections 00–04, all drawn by GraphSection. Data and layouts are in src/data/, checked against the
// code in design/diagrams.md.
import { useState } from "react";
import { GraphSection } from "./GraphSection";
import { overview } from "@/data/overview";
import { gameFlow } from "@/data/game-flow";
import { aggregates, layers } from "@/data/domain";
import { data } from "@/data/data";
import { infrastructure } from "@/data/infrastructure";

const OF = "05";
const PLAIN = { border: "1px solid #2E2E2E", background: "#151515" };
const DASHED = { border: "1px dashed #4A4A48" };
const GROUP = { border: "1px solid rgba(255,255,255,.1)", borderRadius: 8, background: "rgba(255,255,255,.015)" };
const LINE = (color: string) => ({ height: 2, borderRadius: 1, background: color });
const DASH = (color: string) => ({ height: 0, borderTop: `2px dashed ${color}` });

export function Overview() {
  return (
    <GraphSection
      meta={{
        id: "overview",
        num: "00",
        of: OF,
        kind: "Graph",
        title: "Overview",
        lead: "Two players, one room, live moves: React changes things over REST and watches them change over a websocket.",
      }}
      data={overview}
      hintDesk="Hover, focus or tap a part"
      hintMob="Tap a part · dashed = outside AWS"
      mobGap={28}
      legend={[
        { swatch: PLAIN, text: "Part of the app on AWS" },
        { swatch: DASHED, text: "A service outside AWS" },
        { swatch: GROUP, text: "One EC2 instance with no inbound ports" },
      ]}
      legendNote="Every lens below is the same system seen from another side. Hover a lens to see which parts it covers."
    />
  );
}

export function GameFlow() {
  return (
    <GraphSection
      meta={{
        id: "game-flow",
        num: "01",
        of: OF,
        kind: "Sequence",
        title: "Game flow",
        lead: "Commands over REST, updates over websockets: every move is checked by the domain, saved, then sent to both players.",
      }}
      data={gameFlow}
      hintDesk="One move by player X, left to right"
      hintMob="One move by player X, top to bottom"
      legend={[
        { swatch: { height: 0, borderRadius: 0, borderTop: "1px solid rgba(255,255,255,.18)" }, text: "A lane: where the work happens" },
        { swatch: LINE("#676764"), text: "What happens next" },
        { swatch: DASH("#F0B252"), text: "A refused move (turn on Invalid move)" },
      ]}
      legendNote="The mover's own screen updates from the websocket event too, not from the REST response, so both players always see the same board."
    />
  );
}

const DOMAIN_TABS = ["Aggregates", "Layers"];

export function Domain() {
  const [tab, setTab] = useState(0);
  const isLayers = tab === 1;
  return (
    <GraphSection
      key={tab}
      meta={{
        id: "domain",
        num: "02",
        of: OF,
        kind: isLayers ? "Layers" : "Aggregates",
        title: "Domain and architecture",
        lead: isLayers
          ? "Dependencies point inwards, and one composition root decides what's real: Postgres or in-memory with one argument."
          : "Pure aggregates: no I/O, no mutation. Every rule lives in a method named after what the player does.",
      }}
      data={isLayers ? layers : aggregates}
      tabs={{ label: "Domain view", options: DOMAIN_TABS, value: tab, onChange: setTab }}
      hintDesk={isLayers ? "Hover a layer · arrows point the way imports may go" : "Hover an aggregate, an entity or a repository"}
      hintMob={isLayers ? "Tap a layer · arrows point the way imports may go" : "Tap an aggregate or a repository"}
      legend={
        isLayers
          ? [
              { swatch: LINE("#676764"), text: "Allowed import" },
              { swatch: DASH("#F0B252"), text: "Forbidden import (turn on Forbidden imports)" },
              { swatch: GROUP, text: "One app: backend/ or frontend/" },
            ]
          : [
              { swatch: GROUP, text: "An aggregate: one root and what only it may change" },
              { swatch: PLAIN, text: "A repository interface in the domain" },
              { swatch: DASHED, text: "An interface kept in infrastructure" },
            ]
      }
      legendNote={
        isLayers
          ? "The frontend's rule is enforced by ESLint; the backend's is written in CLAUDE.md and checked in review. The same story tests run against both sets of repositories."
          : "Aggregates refer to each other by id only. Each has one repository; Cell and Player are saved only through their Game."
      }
    />
  );
}

export function Data() {
  return (
    <GraphSection
      meta={{
        id: "data",
        num: "03",
        of: OF,
        kind: "Schema",
        title: "Data",
        lead: "Schema by migrations only, and the app connects as a role that can read and write rows but never change the schema.",
      }}
      data={data}
      hintDesk="Hover a table · arrows point at the table a key refers to"
      hintMob="Tap a table · arrows point at the referenced table"
      legend={[
        { swatch: PLAIN, text: "A table in PostgreSQL 16" },
        { swatch: LINE("#676764"), text: "A foreign key, pointing at the parent" },
      ]}
      legendNote="Use the chips below to see what each database user may touch, and which constraints repeat the domain's rules."
    />
  );
}

export function Infrastructure() {
  return (
    <GraphSection
      meta={{
        id: "infrastructure",
        num: "04",
        of: OF,
        kind: "Grouped graph",
        title: "Infrastructure and cost",
        lead: "Nothing on the instance listens to the internet, and one Terraform variable pauses the whole stack.",
      }}
      data={infrastructure}
      asideTop={24}
      hintDesk="Hover a resource or a box"
      hintMob="Tap a resource to see what it connects to"
      legend={[
        { swatch: GROUP, text: "Where it runs: provider and region" },
        { swatch: PLAIN, text: "A resource in Terraform" },
        { swatch: DASHED, text: "Outside AWS, or run by hand" },
      ]}
      legendNote="Turn on Paused to see what enabled = false keeps, stops and deletes, and what each state costs."
    />
  );
}
