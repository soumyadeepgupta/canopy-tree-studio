// Unit tests for tree reading, editing and name handling.
// Run with:  npm test   (or: node --test tests/unit.test.mjs)
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadCore, plain, tipNames, rootDistance, totalLength } from "./core.mjs";

const beta = loadCore("beta/index.html");
const stable = loadCore("index.html");
const close = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} vs ${b}`);

/* ---------- reading trees ---------- */

test("reads a Newick tree with branch lengths and bootstrap values", () => {
  for (const core of [beta, stable]) {
    const { root } = core.parseTreeText("((A:0.1,B:0.2)95:0.05,C:0.3);");
    core.relink(root);
    assert.deepEqual(tipNames(core, root), ["A", "B", "C"]);
    assert.equal(root.children[0].support, "95");
    assert.equal(root.children[0].len, 0.05);
  }
});

test("reads quoted names with spaces and escaped quotes", () => {
  const { root } = beta.parseTreeText("('Apis mellifera':1,'O''Brien sp.':2);");
  assert.deepEqual(tipNames(beta, root), ["Apis mellifera", "O'Brien sp."]);
});

test("reads IQ-TREE SH-aLRT/UFBoot pairs and uses the last value", () => {
  const { root } = beta.parseTreeText("((A:1,B:2)85.5/99:1,C:3);");
  assert.equal(root.children[0].support, "85.5/99");
  assert.equal(beta.supportValue("85.5/99"), 99);
});

test("reads posterior probabilities as percentages", () => {
  assert.equal(beta.supportValue("0.97"), 97);
  assert.equal(beta.supportValue("1"), 100);
  assert.equal(beta.supportValue(null), null);
});

test("reads a BEAST-style NEXUS file with a translate table and several trees", () => {
  const nex = `#NEXUS
begin trees;
  translate 1 Apis_mellifera, 2 Bombus_terrestris, 3 'Vespa crabro';
  tree STATE_0 [&lnP=-1234.5,joint=-1300] = [&R] ((1:0.1,2:0.12)[&posterior=0.99]:0.05,3:0.2);
  tree STATE_1000 [&lnP=-1230.1] = [&R] ((1:0.11,3:0.2)[&posterior=0.7]:0.05,2:0.12);
  tree STATE_2000 = [&R] ((2:0.1,3:0.2):0.05,1:0.1);
end;`;
  const sp = beta.splitTrees(nex);
  assert.equal(sp.trees.length, 3);
  assert.deepEqual(plain(sp.names), ["STATE_0", "STATE_1000", "STATE_2000"]);
  const t0 = beta.parseOneTree(sp.trees[0], sp.translate);
  assert.deepEqual(tipNames(beta, t0), ["Apis_mellifera", "Bombus_terrestris", "Vespa crabro"]);
  assert.equal(t0.children[0].support, "0.99");
});

test("splits several Newick trees, even with a semicolon inside a comment", () => {
  const sp = beta.splitTrees("[run 1; best tree]((A,B),C);\n((A,C),B);\n((B,C),A);");
  assert.equal(sp.trees.length, 3);
  assert.deepEqual(tipNames(beta, beta.parseOneTree(sp.trees[2])), ["A", "B", "C"]);
});

test("reports a clear error for unbalanced brackets", () => {
  assert.throws(() => beta.parseTreeText("((A,B),C;"), /Unbalanced brackets/);
});

/* ---------- rooting and export ---------- */

test("rerooting keeps every tip and the total tree length", () => {
  for (const core of [beta, stable]) {
    const { root } = core.parseTreeText("(((A:1,B:2):0.5,C:3):0.2,(D:1,E:4):0.7);");
    core.relink(root);
    const before = totalLength(core, root), tips = tipNames(core, root);
    const d = core.tipsOf(root).find(n => n.name === "D");
    const nr = core.relink(core.reroot(root, d, 0.5));
    assert.deepEqual(tipNames(core, nr), tips);
    close(totalLength(core, nr), before, "total length");
  }
});

test("midpoint rooting puts the root halfway along the longest path", () => {
  const { root } = beta.parseTreeText("(((A:1,B:2):0.5,C:3):0.2,(D:1,E:4):0.7);");
  beta.relink(root);
  const nr = beta.relink(beta.midpointRoot(root));
  const [left, right] = nr.children.map(c => Math.max(...beta.tipsOf(c).map(rootDistance)));
  close(left, right, "farthest tip on each side");
});

test("Newick export reads back to the same tree", () => {
  for (const core of [beta, stable]) {
    const src = "(('Apis mellifera':0.1,B:0.25)95:0.05,(C:0.3,D:0.1)70:0.2);";
    const a = core.relink(core.parseTreeText(src).root);
    const b = core.relink(core.parseTreeText(core.toNewick(a, true)).root);
    assert.deepEqual(tipNames(core, b), ["Apis_mellifera", "B", "C", "D"]);
    close(totalLength(core, a), totalLength(core, b), "total length");
  }
});

/* ---------- editing ---------- */

test("deleting a tip merges the leftover branch and keeps distances", () => {
  const root = beta.relink(beta.parseTreeText("((A:1,B:2):0.5,(C:3,D:1):0.4);").root);
  const a = beta.tipsOf(root).find(n => n.name === "A");
  const nr = beta.relink(beta.pruneNode(root, a));
  assert.deepEqual(tipNames(beta, nr), ["B", "C", "D"]);
  close(rootDistance(beta.tipsOf(nr).find(n => n.name === "B")), 2.5, "B to root");
});

test("deleting the root is refused", () => {
  const root = beta.relink(beta.parseTreeText("(A,B);").root);
  assert.equal(beta.pruneNode(root, root), null);
});

test("weak nodes merge into polytomies and tip distances stay the same", () => {
  const root = beta.relink(beta.parseTreeText("(((A:1,B:1)50:0.5,C:2)90:0.3,(D:1,E:1)99:0.2);").root);
  const before = Object.fromEntries(beta.tipsOf(root).map(n => [n.name, rootDistance(n)]));
  assert.equal(beta.collapseWeak(root, 70), 1);
  beta.relink(root);
  assert.equal(root.children[0].children.length, 3);
  for (const n of beta.tipsOf(root)) close(rootDistance(n), before[n.name], n.name);
});

/* ---------- names and italics ---------- */

test("finds genus names after GenBank accession numbers", () => {
  assert.equal(beta.genusOf("JN861749.1_Chironomus_tepperi"), "Chironomus");
  assert.equal(beta.accOf("JN861749.1_Chironomus_tepperi"), "JN861749.1");
  assert.equal(beta.stripAccession("JN861749.1_Chironomus_tepperi"), "Chironomus_tepperi");
  assert.equal(beta.groupKey("OP006245.1_Cricotopus_cf._montanus", "species"), "Cricotopus montanus");
  assert.equal(beta.groupKey("PP761360.1_Orthocladius_sp.", "species"), "Orthocladius sp.");
});

test("italicises genus and species only, never qualifiers or codes", () => {
  const show = s => beta.taxonHTML(s).replace(/<tspan font-style="italic">([^<]*)<\/tspan>/g, "[$1]");
  assert.equal(show("PX067973.1 Heterotrissocladius sp. 1XL"), "PX067973.1 [Heterotrissocladius] sp. 1XL");
  assert.equal(show("OP006245.1 Cricotopus cf. montanus"), "OP006245.1 [Cricotopus] cf. [montanus]");
  assert.equal(show("PP761355.1 Potthastia montium group sp."), "PP761355.1 [Potthastia] [montium] group sp.");
  assert.equal(show("Chironominae"), "Chironominae");
});

/* ---------- data tables ---------- */

test("reads tables from Excel (tabs), CSV with quotes, and semicolons", () => {
  assert.deepEqual(plain(beta.parseTable("Tip\tValue\nA\t1\n")), [["Tip", "Value"], ["A", "1"]]);
  assert.deepEqual(plain(beta.parseTable('Tip,Note\nA,"x, y"\n')), [["Tip", "Note"], ["A", "x, y"]]);
  assert.deepEqual(plain(beta.parseTable("Tip;Value\nA;2,5\n")), [["Tip", "Value"], ["A", "2,5"]]);
});

test("matches table rows to tips by name, accession, name without accession, or genus", () => {
  const names = ["JN861749.1_Chironomus_tepperi", "MZ747092.1_Chironomus_nipponensis", "OP006245.1_Cricotopus_cf._montanus", "PQ473725.1_Simulium_bidentatum"];
  const rows = [["JN861749.1", "by accession"], ["Chironomus nipponensis", "by species name"], ["Cricotopus", "by genus"]];
  const m = beta.matchRows(names, rows);
  assert.equal(m.get(names[0])[1], "by accession");
  assert.equal(m.get(names[1])[1], "by species name");
  assert.equal(m.get(names[2])[1], "by genus");
  assert.equal(m.has(names[3]), false);
});

test("main app: voucher, isolate, strain and the codes after them stay upright", () => {
  const show = s => stable.taxonHTML(s).replace(/<tspan font-style="italic">([^<]*)<\/tspan>/g, "[$1]");
  assert.equal(show("Chironomus riparius voucher XL123"), "[Chironomus] [riparius] voucher XL123");
  assert.equal(show("MN987654.1 Procladius sp. voucher BIOUG01234-A05"), "MN987654.1 [Procladius] sp. voucher BIOUG01234-A05");
  assert.equal(show("Cricotopus sylvestris isolate WL-12"), "[Cricotopus] [sylvestris] isolate WL-12");
  assert.equal(show("MT123456.1 Stictochironomus akizukii haplotype H3"), "MT123456.1 [Stictochironomus] [akizukii] haplotype H3");
  assert.equal(show("PX067973.1 Heterotrissocladius sp. 1XL"), "PX067973.1 [Heterotrissocladius] sp. 1XL");
  assert.equal(show("OP006245.1 Cricotopus cf. montanus"), "OP006245.1 [Cricotopus] cf. [montanus]");
  assert.equal(show("Rosa canina var. dumalis"), "[Rosa] [canina] var. [dumalis]");
  assert.equal(show("Apis mellifera ligustica"), "[Apis] [mellifera] [ligustica]");
  assert.equal(show("Chironominae"), "Chironominae");
});

test("main app: names above genus (orders, families, classes) are never italic, genera are", () => {
  const show = s => stable.taxonHTML(s).replace(/<tspan font-style="italic">([^<]*)<\/tspan>/g, "[$1]");
  const orders = "Collembola Protura Diplura Archaeognatha Zygentoma Ephemeroptera Odonata Zoraptera Dermaptera Plecoptera Orthoptera Phasmatodea Embioptera Grylloblattodea Mantophasmatodea Mantodea Blattodea Psocodea Thysanoptera Hemiptera Hymenoptera Raphidioptera Megaloptera Neuroptera Coleoptera Strepsiptera Trichoptera Lepidoptera Diptera Mecoptera Siphonaptera".split(" ");
  for (const o of orders) assert.equal(show(o), o, `${o} is an order`);
  for (const h of ["Insecta", "Mammalia", "Chironomidae", "Orthocladiinae", "Tanytarsini", "Rosaceae", "Passeriformes", "Ascomycota"]) assert.equal(show(h), h);
  for (const g of ["Chironomus", "Spodoptera", "Ischnura", "Lucina"]) assert.equal(show(g), `[${g}]`, `${g} is a genus`);
  assert.equal(show("Lepidoptera Noctuidae Spodoptera litura"), "Lepidoptera Noctuidae [Spodoptera] [litura]");
});

test("beta: the same italics rules as the main app", () => {
  const show = s => beta.taxonHTML(s).replace(/<tspan font-style="italic">([^<]*)<\/tspan>/g, "[$1]");
  for (const name of ["Chironomus riparius voucher XL123", "Collembola", "Mantodea", "Lepidoptera Noctuidae Spodoptera litura", "PX067973.1 Heterotrissocladius sp. 1XL"])
    assert.equal(show(name), stable.taxonHTML(name).replace(/<tspan font-style="italic">([^<]*)<\/tspan>/g, "[$1]"), name);
});
