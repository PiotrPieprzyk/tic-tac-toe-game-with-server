import type { ReactNode } from "react";

export type SectionMeta = {
  /** Anchor, e.g. "order-flow". */
  id: string;
  /** "01" */
  num: string;
  /** "State machine" */
  kind: string;
  title: string;
  lead: ReactNode;
  /** The last section number, shown in the phone title bar ("01 / 05"). */
  of?: string;
};

/**
 * A section of the page at both widths. The desktop drawing is 1280 px wide (zoomed down between
 * 1024 and 1280), the phone one 375 px; CSS shows one of them.
 */
export function Section({ meta, desk, mob }: { meta: SectionMeta; desk: ReactNode; mob: ReactNode }) {
  return (
    <section id={meta.id} aria-labelledby={`${meta.id}-title`} className="scroll-mt-0">
      <div className="desk">
        <div className="desk-zoom">{desk}</div>
      </div>
      <div className="mob">
        <div className="mob-zoom">{mob}</div>
      </div>
    </section>
  );
}

/** Desktop frame: hairlines at 48 px, + marks on the top border, the heading row. */
export function DeskFrame({
  meta,
  aside,
  onClick,
  children,
}: {
  meta: SectionMeta;
  aside?: ReactNode;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="relative mx-auto w-[1280px] border-t border-frame bg-bg pb-[72px]" onClick={onClick}>
      <div className="vl left-12" />
      <div className="vl left-[1232px]" />
      <span className="plus" style={{ left: 48, top: 0 }} />
      <span className="plus" style={{ left: 1232, top: 0 }} />
      <div className="px-[72px] pt-20">
        <div className="kick">
          {meta.num} · {meta.kind}
        </div>
        <div className="mt-4 flex items-end justify-between gap-12">
          <div>
            <h2 id={`${meta.id}-title`} className="m-0 text-[44px] leading-[1.05] font-semibold tracking-[-0.03em]">
              {meta.title}
            </h2>
            <p className="mt-[18px] mb-0 max-w-[820px] text-[20px] leading-normal text-ink-2">{meta.lead}</p>
          </div>
          {aside && <div className="flex shrink-0 flex-col items-end gap-2.5">{aside}</div>}
        </div>
      </div>
      {children}
    </div>
  );
}

/** Phone frame: hairlines 12 px in, a sticky title bar, the heading. */
export function MobFrame({
  meta,
  head,
  onClick,
  children,
}: {
  meta: SectionMeta;
  head?: ReactNode;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="relative mx-auto max-w-[560px] border-t border-frame bg-bg pb-10" onClick={onClick}>
      <div className="vl left-3" />
      <div className="vl right-3" />
      <div className="mob-bar">
        <span>{meta.title}</span>
        <span className="mono text-[11px] font-normal text-ink-3">{meta.of ? `${meta.num} / ${meta.of}` : meta.num}</span>
      </div>
      <div className="px-6 pt-7">
        <div className="kick">
          {meta.num} · {meta.kind}
        </div>
        <h2 className="mt-3 mb-0 text-[28px] leading-[1.08] font-semibold tracking-[-0.03em]">{meta.title}</h2>
        <p className="mt-3 mb-0 text-[15.5px] leading-normal text-ink-2">{meta.lead}</p>
        {head}
      </div>
      {children}
    </div>
  );
}

/** A 343 px phone drawing, centred in the column. */
export function MobCanvasWrap({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-[343px] ${className}`}>{children}</div>;
}
