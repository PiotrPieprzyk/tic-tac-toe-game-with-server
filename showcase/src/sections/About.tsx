import type { ReactNode } from "react";

// The footer: who built it and how, and where to go next. The header's About link lands here.
// Copied from the shop's case page and made generic: the text and the cards come in as props.

export type CtaLinkProps = { href: string; cta: string; label: string };
export type CtaCardProps = { title: string; body: ReactNode; links?: CtaLinkProps[]; note?: string };

export type AboutProps = {
  /** "About · my role and how it was built" */
  kicker: string;
  /** Paragraphs about the role and the way of working. */
  role: ReactNode;
  /** Optional block under the role, e.g. "What I learned". */
  extra?: ReactNode;
  cards: CtaCardProps[];
  /** One line on how this page itself is built. */
  colophon: string;
  checked: string;
  repoUrl?: string;
};

function CtaLink({ href, cta, label }: CtaLinkProps) {
  return (
    <a href={href} target="_blank" rel="noreferrer" data-cta={cta} className="inline-flex min-h-11 items-center text-[15px] font-medium">
      {label}
    </a>
  );
}

function CtaCard({ title, body, links = [], note }: CtaCardProps) {
  return (
    <div className="border border-frame bg-surface p-6">
      <h3 className="m-0 text-[17px] font-semibold">{title}</h3>
      <div className="mt-2 mb-1 text-[15px] leading-[1.6] text-ink-2">{body}</div>
      {links.length > 0 && (
        <div className="flex flex-wrap gap-x-6">
          {links.map((l) => (
            <CtaLink key={l.cta} {...l} />
          ))}
        </div>
      )}
      {note && <p className="mono mt-3 mb-0 flex min-h-11 items-center text-[12px] text-ink-3">{note}</p>}
    </div>
  );
}

export function About({ kicker, role, extra, cards, colophon, checked, repoUrl }: AboutProps) {
  return (
    <footer id="about" className="border-t border-frame bg-bg">
      <div className="mx-auto max-w-[1136px] px-6 py-16 desk:px-0">
        <div className="kick">{kicker}</div>
        <div className="mt-4 max-w-[760px] text-[17px] leading-[1.6] text-ink-2">{role}</div>
        {extra}

        <div className={`mt-10 grid gap-4 ${cards.length >= 3 ? "desk:grid-cols-3" : "desk:grid-cols-2"}`}>
          {cards.map((c) => (
            <CtaCard key={c.title} {...c} />
          ))}
        </div>

        <p className="mt-10 mb-0 max-w-[760px] text-[14px] leading-[1.6] text-ink-3">{colophon}</p>
        <div className="mono mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-ink-3">
          <span>{checked}</span>
          {repoUrl && (
            <a href={repoUrl} target="_blank" rel="noreferrer" data-cta="source-footer">
              Source on GitHub ↗
            </a>
          )}
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
