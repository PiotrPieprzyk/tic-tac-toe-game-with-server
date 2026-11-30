import { About } from "@/sections/About";
import { Hero, StatusLine } from "@/sections/Hero";
import { Data, Domain, GameFlow, Infrastructure, Overview } from "@/sections/graphs";
import { TradeOffs } from "@/sections/TradeOffs";
import {
  BRAND,
  CHECKED,
  CV_URL,
  HEADLINE,
  LENSES,
  LINKEDIN_URL,
  PLUGINS_URL,
  REPO_URL,
  SHOP_CASE_URL,
} from "@/site/links";

const INTRO =
  "A multiplayer game: pick a name, open a room, play live. Behind it: a DDD backend in Node.js and TypeScript, REST and websockets, PostgreSQL, Docker, and Terraform on AWS and Cloudflare. Six lenses below, each a different view of the same system.";

const LEARNED = [
  "Keeping the domain pure (no I/O, no mutation) made the same story tests pass against both Mock and Postgres repositories without changing a single test.",
  "Writing the story and its test before the code: the test is the spec, so I never bent an assertion to make it pass.",
  "Infrastructure is code too: moving from Node deploy scripts to Terraform gave me one variable that pauses or resumes the whole stack.",
  "Security is about defaults: no inbound ports (an outbound Cloudflare Tunnel), IMDSv2 with hop limit 1, and a database role that can only read and write rows.",
];

export default function Page() {
  return (
    <main>
      <Hero
        brand={BRAND}
        headline={HEADLINE}
        intro={INTRO}
        status={
          <StatusLine
            parts={[
              "Runs on demand: about $0.035/h on AWS, paused between demos",
              <>
                run it locally with <code>docker compose up --build</code>
              </>,
              <a key="src" href={REPO_URL} target="_blank" rel="noreferrer" data-cta="source-status">
                source on GitHub ↗
              </a>,
            ]}
          />
        }
        lenses={LENSES}
        lensCaption="Six lenses, one system ↓"
        checked={CHECKED}
        repoUrl={REPO_URL}
      />
      <Overview />
      <GameFlow />
      <Domain />
      <Data />
      <Infrastructure />
      <TradeOffs />
      <About
        kicker="About · my role and how it was built"
        role={
          <>
            <p className="m-0">
              Built solo by Piotr Pieprzyk, a senior frontend engineer moving to fullstack. A rough prototype in 2024–25, then a rewrite from June to October 2026: backend,
              frontend, PostgreSQL, AWS and Terraform. Backend, AWS and Terraform were new to me; this project is where I practised them end to end.
            </p>
            <p className="mt-4 mb-0">
              I wrote it with Claude Code in a fixed loop driven by{" "}
              <a href={PLUGINS_URL} target="_blank" rel="noreferrer" data-cta="plugins">
                my own skills
              </a>
              : a story spec first, then a black-box test from the story, then the code that makes it pass. It&apos;s the same way I&apos;ve worked every day in commercial
              projects for about a year.
            </p>
          </>
        }
        extra={
          <div className="mt-10 max-w-[760px]">
            <div className="text-[18px] font-semibold tracking-[-0.01em]">What I learned</div>
            <ul className="m-0 mt-3 list-none p-0">
              {LEARNED.map((l) => (
                <li key={l} className="border-t border-frame py-2.5 text-[15px] leading-[1.55] text-ink-2">
                  {l}
                </li>
              ))}
            </ul>
          </div>
        }
        cards={[
          {
            title: "Open to remote B2B",
            body: "Fullstack or senior frontend contracts, React/Next.js, Node.js and AWS.",
            links: [
              { href: LINKEDIN_URL, cta: "linkedin", label: "LinkedIn ↗" },
              { href: CV_URL, cta: "cv", label: "CV ↗" },
            ],
          },
          {
            title: "See it running",
            body: (
              <>
                The AWS stack is paused to save cost. Run it locally with <code>docker compose up --build</code>, or ask me and I&apos;ll start it live in about five minutes.
              </>
            ),
            links: [
              { href: REPO_URL, cta: "repo", label: "Repository ↗" },
              { href: LINKEDIN_URL, cta: "live-demo", label: "Ask for a live demo ↗" },
            ],
          },
          {
            title: "Other case study",
            body: "simple-shop: a serverless art shop on AWS for about $0.2 a month that never sells the same piece twice.",
            links: [{ href: SHOP_CASE_URL, cta: "shop-case", label: "Read it ↗" }],
          },
        ]}
        colophon="This page is a static Next.js site on S3 and CloudFront, deployed with SST. It reuses the engine of the shop's case page."
        checked={CHECKED}
        repoUrl={REPO_URL}
      />
    </main>
  );
}
