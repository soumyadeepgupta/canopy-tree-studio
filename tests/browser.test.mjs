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

/* ---------- main app 1.2.1 ---------- */
const MIDGE_TABLE = "Chironomus, Chironominae\nTanytarsus, Chironominae\nCricotopus, Orthocladiinae\nOrthocladius, Orthocladiinae\nTanypus, Tanypodinae\nProcladius, Tanypodinae";
const MIDGE_TREE = "(((JN1.1_Chironomus_tepperi:1,JN2.1_Chironomus_riparius_voucher_XL1:1):1,(JN3.1_Tanytarsus_sp._1XL:1,JN4.1_Tanytarsus_mendax:1):1):1,((JN5.1_Cricotopus_sylvestris:1,JN6.1_Orthocladius_sp.:1):1,(JN7.1_Tanypus_punctipennis:1,(JN8.1_Procladius_choreus:1,JN9.1_Cricotopus_bicinctus:1):1):1):1);";

async function openMain(tree) {
  const { page, errors } = await open("index.html");
  await page.evaluate(() => localStorage.clear());
  await page.reload(); await page.waitForTimeout(400);
  await page.fill("#paste", tree); await page.click("#loadPaste"); await page.waitForTimeout(300);
  await page.click('.tabs button[data-tab="colour"]');
  return { page, errors };
}

test("main app: genus + subfamily colouring gives two legends and splits a non-monophyletic subfamily", { skip }, async () => {
  const { page, errors } = await openMain(MIDGE_TREE);
  await page.fill("#taxTable", MIDGE_TABLE);
  await page.selectOption("#taxMode", "both");
  await page.click("#taxApply");
  await page.waitForTimeout(200);
  const colourLegend = await page.$$eval('[data-deco="legend"] [data-leg^="c:"]', els => els.filter(e => e.getAttribute("data-leg") !== "c:t").map(e => e.textContent));
  const hlLegend = await page.$$eval('[data-deco="hlegend"] [data-leg^="h:"]', els => els.map(e => e.textContent));
  assert.deepEqual(colourLegend.sort(), ["Chironomus", "Cricotopus", "Orthocladius", "Procladius", "Tanypus", "Tanytarsus"]);
  assert.deepEqual(hlLegend, ["Subfamily", "Chironominae", "Orthocladiinae", "Tanypodinae"]);
  // a Cricotopus nested inside Tanypodinae splits both subfamilies into two highlighted parts
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("canopy.tree")));
  let bgs = 0; (function walk(n) { if (n.bg) bgs++; n.children.forEach(walk); })(saved.t);
  assert.equal(bgs, 5, "Chironominae 1, Orthocladiinae 2 and Tanypodinae 2 (both split by the nested Cricotopus)");
  assert.deepEqual(errors, []);
  await page.close();
});

test("main app: subfamily-only colouring and the list-my-genera helper", { skip }, async () => {
  const { page, errors } = await openMain(MIDGE_TREE);
  await page.click("#taxFill");
  assert.match(await page.inputValue("#taxTable"), /^Chironomus, \?\nCricotopus, \?/);
  await page.fill("#taxTable", MIDGE_TABLE);
  await page.selectOption("#taxMode", "group");
  await page.click("#taxApply");
  await page.waitForTimeout(200);
  const legend = await page.$$eval('[data-deco="legend"] text', els => els.map(e => e.textContent));
  assert.deepEqual(legend, ["Subfamily", "Chironominae", "Orthocladiinae", "Tanypodinae"]);
  assert.equal(await page.locator('[data-deco="hlegend"]').count(), 0);
  assert.deepEqual(errors, []);
  await page.close();
});

test("main app: double-click renames a tip on the tree, and undo restores it", { skip }, async () => {
  const { page, errors } = await openMain(MIDGE_TREE);
  const tip = () => page.locator("text.tip", { hasText: "tepperi" }).first();
  for (let i = 0; i < 2; i++) { const b = await tip().boundingBox(); await page.mouse.click(b.x + 4, b.y + b.height / 2); await page.waitForTimeout(80); }
  assert.equal(await page.locator(".onTreeEdit").count(), 1, "editor opens");
  await page.fill(".onTreeEdit", "JN1.1 Chironomus newname");
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("text.tip", { hasText: "newname" }).count(), 1);
  const saved = await page.evaluate(() => localStorage.getItem("canopy.tree"));
  assert.match(saved, /JN1\.1_Chironomus_newname/, "underscores are kept in the stored name");
  await page.click("#undo");
  assert.equal(await page.locator("text.tip", { hasText: "tepperi" }).count(), 1);
  assert.deepEqual(errors, []);
  await page.close();
});

test("main app: a highlight can cover only the tip labels", { skip }, async () => {
  const { page, errors } = await openMain(MIDGE_TREE);
  await page.fill("#taxTable", MIDGE_TABLE); await page.selectOption("#taxMode", "both"); await page.click("#taxApply");
  const wholeArea = await page.$$eval('#core [fill-opacity="0.2"]', els => els.reduce((a, e) => { const r = e.getBBox(); return a + r.width * r.height; }, 0));
  await page.selectOption("#hlMode", "labels");
  await page.waitForFunction(w => [...document.querySelectorAll('#core [fill-opacity="0.2"]')].reduce((a, e) => { const r = e.getBBox(); return a + r.width * r.height; }, 0) !== w, wholeArea);
  const labelArea = await page.$$eval('#core [fill-opacity="0.2"]', els => els.reduce((a, e) => { const r = e.getBBox(); return a + r.width * r.height; }, 0));
  assert.ok(labelArea > 0 && labelArea < wholeArea, `labels-only area ${labelArea} is smaller than whole-clade area ${wholeArea}`);
  assert.deepEqual(errors, []);
  await page.close();
});

test("main app: tip labels can be bold and use another font, and the setting is remembered", { skip }, async () => {
  const { page, errors } = await open("index.html");
  await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(400);
  await page.click('.tabs button[data-tab="labels"]');
  await page.check("#tipBold"); await page.selectOption("#tipFont", "times");
  await page.waitForFunction(() => /Times/.test(document.querySelector("text.tip").getAttribute("font-family")));
  const tip = page.locator("text.tip").first();
  assert.equal(await tip.getAttribute("font-weight"), "700");
  assert.match(await tip.getAttribute("font-family"), /Times New Roman/);
  await page.reload(); await page.waitForTimeout(400);
  assert.equal(await page.locator("text.tip").first().getAttribute("font-weight"), "700", "remembered after reload");
  assert.deepEqual(errors, []);
  await page.close();
});

test("main app: one tip's label style overrides the general settings, and resets", { skip }, async () => {
  const { page, errors } = await openMain(MIDGE_TREE);
  await page.click('.tabs button[data-tab="labels"]'); await page.check("#italic");
  const info = txt => page.evaluate(t => { const e = [...document.querySelectorAll("text.tip")].find(x => x.textContent.includes(t)); return { w: e.getAttribute("font-weight"), s: e.getAttribute("font-size"), f: e.getAttribute("font-family"), it: e.querySelectorAll("tspan[font-style=italic]").length }; }, txt);
  const b = await page.locator("text.tip", { hasText: "tepperi" }).first().boundingBox();
  await page.mouse.click(b.x + 4, b.y + b.height / 2); await page.waitForTimeout(300);
  await page.click("#selcard details.lstyle summary");
  await page.selectOption("#lsIt", "none"); await page.selectOption("#lsB", "on"); await page.selectOption("#lsF", "georgia");
  await page.fill("#lsS", "20"); await page.press("#lsS", "Enter"); await page.waitForTimeout(200);
  assert.deepEqual(await info("tepperi"), { w: "700", s: "20", f: "Georgia, 'Times New Roman', serif", it: 0 });
  assert.equal((await info("riparius")).it, 2, "other tips keep the general italics");
  await page.click('#selcard [data-sel="lsReset"]'); await page.waitForTimeout(200);
  assert.equal((await info("tepperi")).it, 2, "reset returns to the general settings");
  assert.deepEqual(errors, []);
  await page.close();
});

/* ---------- beta 1.3.0-beta.2 ---------- */
async function openBeta(tree) {
  const { page, errors } = await open("beta/index.html");
  await page.evaluate(() => localStorage.clear());
  await page.reload(); await page.waitForTimeout(400);
  if (tree) { await page.evaluate(t => canopyAPI.loadText(t, "test"), tree); await page.waitForTimeout(200); }
  return { page, errors };
}

test("beta: the large circular example opens fully coloured, with a superfamily highlight legend", { skip }, async () => {
  const { page, errors } = await openBeta();
  await page.evaluate(() => canopyAPI.setOpts({ layout: "radial", showTips: false }));
  await page.click("#loadExampleBig");
  const p = await page.evaluate(() => JSON.parse(canopyAPI.projectJSON()));
  assert.equal(p.opts.layout, "circ");
  assert.equal(p.opts.showTips, true, "earlier settings are reset");
  assert.equal(p.tracks.length, 5);
  assert.deepEqual(p.hlLegend.map(e => e.name), ["Silvacoloidea", "Aquatiloidea"]);
  assert.equal((await page.evaluate(() => canopyAPI.state())).tips, 400);
  assert.equal(await page.locator("#undo").isDisabled(), true);
  await page.click("#loadExample");
  const q = await page.evaluate(() => JSON.parse(canopyAPI.projectJSON()));
  assert.equal(q.hlLegend.length, 0, "a new tree starts with an empty highlight legend");
  assert.deepEqual(errors, []);
  await page.close();
});

test("beta: genus + subfamily colouring with two legends, saved in project files", { skip }, async () => {
  const { page, errors } = await openBeta(MIDGE_TREE);
  await page.click('.tabs button[data-tab="colour"]');
  await page.fill("#taxTable", MIDGE_TABLE); await page.selectOption("#taxMode", "both"); await page.click("#taxApply");
  await page.waitForTimeout(200);
  const hl = await page.$$eval('[data-deco="hlegend"] [data-leg^="h:"]', els => els.map(e => e.textContent));
  assert.deepEqual(hl, ["Subfamily", "Chironominae", "Orthocladiinae", "Tanypodinae"]);
  const json = await page.evaluate(() => canopyAPI.projectJSON());
  await page.evaluate(() => canopyAPI.loadText("((A:1,B:1):1,C:2);", "other"));
  await page.evaluate(j => canopyAPI.loadProject(JSON.parse(j)), json);
  assert.equal(await page.locator('[data-deco="hlegend"] [data-leg^="h:"]').count(), 4, "highlight legend comes back with the project");
  assert.deepEqual(errors, []);
  await page.close();
});

test("beta: renaming on the tree keeps the original name for Restore original names", { skip }, async () => {
  const { page, errors } = await openBeta(MIDGE_TREE);
  const tip = () => page.locator("text.tip", { hasText: "tepperi" }).first();
  for (let i = 0; i < 2; i++) { const b = await tip().boundingBox(); await page.mouse.click(b.x + 4, b.y + b.height / 2); await page.waitForTimeout(80); }
  await page.fill(".onTreeEdit", "JN1.1 Chironomus newname"); await page.keyboard.press("Enter");
  assert.equal(await page.locator("text.tip", { hasText: "newname" }).count(), 1);
  const saved = await page.evaluate(() => JSON.parse(canopyAPI.projectJSON()).tree);
  let orig = null; (function walk(n) { if (n.name === "JN1.1_Chironomus_newname") orig = n.orig; n.children.forEach(walk); })(saved);
  assert.equal(orig, "JN1.1_Chironomus_tepperi");
  assert.deepEqual(errors, []);
  await page.close();
});

test("beta: per-tip label style and tip font", { skip }, async () => {
  const { page, errors } = await openBeta(MIDGE_TREE);
  await page.click('.tabs button[data-tab="labels"]'); await page.check("#italic"); await page.selectOption("#tipFont", "arial");
  await page.waitForFunction(() => /Arial/.test(document.querySelector("text.tip").getAttribute("font-family")));
  await page.waitForTimeout(200);
  const b = await page.locator("text.tip", { hasText: "tepperi" }).first().boundingBox();
  await page.mouse.click(b.x + 4, b.y + b.height / 2); await page.waitForTimeout(300);
  await page.click("#selcard details.lstyle summary"); await page.selectOption("#lsIt", "none"); await page.selectOption("#lsB", "on");
  await page.waitForTimeout(200);
  const info = t => page.evaluate(x => { const e = [...document.querySelectorAll("text.tip")].find(y => y.textContent.includes(x)); return [e.getAttribute("font-weight"), e.getAttribute("font-family").split(",")[0], e.querySelectorAll("tspan[font-style=italic]").length]; }, t);
  assert.deepEqual(await info("tepperi"), ["700", "Arial", 0]);
  assert.deepEqual(await info("riparius"), [null, "Arial", 2]);
  assert.deepEqual(errors, []);
  await page.close();
});

test("main app: opening a new tree clears the highlight legend", { skip }, async () => {
  const { page, errors } = await openMain(MIDGE_TREE);
  await page.fill("#taxTable", MIDGE_TABLE); await page.selectOption("#taxMode", "both"); await page.click("#taxApply");
  await page.waitForTimeout(200);
  assert.equal(await page.locator('[data-deco="hlegend"]').count(), 1);
  await page.click('.tabs button[data-tab="open"]'); await page.click("#loadExample"); await page.waitForTimeout(300);
  assert.equal(await page.locator('[data-deco="hlegend"]').count(), 0);
  assert.deepEqual(errors, []);
  await page.close();
});

/* ---------- subfamily labels: split groups, and re-applying a corrected list ---------- */
// Orthocladiinae falls into two separate parts here: (Cricotopus,Orthocladius) and a Cricotopus inside Tanypodinae.
// Tanypus and Procladius are neighbours in tip order, so Tanypodinae gets one bar spanning both.
for (const [label, file] of [["main app", "index.html"], ["beta", "beta/index.html"]]) {
  test(`${label}: every part of a split subfamily is named, and a corrected list leaves no old names`, { skip }, async () => {
    const { page, errors } = await open(file);
    await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(400);
    await page.fill("#paste", MIDGE_TREE); await page.click("#loadPaste"); await page.waitForTimeout(300);
    await page.click('.tabs button[data-tab="colour"]');
    const names = () => page.$$eval("#core text", els => els.filter(e => !e.classList.contains("tip") && !e.closest("[data-deco]")).map(e => e.textContent).filter(t => /inae$/.test(t)).sort());
    await page.fill("#taxTable", MIDGE_TABLE.replace(/Orthocladiinae/g, "Orthocladinae")); // misspelt first
    await page.selectOption("#taxMode", "both"); await page.click("#taxApply"); await page.waitForTimeout(250);
    assert.deepEqual(await names(), ["Chironominae", "Orthocladinae", "Orthocladinae", "Tanypodinae"]);
    await page.fill("#taxTable", MIDGE_TABLE);                                                  // corrected
    await page.click("#taxApply"); await page.waitForTimeout(250);
    assert.deepEqual(await names(), ["Chironominae", "Orthocladiinae", "Orthocladiinae", "Tanypodinae"]);
    // a label the user typed is kept when the colouring is applied again
    await page.click("#fit"); await page.waitForTimeout(200);
    await page.locator("text.clabel", { hasText: "Chironominae" }).first().click(); await page.waitForTimeout(150);
    await page.fill("#cladeLabel", "My Chironominae"); await page.press("#cladeLabel", "Enter"); await page.waitForTimeout(150);
    await page.click("#taxApply"); await page.waitForTimeout(250);
    assert.ok((await page.$$eval("#core text", els => els.map(e => e.textContent))).includes("My Chironominae"));
    assert.deepEqual(errors, []);
    await page.close();
  });
}
