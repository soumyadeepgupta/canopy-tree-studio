// Browser tests: open the real pages in Chromium and use them like a person would.
// Needs Playwright:  npm install  &&  npx playwright install chromium
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { repoRoot } from "./core.mjs";

let chromium = null;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); } catch { /* not installed */ }
const skip = chromium ? false : "Playwright isn't installed (run: npm install && npx playwright install chromium)";
const url = file => pathToFileURL(path.join(repoRoot, file)).href;

let browser;
before(async () => { if (!skip) browser = await chromium.launch(); });
after(async () => { if (browser) await browser.close(); });

async function open(file) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  const errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  await page.goto(url(file));
  await page.waitForTimeout(600);
  return { page, errors };
}

test("stable app opens and draws the example tree", { skip }, async () => {
  const { page, errors } = await open("index.html");
  assert.equal(await page.locator("text.tip").count(), 31);
  assert.deepEqual(errors, []);
  await page.close();
});

test("beta opens with its own saved data, separate from the stable app", { skip }, async () => {
  const { page, errors } = await open("beta/index.html");
  const state = await page.evaluate(() => canopyAPI.state());
  assert.equal(state.tips, 31);
  assert.match(state.version, /beta/);
  const keys = await page.evaluate(() => Object.keys(localStorage));
  assert.ok(keys.every(k => k.startsWith("canopyBeta.")), `storage keys: ${keys}`);
  assert.deepEqual(errors, []);
  await page.close();
});

test("beta adds data tracks, switches layouts and exports a valid SVG", { skip }, async () => {
  const { page, errors } = await open("beta/index.html");
  await page.click('.tabs button[data-tab="data"]');
  await page.click("#trkDemo");
  assert.equal((await page.evaluate(() => canopyAPI.state())).tracks, 4);
  for (const layout of ["rect", "slant", "circ", "radial"]) {
    await page.evaluate(l => canopyAPI.setOpts({ layout: l }), layout);
    assert.ok(await page.locator("#core path").count() > 30, `${layout} draws branches`);
  }
  const bad = await page.evaluate(() => {
    const doc = new DOMParser().parseFromString(canopyAPI.svg("white"), "image/svg+xml");
    return doc.getElementsByTagName("parsererror").length;
  });
  assert.equal(bad, 0, "SVG export is well-formed XML");
  assert.deepEqual(errors, []);
  await page.close();
});

test("beta saves and reopens a project with tracks intact", { skip }, async () => {
  const { page, errors } = await open("beta/index.html");
  await page.click('.tabs button[data-tab="data"]');
  await page.click("#trkDemo");
  const json = await page.evaluate(() => canopyAPI.projectJSON());
  await page.evaluate(() => canopyAPI.loadText("((X:1,Y:1):1,Z:2);", "other"));
  assert.equal((await page.evaluate(() => canopyAPI.state())).tips, 3);
  await page.evaluate(j => canopyAPI.loadProject(j), json);
  const s = await page.evaluate(() => canopyAPI.state());
  assert.equal(s.tips, 31);
  assert.equal(s.tracks, 4);
  assert.deepEqual(errors, []);
  await page.close();
});

test("beta deletes a clade and undo brings it back", { skip }, async () => {
  const { page, errors } = await open("beta/index.html");
  await page.locator("text.tip", { hasText: "Diptera" }).click({ force: true });
  await page.click('#selcard [data-sel="parent"]');
  const cladeTips = await page.evaluate(() => canopyAPI.state().selectedTips);
  assert.ok(cladeTips >= 2, "a clade is selected");
  await page.click('#selcard [data-sel="delete"]');
  assert.equal((await page.evaluate(() => canopyAPI.state())).tips, 31 - cladeTips);
  await page.click("#undo");
  assert.equal((await page.evaluate(() => canopyAPI.state())).tips, 31);
  assert.deepEqual(errors, []);
  await page.close();
});

test("the main app's offline copy is never replaced by the beta", { skip }, async () => {
  // Service workers need a real web server, so serve the repository folder locally.
  const http = await import("node:http");
  const fs = await import("node:fs");
  const types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml" };
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/^\/app\//, "/");
    if (p.endsWith("/")) p += "index.html";
    const file = path.join(repoRoot, p);
    if (!file.startsWith(repoRoot) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}/app/`;
  const ctx = await browser.newContext();
  try {
    const page = await ctx.newPage();
    await page.goto(base);
    await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 15000 });
    await page.goto(base + "beta/");
    assert.match(await page.title(), /Beta/);
    await page.waitForTimeout(500);
    await ctx.setOffline(true);
    await page.goto(base);
    assert.doesNotMatch(await page.title(), /Beta/, "offline main app shows the stable version");
  } finally {
    await ctx.close();
    server.close();
  }
});

test("every gallery example opens and its tables match all tips", { skip }, async () => {
  const fs = await import("node:fs");
  const ex = f => fs.readFileSync(path.join(repoRoot, "examples", f), "utf8");
  const cases = [
    ["insect-orders.nwk", [["strip", "insect-orders-traits.tsv"]]],
    ["midge-barcodes.nwk", [["strip", "midge-barcodes-subfamilies.tsv"], ["strip", "midge-barcodes-data.tsv"], ["bar", "midge-barcodes-data.tsv"]]],
    ["beetle-mitogenomes.nwk", [["strip", "beetle-mitogenomes-families.tsv"], ["strip", "beetle-mitogenomes-data.tsv"], ["heat", "beetle-mitogenomes-at.tsv"], ["bar", "beetle-mitogenomes-data.tsv"]]],
    ["simulated-60.nwk", [["strip", "simulated-60-traits.tsv"], ["heat", "simulated-60-dnds.tsv"], ["bar", "simulated-60-traits.tsv"]]],
    ["simulated-2000.nwk", [["strip", "simulated-2000-genera.tsv"]]],
  ];
  const { page, errors } = await open("beta/index.html");
  for (const [tree, tables] of cases) {
    await page.evaluate(t => canopyAPI.loadText(t, "example"), ex(tree));
    const tips = (await page.evaluate(() => canopyAPI.state())).tips;
    assert.ok(tips > 0, `${tree} opens`);
    for (const [type, file] of tables) {
      const r = await page.evaluate(a => { const r = canopyAPI.addTracks(a[0], a[1], a[2]); return r.err || { matched: r.matched, made: r.made.length }; }, [type, ex(file), file]);
      assert.equal(r.matched, tips, `${file} as ${type} matches every tip of ${tree}`);
      assert.ok(r.made >= 1, `${file} makes a ${type} track`);
    }
    assert.match(await page.evaluate(() => canopyAPI.svg("white")), /^<svg/, `${tree} exports`);
  }
  assert.deepEqual(errors, []);
  await page.close();
});
