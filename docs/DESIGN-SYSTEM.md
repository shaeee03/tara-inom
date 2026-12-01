# Design system

*Tara, Inom?* flagship release build. The visual language centers on **an illuminated Filipino craft gallery in natural daylight**: clean gallery ivory (`#F8F5EE`) and warm white (`#FCFAF6`) archival surfaces, grounded by coffee ink (`#302720`), burnay clay (`#984D32`), botanical green (`#344F3C`), harvest gold (`#D4A45B`), and single crisp accent `--sili` (`#B84229`). Tactile `paper.jpg` texture is restricted strictly to physical paper artifacts (`.paper-surface` journal sheets, handwritten notes, artwork mats, and Memory Studio canvases) rather than used as a universal page backdrop.

## Principles

1. **The room is the interface.** Visitors act directly on physical objects (pick up, pour, tilt, stir, grind, open). Contextual pointer states (`grab`, `grabbing`, `pour`) and drag-only target glows replace cluttered tabletop hint badges, paired with a quiet edge step rail.
2. **Text belongs to the place.** Primary copy sits in concise editorial measures (45ch–60ch); extended essays live inside collapsible **Curator’s Note** drawers and *Ang Aklat ng Timpla*.
3. **Daylight gallery surfaces.** Clean gallery ivory (`#F8F5EE`), natural linen (`#E9DCC6`), and warm archival white (`#FCFAF6`) keep photography and gouache illustrations crisp without heavy brown/amber cards or monospace metadata.
4. **One painted world.** Every vessel, bottle, and hand illustration shares cohesive gouache lighting from the upper left.
5. **Honest sources.** Never fabricate archival records, Papakape permission status, or missing product photographs. Collection IV creations and unillustrated historical episodes are explicitly presented in text only (`docs/REMOVE-DEPENDENCIES.csv`).

## Type: two editorial families (zero monospace)

| Role | Family | Use |
|---|---|---|
| Display | **Fraunces** (300–500, roman and italic) | Room titles, section headings, object names, Mang Isko subtitles, artwork titles, big numerals |
| Text & UI | **Plus Jakarta Sans** (400–700) | Body copy, buttons, tracked archival labels (`.meta-k`, `0.08em`), tabular numbers (`tabular-nums`) |

- Sizes live in `styles/tokens.css`: `--t-hero` 48–104px, `--t-h1` 32–52px, `--t-h2` 24–34px, body `--t-body` 16–17.5px, archival metadata `--t-meta` 11.5–12.5px.
- Monospace fonts are deliberately excluded across the entire app, canvas exports, and journal HTML downloads.

## Colour (`styles/tokens.css`)

| Token | Hex | Meaning / where |
|---|---|---|
| `--bg-ivory` (`--paper`) | `#F8F5EE` | default gallery canvas across all rooms |
| `--surface-white` (`--card`) | `#FCFAF6` | archival labels, plaques, Studio panel |
| `--surface-linen` (`--paper-2`) | `#E9DCC6` | recessed photography frames & tabletop mats |
| `--ink` | `#302720` | primary coffee-ink typography & primary controls |
| `--ink-2` | `#685B4F` | muted secondary ink (`>= 4.5:1` AA contrast) |
| `--burnay` | `#984D32` | terracotta clay; kickers, active indicators |
| `--dahon` | `#344F3C` | botanical green; completion states |
| `--palay` | `#D4A45B` | harvest gold; ambient drag-target highlights |
| `--sili` | `#B84229` | sharp chili accent (focus rings, active selection) |
| `--line` / `--line-strong` | `#D8CFC1` / `#BFAEA0` | crisp 1px structural hairlines |

## Space and layout

- **Global 3-zone header**: minimal atmospheric gradient + hairline framing displaying brand title, centered clickable 5-room index (`01 Entrance` … `05 The Table`) on desktop, mobile room drawer (`<= 1020px`), plus Journal / Reading / Settings controls.
- **Room continuity**: every room concludes with explicit Previous/Next room navigation (`roomSeq`).
- **Editorial grids**: Room 04 *Papakape* places full-width horizontal collection headers (`.pk-col-h`) cleanly above responsive `3 / 2 / 1`-column `4:5` photo grids.
- **5-stage progressive studio**: Room 04 *Memory Studio* pairs a sticky/docked painterly canvas (compositing `paper.jpg`, `studio-table.jpg`, atmospheres, sun shadows, vessels, and marks) with a focused 5-step wizard (`Memory` → `Atmosphere` → `Vessel & Drink` → `Marks` → `Title & Sign`) featuring Undo, Redo, Clear marks, and Reset.
- **Responsive stages**: Rooms 02 and 04 provide focal camera presets (`.ws-cam`, `.bench-cam`) below `960px` so shelves, grinders, and vessels stay comfortably interactive on narrow screens.

## Affordances

| State | Look | Meaning |
|---|---|---|
| Grabbable | lifts 5px with a soft shadow on hover; `grab` cursor | you can pick this up |
| Dragging | larger shadow, follows the pointer 1:1 | |
| Target | pulsing `--palay` ring | drop or tap here |
| Hot target | solid `--sili` ring | release now |
| Selected (tap mode) | `--sili` dot under the object | tap a glowing target to place it |
| Locked | greyed silhouette, tooltip says why | discover it first |
| Focus | 3px `--sili` outline | keyboard |

Every drag also works as **tap the object, then tap the glowing target** (touch and keyboard: Enter or Space picks up and places). Holds work with Space or Enter held down; stirring and cranking accept the arrow keys.

## Motion

- Easing `--ease` (`cubic-bezier(.2,.8,.2,1)`) for movement, `--ease-back` for small playful settles. Durations: 180ms (feedback), 450ms (objects), 900–1100ms (camera moves between shots).
- Motion always explains something: a liquid rising, a door swinging, the camera walking to the bar. Nothing loops for decoration except the target pulse and steam.
- **Reduce movement** (in Settings, or the OS setting) removes camera pans, flights and wobbles, and makes state changes instant.

## Voice

- **Mang Isko** (Room 02) speaks in subtitles beside him, in Instrument Serif, Filipino first. He is fictional, and the site says so.
- **Room 04** has no character. Its voice is a caption in the room plus wall plaques.
- Notes on a visitor's creation are labelled as an *illustrative curator's reading*, never as a tasting result or a recipe.

## Components (code)

| Component | File | Notes |
|---|---|---|
| Stage and camera | `src/core/stage.js` | worlds, shots, `add/move/rect/go` |
| Gestures | `src/core/gesture.js` | `draggable`, `holdable`, `circular`, `shakeable`; each returns a dispose function |
| Asset slot | `src/core/assets.js` | `art(id)` gives the image or the silhouette placeholder |
| Liquid | `src/components/liquid.js` | layered or blended fill clipped to a vessel's interior |
| Mang Isko | `src/components/voice.js` | timed subtitle voice (no avatar): say, mood, point |
| Tags, plaques, captions | `src/components/kit.js` | text set into the room |
| Artwork label and card | `src/scenes/workshop/result.js` | shared by the bar, latte art and the studio |

## Motion has four jobs

Every animation does one of these, or it is removed:

1. **Ambient**: very slow, quiet signs of life (steam over the Room 03 kettle). Stops entirely with Reduce movement.
2. **Physical**: objects behave like objects (a bottle leaves the shelf, tilts about its shoulder and pours from the mouth; the chair slides in; two glasses meet).
3. **Narrative**: pacing the reading (the hands in Rooms 01 and 05 fade in slowly as they reach the screen; a short fade between rooms, 220ms out, then in).
4. **Feedback**: confirming an action (a vessel lights warmly when its material becomes something else; a note settles onto the table).

No scroll-triggered slide-ins on ordinary text, no confetti, no badges. Sound follows the same rule: short, physical, optional (clink, wood, pour), and off when Sound is off.

## Continuity

The visit is one table. Motifs that recur on purpose:

- **Two glasses**: the small shared glass (tagayan) and the tall baso on the entrance bench (Room 01) are the same two that end the visit on that bench (Room 05).
- **The long table** (`tb-hapag`): the five rooms stand on it in Room 01; in Room 05 it holds what the visitor made.
- **Hands**: three pairs in Room 01 (sap, rice and cane, coffee), four in Room 05 (harvest, sap, roasting, pouring for someone).
- **Paper and the journal**: museum labels, reflection notes and the journal share one paper and one type system.

## Placing things on a painted scene

`tb-hapag.jpg` and `en-room.jpg` are 3200×1800. Objects are placed in that pixel space and converted to percentages, so they stay on the painted surface at any size:

- Hapag: the table top runs edge to edge at y ≈ 1350–1450; things stand at y 1418; the chair occupies x 2420–3040, so objects stay between 5% and 72% across. The view is cropped to y 650–1800.
- Entrance bench: top at y 1224; glasses at x 2000 (tagayan, 196px tall) and x 2470 (baso, 300px).
