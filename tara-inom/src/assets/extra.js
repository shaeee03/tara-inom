// Painted illustrations for Rooms 01, 03 and 05 (assets/img/rooms/). Pages fall back to existing sprites if one is missing.
// Every page is complete without them: each slot has a designed fallback made from the existing painted sprites.
// To swap one, replace the file at the same path (same proportions). To withdraw one, set `ready: false`.
export const EXTRA = {
  // Room 01 · Tara, Inom?
  'en-room':          { file: 'assets/img/rooms/en-room.jpg',          w: 3200, h: 1800, ready: true },
  'en-hands-coconut': { file: 'assets/img/rooms/en-hands-coconut.png', w: 900,  h: 900,  ready: true },
  'en-hands-rice':    { file: 'assets/img/rooms/en-hands-rice.png',    w: 900,  h: 900,  ready: true },
  'en-hands-coffee':  { file: 'assets/img/rooms/en-hands-coffee.png',  w: 900,  h: 900,  ready: true },
  // Room 03 · Sa Bawat Salin, May Kasaysayan
  'hs-ch1':           { file: 'assets/img/rooms/hs-ch1.png',           w: 900,  h: 900,  ready: true },
  'hs-table':         { file: 'assets/img/rooms/hs-table.png',         w: 1200, h: 800,  ready: true },
  'hs-ch3':           { file: 'assets/img/rooms/hs-ch3.png',           w: 900,  h: 900,  ready: true },
  'hs-artisanal':     { file: 'assets/img/rooms/hs-artisanal.jpg',     w: 1600, h: 1000, ready: true },
  'hs-industrial':    { file: 'assets/img/rooms/hs-industrial.jpg',    w: 1600, h: 1000, ready: true },
  'hs-ch5':           { file: 'assets/img/rooms/hs-ch5.png',           w: 900,  h: 900,  ready: true },
  'hs-tagay':         { file: 'assets/img/rooms/hs-tagay.jpg',         w: 1600, h: 1000, ready: true },
  'hs-kape':          { file: 'assets/img/rooms/hs-kape.jpg',          w: 1600, h: 1000, ready: true },
  // Room 05 · Sandali Lang, Maupo Ka Muna
  'tb-hapag':         { file: 'assets/img/rooms/tb-hapag.jpg',         w: 3200, h: 1800, ready: true },
  'tb-chair':         { file: 'assets/img/rooms/tb-chair.png',         w: 700,  h: 1000, ready: true },
  'tb-hands-harvest': { file: 'assets/img/rooms/tb-hands-harvest.png', w: 900,  h: 900,  ready: true },
  'tb-hands-sap':     { file: 'assets/img/rooms/tb-hands-sap.png',     w: 900,  h: 900,  ready: true },
  'tb-hands-roast':   { file: 'assets/img/rooms/tb-hands-roast.png',   w: 900,  h: 900,  ready: true },
  'tb-hands-pour':    { file: 'assets/img/rooms/tb-hands-pour.png',    w: 900,  h: 900,  ready: true },
};
export const extra = id => (EXTRA[id] && EXTRA[id].ready ? EXTRA[id] : null);
