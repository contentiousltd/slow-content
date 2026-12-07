#!/usr/bin/env node
/**
 * The deviations ledger and the override CSS must agree.
 *
 * Every rule in the product's overrides.css exists because the design system
 * (@contentious/ui) does not yet answer something, and each block is tagged
 * with the ledger item it implements: a comment containing `ledger 12` (one
 * number or several, `ledger 4, 17`). This script fails when a tagged item has
 * no ledger entry (the CSS is inventing) or a rule carries no tag, and lists
 * ledger items that no longer have CSS (the system answered; the entry can
 * move to "Answered"). It is the mechanical step behind "delete when the
 * system answers".
 *
 * Suite copy, identical in every product: the Lexicon and Content Operating
 * Model introduced it (COM's ADR-COM-0005). Paths default to
 * docs/design-deviations.md and src/styles/overrides.css; pass others as
 * `--ledger <path> --overrides <path>`.
 */
import { readFileSync } from 'node:fs';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const LEDGER = arg('ledger', 'docs/design-deviations.md');
const OVERRIDES = arg('overrides', 'src/styles/overrides.css');

const ledger = readFileSync(LEDGER, 'utf8');
const css = readFileSync(OVERRIDES, 'utf8');

// Numbered items: "12. **Title.**" at the start of a line.
const items = new Set([...ledger.matchAll(/^(\d+)\.\s+\*\*/gm)].map((m) => Number(m[1])));
// Tags in the CSS: "ledger 12" or "ledger 4, 17" inside a comment.
const tagged = new Set(
  [...css.matchAll(/ledger\s+(\d+(?:\s*,\s*\d+)*)/gi)].flatMap((m) => m[1].split(/\s*,\s*/).map(Number)),
);

// Every comment block with a rule after it must carry a tag.
const untagged = [];
for (const block of css.split(/\n(?=\/\*)/)) {
  if (!/\{/.test(block)) continue; // comment-only
  if (!/ledger\s+\d/i.test(block)) untagged.push(block.trim().split('\n')[0].slice(0, 70));
}

const failures = [];
for (const n of [...tagged].sort((a, b) => a - b)) {
  if (!items.has(n)) failures.push(`${OVERRIDES} tags ledger ${n}, which is not in ${LEDGER}`);
}
for (const line of untagged) failures.push(`${OVERRIDES} has an untagged rule: ${line}`);

const closed = [...items].filter((n) => !tagged.has(n)).sort((a, b) => a - b);
if (closed.length) {
  console.log(`  · ledger items with no override CSS (answered, markup-only or informational): ${closed.join(', ')}`);
}
if (failures.length) {
  for (const f of failures) console.error(`  ✗ ${f}`);
  console.error('\ncheck:ledger failed. Every override carries its ledger number, and every number exists.');
  process.exit(1);
}
console.log(`✓ check:ledger — ${tagged.size} ledger item(s) implemented in ${OVERRIDES}, all recorded`);
