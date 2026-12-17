// Higanbana Strike v3.0: map definitions (v3.0 adds de_tetsudo) (v1.3 format for the first three maps, ASCII grids for the v2.0 maps). Grid of S=3 m cells (x east, z south); WALL unless carved.
// carve: open floor rects [x0,z0,x1,z1]; walls/crates: single cells; sites/spawn: cell rects.
// wp: waypoint areas bots pick at random on the way to a site (side 'A', 'B' or 'M' = mid, usable for either).
// ctHold: areas CT bots pick at random to hold (side A/B/M). Dressing lists are visual only (art.js snaps *At entries to the nearest wall face).
// v2.1: decks [cx0, cz0, cx1, cz1, h] are catwalk / balcony slabs at height h (m) with walkable space beneath, posts and railings;
// boxes may carry a 6th value y0 (base height, for props standing on terraces); ceil (m) puts a roof over the whole map.
(function () {
const R = (x0, z0, x1, z1) => ({ x0, z0, x1, z1 });
const list = {};

// ---------------------------------------------------------------- de_higanbana (the original v1.0 layout; v2.0 adds height levels and props)
list.higanbana = {
  // v2.1 height: A balcony is a real deck (2.4 m, walk under it) along the east wall, B ledge (1.2 m) with a deck above it (jump up),
  // stacked crates and half walls on both sites, cars in mid and T spawn
  raise: [[2, 2, 3, 3, 3]], stairs: [[32, 1, 'e', 0, 2.4], [2, 4, 'n', 0, 1.2]],
  decks: [[33, 1, 34, 4, 2.4], [1, 1, 3, 1, 2.4]],
  boxes: [[17.5, 18, 'car', 1.5708, 0x8a2a20], [20.5, 24.5, 'car', 0, 0xd8d0c0], [29.5, 4.5, 'cratestack'], [29.6, 1.6, 'crate2l', 0], [30.5, 6.55, 'wallseg', 0],
    [7.6, 1.6, 'crate2l', 3.1416], [5.5, 5.5, 'crate'], [3.5, 6.6, 'wallseg', 0], [17.6, 15.5, 'crate2l', 1.5708], [31.5, 13.5, 'crate'], [3.4, 15.4, 'crate2l', 1.5708], [22.5, 11.5, 'wallseg', 1.5708]],
  id: 'higanbana', name: 'de_higanbana', tag: 'the original · lily courtyards', gw: 36, gh: 30,
  carve: [[14, 1, 21, 5], [24, 1, 34, 7], [1, 1, 10, 7], [21, 3, 24, 4], [10, 3, 14, 4], [16, 5, 19, 21], [19, 11, 26, 12], [25, 7, 26, 11],
    [30, 8, 33, 21], [24, 20, 33, 22], [12, 22, 24, 28], [2, 8, 5, 18], [2, 17, 13, 19], [12, 19, 14, 22]],
  walls: [[27, 21], [27, 22], [16, 13], [19, 13]],
  crates: [[28, 3], [29, 3], [31, 5], [4, 3], [5, 3], [7, 5], [8, 2], [17, 12], [15, 25], [21, 26], [17, 2], [32, 14], [3, 12]],
  sites: { A: R(27, 1, 34, 6), B: R(1, 1, 9, 6) },
  spawn: { T: R(14, 25, 23, 27), CT: R(15, 2, 20, 4) },
  wp: [{ side: 'A', r: R(30, 12, 33, 18) }, { side: 'A', r: R(30, 20, 33, 22) }, { side: 'A', r: R(21, 11, 25, 12) }, { side: 'A', r: R(25, 8, 26, 10) },
    { side: 'M', r: R(16, 14, 19, 20) }, { side: 'B', r: R(2, 9, 5, 15) }, { side: 'B', r: R(6, 17, 12, 19) }, { side: 'B', r: R(12, 19, 14, 21) }],
  ctHold: [{ side: 'A', r: R(27, 1, 34, 6) }, { side: 'A', r: R(30, 7, 33, 9) }, { side: 'A', r: R(24, 6, 26, 8) }, { side: 'B', r: R(1, 1, 9, 6) }, { side: 'B', r: R(2, 7, 5, 9) }, { side: 'B', r: R(9, 3, 11, 4) },
    { side: 'M', r: R(16, 5, 19, 8) }],
  floors: [[24, 1, 34, 7, 0], [1, 1, 10, 7, 1], [14, 1, 21, 5, 2]],
  drifts: [[17.5, 9, 7], [18, 17, 8], [31.5, 12, 7], [31.5, 18, 6], [3.5, 12, 6], [8, 18, 6], [22, 12, 5], [18, 25, 7], [28, 21, 6]],
  signs: [['A', -1, 60 - 0.03, 24, -Math.PI / 2], ['B', 1, 48.03, 37.5, Math.PI / 2], ['A', 0, 100, 3.03, 0], ['B', 0, 18, 3.03, 0], ['A', -1, 74.97, 73.5, -Math.PI / 2], ['B', 1, 36.03, 75, Math.PI / 2]],
  arches: [[72, 9, 72, 15], [33, 9, 33, 15], [51, 39, 57, 39], [75, 24, 81, 24], [36, 66, 45, 66], [48, 66, 60, 66], [90, 24, 102, 24], [6, 24, 18, 24]],
  doors: [[82.5, 60, 0, 1, false], [82.5, 63, 0, -1, false], [105, 13.5, -1, 0, true], [36, 81, 1, 0, true], [22.5, 24, 0, -1, true], [57, 3, 0, 1, true], [90, 51, 1, 0, true]],
  awnings: [[33, 19.5, -1, 0], [84, 3, 0, 1], [60, 87, 0, -1], [45, 3, 0, 1]],
  barrels: [[24.15, 5.4], [24.15, 6.3], [24.8, 5.9], [1.15, 1.6], [1.9, 1.15], [33.85, 10.2], [33.85, 11.0], [5.85, 16.5], [12.15, 23.5], [22.2, 21.15], [19.85, 9.2], [30.15, 19.4], [20.4, 11.15]],
  sandbags: [[29.5, 1.2, 0], [5.5, 1.2, 0], [16.2, 15.5, Math.PI / 2], [30.2, 15.5, Math.PI / 2], [24.8, 26.0, Math.PI / 2], [10.8, 6.5, Math.PI / 2]],
  trees: [[24.4, 1.4], [1.6, 5.5], [12.5, 28.5], [34.5, 1.5]],
  planters: [[26, 1.7], [9.6, 1.6], [16.5, 26.5], [20.5, 1.7], [2.3, 6.4], [33.4, 6.4], [24.5, 28.5]],
  banners: [[18, 1.15, 0], [24.85, 25, -Math.PI / 2], [1.15, 4, Math.PI / 2], [34.85, 4, -Math.PI / 2], [16.15, 10, Math.PI / 2], [19.85, 16, -Math.PI / 2], [12.15, 23.5, Math.PI / 2]]
};

// ---------------------------------------------------------------- de_dustline (original layout in the spirit of a classic desert map:
// long A with doors and a pit, short A up a catwalk from mid, mid doors, upper/lower tunnels to B, CT spawn between the sites)
list.dustline = {
  // v2.1 height: A sniper catwalk is a deck (2.4 m) with space beneath, B ledge (1.6 m) with a deck above (2.8 m, jump up from the ledge),
  // stacked crates and half walls on both sites, a car on long A and a container outside long
  raise: [[2, 5, 3, 6, 4]], stairs: [[37, 8, 'n', 0, 2.4], [4, 6, 'w', 0, 1.6]],
  decks: [[37, 4, 38, 7, 2.4], [2, 3, 3, 4, 2.8]],
  boxes: [[36, 20, 'car', 1.5708, 0x3a5a8a], [30, 27.5, 'container', 0, 0xa33a2a], [31.6, 1.6, 'crate2l', 0], [34.5, 8.5, 'crate'], [33.5, 5.5, 'wallseg', 1.5708],
    [9.6, 1.6, 'crate2l', 3.1416], [6.5, 7.5, 'crate'], [4.5, 9.6, 'wallseg', 0], [20.4, 16.5, 'crate2l', 1.5708], [36.5, 14.5, 'crate']],
  id: 'dustline', name: 'de_dustline', tag: 'long doors · catwalk · tunnels', gw: 40, gh: 34,
  theme: { wall: 0xfff1da, ground: 0xfff4e0, sand: 0xffeed4, trim: 0xffe8c8 },
  carve: [
    [15, 3, 24, 8],            // CT spawn
    [28, 1, 38, 10],           // A site
    [2, 1, 12, 9],             // B site
    [25, 5, 27, 7],            // CT -> A
    [13, 4, 14, 6],            // CT -> B (B doors)
    [18, 9, 21, 24],           // mid
    [22, 15, 25, 16], [24, 11, 25, 15], [25, 10, 27, 12], // catwalk -> short A
    [34, 11, 38, 25],          // long A corridor
    [36, 26, 38, 28],          // the pit (dead end below long)
    [26, 27, 33, 29], [32, 26, 35, 26], // outside long -> long doors
    [14, 27, 25, 32],          // T spawn
    [18, 25, 21, 26],          // T -> mid
    [3, 10, 6, 25], [3, 26, 13, 28], // upper tunnels
    [7, 14, 17, 15],           // lower tunnels (mid -> upper tunnels)
    [9, 10, 11, 12]            // B window nook
  ],
  walls: [[18, 12], [19, 12], [32, 26], [33, 29], [3, 26]],
  crates: [[30, 3], [31, 3], [35, 2], [36, 7], [29, 8], [5, 3], [6, 3], [9, 6], [3, 8], [20, 20], [36, 17], [35, 22], [16, 30], [23, 28], [4, 20], [19, 6]],
  sites: { A: R(28, 1, 38, 10), B: R(2, 1, 12, 9) },
  spawn: { T: R(15, 29, 24, 32), CT: R(16, 3, 23, 6) },
  wp: [{ side: 'A', r: R(34, 13, 38, 18) }, { side: 'A', r: R(34, 21, 38, 25) }, { side: 'A', r: R(26, 27, 31, 29) }, { side: 'A', r: R(22, 15, 25, 16) }, { side: 'A', r: R(24, 11, 25, 13) },
    { side: 'M', r: R(18, 16, 21, 23) }, { side: 'B', r: R(3, 12, 6, 18) }, { side: 'B', r: R(3, 21, 6, 25) }, { side: 'B', r: R(7, 26, 12, 28) }, { side: 'B', r: R(8, 14, 14, 15) }],
  ctHold: [{ side: 'A', r: R(28, 1, 38, 10) }, { side: 'A', r: R(34, 10, 38, 12) }, { side: 'A', r: R(26, 5, 27, 7) }, { side: 'B', r: R(2, 1, 12, 9) }, { side: 'B', r: R(9, 10, 11, 12) }, { side: 'B', r: R(13, 4, 14, 6) },
    { side: 'M', r: R(18, 9, 21, 11) }],
  floors: [[28, 1, 38, 10, 0], [2, 1, 12, 9, 1], [15, 3, 24, 8, 2]],
  drifts: [[19.5, 18, 8], [36, 16, 7], [36, 22, 6], [4.5, 18, 6], [10, 27, 6], [29, 28, 6], [24, 14, 5], [19, 30, 7], [12, 14.5, 5]],
  signAt: [['A', 0, 33, 0.5], ['B', 0, 7, 0.5], ['A', 1, 33.5, 27], ['B', -1, 13.5, 26.5], ['A', 0, 26, 13.5], ['B', 0, 2.5, 12]],
  archAt: [[35, 24, 'x'], [19, 13, 'x'], [4, 11, 'x'], [16, 15, 'z'], [26, 6, 'z']],
  doorAt: [[33.5, 26.5], [39, 6], [13.5, 3.5], [14, 32.5], [2.5, 22]],
  awningAt: [[30, 0.5], [17, 2.5], [25.5, 29.5], [9, 0.5]],
  barrels: [[28.2, 1.3], [28.2, 2.2], [38.75, 11.3], [3.3, 24.6], [12.7, 27.4], [21.7, 9.3], [24.3, 15.6], [17.3, 14.4], [25.7, 29.6]],
  sandbags: [[33.5, 9.6, 0], [7.5, 9.5, 0], [21.6, 22, Math.PI / 2], [36, 25.6, 0], [11.4, 3.5, Math.PI / 2]],
  trees: [[38.5, 1.5], [2.5, 1.5], [14.6, 31.4], [24.4, 3.6]],
  planters: [[20.5, 3.6], [32, 1.7], [10.7, 1.7], [16.4, 27.6], [24.3, 31.3], [37.2, 9.2]],
  bannerAt: [[19.5, 2.5], [21.9, 18], [17.9, 20], [33.5, 18], [6.9, 20], [13.9, 30], [28, 4.5], [12.5, 5]]
};

// ---------------------------------------------------------------- de_mirador (original layout in the spirit of a classic market-town map:
// A ramp + palace + connector/jungle into A, top mid with a window room, short/catwalk and apartments into B, market from CT spawn to B)
list.mirador = {
  // v2.1 height: raised A corner (1.6 m), a palace balcony deck over the east side of A (2.4 m, stairs, walk under it),
  // B ledge (1.2 m) with a deck above it (jump up), stacked crates and half walls on both sites, a car in mid
  raise: [[34, 2, 35, 3, 4], [2, 4, 3, 5, 3]], stairs: [[34, 4, 'n', 0, 1.6], [4, 5, 'w', 0, 1.2], [37, 10, 'n', 0, 2.4]],
  decks: [[37, 5, 37, 9, 2.4], [2, 2, 3, 3, 2.4]],
  boxes: [[19.5, 20, 'car', 1.5708, 0xe8e8e8], [29.6, 2.6, 'crate2l', 0], [32.5, 6.5, 'crate'], [30.5, 10.55, 'wallseg', 0],
    [8.6, 2.6, 'crate2l', 3.1416], [6.5, 9.5, 'crate'], [10.6, 6.5, 'wallseg', 1.5708], [19.4, 13.5, 'crate2l', 1.5708], [32.5, 21.5, 'crate']],
  id: 'mirador', name: 'de_mirador', tag: 'palace · window · apartments', gw: 40, gh: 34,
  theme: { wall: 0xf4ecff, ground: 0xf6f0ea, sand: 0xfbf1e4, trim: 0xf0e6ff },
  carve: [
    [16, 1, 24, 5],            // CT spawn
    [27, 2, 37, 11],           // A site
    [2, 2, 11, 10],            // B site
    [25, 2, 26, 4],            // CT -> A (ticket booth)
    [12, 3, 15, 4], [12, 5, 14, 8], // CT -> market -> B (market door at x12)
    [18, 6, 21, 27],           // mid
    [22, 8, 26, 9],            // connector / jungle -> A
    [14, 8, 17, 10],           // window room (overlooks mid)
    [31, 12, 34, 26], [25, 25, 33, 26], // A ramp from T side
    [37, 12, 38, 22], [35, 21, 37, 22], // palace
    [11, 14, 17, 15], [11, 11, 12, 13], // short / catwalk -> B
    [2, 11, 5, 27], [6, 26, 14, 27],    // apartments
    [14, 28, 25, 32],          // T spawn
    [18, 27, 21, 28], [14, 26, 15, 27], [25, 27, 26, 28] // T spawn exits
  ],
  walls: [[18, 16], [19, 16], [12, 5], [38, 16], [13, 8], [14, 8]],
  crates: [[30, 4], [31, 4], [34, 8], [36, 3], [28, 9], [5, 4], [6, 4], [8, 7], [3, 9], [20, 22], [32, 18], [3, 18], [16, 30], [23, 31], [24, 9], [20, 12]],
  sites: { A: R(27, 2, 37, 11), B: R(2, 2, 11, 10) },
  spawn: { T: R(15, 29, 24, 32), CT: R(17, 1, 23, 4) },
  wp: [{ side: 'A', r: R(31, 14, 34, 20) }, { side: 'A', r: R(26, 25, 32, 26) }, { side: 'A', r: R(37, 13, 38, 20) }, { side: 'A', r: R(22, 8, 25, 9) },
    { side: 'M', r: R(18, 17, 21, 25) }, { side: 'B', r: R(13, 14, 17, 15) }, { side: 'B', r: R(11, 11, 12, 13) }, { side: 'B', r: R(2, 14, 5, 22) }, { side: 'B', r: R(6, 26, 13, 27) }],
  ctHold: [{ side: 'A', r: R(27, 2, 37, 11) }, { side: 'A', r: R(31, 12, 34, 13) }, { side: 'A', r: R(25, 2, 26, 4) }, { side: 'A', r: R(23, 8, 26, 9) },
    { side: 'B', r: R(2, 2, 11, 10) }, { side: 'B', r: R(12, 5, 14, 8) }, { side: 'B', r: R(2, 11, 5, 12) }, { side: 'M', r: R(14, 8, 17, 10) }, { side: 'M', r: R(18, 6, 21, 9) }],
  floors: [[27, 2, 37, 11, 3], [2, 2, 11, 10, 4], [16, 1, 24, 5, 2], [12, 5, 14, 8, 1]],
  drifts: [[19.5, 20, 7], [32.5, 18, 7], [3.5, 18, 6], [10, 26.5, 6], [29, 25.5, 5], [19.5, 30, 7], [15, 14.5, 5]],
  signAt: [['A', 0, 32, 1.5], ['B', 0, 6.5, 1.5], ['A', 0, 30.5, 19], ['B', 0, 1.5, 16], ['A', 0, 24, 7.5], ['B', 0, 13, 13.5]],
  archAt: [[32, 12, 'x'], [3, 11, 'x'], [19, 6, 'x'], [24, 8, 'z'], [37, 12, 'x']],
  doorAt: [[11.5, 6], [39, 17], [25, 1.5], [1.5, 24], [26.5, 30]],
  awningAt: [[33, 1.5], [20, 0.5], [7, 1.5], [17.9, 24], [30.5, 22]],
  barrels: [[27.3, 2.3], [27.3, 3.2], [37.7, 12.3], [5.7, 11.3], [13.7, 27.6], [21.7, 6.3], [16.6, 10.6], [25.7, 9.6], [33.6, 25.6]],
  sandbags: [[33, 10.6, 0], [6, 10.5, 0], [21.6, 24, Math.PI / 2], [14.4, 7, Math.PI / 2]],
  trees: [[37.5, 2.5], [2.5, 2.5], [14.6, 31.4], [24.4, 1.6], [38.4, 21.6]],
  planters: [[29, 2.7], [10.3, 2.7], [16.6, 28.6], [24.3, 31.3], [36.4, 10.4], [21.5, 1.6]],
  bannerAt: [[20, 0.5], [17.9, 13], [21.9, 18], [30.9, 16], [1.9, 20], [13.9, 29.5], [27, 6.5], [11, 6], [38, 14]]
};


// ---------------------------------------------------------------- v2.0 maps: drawn as ASCII grids (40 x 34 cells of 3 m).
// '#' wall · '.' floor · 'x' wooden crate (1.2 m) · 'A'/'B' bomb-site floor · 'T'/'C' spawn floor
// '1'..'9' raised solid floor, height = digit x 0.4 m (neighbouring digits differ by one step = walkable terraces)
// stairs: [cx, cz, dir, h0, h1] fills one cell with steps rising toward dir ('n' = -z, 's' = +z, 'e' = +x, 'w' = -x)
// boxes: [cx, cz, kind, rotY, colour] props with collision (cell coords, fractional = centre); see art.js PROP_KINDS

// ---------------------------------------------------------------- de_kurogane: docks warehouse (A, catwalks) and container yard (B)
list.kurogane = {
  id: 'kurogane', name: 'de_kurogane', tag: 'warehouse catwalks · container yard', gw: 40, gh: 34, wallH: 6.5,
  theme: { wallTex: 'brick', groundTex: 'asphalt', platTex: 'grate', wall: 0xffffff, ground: 0xffffff, sand: 0x9a958c, trim: 0xd8d2c8, stairTex: 'metal' },
  ascii: [
    '########################################',
    '##BBBBBBBBBBB##CCCCCCCCCC##AAAAAAAAAAAA#',
    '##BBBxBBBBBBB##CCCCCCCCCC##AAAAAAAAAAAA#',
    '##BBBBBBBBBxB..CCCCCCCCCC..AAAAAAAAAAAA#',
    '##BBBBBBBBBBB..CCCCCCCCCC..AAAxxAAAAAAA#',
    '##BBxBBBBBBBB##CCCCCCCCCC##AAAAAAAAAAAA#',
    '##BBBBBBBBBBB#####....#####AAAAAAAAAAAA#',
    '##BBBBBBBxBBB#####....#####AAAAAAAAAAAA#',
    '##BBBBBBBBBBB#####.x..#####AAAAAAAxAAAA#',
    '##BBBBBBBBBBB#####.........AAAAAAAAAAAA#',
    '##BBBBBBBBBBB#####.........AxAAAAxAAAAA#',
    '###....##..#######....#####AAAAAAAAAAAA#',
    '###....##..#######2...#####AAAAAAAAAAAA#',
    '###....###########2...#######....#######',
    '###....###########2...#######....#######',
    '###...............2...######333........#',
    '###...................######333........#',
    '###....###########....######...........#',
    '###....###########....######...........#',
    '###....###########....######......x....#',
    '###.x..###########..x.######...........#',
    '###....###########....######........x..#',
    '###....###########....######...........#',
    '###....###########....########....######',
    '###....###########................######',
    '###....###########................######',
    '###...........####....####..############',
    '###.........x.####....####..############',
    '###...........TTTTTTTTTTTT##############',
    '##############TTTTTTTTTxTT##############',
    '##############TTxTTTTTTTTT##############',
    '##############TTTTTTTTTTTT##############',
    '##############TTTTTTTTTTTT##############',
    '########################################'
  ],
  // v2.1: the warehouse catwalks are real decks (walk under them); stacked crates next to the containers make a climb route
  stairs: [[38, 10, 'n', 0, 2.4], [2, 7, 'n', 0, 2.4], [31, 15, 'w', 0, 1.2], [18, 16, 'n', 0, 0.8]],
  decks: [[30, 1, 38, 1, 2.4], [38, 2, 38, 9, 2.4], [2, 4, 3, 6, 2.4]],
  boxes: [[7, 4.5, 'container', 0, 0x2f6f8f], [9.5, 8, 'container', 1.5708, 0xa33a2a], [4, 9.4, 'container', 0, 0xc8a030], [7, 1.6, 'container', 0, 0x4a7a3a],
    [31, 7.2, 'container', 0, 0x3a6a8a], [34.6, 3.6, 'cratestack'], [29.3, 9.4, 'pallet'], [27.7, 5.5, 'shelf', 1.5708], [27.7, 2.6, 'shelf', 1.5708], [35.5, 6.5, 'pillar'], [31.5, 11.2, 'pillar'],
    [35.5, 18.5, 'truck', 1.5708, 0xd8d8d0], [31.5, 20.8, 'car', 0, 0xb03030], [19.6, 22.5, 'car', 1.5708, 0x3050a0], [17, 29.6, 'car', 0, 0xe8e8e8], [10.5, 27.4, 'forklift', 0],
    [33.8, 15.6, 'pallet'], [21.4, 6.6, 'pallet'], [5.2, 15.5, 'cratestack'], [24.5, 24.6, 'pallet'],
    [29.8, 7.2, 'crate2l', 0], [33.5, 9.5, 'wallseg', 0], [11.4, 1.6, 'crate2l', 3.1416], [5.5, 2.5, 'crate'], [8.5, 10.55, 'wallseg', 0], [35.5, 22.5, 'crate2l', 0], [4.6, 20.5, 'crate']],
  sites: null, spawn: null,
  wp: [{ side: 'A', r: R(29, 15, 37, 21) }, { side: 'A', r: R(30, 23, 33, 25) }, { side: 'A', r: R(22, 9, 26, 10) }, { side: 'A', r: R(29, 13, 32, 14) },
    { side: 'M', r: R(18, 17, 21, 25) }, { side: 'B', r: R(3, 12, 6, 18) }, { side: 'B', r: R(3, 21, 6, 26) }, { side: 'B', r: R(7, 26, 13, 28) }, { side: 'B', r: R(8, 15, 16, 16) }],
  ctHold: [{ side: 'A', r: R(28, 2, 37, 11) }, { side: 'A', r: R(38, 3, 38, 8) }, { side: 'A', r: R(31, 1, 37, 1) }, { side: 'A', r: R(25, 3, 26, 4) },
    { side: 'B', r: R(2, 1, 12, 10) }, { side: 'B', r: R(2, 4, 3, 6) }, { side: 'B', r: R(13, 3, 14, 4) }, { side: 'B', r: R(9, 11, 10, 12) }, { side: 'M', r: R(18, 6, 21, 9) }, { side: 'M', r: R(18, 12, 18, 15) }],
  floors: [[27, 1, 38, 12, 5], [2, 1, 12, 10, 5], [15, 1, 24, 5, 5]],
  signAt: [['A', 0, 33, 13.5], ['B', 0, 7, 11.5], ['A', 1, 22, 8.5], ['B', -1, 6.5, 14.5], ['A', 0, 29, 23.5]],
  doorAt: [[33.5, 13], [26.5, 9], [13, 2.5], [2.5, 22], [24.5, 26]],
  barrels: [[28.3, 12.6], [28.3, 11.8], [37.6, 22.6], [6.6, 26.6], [12.6, 26.4], [21.6, 26.4], [26.6, 24.6], [17.4, 15.6], [3.4, 10.6], [14.6, 1.4]],
  sandbags: [[19.5, 24.6, 0], [8, 10.6, 0]],
  trees: [], planters: [[22.6, 5.6], [16.4, 28.4], [37.4, 15.6]],
  bannerAt: [[19.5, 5.5], [21.9, 18], [17.9, 20], [27.1, 6], [12.5, 6]]
};

// ---------------------------------------------------------------- de_akamachi: red spider lily town (shrine A on terraces, market B, hump bridge mid)
list.akamachi = {
  id: 'akamachi', name: 'de_akamachi', tag: 'shrine terraces · lily market · hump bridge', gw: 40, gh: 34, wallH: 6,
  theme: { wallTex: 'plasterjp', groundTex: 'pavers', platTex: 'stone', stairTex: 'wood', arch: 'torii', leaf: 0xf2a6c4, wall: 0xffffff, ground: 0xffffff, sand: 0x8a8070, trim: 0x3a2418 },
  ascii: [
    '########################################',
    '##...........###CCCCCCCC###22224444442##',
    '##.........x....CCCCCCCC..122224444442##',
    '##..............CCCCCCCC..122224444442##',
    '##...........###CCCCCCCC###22223333332##',
    '##...........#####....#####22222222222##',
    '##......xx...#####....#####22222222222##',
    '##...........#####....#####22x22222222##',
    '##....x......#####........122222222x22##',
    '##...........#####........122222222222##',
    '##...........#####....#####22222222222##',
    '###....###########....###########1111###',
    '###...................###########....###',
    '###...................###########....###',
    '###....###########1111###########....###',
    '###....###########2222###########....###',
    '###....###########3333###########....###',
    '###....###########2222###########.x..###',
    '###....###########1111###########....###',
    '###..x.###########....###########....###',
    '###...................###########....###',
    '###...................###########....###',
    '###....###########....###########....###',
    '###....###########..x.###............###',
    '###....###########....###.....x......###',
    '###....###########....###............###',
    '###...........####....####..############',
    '###...........####....####..############',
    '###...........TTTTTTTTTTTT##############',
    '##############TTTTTTTTTxTT##############',
    '##############TTxTTTTTTTTT##############',
    '##############TTTTTTTTTTTT##############',
    '##############TTTTTTTTTTTT##############',
    '########################################'
  ],
  // v2.1: the market balcony over B is a deck (walk under it); crates and half walls on the shrine terraces
  stairs: [[5, 3, 'w', 0, 2.4]],
  decks: [[2, 1, 4, 4, 2.4]],
  boxes: [[33.3, 13.5, 'lantern'], [36.7, 13.5, 'lantern'], [33.3, 19.5, 'lantern'], [36.7, 19.5, 'lantern'], [28.5, 2.5, 'lantern'], [28.5, 9.3, 'lantern'],
    [7, 2.2, 'stall', 0, 0xc8102e], [10.5, 4.6, 'stall', 0, 0x2d4f8a], [3.5, 7.5, 'stall', 1.5708, 0x8a5a2d], [9.6, 9.4, 'stall', 0, 0xc8102e],
    [21.4, 7, 'vending'], [17.6, 24.5, 'vending'], [30.5, 24.5, 'car', 0, 0xf2f2ee], [12, 27.2, 'cart'], [24.4, 12.6, 'cart'],
    [33.5, 6, 'lantern'], [36.5, 6, 'lantern'], [4.6, 23.5, 'cratestack'],
    [28.6, 9.4, 'crate2l', 0, null, 0.8], [31.5, 4.45, 'wallseg', 0, null, 1.2], [35.5, 7.5, 'crate', 0, null, 0.8], [8.5, 7.5, 'crate2l', 0], [11.5, 9.6, 'wallseg', 0], [19.5, 24.5, 'crate']],
  sites: { A: R(27, 1, 37, 10), B: R(2, 1, 12, 10) }, spawn: null,
  wp: [{ side: 'A', r: R(33, 13, 36, 20) }, { side: 'A', r: R(26, 23, 32, 25) }, { side: 'A', r: R(22, 8, 25, 9) },
    { side: 'M', r: R(18, 19, 21, 25) }, { side: 'M', r: R(18, 14, 21, 18) }, { side: 'B', r: R(7, 12, 17, 13) }, { side: 'B', r: R(3, 14, 6, 22) }, { side: 'B', r: R(7, 26, 13, 28) }, { side: 'B', r: R(8, 20, 16, 21) }],
  ctHold: [{ side: 'A', r: R(27, 1, 37, 10) }, { side: 'A', r: R(31, 1, 36, 3) }, { side: 'A', r: R(33, 11, 36, 11) }, { side: 'A', r: R(24, 2, 26, 3) },
    { side: 'B', r: R(2, 1, 12, 10) }, { side: 'B', r: R(2, 1, 4, 4) }, { side: 'B', r: R(13, 2, 15, 3) }, { side: 'B', r: R(3, 11, 6, 11) }, { side: 'M', r: R(18, 5, 21, 8) }, { side: 'M', r: R(18, 16, 21, 16) }],
  floors: [[2, 1, 12, 10, 7], [16, 1, 23, 4, 7], [14, 28, 25, 32, 7]],
  signAt: [['A', 0, 34.5, 10.6], ['B', 0, 7, 10.6], ['A', 1, 22, 7.6], ['B', -1, 6.5, 11.6], ['A', 0, 29, 22.6]],
  archAt: [[34, 12, 'x'], [34, 21, 'x'], [19, 10, 'x'], [4, 13, 'x'], [19, 22, 'x']],
  doorAt: [[14, 1.5], [1.5, 17], [25, 1.5]],
  awningAt: [[7, 0.5], [10.5, 0.5], [20, 0.5], [12.5, 19.5]],
  barrels: [[13.6, 26.4], [22.4, 26.4], [6.6, 26.5], [17.4, 12.4]],
  sandbags: [],
  trees: [[28.2, 5.5], [36.8, 9.5], [2.6, 26.5], [24.5, 25.4], [15, 31.5], [12.4, 6.5]],
  planters: [[29.5, 8.5], [35.6, 8.5], [30, 1.6], [19.5, 26.6], [5, 12.4], [11.6, 1.6], [34.6, 22.5], [16.4, 21.5], [20.5, 5.6]],
  bannerAt: [[20, 0.5], [17.9, 9], [21.9, 21], [32.9, 17], [2.9, 18], [13.9, 30], [26, 2.5], [12.5, 12.5]]
};

// ---------------------------------------------------------------- de_ofisu: open-roof office block (A open-plan office, B atrium with mezzanine)
list.ofisu = {
  id: 'ofisu', name: 'de_ofisu', tag: 'open-plan office · atrium mezzanine', gw: 40, gh: 34, wallH: 6.5, ceil: 6.0,
  theme: { wallTex: 'office', groundTex: 'carpet', platTex: 'concrete', stairTex: 'concrete', wall: 0xffffff, ground: 0xffffff, sand: 0x8c8c8c, trim: 0xdedede, noDrift: true },
  ascii: [
    '########################################',
    '##...........###CCCCCCCC##............##',
    '##...........###CCCCCCCC..............##',
    '##..............CCCCCCCC....xx........##',
    '##..............CCCCCCCC##..........x.##',
    '##...........#####....####............##',
    '##......x....#####....####......x.....##',
    '##...........#####....####............##',
    '##..x........#####....................##',
    '##.........x.#####.................444##',
    '##...........#####....####.........444##',
    '##...........#####....####.........444##',
    '###....##..#######....####.........444##',
    '###....##..#######..x.########....######',
    '###....###########....########....######',
    '###...................########....######',
    '###...................########....######',
    '###....###########....########....######',
    '###....###########....########.x..######',
    '###....######.........########....######',
    '###...................########....######',
    '###..x................########....######',
    '###....######.........########....######',
    '###....###########....####........######',
    '###....###########....####........######',
    '###....###########....####........######',
    '###...........####....####..############',
    '###...........####....####..############',
    '###...........TTTTTTTTTTTT##############',
    '##############TTTTTTTTTxTT##############',
    '##############TTxTTTTTTTTT##############',
    '##############TTTTTTTTTTTT##############',
    '##############TTTTTTTTTTTT##############',
    '########################################'
  ],
  // v2.1: a ceiling over the whole block, the atrium mezzanine is a deck (walk under it), storage crates and partitions on A
  stairs: [[2, 4, 'n', 0, 1.4], [2, 3, 'n', 1.4, 2.8], [34, 10, 'e', 0, 1.6]],
  decks: [[2, 1, 12, 2, 2.8, 'stone']],
  boxes: [[28, 6.5, 'desk', 0], [31, 6.5, 'desk', 0], [34, 6.5, 'desk', 0], [28, 9.5, 'desk', 0], [31, 9.5, 'desk', 0], [28.5, 1.6, 'shelf', 0], [33, 1.6, 'shelf', 0],
    [29.5, 8, 'cubicle', 0], [32.5, 8, 'cubicle', 0], [29.5, 5, 'cubicle', 0], [36.4, 2.4, 'vending', 1.5708],
    [5, 6, 'pillar'], [9, 6, 'pillar'], [5, 10, 'pillar'], [9, 10, 'pillar'], [7, 8.3, 'sofa', 0], [11.4, 5, 'desk', 1.5708], [3.4, 8, 'planterbox'],
    [21.4, 11, 'vending'], [18.6, 24, 'vending', 0], [15, 21.6, 'sofa', 0], [10, 20.6, 'desk', 0], [31.5, 15, 'pillar'], [26.6, 24, 'cratestack'], [21, 30.5, 'car', 0, 0x2a2a30], [16.5, 29.6, 'car', 0, 0x8a1020],
    [35.6, 4.6, 'crate2l', 0], [27.5, 11.55, 'wallseg', 0], [7.5, 4.5, 'crate'], [10.5, 9.5, 'crate2l', 1.5708], [32.5, 23.5, 'crate']],
  sites: { A: R(26, 1, 37, 12), B: R(2, 1, 12, 11) }, spawn: null,
  wp: [{ side: 'A', r: R(30, 13, 33, 21) }, { side: 'A', r: R(26, 23, 32, 25) }, { side: 'A', r: R(22, 8, 25, 9) },
    { side: 'M', r: R(18, 14, 21, 25) }, { side: 'B', r: R(7, 15, 17, 16) }, { side: 'B', r: R(3, 13, 6, 20) }, { side: 'B', r: R(7, 26, 13, 28) }, { side: 'B', r: R(8, 19, 17, 22) }],
  ctHold: [{ side: 'A', r: R(26, 1, 37, 12) }, { side: 'A', r: R(35, 9, 37, 12) }, { side: 'A', r: R(24, 2, 25, 3) }, { side: 'B', r: R(2, 1, 12, 11) }, { side: 'B', r: R(3, 1, 11, 2) },
    { side: 'B', r: R(13, 3, 15, 4) }, { side: 'B', r: R(9, 12, 10, 13) }, { side: 'M', r: R(18, 5, 21, 9) }],
  floors: [[2, 1, 12, 11, 8], [16, 1, 23, 4, 8], [18, 5, 21, 27, 8], [14, 28, 25, 32, 5]],
  signAt: [['A', 0, 31.5, 12.6], ['B', 0, 7, 11.6], ['A', 1, 22, 7.6], ['B', -1, 6.5, 14.6], ['A', 0, 29, 22.6]],
  doorAt: [[13, 2.5], [1.5, 22], [37.5, 6]],
  barrels: [], sandbags: [], trees: [],
  planters: [[16.6, 4.4], [23.4, 4.4], [19.5, 27.4], [36.4, 8.4]],
  bannerAt: [[20, 0.5], [17.9, 12], [21.9, 20], [29.9, 17], [2.9, 18], [12.5, 12.6]]
};


// ---------------------------------------------------------------- de_tetsudo (v3.0): rail yard. A is a station platform (1.2 m) beside a
// freight train you can climb onto from stacked crates, B is a locomotive depot under a signal-box deck (walk under it), and a
// footbridge (2.8 m) crosses mid with stairs at both ends. The long A corridor has a raised hump; T spawn has a loading dock.
list.tetsudo = {
  id: 'tetsudo', name: 'de_tetsudo', tag: 'rail yard · station platform · footbridge', gw: 40, gh: 34, wallH: 6,
  theme: { wallTex: 'brick', groundTex: 'asphalt', platTex: 'stone', stairTex: 'metal', wall: 0xfff6ee, ground: 0xffffff, sand: 0x8c8880, trim: 0xd0c8bc, leaf: 0x5a7a3a },
  ascii: [
    '########################################',
    '##BBBBBBBBBBB##CCCCCCCCCC##AAAAAAA3333##',
    '##BBBBBBBBBBB..CCCCCCCCCC..AAAAAAA3333##',
    '##BBBBBBBBBBB..CCCCCCCCCC..AAAAAAA3333##',
    '##BBBBBBBBBBB##CCCCCCCCCC##AAAAAAA3333##',
    '##BBBBBBBBBBB#####....#####AAAAAAA3333##',
    '##BBBBBBBBBBB#####....#####AAAAAAA3333##',
    '##BBBBBBBBBBB#####..x.#####AAAAAAA3333##',
    '##BBBBBBBBBBB.........#####AAAAAAAAAAA##',
    '##BBBBBBBBBBB..............AAAAAAAAAAA##',
    '##BBBBBBBBBBB#####.........AAAAAAAAAAA##',
    '###....###########....#####AAAAAAAAAAA##',
    '###....###########....#########....#####',
    '###....###########....#########....#####',
    '###....###########....#########.x..#####',
    '###................................#####',
    '###.......................x........#####',
    '###....###########....#########....#####',
    '###....###########....#########1111#####',
    '###..x.###########....#########2222#####',
    '###....###########....#########2222#####',
    '###....###########....#########2222#####',
    '###....###########.x..#########1111#####',
    '###....###########....#########....#####',
    '###....###########....#########....#####',
    '###....###########....#########....#####',
    '###...........####....#########....#####',
    '###......x....####....#########....#####',
    '###...........TTTTTTTTTTTT.........#####',
    '###...........TTxTTTTTTTTT.........#####',
    '##############TTTTTTTTTTxT##############',
    '##############2222TTTTTTTT##############',
    '##############2222TTTTTTTT##############',
    '########################################'
  ],
  stairs: [[34, 8, 'n', 0, 1.2], [33, 3, 'e', 0, 1.2], [5, 2, 'w', 0, 2.4], [16, 15, 'e', 0, 2.8], [23, 15, 'w', 0, 2.8], [18, 31, 'w', 0, 0.8]],
  decks: [[2, 1, 4, 3, 2.4], [17, 15, 22, 15, 2.8]],
  boxes: [[30, 4.0, 'container', 1.5708, 0x3a6a4a], [30, 9.3, 'container', 1.5708, 0x8a3a2a], [29.2, 4, 'crate2l', 0], [28.4, 7.6, 'pallet'],
    [36.5, 5.5, 'crate', 0, null, 1.2], [34.4, 5.2, 'wallseg', 1.5708, null, 1.2], [36.4, 1.6, 'vending', 0, null, 1.2], [36.6, 9.5, 'cratestack'],
    [8.5, 4.0, 'truck', 0, 0x2a2e34], [10.5, 8.0, 'cratestack'], [6.5, 7.0, 'crate2l', 0], [11.5, 1.8, 'wallseg', 0], [4, 8.5, 'pallet'], [2.6, 6.5, 'shelf', 1.5708],
    [16.6, 2.6, 'pallet'], [23.4, 3.4, 'crate'], [4.5, 22, 'forklift', 1.5708], [21.5, 31.5, 'container', 0, 0xa33a2a], [32.5, 26, 'car', 1.5708, 0xd8d0c0],
    [10.5, 27.5, 'cratestack'], [28.5, 28.5, 'pallet'], [33.5, 13, 'crate2l', 1.5708], [12.5, 15.5, 'wallseg', 1.5708]],
  sites: null, spawn: null,
  wp: [{ side: 'A', r: R(31, 12, 34, 17) }, { side: 'A', r: R(31, 23, 34, 28) }, { side: 'A', r: R(24, 15, 30, 16) }, { side: 'A', r: R(22, 9, 26, 10) },
    { side: 'M', r: R(18, 17, 21, 25) }, { side: 'M', r: R(18, 10, 21, 13) }, { side: 'B', r: R(3, 12, 6, 20) }, { side: 'B', r: R(3, 21, 6, 29) }, { side: 'B', r: R(7, 15, 15, 16) }, { side: 'B', r: R(13, 8, 17, 9) }],
  ctHold: [{ side: 'A', r: R(27, 1, 37, 11) }, { side: 'A', r: R(34, 1, 37, 7) }, { side: 'A', r: R(31, 12, 34, 14) }, { side: 'A', r: R(25, 2, 26, 3) },
    { side: 'B', r: R(2, 1, 12, 10) }, { side: 'B', r: R(13, 8, 14, 9) }, { side: 'B', r: R(3, 11, 6, 12) }, { side: 'B', r: R(13, 2, 14, 3) }, { side: 'M', r: R(18, 5, 21, 8) }, { side: 'M', r: R(18, 12, 21, 13) }],
  floors: [[15, 1, 24, 4, 5], [27, 1, 33, 11, 4], [14, 28, 25, 30, 7]],
  signAt: [['A', 0, 32.5, 11.6], ['B', 0, 4.5, 10.6], ['A', 1, 26, 8.6], ['B', -1, 14.5, 7.6], ['A', 0, 30, 14.4], ['B', -1, 7, 14.4]],
  doorAt: [[13.5, 1.5], [26, 1.5], [2.5, 28], [34.5, 29]],
  barrels: [[27.4, 11.4], [26.6, 15.4], [7.4, 1.4], [3.4, 10.6], [14.6, 26.4], [30.6, 29.4], [21.6, 5.4], [17.4, 26.4]],
  sandbags: [[19.5, 13.6, 0]],
  trees: [[6.5, 28.5], [25.5, 28.6]], planters: [[18.4, 1.6], [21.6, 1.6], [34.6, 15.6]],
  bannerAt: [[20, 0.5], [17.9, 11], [21.9, 20], [30.9, 20], [2.9, 18], [13.9, 30], [26.5, 0.5], [12.5, 10.5]]
};


// v2.0 prop kinds: footprint w (along x before rotation) x d, collision height h (m). Shared by game.js (collision) and art.js (models)
const KINDS = {
  container: { w: 6.0, d: 2.44, h: 2.6, mat: 'metal' }, car: { w: 4.3, d: 1.85, h: 1.45, mat: 'metal' }, truck: { w: 7.5, d: 2.5, h: 3.2, mat: 'metal' },
  forklift: { w: 2.4, d: 1.2, h: 1.3, mat: 'metal' }, pillar: { w: 0.9, d: 0.9, h: 9, mat: 'stone' }, cratestack: { w: 1.5, d: 1.5, h: 2.4, mat: 'crate' },
  pallet: { w: 1.2, d: 1.2, h: 0.5, mat: 'crate' }, shelf: { w: 2.6, d: 0.7, h: 2.2, mat: 'metal' }, lantern: { w: 0.7, d: 0.7, h: 1.8, mat: 'stone' },
  stall: { w: 3.0, d: 1.6, h: 1.05, mat: 'crate' }, vending: { w: 1.0, d: 0.85, h: 1.9, mat: 'metal' }, cart: { w: 1.8, d: 1.0, h: 1.0, mat: 'crate' },
  desk: { w: 1.8, d: 0.9, h: 0.76, mat: 'crate' }, cubicle: { w: 3.0, d: 0.12, h: 1.35, mat: 'crate' }, sofa: { w: 2.2, d: 0.9, h: 0.85, mat: 'crate' },
  planterbox: { w: 1.2, d: 1.2, h: 0.9, mat: 'stone' },
  // v2.1: single and stacked crates (crate2l = one crate with a second stacked crate beside it, so the top can be climbed), half walls
  crate: { w: 1.2, d: 1.2, h: 1.2, mat: 'crate' }, crate2: { w: 1.2, d: 1.2, h: 2.4, mat: 'crate' },
  crate2l: { w: 1.2, d: 1.2, h: 2.4, mat: 'crate', step: { w: 1.2, h: 1.2, off: -1.2 } }, wallseg: { w: 3.0, d: 0.35, h: 1.15, mat: 'stone' }
};
const order = ['higanbana', 'dustline', 'mirador', 'kurogane', 'akamachi', 'ofisu', 'tetsudo'];
window.HGBMaps = { list, order, KINDS, get: (id) => list[id] || list.higanbana };
})();
