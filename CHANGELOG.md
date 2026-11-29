# Changelog

All notable changes to Canopy Tree Studio.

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
