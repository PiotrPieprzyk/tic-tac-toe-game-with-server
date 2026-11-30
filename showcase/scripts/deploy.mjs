// Loads showcase/.env into the environment and runs `sst deploy --stage production`.
// Variables already set in the shell win over .env. Extra arguments are passed on to sst,
// e.g. `pnpm deploy:prod --stage dev`.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const envFile = fileURLToPath(new URL("../.env", import.meta.url));

if (!existsSync(envFile)) {
  console.error("showcase/.env not found. Copy .env.example to .env and fill it in.");
  process.exit(1);
}
process.loadEnvFile(envFile);

if (process.env.SHOWCASE_DOMAIN) {
  const missing = ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_DEFAULT_ACCOUNT_ID"].filter(
    (name) => !process.env[name],
  );
  if (missing.length) {
    console.error(`SHOWCASE_DOMAIN is set, so .env also needs: ${missing.join(", ")}`);
    process.exit(1);
  }
}

// sst.exe is built with Go 1.23+, which no longer reports Windows directory junctions as symlinks.
// pnpm links every node_modules entry as a junction, so esbuild inside sst can't follow them when it
// bundles a Lambda ("Cannot read file node_modules/...: Incorrect function"). This restores the old
// behaviour.
if (process.platform === "win32") {
  process.env.GODEBUG = [process.env.GODEBUG, "winsymlink=0"].filter(Boolean).join(",");
}

const args = process.argv.slice(2);
const sstArgs = ["exec", "sst", "deploy", ...(args.includes("--stage") ? [] : ["--stage", "production"]), ...args];

const child = spawn("pnpm", sstArgs, { cwd: root, stdio: "inherit", shell: process.platform === "win32" });
child.on("exit", (code, signal) => process.exit(signal ? 1 : (code ?? 1)));
