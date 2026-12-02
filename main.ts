import { mkdirSync, writeFileSync } from "node:fs";

const LINE = "make.fun: Prompt in. Product out. Payday in USDC.";

function validateEntry(text: string): void {
  const length = [...text].length;
  if (length < 1 || length > 140) {
    throw new Error(`Entry must be 1 to 140 characters, got ${length}.`);
  }
  if (text.trim().length === 0) {
    throw new Error("Entry must not be only white space.");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("Entry must be one line.");
  }
}

validateEntry(LINE);

try {
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", LINE, "utf8");
} catch {
  mkdirSync("output", { recursive: true });
  writeFileSync("output/entry.txt", LINE, "utf8");
}

console.log(LINE);
console.log(`Characters: ${[...LINE].length}`);
