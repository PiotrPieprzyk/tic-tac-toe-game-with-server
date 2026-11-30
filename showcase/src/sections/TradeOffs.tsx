import type { ReactNode } from "react";
import { DeskFrame, MobFrame, Section, type SectionMeta } from "@/components/Frame";
import { sourceHref } from "@/engine/source";

// 05 Trade-offs and testing: what I chose not to build yet, and how the code is checked.
// Not a diagram: cards and numbers, at both widths.

type Decision = { title: string; chose: string; instead: string; why: string; cost: string; src: string };

const DECISIONS: Decision[] = [
  {
    title: "Routers double as use cases",
    chose: "Thin Express routers that parse, call the domain, save and reply.",
    instead: "A separate application-service layer.",
    why: "Each endpoint is a few lines of orchestration; a use-case class per endpoint would only add files.",
    cost: "HTTP and orchestration share a file. The day a second entry point appears (a queue, a CLI), the layer gets extracted.",
    src: "backend/CLAUDE.md",
  },
  {
    title: "Websocket subscriptions in memory",
    chose: "One process keeps a map of game and room subscribers.",
    instead: "Redis pub/sub, or API Gateway WebSockets.",
    why: "One instance serves every player, so memory is the simplest correct place.",
    cost: "It can't scale past one instance: a second one wouldn't see the first one's sockets.",
    src: "backend/src/infrastructure/realtime/WebsocketBroadcaster.ts",
  },
  {
    title: "Cloudflare Tunnel, not a load balancer",
    chose: "cloudflared dials out from the instance; Cloudflare does TLS.",
    instead: "An ALB with an ACM certificate.",
    why: "An ALB idles at about $16–20 a month, more than the whole stack. The tunnel is free and needs no open port.",
    cost: "One more outside dependency, and the ALB plan stays on the roadmap for when it's worth paying for.",
    src: "aws/ROADMAP.md",
  },
  {
    title: "Images built on the instance",
    chose: "docker compose up --build on the t4g.micro.",
    instead: "Build locally for arm64, push to ECR, pull on deploy.",
    why: "Fewest moving parts for a first version.",
    cost: "Deploys take minutes and need 2 GB of swap. The ECR flow is written up in the roadmap.",
    src: "aws/ROADMAP.md",
  },
  {
    title: "A move is saved without a transaction",
    chose: "Several queries per save; the domain checks turns and marked cells first.",
    instead: "A transaction with a version column (optimistic locking).",
    why: "Two players take turns, so two writes to one game at the same moment are rare.",
    cost: "Two requests sent at once by one player could interleave. UNIQUE(game_id, position) blocks a double mark; the version check is next.",
    src: "backend/src/infrastructure/repositories/postgres/PostgresGameRepository.ts",
  },
  {
    title: "Backend layers by agreement",
    chose: "The dependency rule written in backend/CLAUDE.md and checked in review.",
    instead: "The same ESLint no-restricted-imports rules the frontend has.",
    why: "The backend was rewritten in summer 2026; the lint rules came later, with the frontend rebuild in September.",
    cost: "A wrong import would only be caught by a reader. Porting the frontend rule is a small, planned change.",
    src: "frontend/eslint.config.js",
  },
];

const STATS: { n: string; t: string }[] = [
  { n: "33", t: "story specs, written before the code (14 backend, 19 frontend)" },
  { n: "157", t: "tests: 69 backend story tests, 88 frontend tests" },
  { n: "×2", t: "the backend stories run twice in CI: in-memory and real PostgreSQL 16" },
];

const PIPELINE = [
  { t: "Story", d: "WHEN … SHOULD …, in Markdown, with the exact data-testid tree on the frontend" },
  { t: "Test", d: "black-box, from the story, failing first" },
  { t: "Code", d: "until the test passes; the assertion is never bent" },
  { t: "CI", d: "Jest × Mock and PostgreSQL, Vitest in jsdom and Chromium, terraform fmt + validate" },
];

const NEXT = [
  "A version column on games, and the save in one transaction.",
  "ESLint layer rules for the backend.",
  "Fix the frontend's lint and type errors, then add lint and tsc to CI.",
  "Images built once, pushed to ECR.",
];

function Src({ path }: { path: string }) {
  const href = sourceHref(path);
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className="mono text-[11px] break-all">
      {path} ↗
    </a>
  ) : (
    <span className="mono text-[11px] break-all text-ink-3">{path}</span>
  );
}

function DecisionCard({ d }: { d: Decision }) {
  const row = (k: string, v: string) => (
    <div className="mt-2.5">
      <div className="mono text-[11px] text-ink-3">{k}</div>
      <div className="mt-0.5 text-[14px] leading-[1.55] text-ink-2">{v}</div>
    </div>
  );
  return (
    <div className="flex flex-col border border-frame bg-surface p-5">
      <h3 className="m-0 text-[16px] leading-[1.3] font-semibold">{d.title}</h3>
      {row("Chose", d.chose)}
      {row("Instead of", d.instead)}
      {row("Why", d.why)}
      {row("What it costs", d.cost)}
      <div className="mt-auto pt-3">
        <Src path={d.src} />
      </div>
    </div>
  );
}

function Testing({ mob }: { mob?: boolean }) {
  return (
    <div className={mob ? "mx-6 mt-10" : "mx-[72px] mt-14"}>
      <div className="text-[18px] font-semibold tracking-[-0.01em]">Testing: stories first, then tests, then code</div>
      <div className={`mt-5 grid gap-4 ${mob ? "" : "grid-cols-3"}`}>
        {STATS.map((s) => (
          <div key={s.n} className="border border-frame p-5">
            <div className="text-[34px] leading-none font-semibold tracking-[-0.03em] text-accent">{s.n}</div>
            <div className="mt-2 text-[14px] leading-[1.5] text-ink-2">{s.t}</div>
          </div>
        ))}
      </div>
      <ol className={`m-0 mt-4 grid list-none gap-2 p-0 ${mob ? "" : "grid-cols-4"}`}>
        {PIPELINE.map((p, i) => (
          <li key={p.t} className="border border-frame bg-surface px-4 py-3">
            <div className="mono text-[11px] text-ink-3">
              {String(i + 1).padStart(2, "0")} · {p.t}
            </div>
            <div className="mt-1 text-[13.5px] leading-[1.5] text-ink-2">{p.d}</div>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
        <Src path="backend/documentations/stories/" />
        <Src path="frontend/doc/stories/" />
        <Src path=".github/workflows/ci.yml" />
      </div>
    </div>
  );
}

function Next({ mob }: { mob?: boolean }) {
  return (
    <div className={mob ? "mx-6 mt-10" : "mx-[72px] mt-14"}>
      <div className="text-[18px] font-semibold tracking-[-0.01em]">What&apos;s next</div>
      <ul className="m-0 mt-3 list-none p-0">
        {NEXT.map((n) => (
          <li key={n} className="border-t border-frame py-2.5 text-[15px] leading-[1.5] text-ink-2">
            {n}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TradeOffs() {
  const meta: SectionMeta = {
    id: "trade-offs",
    num: "05",
    of: "05",
    kind: "Decisions",
    title: "Trade-offs and testing",
    lead: "What I chose not to build yet, what each choice costs, and how every change is checked.",
  };
  const cards: ReactNode = DECISIONS.map((d) => <DecisionCard key={d.title} d={d} />);
  return (
    <Section
      meta={meta}
      desk={
        <DeskFrame meta={meta}>
          <div className="mx-[72px] mt-11 grid grid-cols-3 gap-4">{cards}</div>
          <Testing />
          <Next />
        </DeskFrame>
      }
      mob={
        <MobFrame meta={meta}>
          <div className="mx-4 mt-7 grid gap-3">{cards}</div>
          <Testing mob />
          <Next mob />
        </MobFrame>
      }
    />
  );
}
