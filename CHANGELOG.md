# Changelog

## Final Exhibition Refinement Pass (December 2026)
- **Room 01 (`src/scenes/pages/entrance.js`, `styles/rooms.css`)**: Parted the clinking glasses cleanly after toast across desktop and `.r1-open.narrow` mobile stages, kept the illustrated-film `"Tara, inom?"` title lingering legibly, and added dual `Matuto Muna` (`#workshop/guided`) and `Ikaw Naman` (`#workshop/freepour`) workshop entry buttons.
- **Room 02 (`src/scenes/workshop/index.js`, `paglikha.js`, `bar.js`, `styles/workshop.css`)**: Added persistent `Matuto Muna` / `Ikaw Naman` mode selectors preserving all discoveries, `Tumuloy sa Pagtitimpla →` continuation CTAs, permanent preparation guides alongside `Nagawa` badges and `Replay` actions, and silhouette-to-color miniature drink illustrations.
- **Room 03 (`src/scenes/pages/history.js`, `styles/rooms.css`)**: Inverted `.r3-index` and `.r3-rail ol` to ascend chronologically bottom-to-top (`01` at bottom to `06` at top).
- **Room 04 (`src/scenes/coffee/index.js`, `bench.js`, `studio.js`, `src/scenes/workshop/result.js`, `styles/coffee.css`)**: Moved `.subnav` into document flow with a collapse toggle on the bench; added transparent gouache Paggiling pouring and mound assets (`beans-pour.png`, `grounds-pour.png`, `grounds-mound.png`); bounded all 4 vessels (including `cf-cup` handles) unclipped across Studio, Journal, Table, and PNG exports; added explicit `Haluin · Mix drink` swirl transitions and unmixed/mixed state persistence.
- **Sound, Atmosphere & Credits (`src/core/audio.js`, `src/core/stains.js`, `src/scenes/pages/kit.js`)**: Added continuous stereo slow-afternoon Filipino café jazz across rooms, subtle interactive beverage stains on blank light backgrounds (`z-index: -1`), equal-weight credits for the four curators, removal of the media credits placeholder from the modal, and discreet technology assistance attribution.
- **Verified**: `node --check` passed across all ES modules (`src/**/*.js`, `server.js`); Playwright headless Chromium passed with zero console errors, zero broken images, zero subnav overlap, and zero horizontal overflow across `1920×1080`, `1440×900`, `1366×768`, `768×1024`, `390×844`, and `360×800`.

## Public Release Flagship Pass (December 2026)

### Whole site
- Replaced the global parchment wallpaper backdrop with a daylight gallery ivory (`#F8F5EE`), warm archival white (`#FCFAF6`), and natural linen (`#E9DCC6`) palette grounded by coffee ink (`#302720`), burnay clay (`#984D32`), botanical green (`#344F3C`), and single accent `--sili` (`#B84229`).
- Restricted tactile `paper.jpg` texture strictly to physical paper artifacts (`.paper-surface`: journal pages, handwritten reflections, accession plaques, and Memory Studio canvases).
- Standardized **Fraunces** (Display Serif) + **Plus Jakarta Sans** (Body & UI) across the entire codebase, canvas exports, and saved HTML journal downloads (zero monospace fonts).
- Upgraded the 3-zone header: atmospheric gradient hairline bar displaying full room numbers and concise names on desktop (`01 Entrance` … `05 The Table`), accessible mobile drawer (`<= 1020px`), skip-link routing, and `roomSeq` previous/next footers across all rooms.

### Room 01 (`src/scenes/pages/entrance.js`, `styles/rooms.css`)
- Transformed *From harvest to vessel* from a static 2×2 sprite grid into an interactive 4-material transformation exhibit (`Coconut sap` with Fermentation → *Tuba* / Distillation → *Lambanog* / Maturation → *Bahalina* fork, `Sugarcane`, `Rice`, `Coffee`) with normalized asset framing and inline Curator’s Note links.

### Room 02 (`src/scenes/workshop/index.js`, `styles/workshop.css`, `src/scenes/workshop/result.js`)
- Removed canvas-wide parchment background from `.workshop`; added a quiet edge step rail, contextual drag/pour cursors, hover-only shelf labels, `.paper-surface` tasting cards, and mobile camera focal presets (`Full Bench`, `Shelf & Sap`, `Jar & Still` / `Full Bar`, `Bottles`, `Mix & Serve`) below `900px`.

### Room 03 (`src/scenes/pages/history.js`, `styles/rooms.css`)
- Elevated illustrations and plates into 60%–68% art-first spreads framed with inspect lightbox zoom and explicit provenance badges distinguishing documented chronicles from curated illustrations.

### Room 04 (`src/scenes/coffee/papakape.js`, `src/scenes/coffee/studio.js`, `src/scenes/coffee/index.js`, `styles/coffee.css`)
- **Coffee Bench**: Added mobile focal presets (`Full Bench`, `Jars & Grinder`, `Pour & Serve`) and aligned the integrated sub-navigation cleanly beneath the masthead.
- **Papakape**: Replaced narrow sticky left headings with full-width horizontal collection headers positioned cleanly above 3/2/1-column `4:5` photo grids, documented Collection IV as text-only, and added clear Papakape attribution with permission verification notice.
- **Memory Studio**: Rebuilt as a focused 5-stage progressive studio (`Memory` → `Atmosphere` → `Vessel & Drink` → `Marks` → `Title & Sign`) beside a live painterly canvas compositing `paper.jpg`, `studio-table.jpg`, atmospheres, directional sun shadows, real vessel sprites, Undo/Redo/Clear marks/Reset controls, and PNG card export.

### Room 05 (`src/scenes/pages/table.js`, `src/core/journal.js`)
- Added `.paper-surface` to the accession plaque, handwritten reflection sheet, and shared notes; added partial/empty visit checklist guidance linking back to unexplored rooms; aligned exported HTML journal theme tokens with gallery ivory.

## Tested
- **Syntax**: `node --check` passed across all ES modules (`src/**/*.js`, `server.js`).
- **Headless Chromium (Playwright)** across `#entrance`, `#workshop`, `#workshop/bar`, `#history`, `#coffee`, `#coffee/papakape`, `#coffee/studio`, and `#table` at `1440×900` desktop and `390×844` mobile: zero console/page errors, zero failed asset requests, zero horizontal overflow across all viewports. Interactive checks verified Room 01 material fork switching, Room 04 Papakape spread inspection, Room 04 5-stage Memory Studio creation + journal save, and Room 05 table object display.

## Known limitations / Release blockers
- **Papakape photo clearance**: Photographs remain marked pending formal web public-release permission verification from Papakape.
- **Fonts**: Fraunces & Plus Jakarta Sans load via Google Fonts; offline browsers fall back to Georgia and system sans-serif.
- **Persistence**: Visitor creations and reflections remain browser-local (`localStorage` + `IndexedDB`); exporting the self-contained HTML journal or PNG cards provides portable keepsakes.

