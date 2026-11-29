# Contributing to Canopy Tree Studio

Thanks for helping. Bug reports, example trees and small fixes are all welcome.

## Reporting a problem

Open an [issue](https://github.com/soumyadeepgupta/canopy-tree-studio/issues/new/choose) and pick **Bug report** or **Feature request**. The most useful thing you can include is a small tree file that shows the problem. A tree cut down to a few tips, or with renamed tips, is fine. Don't share unpublished data you aren't free to share.

## How the project is laid out

| Path | What it is |
|---|---|
| `index.html` | The stable app: one self-contained file with no libraries |
| `beta/index.html` | The next version, for trying new features before they reach the stable app |
| `examples/` | Sample trees, data tables and gallery figures |
| `tests/` | Automated tests |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline/install support for the stable app |

New features go into `beta/` first. Once they have been used for a while without problems, they are copied into the stable `index.html` and the version number goes up.

## Making a change

1. Fork the repository and create a branch.
2. Edit `beta/index.html`. Keep it a single file that works when opened straight from disk, with no build step and nothing fetched from the internet except the optional web fonts.
3. Keep functions that don't touch the page (tree reading, rooting, name handling, table matching) between the `/*PURE-START*/` and `/*PURE-END*/` markers. The tests load that block directly.
4. Run the tests (below) and open the page in a browser to check that it looks right.
5. Open a pull request that says what you changed and why. The tests run automatically on every pull request.

## Running the tests

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install                        # installs Playwright (used for the browser tests)
npx playwright install chromium    # downloads the test browser, once
npm test                           # progress bar with elapsed time and ETA
```

`npm run test:unit` runs only the fast tests that don't need a browser.

The tests check that trees are read correctly (Newick, NEXUS, IQ-TREE support values, BEAST files with several trees), that rerooting and Newick export keep the tree intact, that deleting tips and merging weak nodes keep branch lengths, that italics follow naming rules, and that both the stable app and the beta open, draw, export and undo without errors.

If you fix a bug, please add a test that would have caught it.

## Licence and name

Code contributions are accepted under the [MIT License](LICENSE). The name "Canopy Tree Studio" and the logo are covered separately by [TRADEMARKS.md](TRADEMARKS.md).
