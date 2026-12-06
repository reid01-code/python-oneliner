// Best one line of Python: draw a Sierpinski triangle in a single line.
//
// One print call builds 32 rows. For each row y and column x the cell is
// '#' exactly when (x & y) == 0 — the bitwise AND carves the fractal out
// of a solid square — and ' ' otherwise, with rows joined on a newline.
// No import, no loop statement, no helper: the whole picture is one
// expression. The '\\n' inside the template literal below is two source
// characters, backslash and n, so the Python line keeps its own escape
// sequence and prints real newlines when it runs.
// Node 24, standard library only. Every run produces the same bytes.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const pythonLine = `print('\\n'.join(''.join('#' if x & y == 0 else ' ' for x in range(32)) for y in range(32)))`;

const LIMIT = 500;

function validate(line: string): string[] {
  const bad: string[] = [];
  if (line.length === 0) bad.push("empty line");
  if (line.length > LIMIT) bad.push(`longer than ${LIMIT} characters`);
  if (line.includes("\n") || line.includes("\r")) {
    bad.push("not a single line");
  }
  if (line.trim() !== line) bad.push("whitespace at an end");
  for (const ch of line) {
    if ((ch.codePointAt(0) ?? 0) < 0x20) {
      bad.push("contains a control character");
      break;
    }
  }
  if (!line.startsWith("print(")) bad.push("must start with print(");
  if (line.includes("import")) bad.push("must be self-contained (no import)");
  if (!line.includes("range(32)")) bad.push("missing range(32)");
  if (!line.includes("x & y == 0")) bad.push("missing the x & y == 0 test");
  if (!line.includes("for y in range(32)")) bad.push("missing the row loop");
  return bad;
}

// Walk the line tracking open brackets and the current quote, if any.
// A closing bracket must match the most recent opener; a quote opens on
// its first occurrence and closes on the next unescaped one of the same
// kind. At the end nothing may be left open.
function isBalanced(line: string): boolean {
  const openers = ["(", "[", "{"];
  const closers: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const stack: string[] = [];
  let quote = "";
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quote !== "") {
      if (ch === "\\") {
        i += 1; // skip the escaped character after the backslash
      } else if (ch === quote) {
        quote = "";
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (openers.includes(ch)) {
      stack.push(ch);
    } else if (ch in closers) {
      if (stack.pop() !== closers[ch]) return false;
    }
  }
  return stack.length === 0 && quote === "";
}

const problems = validate(pythonLine);
if (!isBalanced(pythonLine)) problems.push("unbalanced brackets or quotes");
if (problems.length > 0) {
  throw new Error(`python line failed: ${problems.join("; ")}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.txt");
const bytes = Buffer.from(pythonLine + "\n", "utf8");
writeFileSync(dest, bytes);

const readBack = readFileSync(dest);
if (!bytes.equals(readBack)) {
  throw new Error("entry.txt on disk is not the python line");
}

console.log(pythonLine);
