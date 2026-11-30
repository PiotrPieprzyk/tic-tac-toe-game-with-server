"use client";

import { useState, type ReactNode } from "react";
import { Canvas } from "@/components/Canvas";
import { HoverCard, Sheet } from "@/components/Card";
import { Legend, Segmented, Toggle, type LegendItem } from "@/components/Controls";
import { DeskFrame, MobCanvasWrap, MobFrame, Section, type SectionMeta } from "@/components/Frame";
import { buildGraph, type ChipVM } from "@/engine/graph";
import type { CostData, GraphData } from "@/engine/types";
import { stop, useFocus, type Bind } from "@/engine/use-focus";

export type GraphSectionProps = {
  meta: SectionMeta;
  data: GraphData;
  legend: LegendItem[];
  legendNote: ReactNode;
  hintDesk: string;
  hintMob: string;
  /** Vertical offset of the card column on desktop. */
  asideTop?: number;
  /** Space above the phone drawing. */
  mobGap?: number;
  /** Infrastructure: the toggle shows monthly cost for a chosen traffic scenario. */
  cost?: CostData;
  /** A tab strip above the toggle, to switch between drawings of the same section. */
  tabs?: { label: string; options: string[]; value: number; onChange: (i: number) => void };
};

export function GraphSection(props: GraphSectionProps) {
  return <Section meta={props.meta} desk={<GraphDesk {...props} />} mob={<GraphMob {...props} />} />;
}

function Chips({ items, bind, small }: { items: ChipVM[]; bind: Bind; small?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((c) => (
        <button key={c.id} type="button" className={`chip ${c.cls}`} {...bind(c.id)}>
          {c.label}
          {c.badge && !small && <span className="cb">{c.badge}</span>}
        </button>
      ))}
    </div>
  );
}

function TogglePanel({ data, cost, scenario, mob }: { data: GraphData; cost?: CostData; scenario: number; mob?: boolean }) {
  if (cost) {
    const p = cost.PANELS[scenario];
    return (
      <div className="panel" onClick={stop}>
        <div className="px-4 pt-3.5 pb-4">
          <div className="mono text-[11px] text-ink-3">{p.kicker}</div>
          <div className="ctot mt-2.5">
            {p.total}
            <small>a month</small>
          </div>
        </div>
        {p.items.map((it) => (
          <div className={`pli${mob ? " text-[14px]" : ""}`} key={it.t}>
            <b>{it.t}</b>
            <span>{it.d}</span>
          </div>
        ))}
        <div className={`cext${mob ? " flex-col gap-0.5" : ""}`}>
          <span className="k">Extra, outside AWS</span>
          <span>{p.extra}</span>
        </div>
      </div>
    );
  }
  const panel = data.TOGGLE?.panel;
  if (!panel) return null;
  return (
    <div className="panel" onClick={stop}>
      <div className={`px-4 py-3.5 font-semibold ${mob ? "text-[15px]" : "text-[14px]"}`}>{panel.title}</div>
      {panel.items.map((it) => (
        <div className={`pli${mob ? " text-[14px]" : ""}`} key={it.t}>
          <b>{it.t}</b>
          {it.d && <span>{it.d}</span>}
        </div>
      ))}
    </div>
  );
}

function GraphDesk({ meta, data, legend, legendNote, hintDesk, asideTop = 0, cost, tabs }: GraphSectionProps) {
  const focus = useFocus();
  const [on, setOn] = useState(false);
  const [scenario, setScenario] = useState(0);
  const view = buildGraph(data, data.LD, focus.f, on, cost && { data: cost, scenario });
  const T = data.TOGGLE;

  const aside = (
    <>
      {tabs && <Segmented label={tabs.label} options={tabs.options} value={tabs.value} onChange={tabs.onChange} />}
      <div className="flex items-center gap-3">
        {cost && on && <Segmented label="Views a month" options={cost.SCEN.map((s) => s.label)} value={scenario} onChange={setScenario} />}
        {T && <Toggle on={on} label={T.label} onChange={setOn} />}
      </div>
      <span className="mono text-[11px] text-ink-3">{hintDesk}</span>
    </>
  );

  return (
    <DeskFrame meta={meta} aside={aside} onClick={focus.clear}>
      <div className="relative mx-[72px] mt-11" style={{ width: 1136, height: data.LD.H }}>
        <Canvas model={view.canvas} bind={focus.bind} />
        <div className="absolute left-[816px] w-80" style={{ top: asideTop }}>
          {view.card ? (
            <HoverCard card={view.card} pinned={!!focus.pin && focus.pin === focus.f} onClose={focus.reset} />
          ) : on && (cost || T?.panel) ? (
            <TogglePanel data={data} cost={cost} scenario={scenario} />
          ) : (
            <Legend items={legend} note={legendNote} />
          )}
        </div>
      </div>
      {view.lists.map((li) => (
        <div className="mx-[72px] mt-10" key={li.title}>
          <div className="mb-3.5 flex items-baseline justify-between">
            <span className="text-[18px] font-semibold tracking-[-0.01em]">{li.title}</span>
            <span className="mono text-[11px] text-ink-3">{li.note}</span>
          </div>
          <Chips items={li.items} bind={focus.bind} />
        </div>
      ))}
    </DeskFrame>
  );
}

function GraphMob({ meta, data, hintMob, mobGap = 36, cost, tabs }: GraphSectionProps) {
  const focus = useFocus();
  const [on, setOn] = useState(false);
  const [scenario, setScenario] = useState(0);
  const view = buildGraph(data, data.LM, focus.f, on, cost && { data: cost, scenario });
  const T = data.TOGGLE;

  const head = (
    <>
      {tabs && (
        <div className="mt-4">
          <Segmented label={tabs.label} options={tabs.options} value={tabs.value} onChange={tabs.onChange} />
        </div>
      )}
      {T && (
        <div className="mt-4">
          <Toggle on={on} label={T.label} onChange={setOn} />
        </div>
      )}
      {cost && on && (
        <div className="mt-2.5">
          <Segmented label="Views a month" options={cost.SCEN.map((s) => s.label)} value={scenario} onChange={setScenario} />
        </div>
      )}
      <div className="mono mt-3.5 text-[11px] text-ink-3">{hintMob}</div>
    </>
  );

  return (
    <MobFrame meta={meta} head={head} onClick={focus.clear}>
      <MobCanvasWrap className="relative">
        <div style={{ marginTop: mobGap }}>
          <Canvas model={view.canvas} bind={focus.bind} small />
        </div>
      </MobCanvasWrap>
      {on && (cost || T?.panel) && (
        <div className="mx-4 mt-7">
          <TogglePanel data={data} cost={cost} scenario={scenario} mob />
        </div>
      )}
      {view.lists.map((li) => (
        <div className="mx-6 mt-8" key={li.title}>
          <div className="text-[18px] font-semibold tracking-[-0.01em]">{li.title}</div>
          <div className="mono mt-1 mb-3 text-[11px] text-ink-3">{li.note}</div>
          <Chips items={li.items} bind={focus.bind} small />
        </div>
      ))}
      {view.card && focus.pin && <Sheet card={view.card} onClose={focus.reset} />}
    </MobFrame>
  );
}
