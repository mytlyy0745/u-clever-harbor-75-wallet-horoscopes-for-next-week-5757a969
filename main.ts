// u-clever-harbor-75-wallet-horoscopes-for-next-week-5757a969: one-line text entry for make.fun.
// Reads entry.txt, enforces the competition gate, writes it byte-identical
// to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt), reads the
// output back and exits non-zero unless the bytes match.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 140;
const MAX_WORDS = 20;
const here = dirname(fileURLToPath(import.meta.url));
const input = readFileSync(join(here, "entry.txt"));
const text = input.toString("utf8");

// Improvement B: validate the whole competition gate up front, before any
// output directory is created or any byte is written. Every violation is
// collected and reported together, so a bad entry fails fast with one clear
// message and leaves no partial output behind.
function gateFailures(entry: string): string[] {
  const failures: string[] = [];
  const chars = [...entry].length;
  if (chars < 1 || chars > MAX_CHARS) {
    failures.push(chars + " characters, need 1 to " + MAX_CHARS);
  }
  if (entry.trim().length === 0) {
    failures.push("entry is only white space");
  }
  if (entry.includes("\n") || entry.includes("\r")) {
    failures.push("entry must be a single line");
  }
  if (MAX_WORDS !== null) {
    const words = entry.split(/\s+/).filter(Boolean).length;
    if (words > MAX_WORDS) {
      failures.push(words + " words, need at most " + MAX_WORDS);
    }
  }
  return failures;
}

const failures = gateFailures(text);
if (failures.length > 0) {
  console.error("gate failed: " + failures.join("; "));
  process.exit(1);
}
const chars = [...text].length;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
// Improvement A: verify the output file's parent directory exists (and is a
// real directory) before writing; create it if missing, fail with a clear
// message if something else blocks the path.
if (!existsSync(dirname(outPath))) {
  mkdirSync(dirname(outPath), { recursive: true });
}
if (!existsSync(dirname(outPath)) || !statSync(dirname(outPath)).isDirectory()) {
  console.error("output failed: parent directory " + dirname(outPath) + " is missing or not a directory");
  process.exit(1);
}
writeFileSync(outPath, input);
const back = readFileSync(outPath);
if (!back.equals(input)) {
  console.error("output bytes differ from entry.txt");
  process.exit(1);
}
console.log("wrote " + outPath + " (" + chars + " characters, bytes match)");
