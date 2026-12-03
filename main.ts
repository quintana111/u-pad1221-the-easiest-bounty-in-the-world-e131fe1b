import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/**
 * The locked entry word for this bounty.
 * Nine letters, one word, no trailing newline: the file must be
 * byte-identical to "ineffable" and nothing else.
 */
const WORD = "ineffable";

/** Fallback destination when no env var or argument points elsewhere. */
const FALLBACK = "/output/entry.txt";

/**
 * Decide whether a supplied path names a directory.
 * An existing directory, or a path with a trailing separator, counts
 * as a directory; anything else is taken as the file itself.
 */
function isDirectoryPath(candidate: string): boolean {
  if (candidate.endsWith("/") || candidate.endsWith("\\")) {
    return true;
  }
  try {
    return existsSync(candidate) && statSync(candidate).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Work out where the entry goes, in the contract's priority order:
 *   1. MAKEFUN_OUTPUT_DIR - a directory, entry.txt inside it.
 *   2. OUTPUT_PATH - used exactly as given.
 *   3. argv[2] - a directory gets entry.txt inside it, a file is used as-is.
 *   4. /output/entry.txt.
 *
 * Absolute paths are honoured verbatim; relative ones are resolved
 * against the working directory, never against this script's folder.
 */
function resolveDestination(): string {
  const fromEnvDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnvDir !== undefined && fromEnvDir !== "") {
    return resolve(fromEnvDir, "entry.txt");
  }

  const fromEnvPath = process.env.OUTPUT_PATH;
  if (fromEnvPath !== undefined && fromEnvPath !== "") {
    return resolve(fromEnvPath);
  }

  const fromArg = process.argv[2];
  if (fromArg !== undefined && fromArg !== "") {
    const target = resolve(fromArg);
    return isDirectoryPath(target) ? join(target, "entry.txt") : target;
  }

  return FALLBACK;
}

function main(): void {
  const destination = resolveDestination();
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, WORD, "utf8");
}

main();
