# Tara, Inom? Spirits of the Archipelago — final build

*When Craftsmanship Becomes Art.* An interactive exhibition for LT 10 Arts History (BSDSBA 2028) by Trisha, Timothy, Marius and Seth.

All five rooms are built on the consolidated asset library (67 images) plus the 18 painted room illustrations in `assets/img/rooms/`. The painted V3 workshop sets the look for the whole site. What changed in the final pass is in `CHANGELOG.md`.

| Room | What you do |
|---|---|
| 01 Tara, Inom? | A painted room with a bench and two glasses: bring one glass to the other and they clink ("Tara, inom?"); the way in is always open. The hands behind three drinks appear as you scroll; the curator's note and lenses open on request; the five rooms stand on the same table that returns in Room 05 |
| 02 Ang Sining ng Pagtitimpla | Two separate rooms, switched from the side column (which also holds the Aklat ng Timpla). **Paglikha:** a five-step first lesson (sap → cloth → wait → still → fire), then free exploration; each transformation lights the vessel it happened in. **Pagtitimpla:** *Matuto muna* (default) has one order for each of the eight drinks in the Aklat; *Ikaw naman* is free play. Bottles leave the shelf, tilt about their shoulder and pour from the mouth |
| 03 Sa Bawat Salin, May Kasaysayan | Six chapters, each laid out differently: an object study with three points to examine, a gathering table, the Basi Revolt with the jar and cane, two before/after sliders (drag or arrow keys), a quiet kettle with steam, and a question to answer. The illustrations are labelled as illustrations, not historical sources |
| 04 Mula Tagay Hanggang Tasa | Coffee bench (beans → grind → bloom and pour → serve → latte art on a real fluid surface), the Papakape case study, and the Memory Studio (undo, saved with its picture) |
| 05 Sandali Lang, Maupo Ka Muna | Pull the chair in; the long table holds what you actually made and found (bottles, your drinks repainted from their recipes, cups, framed memories, notes), each with a museum label; six ways craftsmanship approaches art; four paintings of hands; your visual journal (print or save as one HTML file); a handwritten reflection kept in this browser; a last toast on the entrance bench with the same two glasses |

## Run it

```bash
cd tara-inom
python3 -m http.server 8000      # ES modules need http://, not file://
# open http://localhost:8000
```

There is no build step. To deploy, upload the folder to any static host. The site is designed for laptops and projectors.

## How the bar works

There are three steps, and the chalkboard on the wall tracks them:

1. **Ibuhos:** tap a bottle and it pours into the mixing glass.
2. **Dagdagan:** tap fruit, herbs, cream or ice (optional). Under the glass are three buttons: **Haluin** (stir), **Ibalik** (undo) and **Itapon** (empty).
3. **Isalin:** tap a baso, tagayan or coupe. The drink is served and its label opens, where you can keep it in your journal or download it.

The chalkboard has two tabs (Matuto muna is the default):

- **Ikaw naman:** free play.
- **Matuto muna:** eight orders, one for each drink in the Aklat (Tuba, Lambanog, Bahalina, Kinutil, Basi, Tapuy, Laksoy, Mangganog). Everything an order doesn't use is greyed out, like the Round 1 prototype. Serving it marks the drink as discovered in the Aklat. Kinutil uses egg yolk and tablea (milk optional), as documented in its exhibit.

Taps made during a pour wait their turn, so fast clicking isn't lost. Every object also works with Enter or Space.

## Your journal

Everything a visitor keeps is stored **in this browser only**: discoveries and records in `localStorage` (`taraInom.v2`), pictures of latte art and Memory Studio works in IndexedDB (`taraInom.art`). Drinks are not stored as pictures; they are repainted from their saved recipe (vessel and layers). Older saves without pictures still open: their works appear as a colour swatch. The journal (masthead → Journal, or Room 05) can be printed, or saved as one self-contained HTML file with its pictures embedded. Nothing is sent anywhere, and reflections are not shared with other visitors.

## Assets

- `docs/ACTIVE-ASSETS.csv` is the inventory; `src/assets/manifest.js` is generated from it with `python3 tools/build-manifest.py`. Run it again after replacing any image.
- Sprites are trimmed to their painted edges, and liquid masks (in 0–100 units of each sprite) are set in `MASKS` in that script. The coffee server's mask was recalibrated to the new dripper art.
- Removed for good (`docs/REMOVE-DEPENDENCIES.csv`), with no placeholders left in the site:
  - the Mang Isko rig (he speaks in timed subtitles instead);
  - bar-kape, bar-clay and gar-calamansi;
  - the bean photographs and the map;
  - the 13 Papakape cultural-reference images and three missing product photos (those three drinks are listed in text);
  - the Basi paintings and the Pigafetta page (Room 03 is text only and says so).
- The Papakape photographs were taken from the group's PDF. Credit Papakape. **Permission for public web use is not yet confirmed.**
- Room illustrations (`assets/img/rooms/`, 18 files) were supplied by the team as a finished pack. PNGs were trimmed of faint edge haze; nothing else was altered. `src/assets/extra.js` registers them.

## Editing

- **Words:** `src/content.js`.
- **Bar and workshop rules:** `src/scenes/workshop/rules.js`.
- **Positions:** each scene places sprites with `AT(id, centreX, bottomY, height)` in world pixels of the 3200×1800 painted background, so the art keeps its proportions.

## Known limitations

See `CHANGELOG.md` for the full, honest list. In short:

- **Fonts load from Google Fonts.** Offline, the site falls back to Georgia and the system sans; layouts hold, but the look is plainer.
- **Small workshop sprites** (spoon, tanglad) were cropped from an atlas at low resolution and are shown small.
- **Upscaled backgrounds** in Rooms 02 and 04 are soft up close.
- **Sensory readings are illustrative**, a teaching device, not tasting notes.
- **Phones are usable, not designed for.** The editorial rooms reflow to one column; the workshop and coffee bench scale their painted rooms down, so objects get small below about 600px.

## Credits for illustrations

- Workshop, bar and coffee-bench art: the consolidated V3 asset library.
- Rooms 01, 03 and 05: the team's 18-image room pack (2026), painted to match V3. They are illustrations, not historical documents, and the site labels them that way.
- Papakape photographs: Papakape (permission for public web use pending).
