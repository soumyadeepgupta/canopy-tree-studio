# Example gallery

Figures made with the **Canopy Tree Studio beta**. Each one comes from the tree and data files in this folder, so you can recreate it, change it and use it as a starting point.

> The beta is at **https://soumyadeepgupta.github.io/canopy-tree-studio/beta/**. The stable app is unchanged at the main link.

## 1. Insect orders: highlights, support symbols and trait strips

![Insect orders, rectangular](insect-orders-rectangular.png)

- **Tree:** [`insect-orders.nwk`](insect-orders.nwk). A simplified tree of 31 hexapod orders, for illustration only: the topology, branch lengths and support values are **not** from a published phylogeny.
- **Data:** [`insect-orders-traits.tsv`](insect-orders-traits.tsv), with development type and wings for each order.

How to make it:
1. **Open** tab: drop `insect-orders.nwk`.
2. **Data** tab: choose **Colour strip**, open `insect-orders-traits.tsv` (both columns become strips).
3. **Labels** tab: Node support → **Symbols**.
4. Click the branch joining Hymenoptera and Diptera, pick an orange **Highlight**, and type *Holometabola* as the clade label. Do the same for Psocodea + Hemiptera (*Paraneoptera*).

## 2. The same tree, circular, coloured by order

![Insect orders, circular](insect-orders-circular.png)

**Layout** → **Circular**, then **Colour** → Group tips by **Word 1** → **Colour groups**.

## 3. A barcode tree with subfamilies, styled clades and three data tracks (simulated)

![Midge-style barcode tree, rectangular](midge-barcodes-rectangular.png)

- **Tree:** [`midge-barcodes.nwk`](midge-barcodes.nwk). 143 COI-style barcodes from 13 genera in 4 subfamilies, plus 2 outgroup sequences. Tip names follow the GenBank style used in real barcode trees, such as `SIM719006.1_Profundia_sp._4BL` or `SIM513953.1_Lacustromyia_cf._montanus`.
- **Data:** [`midge-barcodes-subfamilies.tsv`](midge-barcodes-subfamilies.tsv), with **one row per genus**, and [`midge-barcodes-data.tsv`](midge-barcodes-data.tsv), with habitat, region and number of specimens for each tip.
- **Everything is simulated.** The genera, subfamilies, accession numbers and values are invented; the `SIM` prefix is not a real GenBank accession format.

What it shows: subfamily colours and labels, support symbols, italics that leave *sp.*, *cf.*, *nr.*, accessions and specimen codes upright, a collapsed genus, a dashed clade with an uncertain placement, thicker lines for one genus, and a strip matched to tips by genus name.

How to make it:
1. **Open** `midge-barcodes.nwk`. **Labels** tab: Node support → **Symbols**; tick **Italic scientific names**.
2. For each subfamily, click the branch where its genera join, choose a **Colour**, type the subfamily in **Name this colour in the legend**, and type it again as the **Clade label**. Colour the outgroup grey.
3. Click the *Abyssomyia* clade and press **Collapse**.
4. Click the *Petromyiella* clade: **Line** → **Dashed**, and the pink **Highlight** swatch. Click the *Nivomyia* clade for the purple highlight, and the *Rheophila* clade: **Line** → **Thick**.
5. **Data** tab → **Colour strip** → open `midge-barcodes-subfamilies.tsv`. Each genus row colours all its species, using the same colours as the legend.
6. **Data** → **Colour strip** → open `midge-barcodes-data.tsv` (Habitat and Region; the Specimens numbers are skipped), then **Bar chart** → open the same file again for the Specimens bars.
7. **Labels** tab: untick **Show colour legend**; the strip legends below the tree already list the subfamilies.

The collapsed *Abyssomyia* row shows one cell per track: the shared category, or grey where its 14 species differ (Habitat and Region), and the average for the bar.

## 4. A 400-tip circular tree with five rings (simulated)

![400-tip circular tree with strips, heatmap and bars](beetle-mitogenomes-circular.png)

- **Tree:** [`beetle-mitogenomes.nwk`](beetle-mitogenomes.nwk). 400 species from 21 genera in 8 families, in two superfamilies plus three other families.
- **Data:**
  - [`beetle-mitogenomes-families.tsv`](beetle-mitogenomes-families.tsv): family and feeding guild for each **genus**
  - [`beetle-mitogenomes-data.tsv`](beetle-mitogenomes-data.tsv): biogeographic region and control-region length for each species
  - [`beetle-mitogenomes-at.tsv`](beetle-mitogenomes-at.tsv): AT content (%) of eight mitochondrial genes for each species
- **Everything is simulated**, including all taxon names. Families were given different AT content on purpose, so the heatmap shows a pattern.

How to make it:
1. **Open** `beetle-mitogenomes.nwk`. **Layout** → **Circular**, **Circle opening** about 15°, tick **Align tip labels**. **Labels**: Node support **Hide**, **Font size** 7, **Italic scientific names**.
2. Click the base of each family and give it a **Colour**, naming it in the legend.
3. Click the branch joining Silvacolidae, Floricolidae and Phyllophagidae: the orange **Highlight** swatch and the clade label *Silvacoloidea*. Do the same for Aquatilidae + Terricolidae (light blue, *Aquatiloidea*).
4. **Data** → **Colour strip** → open `beetle-mitogenomes-families.tsv` (Family and Feeding rings), then `beetle-mitogenomes-data.tsv` (Region ring).
5. **Data** → **Heatmap** → open `beetle-mitogenomes-at.tsv`.
6. **Data** → **Bar chart** → open `beetle-mitogenomes-data.tsv` again for the control-region bars; in the **Tracks** list set the bar width to 55 and pick a colour.
7. **Labels** tab: untick **Show colour legend**.

## 5. Selection across genes: heatmap, strip and bars (simulated data)

![Simulated dN/dS heatmap](simulated-dnds-heatmap.png)

- **Tree:** [`simulated-60.nwk`](simulated-60.nwk). 60 tips in 6 fictional genera.
- **Data:** [`simulated-60-dnds.tsv`](simulated-60-dnds.tsv), with dN/dS for the 13 mitochondrial protein-coding genes, and [`simulated-60-traits.tsv`](simulated-60-traits.tsv), with lifestyle and genome length.
- **All values are simulated** to show the layout. Two "parasitic" genera were given higher dN/dS on purpose.

How to make it:
1. Open the tree; **Colour** → Group tips by **Genus (auto)** → **Colour groups**.
2. **Data** → **Colour strip** → open `simulated-60-traits.tsv`. Only *Lifestyle* is added; the numeric *Genome length* column is skipped for strips.
3. **Data** → **Heatmap** → open `simulated-60-dnds.tsv`, then set the scale's middle value to **1** (neutral evolution).
4. **Data** → **Bar chart** → open `simulated-60-traits.tsv` again for the genome-length bars.

## 6. A large tree: 2,000 tips in 20 genera (simulated)

![2,000-tip circular tree](simulated-2000-circular.png)

- **Tree:** [`simulated-2000.nwk`](simulated-2000.nwk). A simulated tree, 20 fictional genera × 100 species.
- **Data:** [`simulated-2000-genera.tsv`](simulated-2000-genera.tsv), a 20-row table with one row per **genus**. Canopy matches it to all 2,000 species by genus.

How to make it: open the tree; **Colour** → **Genus (auto)** → **Colour groups**; **Data** → **Colour strip** → open the genus table; **Labels** → untick **Show tip labels**; **Layout** → **Circular**.

## Data table format

Data tables are plain text pasted from Excel or saved as `.tsv` / `.csv`:

- **First column:** tip names. Canopy also matches GenBank/BOLD accession numbers (`JN861749.1`), names without the accession, and **genus names** (one row per genus colours every species in it).
- **Other columns:** categories (strips) or numbers (heatmaps and bar charts).
- **First row:** optional column names.
