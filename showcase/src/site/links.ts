// Where the page lives and what it says about itself. Kept in one place so the hero, the footer,
// the link-preview image and the share metadata say the same thing.

/** The page's own address, used for absolute Open Graph URLs. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://case.ttt.piotrpieprzyk.com").replace(/\/$/, "");
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

/** The repository is public, so source links are on unless the build sets NEXT_PUBLIC_REPO_URL="". */
export const REPO_URL = (process.env.NEXT_PUBLIC_REPO_URL ?? "https://github.com/PiotrPieprzyk/tic-tac-toe-game-with-server").replace(/\/$/, "");
export const REPO_BRANCH = process.env.NEXT_PUBLIC_REPO_BRANCH || "master";

export const APP_URL = "https://ttt.piotrpieprzyk.com";
export const SHOP_CASE_URL = "https://case.shop.piotrpieprzyk.com";
export const LINKEDIN_URL = "https://www.linkedin.com/in/piotr-pieprzyk/";
export const CV_URL = "https://piotrpieprzyk.com/Piotr-Pieprzyk-CV.pdf";
export const PLUGINS_URL = "https://github.com/PiotrPieprzyk/claude-plugins";

export const BRAND = "tic-tac-toe";
export const TITLE = "tic-tac-toe, explained: the backend half of fullstack, on purpose";
export const HEADLINE =
  "I over-engineered tic-tac-toe on purpose: to learn the backend half of fullstack, from a domain model to PostgreSQL and Terraform on AWS.";
export const DESCRIPTION =
  "A multiplayer tic-tac-toe built to learn backend: DDD, REST and websockets, PostgreSQL, Docker and Terraform on AWS. Five interactive diagrams, with the trade-offs.";

/** The commit the diagram content was last checked against (design/diagrams.md). */
export const CHECKED = "master · b21e869 · checked 2026-11-30";

export const LENSES = [
  ["00", "Overview", "overview"],
  ["01", "Game flow", "game-flow"],
  ["02", "Domain", "domain"],
  ["03", "Data", "data"],
  ["04", "Infrastructure", "infrastructure"],
  ["05", "Trade-offs", "trade-offs"],
] as const;
