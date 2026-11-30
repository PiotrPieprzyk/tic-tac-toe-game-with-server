"use client";

import { useEffect, useRef, useState } from "react";
import { sourceHref } from "@/engine/source";
import type { CardModel } from "@/engine/types";
import { stop } from "@/engine/use-focus";

function SourceLine({ card }: { card: CardModel }) {
  if (!card.src) return null;
  const href = card.href || sourceHref(card.srcPath);
  if (!href) return <span className="card-src">{card.src}</span>;
  const external = !card.href;
  return (
    <a className="card-src" href={href} {...(external && { target: "_blank", rel: "noreferrer" })}>
      <span>{card.src}</span>
      <span aria-hidden="true">{card.arrow || "↗"}</span>
    </a>
  );
}

function Body({ card, sheet }: { card: CardModel; sheet?: boolean }) {
  const kc = card.warn ? "var(--color-warn)" : "var(--color-accent)";
  return (
    <>
      <div className={sheet ? "px-5 pb-4" : "px-[18px] pb-[18px]"}>
        <div className={`font-semibold tracking-[-0.02em] ${sheet ? "text-[21px]" : "text-[20px]"}`} style={{ color: card.warn ? kc : "#fff" }}>
          {card.title}
        </div>
        {card.body && <p className={`mt-2.5 mb-0 leading-[1.55] text-ink-1 ${sheet ? "text-[15px]" : "text-[14px]"}`}>{card.body}</p>}
      </div>
      {card.rows.map((r, i) => (
        <div className="row" key={`${r.k}-${i}`}>
          <span className="k">{r.k}</span>
          <span className="v">{r.v}</span>
        </div>
      ))}
      <SourceLine card={card} />
    </>
  );
}

function Kicker({ card, onClose, sheet }: { card: CardModel; onClose?: () => void; sheet?: boolean }) {
  return (
    <div className={`flex min-h-11 items-center ${sheet ? "pl-5" : "pl-[18px]"}`}>
      <div className="mono flex-1 text-[11px]" style={{ color: card.warn ? "var(--color-warn)" : "var(--color-accent)" }}>
        {card.kicker}
      </div>
      {onClose && (
        <button type="button" className="xbtn" aria-label="Close" onClick={onClose}>
          ×
        </button>
      )}
    </div>
  );
}

/** The desktop card, docked in the column right of the drawing. × only when pinned. */
export function HoverCard({ card, pinned, onClose }: { card: CardModel; pinned: boolean; onClose: () => void }) {
  return (
    <div className="card" role="dialog" aria-label={card.title} onClick={stop}>
      <Kicker card={card} onClose={pinned ? onClose : undefined} />
      <Body card={card} />
    </div>
  );
}

/** The phone bottom sheet for a pinned item: ×, Escape, a tap on the drawing or a swipe down closes it. */
export function Sheet({ card, onClose }: { card: CardModel; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(0);
  const startY = useRef<number | null>(null);

  useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [card.title]);

  return (
    <div
      ref={ref}
      className="sheet"
      role="dialog"
      aria-label={card.title}
      onClick={stop}
      style={drag ? { transform: `translateY(${drag}px)`, transition: "none" } : undefined}
      onTouchStart={(e) => {
        startY.current = ref.current && ref.current.scrollTop <= 0 ? e.touches[0].clientY : null;
      }}
      onTouchMove={(e) => {
        if (startY.current === null) return;
        setDrag(Math.max(0, e.touches[0].clientY - startY.current));
      }}
      onTouchEnd={() => {
        if (drag > 80) onClose();
        startY.current = null;
        setDrag(0);
      }}
    >
      <div className="flex justify-center pt-2">
        <span className="block h-1 w-9 rounded-sm bg-[#3a3a3a]" />
      </div>
      <Kicker card={card} onClose={onClose} sheet />
      <Body card={card} sheet />
    </div>
  );
}
