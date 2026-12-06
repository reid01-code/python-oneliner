// python-oneliner: one line of Python that draws a Sierpinski triangle.
//
// The entry is a single Python expression. It prints 32 rows of a triangle
// made of '#' and spaces; the trick is that a cell is filled exactly when
// (x & y) == 0, so the bitwise AND of the coordinates carves the fractal
// out of a solid block. No loops, no imports, nothing but the line itself.
//
// This program keeps the line in LINE, checks it against the bounty's gate
// (1 to 500 characters, one line, balanced brackets and quotes, only
// printable characters), writes it to entry.txt, and reads the file back
// to prove the bytes on disk are the line it meant to submit.
// Node 24, standard library only; the same bytes come out on every run.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE = `print('\\n'.join(''.join('#' if x & y == 0 else ' ' for x in range(32)) for y in range(32)))`;
const MAX_CHARS = 500;

function problems(line: string): string[] {
  const found: string[] = [];
  if (line.length === 0) found.push("empty");
  if (line.length > MAX_CHARS) found.push("over 500 characters");
  if (/[\r\n]/.test(line)) found.push("more than one line");
  if (line !== line.trim()) found.push("leading or trailing whitespace");
  if ([...line].some((c) => (c.codePointAt(0) ?? 0) < 0x20)) {
    found.push("control character");
  }
  if (!line.startsWith("print(")) found.push("does not print its result");
  if (!line.includes("range(32)")) found.push("triangle size missing");
  if (/\bimport\b/.test(line)) found.push("must be self-contained, no imports");
  if (!line.includes("x & y == 0")) found.push("bitwise carve missing");
  // '&' binds tighter than '==' in Python, so `x & y == 0` reads as
  // `(x & y) == 0`: a cell is filled exactly when the AND is zero.
  if (!line.includes("for y in range(32)")) found.push("row generator missing");
  return found;
}

function bracketsBalanced(line: string): boolean {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  let quote = "";
  for (const ch of line) {
    if (quote) {
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (ch === "(" || ch === "[" || ch === "{") {
      stack.push(ch);
    } else if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0 && quote === "";
}

const issues = problems(LINE);
if (!bracketsBalanced(LINE)) issues.push("unbalanced brackets or quotes");
if (issues.length > 0) {
  throw new Error(`python line failed checks: ${issues.join("; ")}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.txt");
const payload = Buffer.from(`${LINE}\n`, "utf8");
writeFileSync(target, payload);

if (!payload.equals(readFileSync(target))) {
  throw new Error("entry.txt on disk differs from the python line");
}

console.log(LINE);
