import type { ReactNode } from "react";

// The page header at both widths. Copied from the shop's case page and made generic: everything
// that names the project comes in as props, so the next case page only passes its own content.

export type Lens = readonly [num: string, name: string, id: string];

export type HeroProps = {
  /** "tic-tac-toe" in "tic-tac-toe / explained". */
  brand: string;
  headline: string;
  intro: ReactNode;
  /** One line under the intro: what runs where, said plainly. */
  status: ReactNode;
  lenses: readonly Lens[];
  /** "Six lenses, one system ↓" */
  lensCaption: string;
  /** "main · abc1234 · checked 2026-11-30" */
  checked: string;
  /** Adds "Source ↗" to the header and says cards link to their files. */
  repoUrl?: string;
};

function Brand({ brand }: { brand: string }) {
  return (
    <div className="text-[15px]">
      <span className="font-semibold">{brand}</span>
      <span className="text-ink-3"> / explained</span>
    </div>
  );
}

function SourceLink({ repoUrl, className = "" }: { repoUrl?: string; className?: string }) {
  if (!repoUrl) return null;
  return (
    <a href={repoUrl} target="_blank" rel="noreferrer" data-cta="source" className={`plain-link inline-flex min-h-11 items-center text-[14px] ${className}`}>
      Source ↗
    </a>
  );
}

function Desk(p: HeroProps) {
  return (
    <div className="relative mx-auto h-[860px] w-[1280px] overflow-hidden bg-bg">
      <div className="vl left-12" />
      <div className="vl left-[1232px]" />
      <div className="hl top-16" />
      <div className="hl top-[640px]" />
      <div className="hl top-[752px]" />
      {[64, 640, 752].flatMap((top) => [48, 1232].map((left) => <span key={`${left}-${top}`} className="plus" style={{ left, top }} />))}

      <header className="absolute top-0 right-12 left-12 flex h-16 items-center justify-between px-6">
        <Brand brand={p.brand} />
        <nav className="flex gap-1">
          <SourceLink repoUrl={p.repoUrl} className="px-3" />
          <a href="#about" className="plain-link inline-flex min-h-11 items-center px-3 text-[14px]">
            About
          </a>
        </nav>
      </header>

      <div className="absolute top-16 right-12 left-12 px-6 pt-[72px]">
        <div className="kick">{p.lenses[0][0]} · {p.lenses[0][1]}</div>
        <h1 className="mt-6 mb-0 max-w-[1136px] text-[56px] leading-[1.05] font-semibold tracking-[-0.035em]">{p.headline}</h1>
        <div className="mt-9 flex items-end justify-between gap-12">
          <p className="m-0 max-w-[620px] text-[18px] leading-[1.6] text-ink-2">{p.intro}</p>
          <div className="mono text-right text-[12px] leading-[1.8] text-ink-3">
            {p.lensCaption}
            <br />
            {p.checked}
          </div>
        </div>
        <div className="mt-8">{p.status}</div>
      </div>

      <nav
        aria-label={p.lensCaption.replace(/\s*↓$/, "")}
        className="absolute top-[641px] left-[49px] grid w-[1183px]"
        style={{ gridTemplateColumns: `repeat(${p.lenses.length}, minmax(0, 1fr))` }}
      >
        {p.lenses.map(([n, name, id]) => (
          <a key={id} className="lens" href={`#${id}`} data-lens={id}>
            <span className="mono text-[11px] text-ink-3">{n}</span>
            <span className="nm">{name}</span>
          </a>
        ))}
      </nav>

      <div className="mono absolute top-[776px] right-[72px] left-[72px] flex justify-between text-[12px] text-ink-3">
        <span>Hover or tap anything on a diagram · Tab to move · Esc to close</span>
        <span>{p.repoUrl ? "Every card links to its source file" : "Every card names its source file"}</span>
      </div>
    </div>
  );
}

function Mob(p: HeroProps) {
  return (
    <div className="relative mx-auto max-w-[560px] bg-bg pb-12">
      <div className="vl left-3" />
      <div className="vl right-3" />
      <div className="px-6">
        <header className="flex h-[60px] items-center justify-between">
          <Brand brand={p.brand} />
          <SourceLink repoUrl={p.repoUrl} className="pl-3" />
        </header>
        <div className="hr-plus" />
        <div className="kick mt-10">{p.lenses[0][0]} · {p.lenses[0][1]}</div>
        <h1 className="mt-[18px] mb-0 text-[32px] leading-[1.08] font-semibold tracking-[-0.03em]">{p.headline}</h1>
        <p className="mt-6 mb-0 text-[16px] leading-[1.6] text-ink-2">{p.intro}</p>
        <div className="mt-6">{p.status}</div>
        <div className="mono mt-9 mb-3 text-[12px] text-ink-3">{p.lensCaption}</div>
        <div className="hr-plus" />
        <nav aria-label={p.lensCaption.replace(/\s*↓$/, "")} className="-mx-3">
          {p.lenses.map(([n, name, id]) => (
            <a key={id} className="lens-m" href={`#${id}`} data-lens={id}>
              <span className="mono w-[18px] text-[11px] text-ink-3">{n}</span>
              <span className="flex-1 text-[16px] font-medium">{name}</span>
              <span aria-hidden="true" className="text-ink-3">
                →
              </span>
            </a>
          ))}
        </nav>
        <div className="mono mt-7 text-[11px] leading-[1.8] text-ink-3">
          Tap anything on a diagram for details
          <br />
          {p.checked}
        </div>
      </div>
    </div>
  );
}

export function Hero(props: HeroProps) {
  return (
    <>
      <div className="desk">
        <div className="desk-zoom">
          <Desk {...props} />
        </div>
      </div>
      <div className="mob">
        <div className="mob-zoom">
          <Mob {...props} />
        </div>
      </div>
    </>
  );
}

/**
 * A status line: a coloured dot, then parts separated by middle dots. Plain inline text, so long
 * parts wrap like a sentence on phones instead of leaving a dot or a separator on its own line.
 */
export function StatusLine({ parts, className = "" }: { parts: ReactNode[]; className?: string }) {
  return (
    <p className={`mono m-0 text-[12px] leading-[1.7] text-ink-2 ${className}`}>
      <span aria-hidden="true" className="mr-2 inline-block size-1.5 rounded-full bg-warn align-middle" />
      {parts.map((part, i) => (
        <span key={i}>
          {i > 0 && (
            <span aria-hidden="true" className="text-ink-3">
              {" · "}
            </span>
          )}
          {part}
        </span>
      ))}
    </p>
  );
}
