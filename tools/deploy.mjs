#!/usr/bin/env node
// Deploy the portfolio Worker. Do not run until Rory says the site can go live.
// Copies web/ to .deploy-web, removes every "build:draft" block (the noindex tag and
// the draft banner), checks nothing draft-like is left, then runs wrangler.
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tmp = join(root, ".deploy-web");
const tmpToml = join(root, ".wrangler-deploy.toml");

rmSync(tmp, { recursive: true, force: true });
cpSync(join(root, "web"), tmp, { recursive: true });

const indexPath = join(tmp, "index.html");
const html = readFileSync(indexPath, "utf8");
const blocks = /[ \t]*<!-- build:draft:start -->[\s\S]*?<!-- build:draft:end -->[ \t]*\n?/g;
const found = html.match(blocks);
if (!found || found.length < 2) {
  console.error("deploy: expected the draft banner and noindex blocks in web/index.html, and did not find both.");
  process.exit(1);
}
const live = html.replace(blocks, "");
if (/noindex|draft-banner|Draft for review|build:draft/i.test(live)) {
  console.error("deploy: draft text is still in the page after stripping. Not deploying.");
  process.exit(1);
}
writeFileSync(indexPath, live);

// --dry-run: build .deploy-web and stop, so the live build can be checked locally.
if (process.argv.includes("--dry-run")) {
  console.log("deploy: dry run. Built .deploy-web with the draft blocks stripped. Nothing was deployed.");
  process.exit(0);
}

const toml = readFileSync(join(root, "wrangler.toml"), "utf8").replace(
  'directory = "./web"',
  'directory = "./.deploy-web"'
);
writeFileSync(tmpToml, toml);

const env = { ...process.env };
if (!env.WRANGLER_CACHE_DIR) env.WRANGLER_CACHE_DIR = join(root, ".wrangler-cache");

const result = spawnSync("npx", ["wrangler", "deploy", "-c", ".wrangler-deploy.toml"], {
  cwd: root,
  stdio: "inherit",
  env,
});

rmSync(tmpToml, { force: true });
if (existsSync(tmp)) {
  // leave .deploy-web for inspection after a failed deploy; always gitignored
}
process.exit(result.status ?? 1);
