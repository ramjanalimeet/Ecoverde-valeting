// Wrangler runs this before it deploys or uploads the Worker (wrangler.jsonc → build.command), including
// `wrangler preview`, which Cloudflare Workers Builds runs for pull-request branches.
//
// That preview deploy runs right after the dashboard's build command, which only does `next build`, so the
// OpenNext Worker (.open-next/worker.js) didn't exist and the deploy failed ("entry-point file ... not
// found"). If the Worker is missing, build it here. If it's already there — the production deploy, which
// builds with OpenNext first, or `npm run deploy` / `preview` / `upload` locally — do nothing.
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const worker = join(root, ".open-next", "worker.js");

if (process.env.ECOVERDE_OPEN_NEXT_BUILDING || process.env.WRANGLER_COMMAND === "types") process.exit(0);
if (existsSync(worker)) {
  console.log("[ensure-open-next] .open-next/worker.js found — using the existing OpenNext build.");
  process.exit(0);
}
console.log("[ensure-open-next] .open-next/worker.js not found — running `opennextjs-cloudflare build`.");
execSync("npx opennextjs-cloudflare build", {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, ECOVERDE_OPEN_NEXT_BUILDING: "1" },
});
