// Last Words at One Percent — make.fun entry
// Writes the single line a phone battery says at 1% to entry.txt.
//
// Gate (sealed scorer): /output/entry.txt must be UTF-8 text of 1 to 200
// characters, not only white space. The line is one line, no trailing
// newline, so the file holds exactly the line and nothing else.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line, written fresh for this bounty: a phone battery's last words,
// petty and painfully true — it spent its final percent watching its owner
// type "phone dying lol" to someone who is literally holding a charger.
const LINE =
  "I spent my last percent watching you type 'phone dying lol' to someone holding a charger.";

// Gate validation, mirroring the sealed scorer's rules.
function validate(line: string): void {
  const chars = [...line]; // count Unicode code points, as the gate counts characters
  if (chars.length < 1 || chars.length > 200) {
    throw new Error(`line is ${chars.length} characters, gate needs 1-200`);
  }
  if (line.trim().length === 0) {
    throw new Error("line is only white space");
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("line must be a single line");
  }
  // The file must round-trip through UTF-8 byte for byte: what the judge
  // reads is exactly what was written, with no hidden characters.
  if (Buffer.from(line, "utf8").toString("utf8") !== line) {
    throw new Error("line does not round-trip through UTF-8");
  }
}

function main(): void {
  validate(LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outFile = join(outDir, "entry.txt");
  // No trailing newline: the file is exactly the line.
  writeFileSync(outFile, LINE, "utf8");
  // Read it back and re-validate what actually landed on disk, so a
  // write that silently changed the text fails loudly instead of shipping.
  const written = readFileSync(outFile, "utf8");
  if (written !== LINE) {
    throw new Error("entry.txt on disk differs from the line");
  }
  validate(written);
  console.log(`wrote ${outFile} (${[...LINE].length} chars)`);
}

main();
