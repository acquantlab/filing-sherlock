# Filing Sherlock: brief for the four interface proposals

Four proposals, each a different way of **using** the app (not just a different palette), each with its own logo. The
user picks one; the chosen one is then built into `web/` (vanilla HTML, CSS and JS modules, no framework, no build step).

## The product, as it is today

- **Filing Sherlock**, by AC Quant Lab. A desktop app (its own window through pywebview: WebKit on macOS, WebView2 on
  Windows, Qt WebEngine on Linux) that also runs as a local page at http://127.0.0.1:8765. Works offline except for SEC
  EDGAR and the optional AI. Fonts are bundled as local woff2 files, never loaded from the web.
- **What it does**: you search a US company (SEC EDGAR) or a ticker, pick a filing (10-K annual report, 10-Q quarterly
  report, 8-K results release, S-1/F-1 IPO prospectus), or paste a document's address, or drop a PDF/HTML file. The app
  **reads the document figure by figure, by rules (no AI)**: an animated magnifying lens moves over the pages and
  highlights each figure as it is read (yellow highlighter), while a side panel fills the statements (income statement,
  balance sheet, cash flow) with **every figure cited to its page**. At the end a result card: four key figures with
  the change on the year, three observations, each with its page, and the checks on the statements' arithmetic.
- **Optional AI context**: with the user's own subscription (e.g. Claude) or API key, it adds the user's notes and the
  latest news to the analysis. The header always shows the AI state: "AI: Claude (subscription)" when on, "AI: off
  (optional)" when off; clicking it opens Settings. **This state must be clearly visible in every proposal** (the user
  just reported it was hidden).
- **Downloads**: Report (PDF), Slides (PowerPoint), Figures (Excel). Also "Download original" for a filing.
- **Other controls**: Play / Pause / Restart of the reading, report language (9 languages), interface language,
  theme (each proposal may define its own light and dark, or justify one), Settings (AI, SEC identity), version
  ("v4.0.0"), Quit (only in a browser tab).
- **Users**: retail investors and analysts who want figures they can check. The core value is **provenance**: every
  number points to the page it was printed on. The second is the **show** of the reading (the lens).

## Sample content (use it, all four the same, so they can be compared)

Search "nvidia": NVIDIA CORP, NVDA. Its filings: 8-K Results release, period 2026-11-17, filed 2026-11-17; 10-Q Quarterly
report, period 2026-07-26, filed 2026-08-26; 8-K Results release, period 2026-08-26, filed 2026-08-26; 10-K Annual
report, period 2026-01-25, filed 2026-02-25. Coverage note: US companies on SEC EDGAR; prices of US-listed stocks, ETFs,
indices, currencies, commodities and crypto. US markets only.

Recent analyses: Netflix, Inc. 10-K FY2022 (426 figures); Apple Inc. 10-Q Q3 2026 (318 figures); Deere & Company 10-K
FY2025 (402 figures).

The analysis being read: **Netflix, Inc., Form 10-K, 87 pages**. Pages shown: 1, 22, 23, 29, 40, 42, 43, 48 of 87 (the
statements and key figures). Progress mid-reading: 250 of 426 figures read.

Cash flow statement, page 42 (in thousands; columns 2022, 2021, 2020):

| Line | 2022 | 2021 | 2020 |
|---|---|---|---|
| Net income | 4,491,924 | 5,116,228 | 2,761,395 |
| Additions to content assets | (16,839,038) | (17,702,202) | (11,779,284) |
| Amortization of content assets | 14,026,132 | 12,230,367 | 10,806,912 |
| Net cash provided by operating activities | 2,026,257 | 392,610 | 2,427,077 |
| Purchases of property and equipment | (407,729) | (524,585) | (497,923) |
| Net cash used in investing activities | (2,076,392) | (1,339,853) | (505,354) |
| Net cash provided by (used in) financing activities | (664,254) | (1,149,776) | 1,237,311 |
| Cash, cash equivalents and restricted cash, end of year | 5,170,582 | 6,055,111 | 8,238,870 |

Result card: Revenue **$31.6B** ($31,616 million), +6.5% vs FY2021, p. 40. Net income **$4.5B** ($4,492 million), −12.2%,
p. 40. Diluted EPS **$9.95**, −11.5%, p. 40. Free cash flow **$1.6B** ($1,619 million), was −$132M (FY2021), computed:
operating cash flow − capex, p. 42. Observations: "Free cash flow of $1.6B (was −$132M)." p. 42 / "Free cash flow is
0.36 times net income: only part of the earnings turns into cash." pp. 42, 40 / "Net income (−12.2%) is growing slower
than revenue (+6.5%): margins are narrowing." p. 40. Footer: 426 figures read, 3 checks passed out of 3; deterministic
calculations on the document's figures.

The document page itself: draw it as a filing page would print (white page, black Times-like type, the cash-flow table
above with its rules), in HTML/CSS. The lens: a circle with a handle over one figure, the figures already read
highlighted in yellow.

## What each proposal delivers

In `docs/design-proposals/<slug>/`:

- `home.html`: the first screen, with the "nvidia" search done and its filings shown, the AI state in view.
- `reader.html`: the reading screen mid-reading (250 of 426), or the result card if the concept leads with it; it must
  show where the figures come from (pages), the lens, and how to reach Play, AI context, Download, language.
- `logo.svg`: the app icon (square, works at 16, 32 and 512 px) and, if the concept needs it, `wordmark.svg`.
- `README.md`: the concept in a few lines; the UX model (how a user moves through it, what changes from today); the
  tokens (4–6 named hex colours, typefaces and their roles); why the logo looks the way it does; what it costs to build
  in `web/` (which parts of app.js/app.css change). Plain words, short.
- `fonts/`: the woff2 files used and their OFL licence. Get them from npm (`npm pack @fontsource-variable/<family>` or
  `@fontsource/<family>` in a scratch folder, take the latin woff2 files). Never link Google Fonts.
- Plain HTML and CSS files that open by themselves from disk (relative paths), at 1440×900 first; usable down to
  960 px wide (the window's minimum). A little interaction only where it explains the concept (e.g. a click on a page
  citation). No frameworks, no CDN.

## Quality floor and things to avoid

- Contrast: text 4.5:1 at least (muted grey labels too); green and red for up and down also differ in lightness and come
  with a sign (+/−); keyboard focus visible; real `<button>`, `<a>`, `<input>`, `<label>`.
- Copy in plain English, sentence case, verbs that say what happens. No invented features beyond the ones above.
- Avoid the generic generated look: cream background with serif display and terracotta accent; black with one acid
  green; identical rounded cards with the same grey shadow; gradient washes; ALL-CAPS tracked labels above headings;
  "01/02/03" numbering on things that aren't a sequence; "→" glued to every button; emoji. Not a copy of any existing
  product's look (no Bloomberg Terminal, no Notion, no Apple app clone): original.
- One memorable element per proposal; everything around it quiet.
- Check your own work with screenshots (Playwright is installed: `require('playwright')`, `chromium.launch()`),
  viewport 1440×900, deviceScaleFactor 1, and fix what looks wrong. Save the final ones as `shot-home.png` and
  `shot-reader.png` in the proposal's folder.
