// Builds the blog and publishes it to the blog/ folder of the gh-pages branch (GitHub Pages).
//
//   npm run deploy                                  -> sonyaaat/sleepstory, served at /sleepstory/blog/
//   npm run deploy -- --repo <owner>/<repo>         -> any other repo you can push to
//
// Only the blog/ folder on gh-pages is replaced; the phone demo at the root of gh-pages is left as it is.
// The build uses relative paths (base "./"), so it works in any folder.
// The new build is committed on top of the existing gh-pages branch (never a force push).

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const blogDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(blogDir, "dist");
const folder = "blog";

const option = (name) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const repo = option("--repo") ?? "sonyaaat/sleepstory";
const [owner, name] = repo.split("/");
if (!owner || !name) throw new Error(`--repo must look like owner/name, got "${repo}"`);

const git = (args, cwd) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();

// 1. Build.
execFileSync("npm", ["run", "build"], { cwd: blogDir, stdio: "inherit" });

// 2. Replace blog/ on top of the current gh-pages branch, in a temporary repo.
let source = "local";
try {
  source = git(["rev-parse", "--short", "HEAD"], blogDir);
} catch {
  /* not inside a git repo */
}
const url = `https://github.com/${repo}.git`;
const work = mkdtempSync(path.join(tmpdir(), "sleepstory-blog-pages-"));
try {
  git(["init", "-q"], work);
  git(["config", "core.autocrlf", "false"], work);
  if (git(["ls-remote", "--heads", url, "gh-pages"], work)) {
    git(["fetch", "-q", "--depth", "1", url, "gh-pages"], work);
    git(["checkout", "-q", "-b", "gh-pages", "FETCH_HEAD"], work);
  } else {
    git(["symbolic-ref", "HEAD", "refs/heads/gh-pages"], work);
  }
  const target = path.join(work, folder);
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  cpSync(outDir, target, { recursive: true });
  if (!existsSync(path.join(work, ".nojekyll"))) writeFileSync(path.join(work, ".nojekyll"), "");
  git(["add", "-A"], work);
  if (!git(["status", "--porcelain"], work)) {
    console.log(`\nNothing changed since the last blog deploy to ${repo}.`);
  } else {
    git(["commit", "-q", "-m", option("--message") ?? `deployed blog from ${source}`], work);
    git(["push", "-q", url, "HEAD:gh-pages"], work);
    console.log(`\nPublished the blog to ${repo} (gh-pages/${folder}).`);
  }
  console.log(`Site: https://${owner.toLowerCase()}.github.io/${name}/${folder}/`);
} finally {
  try {
    rmSync(work, { recursive: true, force: true });
  } catch {
    // a temp folder left behind is harmless
  }
}
