// Loads the app's core functions (the block between /*PURE-START*/ and /*PURE-END*/)
// straight from an HTML file, so the tests always check the code people actually use.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

export const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function loadCore(file) {
  const html = fs.readFileSync(path.join(repoRoot, file), "utf8");
  const a = html.indexOf("/*PURE-START*/"), b = html.indexOf("/*PURE-END*/");
  if (a < 0 || b < 0) throw new Error(`Core block not found in ${file}`);
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(html.slice(a, b), ctx, { filename: file });
  return ctx; // top-level functions become properties of the context
}

// Small helpers used by several tests
// Values made inside the sandbox have their own Array type, so copy them before deepEqual
export const plain = x => JSON.parse(JSON.stringify(x));
export const tipNames = (core, root) => plain(core.tipsOf(root).map(n => n.name).sort());
export function rootDistance(node) { let d = 0; for (let n = node; n.parent; n = n.parent) d += n.len || 0; return d; }
export function totalLength(core, root) { let t = 0; core.each(root, n => { if (n.parent) t += n.len || 0; }); return t; }
