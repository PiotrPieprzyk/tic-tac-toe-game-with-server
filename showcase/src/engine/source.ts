// Cards link to the file they describe on GitHub. The repository is public, so links are on by
// default; build with NEXT_PUBLIC_REPO_URL="" to show paths as plain text instead.
import { REPO_BRANCH, REPO_URL } from "@/site/links";

export { REPO_URL };

export function sourceHref(srcPath?: string): string | undefined {
  if (!REPO_URL || !srcPath) return undefined;
  const kind = srcPath.endsWith("/") ? "tree" : "blob";
  return `${REPO_URL}/${kind}/${REPO_BRANCH}/${srcPath.replace(/\/$/, "")}`;
}
