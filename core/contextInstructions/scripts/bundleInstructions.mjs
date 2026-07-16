#!/usr/bin/env node
/**
 * Regenerates bundledContent.ts from instructions/**/*.md
 * Run from core/contextInstructions: node scripts/bundleInstructions.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, "..");
const instructionsRoot = path.join(rootDir, "instructions");
const files = [];

function walk(dir, rel = "") {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const r = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walk(full, r);
    else if (entry.name.endsWith(".md")) files.push(r);
  }
}

walk(instructionsRoot);
files.sort();

const entries = files.map((rel) => {
  const content = fs.readFileSync(path.join(instructionsRoot, rel), "utf8");
  return `  ${JSON.stringify(rel)}: ${JSON.stringify(content)}`;
});

const out = `/**
 * Auto-generated bundled instruction file contents.
 * Source: core/contextInstructions/instructions/ (all .md files)
 * Regenerate by re-running scripts/bundleInstructions.mjs if you edit .md files.
 */
export const BUNDLED_INSTRUCTION_FILES: Record<string, string> = {
${entries.join(",\n")}
};
`;

fs.writeFileSync(path.join(rootDir, "bundledContent.ts"), out);
console.log(`Wrote ${files.length} files to bundledContent.ts`);
