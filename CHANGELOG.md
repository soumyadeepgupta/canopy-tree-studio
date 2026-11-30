# Changelog

All notable changes to Canopy Tree Studio.

## [1.3.0-beta.2] - 2026-11-30 (beta, at `/beta/`)

### Added
- Everything from the main app's 1.2.1: colour by subfamily (genus + subfamily, or subfamily only), a separate highlight legend, legend style, highlights that cover the whole clade or only the labels, editing labels by double-clicking them on the tree, tip-label font and bold, per-tip label style, and the italics fixes.
- **Large circular example** button in the Open panel: a 400-tip tree coloured by clade, with superfamily highlights and five data rings.
- Per-tip label style also works on ranges (Shift-click selections).

### Changed
- Renaming a tip on the tree keeps its original name, so *Restore original names* still works.

## [1.2.1] - 2026-11-29

### Added
- **Colour by subfamily** (or family or tribe): *Subfamily only* colours branches by subfamily; *Genus + subfamily* colours branches by genus and highlights each subfamily, splitting non-monophyletic subfamilies into separate highlights. The genus → subfamily list can be pasted from a spreadsheet, typed, or started with *List my genera*; everything stays offline.
- **Separate highlight legend** with its own title, alongside the colour legend; both can be dragged.
- **Legend style**: font, text size, title size, bold/italic title, title and text colours.
- **Highlight extent**: each highlight (and the default) can cover the whole clade or only the tip labels.
- **Per-tip label style**: from a tip's card, override italics (naming rules, whole name, none), bold, font and size for that tip, or for every tip in a selected clade; *Reset to general settings* undoes it.
- **Tip label font and bold**: Inter (default), Arial, Helvetica, Times New Roman, Georgia or Courier New, and bold tip labels.
- **Edit on the tree**: double-click a tip name, clade label, legend entry or legend title to edit it; tips can also be renamed on their card.

### Fixed
- Italics: *voucher*, *isolate*, *strain*, *haplotype* and similar words, and the codes after them, are no longer italicised; only genus, species and subspecies epithets are.
- Naming a highlight no longer puts it in the branch-colour legend.
- Opening a new tree clears the previous tree's highlight legend.
- Colour by subfamily: a subfamily that falls into several parts gets a name and bar on every part (spanning neighbouring tips), and a subfamily with a single specimen is named too.
- Colour by subfamily: pressing *Colour the tree* again with a corrected list replaces the names it added before, instead of leaving the old ones; labels you typed yourself are kept.
- Names above genus are no longer italicised: orders such as *Collembola*, *Odonata* or *Mantodea*, classes, phyla and kingdoms, and names with standard rank endings (-idae, -inae, -ini, -oidea, -odea, -aceae, -ales, -iformes, -phyta, -mycota and others). Genera stay italic, including ones that end like order names (*Spodoptera*).

## [1.3.0-beta.1] - 2026-11-29 (beta, at `/beta/`)

The stable app was unchanged by this beta. The beta stores its tree and settings separately.

### Added
- **Data tracks**: colour strips, heatmaps and bar charts beside the tips, in all layouts, from pasted tables or CSV/TSV files. Rows match tips by full name, accession number, name without accession, or genus. Track legends, widths, colour scales, ordering and visibility.
- **Pruning**: delete tip or clade, *Keep only this*, delete a range of tips, delete tips whose name contains text (with a live count).
- **Merge weak nodes** below a support threshold into polytomies, keeping tip-to-root distances.
- **Renaming**: rename a single tip, remove accession numbers, find and replace (optional regular expression), rename from a two-column list, restore original names.
- **Line thickness and dash style** per clade.
- **Multiple trees per file**, with navigation and BEAST tree names.
- **Project files** (`.json`) saving tree, annotations, tracks and settings.
- **PDF export** via a printable vector page sized to the figure.
- Example gallery (`examples/`) with six figures, including a 143-tip barcode tree and a 400-tip circular tree with five data rings, automated tests (`tests/`, run with `npm test`), GitHub Actions workflow, issue templates and `CONTRIBUTING.md`.

### Changed
- Faster drawing and selection for large trees (tested with 5,000 tips).

### Fixed
- Clade and range labels on pale highlight colours are drawn in a darker shade of the same colour, so they stay readable.
- Data-track legends show `24` instead of `24.00`.
- The offline service worker (`sw.js`) now ignores `/beta/`, so opening the beta can no longer replace the main app's offline copy.

## [1.2.0] - 2026-11-29

### Added
- **Ranges**: highlight, colour and label groups that are not a single clade. Click a tip or branch, then Shift-click another (or use *Select range…*).
- **Label-only and branch-only colouring**: choose *Branches + labels*, *Branches only* or *Labels only*.
- **Editable legend**: rename, recolour, add and remove entries; legend title; columns; *Add colours in tree*; name a colour from any clade.
- **Movable legend, support key and scale bar**: drag them on the tree; *Reset legend positions*.
- **Node support options**: numbers, symbols or both; circle, square, triangle, diamond or star; symbol size; colour by custom support classes, one colour or a gradient; number position and colour; key title.
- **Collapsed clades**: automatic genus-based names; tip-name list with *Copy names* and *Copy IDs*.
- **Group tips by** genus (auto), genus + species, word 1–3 or prefix, with a preview of the group count; distinct generated colours for many groups.
- **Single-tip highlighting**.
- **Redo** (Ctrl/⌘ + Shift + Z or Ctrl + Y).
- **PNG resolution** choice (1×–4×).
- *What's new* section in the Instructions tab.

### Fixed
- Automatic colouring treated accession numbers as genera (e.g. 300 groups instead of 107 genera).
- PNG export failed for large trees; images are now scaled to fit browser limits, with a note.
- Italic option italicised qualifiers and codes; now only genus and species epithets are italic.

## [1.1.0] - 2026-11-28

### Added
- Header with citation, version and GitHub link.
- Instructions tab with a full user guide.
- Privacy footer.

## [1.0.0] - 2026-11-28

### Added
- First release: Newick/NEXUS import; rectangular, slanted, circular and unrooted layouts; clade colouring, highlighting, labels and collapsing; rerooting, midpoint rooting and ladderizing; support values; tip colouring from tables; SVG, PNG and Newick export.
