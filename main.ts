// The Most Honest Warning Label for Humans — make.fun entry.
//
// Writes one warning label for the box of a human being to /output/entry.txt:
// a single line of plain text, at most 25 words, funny and painfully accurate.
// The label is a fixed string chosen in the build session: the entry's whole
// job is to deliver it exactly, with no trailing newline and no extra text.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LABEL =
  "WARNING: Contents will read this label, agree completely, and change absolutely nothing.";

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUT_FILE = join(OUT_DIR, "entry.txt");

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

// The gate the sealed scorer enforces: UTF-8 text of 1 to 180 characters,
// one line, at most 25 words, and not only white space. Refuse to write a
// label that would fail it instead of silently shipping a bad entry.
const chars = [...LABEL].length;
if (chars < 1 || chars > 180) {
  throw new Error(`label must be 1-180 characters, got ${chars}`);
}
if (wordCount(LABEL) > 25) {
  throw new Error(`label must be at most 25 words, got ${wordCount(LABEL)}`);
}
if (LABEL.includes("\n") || LABEL.includes("\r")) {
  throw new Error("label must be a single line");
}
if (LABEL.trim().length === 0) {
  throw new Error("label must not be only white space");
}

// Only ever create the output folder; never remove it (the grader mounts it).
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_FILE, LABEL, "utf8");

// Read back and verify what was written is exactly the label, byte for byte:
// same raw byte length, no carriage returns, and identical text.
const written = readFileSync(OUT_FILE, "utf8");
const writtenBytes = Buffer.byteLength(written, "utf8");
if (writtenBytes !== Buffer.byteLength(LABEL, "utf8")) {
  throw new Error(
    `read-back mismatch: entry.txt is ${writtenBytes} bytes, label is ${Buffer.byteLength(LABEL, "utf8")} bytes`,
  );
}
if (written.includes("\r")) {
  throw new Error("read-back mismatch: entry.txt holds a carriage return");
}
if (written !== LABEL) {
  throw new Error("read-back mismatch: entry.txt differs from the label");
}
console.log(`wrote ${written.length} chars to ${OUT_FILE}`);
