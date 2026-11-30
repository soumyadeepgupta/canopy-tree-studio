<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/canopy-lockup-dark.png">
    <img src="assets/canopy-lockup-light.png" alt="Canopy Tree Studio" width="400">
  </picture>
</p>

<p align="center"><b>Canopy Tree Studio™</b>: a free, colourful phylogenetic tree viewer that runs entirely in your web browser.<br>No installation, no uploads: your trees stay on your computer.</p>

<p align="center"><a href="https://soumyadeepgupta.github.io/canopy-tree-studio/"><b>Open the app</b></a> · <a href="https://soumyadeepgupta.github.io/canopy-tree-studio/beta/">Try the beta</a> · <a href="examples/">Example gallery</a></p>

<p align="center"><a href="https://github.com/soumyadeepgupta/canopy-tree-studio/actions/workflows/tests.yml"><img src="https://github.com/soumyadeepgupta/canopy-tree-studio/actions/workflows/tests.yml/badge.svg" alt="Tests"></a></p>

---

## Features

**Reading trees**
- Newick and NEXUS, including IQ-TREE `.treefile` / `.contree`, RAxML, MrBayes and BEAST output
- NEXUS translate tables and BEAST/MrBayes `[&posterior=…]` annotations
- IQ-TREE SH-aLRT/UFBoot support pairs (e.g. `85/99`)

**Layouts**
- Rectangular, slanted, circular (adjustable opening angle) and unrooted
- With or without branch lengths, aligned tip labels, adjustable width and spacing

**Editing**
- Click a branch to select a clade, then colour it, shade its background, add a clade label, collapse it, rotate it or reroot on it
- Midpoint rooting, ladderizing, undo

**Annotation**
- Support values as numbers or colour-coded dots, with a minimum threshold
- Numbers are placed automatically so they never overlap
- Colour tips by genus or name prefix, or paste a two-column table (tip, group or #colour); a legend is built automatically
- Colour by subfamily (or family or tribe): by subfamily alone, or by genus with each subfamily highlighted; from a genus → subfamily list you paste or type
- Separate legends for branch colours and highlights, with your own titles, font, sizes and colours
- Highlights that cover the whole clade or only the tip labels
- Tip labels in your choice of font (Arial, Helvetica, Times New Roman, Georgia, Courier New), optionally bold
- Per-tip label style: change italics, bold, font or size for single tips or clades, over the general settings
- Edit tip names, clade labels and legend text by double-clicking them on the tree
- Five palettes, including a colour-blind-safe one

**Export**
- SVG for Illustrator, Inkscape or PowerPoint
- PNG at 3× resolution
- Newick, keeping your rerooting and rotations

## Beta: version 1.3

New features are tested in a separate [beta version](https://soumyadeepgupta.github.io/canopy-tree-studio/beta/) before they reach the main app. The beta saves its work separately, so trying it never changes your trees or settings in the main app.

The beta has everything in the main app, and adds:
- **Data beside the tree**: colour strips, heatmaps and bar charts from a spreadsheet or CSV/TSV file, matched to tips by name, accession number or genus
- **Pruning**: delete tips or clades, keep only one clade, delete tips whose name contains some text
- **Merge weak nodes** below a support value into polytomies
- **Renaming**: single tips, remove accession numbers, find and replace, rename from a list
- **Line thickness and dashed/dotted lines** per clade
- **Several trees in one file** (bootstrap replicates, BEAST/MrBayes samples)
- **Project files** that save everything and reopen later
- **PDF export**
- A **large circular example** (400 tips, coloured by clade, five data rings) next to the Example tree button

Please [report problems](https://github.com/soumyadeepgupta/canopy-tree-studio/issues/new/choose) with the beta. Features move into the main app once they have proved reliable.

## Examples

<p align="center"><img src="examples/beetle-mitogenomes-circular.png" alt="400-tip circular tree coloured by family, with strip, heatmap and bar-chart rings" width="560"></p>

The [example gallery](examples/) has six figures with the trees and data tables to recreate them: a simple tree of insect orders, a barcode tree with styled clades and data tracks, the 400-tip tree above with five data rings, a heatmap of selection across genes, and a 2,000-tip tree. Each comes with step-by-step instructions.

## Using it

**Online** — open the link above. Nothing to install.

**Install it as an app** (optional) — Canopy is a Progressive Web App, so the browser can keep it as a standalone window with its own icon. In Chrome or Edge, open the app and click the install icon at the right of the address bar; on a Mac, Safari's **File → Add to Dock**; on a phone, **Add to Home Screen**. Once installed it opens without a browser bar, works with no network connection, and registers `.nwk`, `.tre`, `.treefile` and `.nex` files so you can open a tree straight from your file manager.

**Offline without installing** — download `index.html` and open it in Chrome, Safari, Edge or Firefox. Open the file directly, not inside a preview window, so that exports can be saved.

Whichever route you take, trees are parsed and drawn in your browser. Nothing is uploaded to a server.

## Development

Contributions are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md). Automated tests check tree reading, rerooting, editing, name handling and exports in both the main app and the beta. They run on every change, and you can run them yourself with `npm install`, `npx playwright install chromium` and `npm test`.

## Citing

If Canopy Tree Studio helped your research, please cite it. GitHub shows a **Cite this repository** button built from [`CITATION.cff`](CITATION.cff).

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24618952.svg)](https://doi.org/10.5281/zenodo.24618952)

## Acknowledgements

Development of Canopy Tree Studio was assisted by Claude (Anthropic), an AI assistant, which was used to help write and debug code. All code was reviewed, tested and validated by the author, who takes full responsibility for the software.

## Licence

The code is released under the [MIT License](LICENSE).

**Canopy Tree Studio™** and the Canopy logo are trademarks of Soumyadeep Gupta and are not covered by the MIT License. You are welcome to name, cite and link to the project; modified versions need their own name and logo. See the [trademark policy](TRADEMARKS.md).

Canopy Tree Studio is an independent project inspired by the features of FigTree and iTOL. It contains no code from either.
