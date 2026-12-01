# Changelog

## Final pass (December 2026)

### Whole site
- The 18 room illustrations are in (`assets/img/rooms/`), trimmed to their painted edges and placed in the painted scenes' own pixel coordinates.
- Masthead: the current room shows its number and full title with an underline; the others show numbers only.
- Rooms change with a short fade (220ms out, then in). Quick switching, back and forward cancel a half-loaded room cleanly.
- Leaving a room stops its pours, timers and sounds (the bar's queued actions and the coffee bench's pours no longer run on after you leave).
- A visual journal (masthead → Journal, or Room 05): your works as pictures, cups, discoveries, chapters read and reflections. Print it, or save it as one HTML file with the pictures inside.
- Pictures of latte art and Memory Studio works are kept in IndexedDB; drinks are repainted from their recipe. Old saves still open.
- Editorial rooms reflow to one column under about 900px; the workshop stacks its side column under the stage.

### Room 01
- Opens on the painted room (`en-room`) with two glasses on the bench. Bring one to the other: they clink, "Tara, inom?" appears and the way in highlights. The enter button works without the clink.
- The hands behind three drinks fade in one at a time; the curator's note and lenses open on request (all text stays in Reading mode).
- The five rooms stand on the long table (`tb-hapag`) that returns in Room 05.

### Room 02
- Paglikha: the vessel where a transformation happens lights warmly for a moment.
- Bar: bottles leave the shelf, tilt about their shoulder and pour from the mouth into the glass. Taps made during a pour still wait their turn (up to five), and Matuto muna keeps its eight orders. The distillation lesson can be completed again (a coaching highlight had covered the fire).
- Kept drinks now save their vessel, layers, blend and ice, so they can be redrawn anywhere.

### Room 03
- Six chapters with different layouts: an object study with three points to examine; the gathering table with the jar, the shared glass and the table; the jar and cane; two before/after sliders (drag or arrow keys; dragging no longer stalls on the image); a quiet kettle with steam; a question to answer.
- Every illustration is captioned as an illustration, not a historical source.

### Room 04
- Memory Studio: one Undo for the last thing added (material or mark); the step numbers are quieter. Saved works keep their picture and statement, and appear framed on the Room 05 table.
- Latte art and brewed cups keep their picture.

### Room 05
- Pull the chair in (drag or tap, or Enter); a wooden sound, and the opening words appear.
- The long table holds what you actually made and found: bottles for discoveries, your drinks repainted, cups, framed memories, the chapters you read, notes you left. Choose any object to read its museum label. An empty table says so and points to where to begin.
- Four paintings of hands, revealed slowly.
- Reflections are written on lined paper and, if you choose, set on the table below. They stay in this browser; the page says so and does not pretend other visitors are there.
- The last toast happens on the entrance bench, with the same two glasses.

### Documentation
- README and DESIGN-SYSTEM updated (type roles, the four jobs of motion, continuity, placing objects on painted scenes). The asset request list was retired now that the pack is in.

## Tested
Chromium (Playwright), with the console and network watched:
- Full journey at 1440×900: clink in Room 01 → Tuba in Paglikha → Kinutil order kept at the bar → history chapters, slider by keyboard, poll → full coffee bench with latte art kept → Papakape → Memory Studio saved → chair → table with 7 of your objects and labels → reflection → journal opened, printed (print sheet with 4 pictures) and saved as HTML (opened and checked) → final toast → rapid room switching with back/forward. No console errors.
- A second journey that skips rooms (straight to Room 05, then the Memory Studio, then back to the table) at 1920×1080, 1280×720, 820×1180 and 390×844. No console errors.

## Known limitations
- Fonts come from Google Fonts. Without a connection (as in the test environment), the site uses Georgia and the system sans.
- The Papakape photographs are credited, but permission for public web use is **not yet confirmed**.
- Reflections and works live in one browser. Clearing site data removes them; saving the journal as a file is the way to keep a copy. There is no shared, multi-visitor table.
- Phone widths are usable but not designed: the workshop and coffee bench scale their painted rooms down, so objects are small under about 600px. Touch was exercised in emulation, not on real devices.
- Safari and Firefox were not tested in this pass.
- Print layout depends on the browser's print dialog; it was checked by emulating print media, not by printing on paper.
- Sound is synthesised in the browser (no recordings); the "wood" and "clink" sounds are approximations.
