// Runs every *.test.mjs file and shows a progress bar with elapsed time and ETA.
// Usage:  npm test
import { run } from "node:test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const files = fs.readdirSync(dir).filter(f => f.endsWith(".test.mjs")).sort().map(f => path.join(dir, f));
// Count tests up front so the bar knows the total (a test written inside a loop counts once per loop item)
const countTests = src => (src.match(/^\s*test\(/gm) || []).length +
  [...src.matchAll(/for \(const \[[^\]]*\] of (\[\[[\s\S]*?\]\])\) \{\s*\n\s*test\(/g)].reduce((n, m) => n + (m[1].match(/\],\s*\[/g) || []).length, 0);
const total = files.reduce((n, f) => n + countTests(fs.readFileSync(f, "utf8")), 0);

const tty = process.stdout.isTTY;
const start = Date.now();
let done = 0, passed = 0, skipped = 0;
const failures = [];
const secs = ms => (ms / 1000).toFixed(1) + "s";

function draw(label) {
  const elapsed = Date.now() - start;
  const eta = done ? (elapsed / done) * (total - done) : 0;
  const width = 28, filled = Math.round((Math.min(done, total) / Math.max(total, 1)) * width);
  const bar = "█".repeat(filled) + "░".repeat(width - filled);
  const line = `[${bar}] ${done}/${total}  elapsed ${secs(elapsed)}  ETA ${done ? secs(eta) : "…"}  ${label}`;
  if (tty) process.stdout.write("\r\x1b[2K" + line.slice(0, (process.stdout.columns || 120) - 1));
  else console.log(line);
}

console.log(`Running ${total} tests in ${files.length} files`);
draw("starting");
for await (const { type, data: t } of run({ files, concurrency: false })) {
  if (type !== "test:pass" && type !== "test:fail") continue;
  if (t.nesting !== 0 || t.details?.type === "suite") continue;
  done++;
  if (type === "test:pass") {
    if (t.skip) skipped++; else passed++;
    draw((t.skip ? "skipped: " : "✓ ") + t.name);
  } else {
    const err = t.details?.error;
    const msg = String(err?.cause?.message || err?.message || err).split("\n").slice(0, 8).join("\n");
    failures.push({ name: t.name, file: t.file, message: msg });
    draw("✗ " + t.name);
  }
}
if (tty) process.stdout.write("\n");
for (const f of failures) console.log(`\n✗ ${f.name}\n  ${path.basename(f.file || "")}\n  ${f.message.replace(/\n/g, "\n  ")}`);
console.log(`\n${passed} passed, ${failures.length} failed, ${skipped} skipped in ${secs(Date.now() - start)}`);
if (skipped) console.log("Some browser tests were skipped: run  npm install && npx playwright install chromium  to include them.");
process.exitCode = failures.length ? 1 : 0;
