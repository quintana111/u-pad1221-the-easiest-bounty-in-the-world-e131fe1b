// apricity — one word, and nothing else.
//
// The entry is a single word: the warmth of the sun in winter.
// The output file holds that word plus one trailing newline (9 bytes).

import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WORD = "apricity";

// All paths are resolved from this script's own directory, never from
// the caller's working directory. The grader runs `node /bot/main.ts`
// with cwd != /bot and the repo read-only, so nothing is read from or
// written into the repository itself.
const scriptDir = dirname(fileURLToPath(import.meta.url));

function ensureDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
}

function clearOutputContents(dir: string): void {
  // The output directory itself must survive; only its contents go.
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function pickTarget(): string {
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir && envDir.length > 0) {
    return join(envDir, "entry.txt");
  }
  const envPath = process.env.OUTPUT_PATH;
  if (envPath && envPath.length > 0) {
    return envPath;
  }
  const arg = process.argv[2];
  if (arg && arg.length > 0) {
    const candidate = isAbsolute(arg) ? arg : resolve(process.cwd(), arg);
    if (existsSync(candidate) && statSync(candidate).isDirectory()) {
      return join(candidate, "entry.txt");
    }
    return candidate;
  }
  return "/output/entry.txt";
}

const target = pickTarget();
const outDir = dirname(target);

// The default output lives outside the repo; /output itself is kept,
// only its previous contents are cleared.
ensureDir(outDir);
if (outDir === "/output") {
  clearOutputContents(outDir);
}

// scriptDir is the anchor for any repo-relative lookup; this entry
// needs none, but the anchor stays explicit so the runner never
// falls back to process.cwd() for file resolution.
void scriptDir;

writeFileSync(target, WORD + "\n", "utf8");
