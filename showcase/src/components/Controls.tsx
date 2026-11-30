"use client";

import type { ReactNode } from "react";

export function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      className={`tgl${on ? " on" : ""}`}
      aria-pressed={on}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!on);
      }}
    >
      <span className="tr">
        <span className="kn" />
      </span>
      {label}
    </button>
  );
}

export function Segmented({ options, value, onChange, label }: { options: string[]; value: number; onChange: (i: number) => void; label: string }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o, i) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={i === value}
          className={i === value ? "on" : ""}
          onClick={(e) => {
            e.stopPropagation();
            onChange(i);
          }}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export type LegendItem = { swatch: React.CSSProperties | ReactNode; text: ReactNode };

/** The "How to read it" box shown in the card column while nothing is in focus. */
export function Legend({ items, note, title = "How to read it" }: { items: LegendItem[]; note?: ReactNode; title?: string }) {
  return (
    <div className="idle">
      <div className="mono text-[11px] text-ink-3">{title}</div>
      {items.map((it, i) => (
        <div className="lg" key={i}>
          {isStyle(it.swatch) ? <i style={it.swatch} /> : <i>{it.swatch}</i>}
          {it.text}
        </div>
      ))}
      {note && <p className="mt-[18px] mb-0 text-[13px] leading-[1.55] text-ink-3">{note}</p>}
    </div>
  );
}

function isStyle(x: unknown): x is React.CSSProperties {
  return !!x && typeof x === "object" && !("$$typeof" in (x as object));
}
