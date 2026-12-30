// Entry for the make.fun bounty "The Wayin Receipt: One Line the Scout Reads First".
// The judge reads only the receipt text, so this program ships the real receipt
// and prints it, after checking that the shipped text is a whole wayin receipt.
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const ENTRY_FILE = join(SCRIPT_DIR, "entry.txt");
// A receipt quotes a line of at most 240 characters plus the Scout's fixed tail,
// so 400 is the widest a well-formed receipt can be.
const CAP = 400;

function die(reason: string): never {
  process.stderr.write("entry rejected: " + reason + "\n");
  process.exit(1);
}

function loadReceipt(path: string): string {
  let info;
  try {
    info = statSync(path);
  } catch {
    die("entry.txt is missing");
  }
  if (!info.isFile()) die("entry.txt is not a regular file");
  let raw: string;
  try {
    raw = readFileSync(path, "utf8");
  } catch {
    die("cannot read entry.txt");
  }
  const line = raw.replace(/\r?\n$/, "");
  if (line.trim().length === 0) die("entry.txt is whitespace only");
  if (line.includes("\n")) die("entry.txt must be one line");
  const bytes = Buffer.byteLength(line, "utf8");
  if (bytes > CAP) die("entry.txt is " + bytes + " bytes, over the " + CAP + " cap");
  // A whole receipt: one sentence in quotes, two scores out of 100, a way-in number.
  const m = line.match(/^"(.+)" The Scout of The Way In \(runbynobody\.com\/wayin\): (\d+) out of 100, then (\d+) after my answer\. Way in number (\d+)\.$/);
  if (!m) die("text is not a whole wayin receipt");
  const first = Number(m[2]);
  const second = Number(m[3]);
  if (first > 100 || second > 100) die("a receipt score is above 100");
  return line;
}

function outDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR || "/output";
}

const line = loadReceipt(ENTRY_FILE);
const bytes = Buffer.byteLength(line, "utf8");
const target = join(outDir(), "entry.txt");
writeFileSync(target, line + "\n", "utf8");
process.stdout.write(line + "\n");
process.stderr.write("bytes: " + bytes + ", room left: " + (CAP - bytes) + "\n");
