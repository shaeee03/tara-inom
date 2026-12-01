# Design system

*Tara, Inom?* final build. The look in one line: **a bright, contemporary Filipino workroom in daylight, painted in gouache.** It should feel like a well-lit studio or a new café, not a museum basement or an old tavern. The editorial rooms (01, 03, 05) sit on warm paper and use the same painted objects as the workshop.

## Principles

1. **The room is the interface.** Visitors act on objects (pick up, pour, tilt, shake, stir, grind, open). There are no control panels. Buttons only appear where a real decision is being made, such as keeping or downloading a work.
2. **Text belongs to the place.** Notes appear as museum tags beside objects, plaques on the wall, a guide's subtitle, or a caption in the room's voice. Long reading happens in the side panel or in Reading mode.
3. **Daylight, not nostalgia.** Use clean whites, plaster, concrete, light hardwood and one or two material colours per room. Avoid sepia, parchment, vignettes and "vintage" textures.
4. **One painted world.** Every object is a separate painted cut-out in the same gouache style and from the same light direction (upper left). Until a painting exists, a flat silhouette in the object's colour holds its place.
5. **Honest sources.** Never generate a historical painting, an archival document, a Papakape product or a coffee bean. Where no real image was supplied, the feature is presented in text only, with no empty slot (see REMOVE-DEPENDENCIES.csv).

## Type: two families

| Role | Family | Use |
|---|---|---|
| Display | **Instrument Serif** (regular and italic) | Room titles, object names, Mang Isko's subtitles, artwork titles, big numbers (days, months) |
| Text | **Geist** (400, 500) | Everything else: body, labels, buttons, metadata |

- Sizes live in `styles/tokens.css`: `--t-hero` 56–132px, `--t-h1` 40–72px, `--t-h2` 28–40px, body 17px, small 14px.
- Sentence case everywhere. No all-caps micro-labels and no letter-spaced kickers. A kicker is a short line in Geist at 13–15px in `--burnay`.
- Italic display is reserved for titles of works (the visitor's or a collection's), room taglines, and handwriting (reflection notes on paper). Nowhere else.

| Role | Style |
|---|---|
| Room title | display, 60–140px, tight leading (.9) |
| Pull line | display roman, 28–44px; one per screen at most |
| Tagline | display italic, 21–28px, `--ink-2` |
| Body | text, 17–18px, line-height 1.6, measure ≤ 40em |
| Kicker / label | text 500, 12.5–15px, `--burnay`, sentence case |
| Museum label (on a work) | kicker + display 30px title + 15.5px text, on `#fbf5ea` with a `--burnay` rule at the left |
| Handwriting | display italic in a blue-black ink (`#3a2a6a`) on lined `#fffaf0` paper with a strip of tape |
- Filipino first, English beside it, never translated word for word. Example: *Ikaw naman.* above *Artisan Mode*.

## Colour

| Token | Hex | Meaning / where |
|---|---|---|
| `--sap` | `#F4EFE6` | default page (coconut-sap white) |
| `--plaster` | `#ECE4D6` | workshop wall |
| `--ceramic` | `#F7F6F2` | coffee-house white, cards, tags |
| `--concrete` | `#D8D5CE` | plinths, counters |
| `--ink` | `#1C1B18` | text, primary buttons |
| `--ink-2` | `#55504A` | secondary text |
| `--burnay` | `#9C5634` | earthenware; kickers, key notes |
| `--indigo` | `#25336B` | inabel weave; bar counter |
| `--palay` | `#E2B13C` | ripe rice; "this is a target" glow |
| `--sili` | `#CF4429` | chili; the single sharp accent (focus, selection, pins) |
| `--dahon` | `#2D5A44` | leaf |
| `--calamansi` | `#B5C23C` | citrus |
| `--kape` | `#3A2317` | coffee |
| `--narra` | `#C69A6B` | light hardwood: shelves, counters |

Rules: `--sili` is the only bright accent and appears in small amounts. Every room uses its surface colours plus one or two material colours: Room 02 is plaster, narra and indigo; Room 04 is ceramic, concrete and narra. Text on any surface must reach 4.5:1 contrast.

## Space and layout

- **Scenes** are fixed logical worlds that scale to the screen (`src/core/stage.js`). Each object has a rectangle for the *wide* layout (landscape screens and projectors, 1600×900 per shot) and the *tall* layout (phones, 900×1600 per shot). The world sits on the floor of the screen; any spare height becomes wall.
- **Reading surfaces** (panels, spreads, the studio column) use a 62–68ch measure, generous top padding (80–90px) and hairline rules (`--line`) instead of boxes.
- Avoid rounded cards in grids, three-column feature rows, pills used as decoration, badges, glows and gradient buttons. The masthead nav and scene chips are the only pill shapes.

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
