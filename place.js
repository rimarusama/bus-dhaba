// The place: Nana ji's bus with the kitchen in it, the yard, the highway, Bunty's palace across the road, and everything you can buy.
const Place = (() => {
  const { T, PI, scene, V, lerp, hash, pick, box, ball, cyl, cone, ring, turn, soft, Kit, bar, wire, paint, steel, lit, both, tex, fill, dot, poly, SIGN, ROAD, PLAIN, word, pic, lotus, zigzag, glow, leds, bulbs, flame, flameU } = Kit3;
  const C = { teal: '#159aa0', deep: '#0b5a63', cream: '#fff0c9', sun: '#ffb81c', red: '#d6282b', pink: '#e5397f', green: '#1f8a4c' };
  const lampGlow = [], group = (to = scene) => { const g = new T.Group(); to.add(g); return g; };

  // ---- the ground, the road and the fields
  const plane = (w, d, x, y, z, map, col, rough = 0.95, to = scene) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map, color: col, roughness: rough })); m.rotation.x = -PI / 2; m.position.set(x, y, z); m.receiveShadow = true; to.add(m); return m; };
  const earth = rep => tex(512, 512, g => {
    fill(g, '#b39468', 0, 0, 512, 512); for (let i = 0; i < 260; i++) { g.globalAlpha = 0.16; dot(g, i % 3 ? '#8d6f49' : '#d3b88c', hash(i) * 512, hash(i + 0.5) * 512, 20 + hash(i * 3) * 60, 12 + hash(i * 5) * 34, hash(i) * 3); }
    g.globalAlpha = 0.6; for (let i = 0; i < 1500; i++) fill(g, i % 2 ? '#7d6242' : '#dcc59c', hash(i * 1.7) * 512, hash(i * 2.3) * 512, 1.6, 1.6); for (let i = 0; i < 70; i++) { g.strokeStyle = '#e3cf9a'; g.lineWidth = 1.4; const x = hash(i * 3.1) * 512, y = hash(i * 4.7) * 512, a = hash(i) * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11); g.stroke(); } g.globalAlpha = 1;
  }, rep);
  const tar = rep => tex(256, 256, g => { fill(g, '#6d6e74', 0, 0, 256, 256); for (let i = 0; i < 2600; i++) fill(g, i % 2 ? 'rgba(20,20,26,.35)' : 'rgba(215,210,205,.2)', hash(i) * 256, hash(i + 0.5) * 256, 2, 2); }, rep);
  const crop = rep => tex(256, 256, g => { fill(g, '#7d9434', 0, 0, 256, 256); for (let i = 0; i < 3400; i++) { const y = hash(i + 0.5) * 256; fill(g, y % 32 < 9 ? pick(['#5d7a2a', '#6d8a30'], i) : pick(['#f4cf1d', '#ffdf3e', '#e9bd12', '#a9ad2c'], i), hash(i) * 256, y, 3, 4); } }, rep); // mustard in flower
  const yardFloor = plane(46, 14.4, 0, 0, -3.4, earth([5, 1.7]), '#cdb48f'), apron = plane(46, 9, 14, -0.02, -42, earth([6, 1.5]), '#c9b590'); // the yard, and Bunty's
  plane(80, 6, 0, -0.02, -13.4, tar([26, 2]), '#a59a8c'); plane(300, 9.4, 0, -0.03, -21.2, tar([90, 3]), '#7b7a80', 0.88); plane(300, 9.4, 0, -0.03, -33, tar([90, 3]), '#7b7a80', 0.88);
  const murthal = group(); plane(46, 24, 0, -0.01, 15.6, crop([12, 6]), '#e6e2b0', 0.95, murthal); plane(300, 2.6, 0, 0.02, -27.1, crop([80, 1]), '#8fae66', 0.95, murthal); plane(300, 130, 0, -0.06, -102.6, crop([46, 20]), '#e6e2b0', 0.95, murthal);
  {
    const k = new Kit(); // lines, kerbs, a rail and the little bushes down the middle
    for (const z of [-17, -25.4, -28.8, -37.2]) k.add(box(300, 0.012, 0.16), '#e9e4d2', 0, -0.018, z); for (const z of [-21.2, -33]) for (let i = -30; i < 30; i++) k.add(box(2.4, 0.012, 0.14), '#e9e4d2', i * 5, -0.018, z);
    for (let i = -40; i < 40; i++) k.add(box(0.98, 0.16, 0.16), i & 1 ? '#f2d23c' : '#23242a', i, 0.05, -16.35);
    k.mesh(paint, scene, false);
  }
  const tree = (k, x, z, s, leaf = '#3f6f3c', top = '#86ad54', n = 9) => { k.add(cyl(0.13 * s, 0.24 * s, 3 * s, 7), '#5a4330', x, 1.5 * s, z); for (let i = 0; i < n; i++) k.add(ball((0.85 + hash(i + x) * 0.5) * s, 8), leaf, x + (hash(i * 3 + x) - 0.5) * 3 * s, (3.1 + hash(i * 5 + z) * 1.5) * s, z + (hash(i * 7) - 0.5) * 2 * s, { s: [1, 0.74, 1], top }); };
  { // far off: poplars, pylons and a brick kiln
    const k = new Kit(); for (let i = -34; i < 34; i++) k.add(ball(0.55, 7), pick(['#3f7a3a', '#5a8f3f', '#4c8440'], i), i * 2.7, 0.4, -27.1 + hash(i) * 0.3, { s: [1.5, 0.9, 0.9], top: i % 3 ? '#8db356' : '#e86fa0' });
    for (let i = 0; i < 84; i++) { const z = i < 46 ? -66 - hash(i) * 5 : -112 - hash(i) * 8, x = (i < 46 ? i - 23 : (i - 65) * 1.7) * 4 + hash(i * 3) * 2, h = 7 + hash(i * 5) * 4; k.add(cone(1.3, h, 6), pick(['#5c7a4a', '#6c8a52', '#506f48'], i), x, h / 2 + 1, z, { s: [1, 1, 1], top: '#93ad6a' }).add(cyl(0.14, 0.2, 2, 5), '#6a5a48', x, 0.8, z); }
    for (const x of [-44, -8, 34]) { for (const s of [-1, 1]) bar(k, '#8a8f98', [x + s * 1.6, 0, -84], [x + s * 0.2, 17, -84], 0.18); for (const y of [12, 15]) k.add(box(8 - (y - 12), 0.18, 0.18), '#8a8f98', x, y, -84); }
    k.add(cyl(0.7, 1.4, 17, 10), '#b5674a', -26, 8.5, -92).add(cyl(0.74, 0.8, 1, 10), '#f0e4cb', -26, 15, -92); k.mesh(paint, murthal, false);
    const w = new Kit(); for (const y of [12, 15]) for (const s of [-1, 1]) { wire(w, '#50545e', [-44, y, -84 + s], [-8, y, -84 + s], 2.4, 8, 0.05); wire(w, '#50545e', [-8, y, -84 + s], [34, y, -84 + s], 2.6, 8, 0.05); } w.mesh(paint, murthal, false);
  }
  { // near things of Murthal: neem trees, mustard behind the bus, the milestone
    const k = new Kit(); tree(k, -7.4, -3.2, 1.35, '#47703a', '#8fb558', 12); tree(k, 8.2, -6.4, 1.2, '#47703a', '#8fb558', 11); tree(k, -7, 5.6, 1.5, '#3f6a38', '#86ad54', 11); tree(k, 7.4, 6.4, 1.6, '#3f6a38', '#86ad54', 11); tree(k, 1.4, 10, 1.4, '#456f3c', '#8fb558', 10); tree(k, -14, 8, 1.7, '#456f3c', '#86ad54', 9); tree(k, 14, 9, 1.6, '#456f3c', '#86ad54', 9);
    for (let i = 0; i < 330; i++) { const x = (hash(i) - 0.5) * 34, z = 4.6 + hash(i * 3.3) * 8, h = 0.8 + hash(i * 7) * 0.4; k.add(cone(0.16, h, 4), '#6f8f34', x, h / 2, z).add(ball(0.2, 5), pick(['#ffd92e', '#f2c414', '#ffe35a'], i), x, h + 0.05, z, { s: [1, 0.6, 1] }); }
    k.mesh(paint, murthal);
  }
  { // near things of every dhaba: the milestone, the handpump, firewood and a sleeping dog
    const k = new Kit(); k.add(box(0.7, 0.9, 0.24), '#f7f2e2', -4.35, 0.45, -9.95).add(cyl(0.35, 0.35, 0.24, 16, 1), '#f2c51c', -4.35, 0.9, -9.95, { r: [PI / 2, 0, 0] });
    k.add(cyl(0.07, 0.07, 1.1, 8), '#2f6b4a', 4.6, 0.55, -1.7).add(cyl(0.11, 0.11, 0.3, 8), '#2f6b4a', 4.6, 1.15, -1.7).add(box(0.9, 0.05, 0.07), '#3a3f46', 4.95, 1.32, -1.7, { r: [0, 0, -0.35] }).add(cyl(0.03, 0.03, 0.3, 6), '#2f6b4a', 4.42, 0.95, -1.7, { r: [0, 0, 1.2] }).add(cyl(0.24, 0.2, 0.34, 12), '#d8433a', 4.25, 0.17, -1.7);
    for (let i = 0; i < 26; i++) k.add(cyl(0.06, 0.07, 1.1, 6), pick(['#7a5638', '#8d6844', '#6b4a30'], i), -3.35 + hash(i) * 0.1, 0.08 + Math.floor(i / 6) * 0.13, 0.2 + (i % 6) * 0.14 + Math.floor(i / 6) * 0.05, { r: [0, 0, PI / 2] });
    k.add(ball(0.24, 9), '#c98f56', 3.05, 0.16, -1.15, { s: [1.5, 0.62, 0.9] }).add(ball(0.13, 8), '#c98f56', 3.42, 0.14, -0.98, { s: [1.2, 0.8, 1] }).add(ball(0.05, 6), '#3a2a20', 3.55, 0.13, -0.93).add(cone(0.05, 0.12, 4), '#a8713e', 3.36, 0.26, -1.02).add(ring(0.16, 0.03, 10, 3), '#c98f56', 2.72, 0.07, -1, { r: [PI / 2, 0, 1] });
    k.mesh(paint);
  }
  let stoneText = ['NH 44', 'मुरथल']; const stone = tex(128, 150, (g, w) => { word(g, stoneText[0], w / 2, 40, 32, '#17262b', ROAD, 0, 116); word(g, stoneText[1], w / 2, 104, 36, '#17262b', ROAD, 0, 116); }); pic(stone, 0.62, 0.74, -4.35, 0.68, -9.82, 0, scene, 0, { transparent: true });

  // ---- Bunty's 5 Star, across the road. The buses that don't stop here are parked in front of it.
  const bunty = group(); bunty.position.set(8.6, 0, -49);
  {
    const k = new Kit(), l = new Kit(), W = '#f3d9e4', P = '#c94f8a', L = []; k.add(box(34, 6.4, 8), W, 0, 3.2, 0, { top: '#d9b6c8' }).add(box(35, 0.5, 8.6), P, 0, 6.5, 0).add(box(35, 0.4, 8.6), '#f2c14a', 0, 3.4, 0.1); for (let i = 0; i < 12; i++) { const x = -15.4 + i * 2.8; l.add(box(2, 2.3, 0.1), i % 3 ? '#ffe2a8' : '#bfe6ff', x, 1.6, 4.04).add(box(1.6, 1.7, 0.1), '#ffd58a', x, 5, 4.04); k.add(cyl(0.18, 0.2, 6.4, 8), '#fff6ea', x + 1.4, 3.2, 4.3); }
    for (const [x, r] of [[-15, 1.5], [15, 1.5], [-6.5, 1.1], [6.5, 1.1]]) k.add(ball(r, 14), P, x, 7.2, 1, { s: [1, 1.15, 1], top: '#f7a9cb' }).add(cone(0.16, 1.2, 6), '#f2c14a', x, 7.2 + r * 1.5, 1); k.add(box(13, 3, 0.5), '#3a1030', 0, 8.6, 3.4).mesh(paint, bunty, false); l.mesh(lit, bunty, false);
    pic(tex(1024, 236, (g, w, h) => { fill(g, '#3a1030', 0, 0, w, h); word(g, 'BUNTY', 330, 176, 190, '#ff5fae', ROAD); word(g, '5', 620, 176, 190, '#ffd23f', ROAD); poly(g, '#ffd23f', Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5 - PI / 2, r = i % 2 ? 32 : 74; return [742 + Math.cos(a) * r, 116 + Math.sin(a) * r]; })); word(g, 'STAR', 900, 160, 104, '#7fe3ff', ROAD); }), 12.4, 2.8, 0, 8.6, 3.7, 0, bunty, 0.9, { toneMapped: false });
    for (let i = 0; i < 90; i++) L.push({ p: [-17.4 + i * 0.39, 6.9, 4.4], c: ['#ff5fae', '#ffd23f', '#7fe3ff'][i % 3], f: i / 6, v: 0.8 }); for (let i = 0; i < 60; i++) { const a = i / 60, x = a < 0.5 ? -6.6 + a * 26.4 : 6.6 - (a - 0.5) * 26.4; L.push({ p: [x, a < 0.5 ? 10.2 : 7, 3.9], c: '#ffd23f', f: i / 5, v: 1.2 }); } leds(L, bunty);
  }
  const theirs = [], PAINT = ['#c8452f', '#2f6fb0', '#2f8a5a', '#e2a21c', '#7a4a9a', '#f0ead8'];
  { const k = new Kit(); k.add(soft(2.5, 2.7, 9, 0.2, 2), '#ffffff', 0, 1.75, 0).add(box(2.3, 1, 0.1), '#22303a', 0, 2.2, 4.5).add(box(2.56, 0.8, 7.6), '#2a3742', 0, 2.25, -0.2).add(box(2.56, 0.22, 9.02), '#fff0c9', 0, 1.5, 0); for (const z of [-3, 3]) k.add(cyl(0.5, 0.5, 2.6, 10), '#1b1920', 0, 0.45, z, { r: [0, 0, PI / 2] }); const geo = k.geo(); for (let i = 0; i < 10; i++) { const mat = paint.clone(); mat.color.set(PAINT[i % 6]); const m = new T.Mesh(geo, mat); m.position.set(-2 + i * 3.1, 0, -41.2); m.rotation.y = 0.12; scene.add(m); theirs.push(m); } }

  // ---- Nana ji's bus. It faces right, and the kitchen looks out of its side.
  const old = group(); old.position.set(0, 0, 2.15);
  const board = tex(1024, 220, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#ffca3a'); s.addColorStop(1, '#ff9f1c'); fill(g, s, 0, 0, w, h); g.strokeStyle = C.red; g.lineWidth = 16; g.strokeRect(10, 10, w - 20, h - 20); g.strokeStyle = '#fff6df'; g.lineWidth = 4; g.strokeRect(24, 24, w - 48, h - 48); lotus(g, 116, 122, 66); lotus(g, w - 116, 122, 66); word(g, 'बस ढाबा', w / 2, 158, 150, '#c51f28', SIGN, '#5a0f16', 640); });
  const sidePaint = tex(1024, 200, (g, w, h) => { // the truck art along the counter
    fill(g, C.deep, 0, 0, w, h); zigzag(g, 0, 0, w, 26, 34, [C.sun, C.red, '#fff0c9']); zigzag(g, 0, h, w, -26, 34, [C.sun, C.pink, '#fff0c9']); for (const x of [90, w - 90]) { lotus(g, x, 108, 58); } word(g, 'बस, बीस मिनट', w / 2, 128, 86, '#ffd23f', SIGN, '#c51f28', 560); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) dot(g, ['#e5397f', '#ffb81c', '#fff0c9'][i], w / 2 + s * (318 + i * 34), 100, 12 - i * 2);
  });
  {
    const k = new Kit(), m = new Kit(), l = new Kit(), Z = -1.2, B = C.teal, cream = C.cream;
    k.add(box(8.5, 0.7, 2.36), B, 0, 0.72, 0).add(box(8.54, 0.1, 2.42), C.sun, 0, 1.06, 0).add(box(8.54, 0.05, 2.43), C.red, 0, 0.98, 0).add(box(8.3, 0.3, 2.2), '#22272c', 0, 0.36, 0).add(soft(8.7, 0.34, 2.5, 0.16), cream, 0, 2.76, 0, { top: '#fff8e4' }).add(box(8.56, 0.16, 2.4), B, 0, 2.56, 0);
    k.add(box(8.4, 1.5, 0.06), '#d98f3e', 0, 1.8, 1.14).add(box(0.06, 1.5, 2.3), '#c98440', -2.24, 1.8, 0).add(box(0.06, 1.5, 2.3), '#c98440', 2.24, 1.8, 0).add(box(4.4, 0.05, 2.3), '#8a5a34', 0, 1.09, 0); // inside the kitchen
    for (const s of [-1, 1]) { // the two ends still have their windows, bars and all
      k.add(box(2, 0.36, 0.1), B, s * 3.27, 1.24, Z + 0.05); for (let i = 0; i < 4; i++) k.add(box(0.1, 1.2, 0.1), B, s * (2.3 + i * 0.645), 1.86, Z + 0.05); k.add(box(2, 1.1, 0.05), '#2a3b44', s * 3.27, 1.9, Z + 0.12); for (let j = 0; j < 4; j++) m.add(box(1.95, 0.022, 0.022), '#cfd5da', s * 3.27, 1.6 + j * 0.2, Z + 0.02);
      l.add(box(0.5, 0.7, 0.03), '#ffcf86', s * 2.63, 1.92, Z + 0.09);
    }
    // shelves: tins, jars, a radio and a calendar
    for (const y of [1.72, 2.12]) { k.add(box(4.3, 0.04, 0.3), '#7a4a2a', 0, y, 0.95); for (let i = 0; i < 17; i++) { const x = -2 + i * 0.25, q = hash(i * 3 + y); if (q > 0.86) continue; (q > 0.55 ? m : k).add(cyl(0.075, 0.075, 0.2 + q * 0.1, 9), q > 0.55 ? '#dfe4e8' : pick(['#d6282b', '#ffb81c', '#1f8a4c', '#2f6fb0', '#8a3a1c'], i + y), x, y + 0.13 + q * 0.05, 0.93); } }
    k.add(soft(0.46, 0.28, 0.16, 0.03, 2), '#8a2f2a', -1.62, 1.26, 0.86).add(cyl(0.08, 0.08, 0.02, 12), '#f0e4cb', -1.72, 1.28, 0.77, { r: [PI / 2, 0, 0] }); l.add(ball(0.08, 10), '#fff0c4', 0, 2.36, -0.2);
    // the face, at the right end: windscreen, grille and headlamps
    k.add(box(0.12, 1.46, 2.34), B, 4.24, 1.8, 0).add(box(0.05, 0.86, 1), '#33484f', 4.31, 1.86, -0.54).add(box(0.05, 0.86, 1), '#33484f', 4.31, 1.86, 0.54).add(box(0.08, 0.9, 0.1), cream, 4.32, 1.86, 0).add(box(0.06, 0.44, 1.2), '#23292d', 4.29, 0.78, 0).add(box(0.24, 0.18, 2.5), '#e8e2d0', 4.36, 0.44, 0); for (let i = 0; i < 5; i++) m.add(box(0.03, 0.03, 1.16), '#cfd5da', 4.33, 0.62 + i * 0.08, 0); for (const s of [-1, 1]) { m.add(cyl(0.17, 0.17, 0.08, 16), '#d3d8de', 4.31, 0.8, s * 0.88, { r: [0, 0, PI / 2] }); k.add(cyl(0.13, 0.13, 0.1, 14), '#fff6d0', 4.32, 0.8, s * 0.88, { r: [0, 0, PI / 2] }); }
    k.add(box(0.12, 1.46, 2.34), B, -4.24, 1.8, 0); for (let i = 0; i < 6; i++) m.add(box(0.05, 0.04, 0.5), '#cfd5da', -4.38, 0.9 + i * 0.34, -0.6); for (const s of [-1, 1]) m.add(box(0.05, 2.1, 0.04), '#cfd5da', -4.38, 1.8, -0.6 + s * 0.26);
    // no wheels any more: bricks, and the old tyres full of marigolds
    for (const x of [-2.9, 2.9]) { for (let i = 0; i < 9; i++) k.add(box(0.24, 0.1, 0.5), pick(['#b5573a', '#a04a32', '#c46a48'], i + x), x - 0.26 + (i % 3) * 0.26, 0.06 + Math.floor(i / 3) * 0.11, -0.95); }
    for (const x of [-3.3, 3.4, 3.95]) { k.add(ring(0.24, 0.11, 18), x > 3.6 ? '#f0ead8' : '#23242a', x, 0.13, -1.75, { r: [PI / 2, 0, 0] }).add(cyl(0.2, 0.2, 0.16, 12), '#5a4330', x, 0.12, -1.75); for (let i = 0; i < 12; i++) k.add(ball(0.07, 6), i % 3 ? '#ff9a1c' : '#ffcf2e', x + (hash(i + x) - 0.5) * 0.4, 0.3 + hash(i * 3) * 0.18, -1.75 + (hash(i * 7) - 0.5) * 0.34).add(cone(0.05, 0.16, 4), '#3f7a3a', x + (hash(i * 5) - 0.5) * 0.36, 0.24, -1.75 + (hash(i * 9) - 0.5) * 0.3); }
    // luggage rack and what is on it
    for (const s of [-1, 1]) { m.add(box(3.2, 0.035, 0.035), '#cfd5da', -2.5, 3.12, s * 0.95); } for (let i = 0; i < 6; i++) m.add(box(0.03, 0.2, 0.03), '#cfd5da', -4 + i * 0.6, 3.03, -0.95); k.add(ring(0.36, 0.14, 18), '#23242a', -3.5, 3.05, 0, { r: [PI / 2, 0, 0] }).add(soft(0.9, 0.42, 0.7, 0.12, 2), '#b8a888', -2.4, 3.14, -0.3).add(soft(0.7, 0.34, 0.6, 0.12, 2), '#8a9a6a', -1.6, 3.1, 0.3);
    for (let i = 0; i <= 40; i++) k.add(ball(0.05, 6), i % 3 ? '#ff8f12' : '#ffc62e', -2.2 + i * 0.11, 2.5 - Math.sin(i / 10 % 1 * PI) * 0.16, Z - 0.04); // marigolds over the window
    k.add(cyl(0.004, 0.004, 0.3, 4), '#1d1a22', 2.36, 2.3, Z - 0.1).add(ball(0.05, 8), '#f4e04a', 2.36, 2.13, Z - 0.1, { s: [1, 1.2, 1] }); for (let i = 0; i < 6; i++) k.add(cyl(0.004, 0.013, 0.13, 5), i === 5 ? '#c2281a' : '#3f8f2e', 2.36 + (i % 2 ? 0.045 : -0.045), 2.05 - i * 0.028, Z - 0.1, { r: [0, 0, i % 2 ? 1.2 : -1.2] });
    // the board on the roof
    k.add(box(5.3, 1.16, 0.08), '#5a3a22', 0, 3.72, -0.86); for (const s of [-1, 1]) { bar(k, '#5a3a22', [s * 2.2, 2.9, -0.86], [s * 2.2, 3.2, -0.86], 0.08); bar(k, '#5a3a22', [s * 2.2, 3.9, -0.82], [s * 2.2, 2.92, 0.4], 0.06); }
    k.mesh(paint, old); m.mesh(steel, old); l.mesh(lit, old, false); pic(board, 5.2, 1.1, 0, 3.72, -0.91, PI, old, 0.12);
    const L = []; for (let i = 0; i < 26; i++) for (const y of [3.13, 4.31]) L.push({ p: [-2.62 + i * 0.21, y, -0.97], c: i % 2 ? '#ffd98a' : '#ff6a4a', f: i / 6 + (y > 4 ? 0.5 : 0), v: 0.7 }); for (let i = 1; i < 6; i++) for (const s of [-1, 1]) L.push({ p: [s * 2.68, 3.13 + i * 0.197, -0.97], c: '#ffd98a', f: i / 6, v: 0.7 }); leds(L, old);
    const end = tex(256, 160, (g, w, h) => { fill(g, C.teal, 0, 0, w, h); lotus(g, w / 2, 128, 34); word(g, 'फिर मिलेंगे', w / 2, 70, 50, '#ffd23f', SIGN, '#0b3c42', w - 20); }), plate = tex(256, 70, (g, w, h) => { fill(g, '#ffcf2e', 0, 0, w, h); g.strokeStyle = '#17262b'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); word(g, 'HR 10 · 1982', w / 2, 52, 48, '#17262b', ROAD); });
    pic(end, 1.5, 0.94, -4.31, 1.95, 0.35, -PI / 2, old); pic(plate, 0.86, 0.235, 4.485, 0.44, 0, PI / 2, old); pic(tex(512, 90, (g, w, h) => { fill(g, C.red, 0, 0, w, h); word(g, 'दिल्ली ⇄ शिमला', w / 2, 66, 62, '#fff0c9', ROAD, 0, w - 30); }), 1.9, 0.3, 4.315, 2.44, 0, PI / 2, old, 0.15);
    for (const s of [-1, 1]) pic(tex(384, 96, (g, w, h) => { fill(g, C.teal, 0, 0, w, h); word(g, s < 0 ? 'शुद्ध शाकाहारी' : 'Horn OK Please', w / 2, 66, 54, s < 0 ? '#fff0c9' : '#ffd23f', SIGN, '#0b3c42', w - 20); }), 1.86, 0.46, s * 3.27, 0.68, Z + 0.005, PI, old);
    const flap = new T.Mesh(new T.PlaneGeometry(4.5, 1.7, 12, 6), new T.MeshStandardMaterial({ map: tex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) fill(g, i % 2 ? '#fff0c9' : C.red, i * 32, 0, 32, h); }, [2, 1]), side: T.DoubleSide, roughness: 0.85 })); flap.rotation.x = -PI / 2 + 0.2; flap.position.set(0, 2.66, Z - 0.78); flap.castShadow = true; old.add(flap); for (const s of [-1, 1]) { const p = new Kit(); bar(p, '#cfd5da', [s * 2.15, 0.9, Z - 1.5], [s * 2.15, 2.5, Z - 1.55], 0.045); p.mesh(steel, old); }
  }
  const poles = new Kit(); for (const s of [-1, 1]) { poles.add(cyl(0.05, 0.06, 3.5, 7), '#8a6a44', s * 4.5, 1.75, -9.8); } poles.mesh(paint);
  const yard = leds([...bulbs([4.3, 2.9, 1], [4.5, 3.4, -9.8], 0.7, 30, ['#ffcf86']), ...bulbs([-4.3, 2.9, 1], [-4.5, 3.4, -9.8], 0.7, 30, ['#ffcf86']), ...bulbs([-4.5, 3.4, -9.8], [4.5, 3.4, -9.8], 0.5, 28, ['#ff5a4a', '#ffd23f', '#4ad08a', '#5ab8ff'], 0.4)], scene);

  // ---- the counter, and the clay oven beside it. The slab is dull granite: steel threw the yard lamp back into the camera at night.
  const TOP = 0.92, OVEN_AT = V(-1.52, 1.0, 0.0), HANDI = V(-0.55, TOP, -0.02), TAWA = V(0.47, TOP + 0.17, 0.0), PAN = V(1.5, TOP + 0.13, 0.0), counter = group();
  {
    const k = new Kit(), m = new Kit();
    k.add(soft(3.12, 0.1, 1.52, 0.025, 2), '#8a5733', 0.55, 0.85, -0.18); k.add(box(3.0, 0.72, 0.06), C.deep, 0.55, 0.46, -0.88).add(box(0.06, 0.72, 1.36), C.deep, -0.94, 0.46, -0.18).add(box(0.06, 0.72, 1.36), C.deep, 2.05, 0.46, -0.18).add(box(3.14, 0.05, 0.07), C.sun, 0.55, 0.83, -0.93);
    { const slab = new T.Mesh(box(3.04, 0.02, 1.44), new T.MeshStandardMaterial({ roughness: 1, map: tex(256, 128, g => { fill(g, '#6a6d70', 0, 0, 256, 128); for (let i = 0; i < 1500; i++) fill(g, pick(['#4b4e52', '#85888a', '#a3a5a5', '#3c3f43', '#76706a'], i), hash(i) * 256, hash(i + 0.5) * 128, 1.4, 1.4); }) })); slab.position.set(0.55, 0.905, -0.18); slab.receiveShadow = true; counter.add(slab); }
    // the oven: mud, chuna dots, and a mouth full of coals
    k.add(turn([[0.001, 0], [0.56, 0], [0.585, 0.12], [0.56, 0.6], [0.53, 0.88], [0.47, 0.985], [0.4, 1.0], [0.385, 0.97]], 30), '#b5683f', OVEN_AT.x, 0, 0, { top: '#cf8356' }); for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; k.add(ball(0.03, 6), '#fff6e6', OVEN_AT.x + Math.cos(a) * 0.553, 0.72, Math.sin(a) * 0.553).add(cone(0.05, 0.12, 4), '#fff6e6', OVEN_AT.x + Math.cos(a) * 0.572, 0.56, Math.sin(a) * 0.572, { r: [0, -a, 0], s: [0.3, 1, 1] }); }
    k.add(ring(0.43, 0.035, 26), '#c97a4c', OVEN_AT.x, 0.99, 0, { r: [PI / 2, 0, 0], top: '#e0a070' });
    // stoves under the tawa and the pan
    for (const [p, w] of [[TAWA, 0.84], [PAN, 0.7]]) { k.add(soft(w, 0.1, w * 0.92, 0.03, 2), '#2b2f36', p.x, TOP + 0.05, p.z, { top: '#474d57' }); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.add(box(0.06, 0.07, 0.06), '#1b1e24', p.x + Math.cos(a) * w * 0.36, TOP + 0.12, p.z + Math.sin(a) * w * 0.34); } m.add(cyl(0.03, 0.03, 0.05, 10), '#d3d8de', p.x + w * 0.3, TOP + 0.05, p.z + w * 0.47, { r: [PI / 2, 0, 0] }); }
    k.add(cyl(0.425, 0.4, 0.028, 36), '#1d1f24', TAWA.x, TAWA.y, TAWA.z).add(ring(0.42, 0.016, 36), '#3a3e46', TAWA.x, TAWA.y + 0.014, TAWA.z, { r: [PI / 2, 0, 0] });
    m.add(turn([[0.001, 0.004], [0.27, 0.006], [0.315, 0.05], [0.33, 0.24], [0.35, 0.25], [0.345, 0.262], [0.315, 0.25], [0.3, 0.06], [0.001, 0.02]], 36), '#dfe4e8', PAN.x, PAN.y, PAN.z).add(box(0.34, 0.03, 0.05), '#dfe4e8', PAN.x + 0.48, PAN.y + 0.22, PAN.z + 0.1, { r: [0, -0.2, 0.06] });
    k.add(turn([[0.001, 0], [0.2, 0.004], [0.32, 0.09], [0.345, 0.2], [0.3, 0.33], [0.265, 0.36], [0.29, 0.385], [0.285, 0.4], [0.25, 0.385], [0.245, 0.33]], 36), '#c98a2c', HANDI.x, HANDI.y, HANDI.z, { top: '#e8b24e' }).add(ring(0.335, 0.012, 32), '#8a5a1c', HANDI.x, HANDI.y + 0.22, HANDI.z, { r: [PI / 2, 0, 0] });
    // where the food waits: a cane basket under a red cloth, a steel tray, another tray
    for (let i = 0; i < 4; i++) k.add(ring(0.2 + i * 0.012, 0.02, 20), i % 2 ? '#c99a56' : '#a9793a', OVEN_AT.x, 0.62 + i * 0.035, -0.86, { r: [PI / 2, 0, 0] }); k.add(cyl(0.19, 0.18, 0.02, 18), '#d6282b', OVEN_AT.x, 0.63, -0.86).add(cyl(0.05, 0.16, 0.6, 9), '#8a5733', OVEN_AT.x, 0.31, -0.86);
    m.add(cyl(0.24, 0.23, 0.02, 24), '#e6eaed', TAWA.x, TOP + 0.012, -0.68).add(box(0.62, 0.02, 0.34), '#d3d8de', PAN.x - 0.02, TOP + 0.012, -0.7);
    for (const [x, c] of [[-0.78, '#b5331c'], [-0.62, '#e8a628'], [-0.46, '#5a3a22'], [-0.3, '#f7f2e2']]) { m.add(cyl(0.062, 0.058, 0.1, 12), '#e3e7ea', x, TOP + 0.05, -0.7); k.add(cyl(0.055, 0.055, 0.012, 12), c, x, TOP + 0.1, -0.7); }
    k.add(soft(0.3, 0.16, 0.22, 0.03, 2), '#ffe58a', 0.98, TOP + 0.08, -0.62).add(ball(0.09, 9), '#f7efd9', -0.98 + 0.02, TOP + 0.06, 0.4, { s: [1, 0.7, 1] }).add(ball(0.09, 9), '#f7efd9', -0.8, TOP + 0.06, 0.45, { s: [1, 0.7, 1] }); // white butter, dough
    k.mesh(paint, counter); m.mesh(steel, counter); pic(sidePaint, 2.98, 0.68, 0.55, 0.47, -0.915, PI, counter, 0.06);
  }
  // inside the oven: hot clay walls, and coals that breathe
  const coal = new T.ShaderMaterial({ uniforms: { t: flameU.t, k: { value: 1 } }, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 p; uniform float t, k; float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main(){ float a = n(p * 22.) * .6 + n(p * 48.) * .4, b = .55 + .45 * sin(t * 1.7 + n(p * 9.) * 9.); vec3 c = mix(vec3(.12, .03, .02), vec3(1., .3, .04), smoothstep(.38, .62, a) * b); c = mix(c, vec3(1., .8, .3), smoothstep(.66, .85, a) * b); gl_FragColor = vec4(c * k * 1.5, 1.); }` });
  { const wall = new T.Mesh(turn([[0.4, 0], [0.43, -0.2], [0.44, -0.5], [0.4, -0.74]], 32), new T.MeshBasicMaterial({ side: T.DoubleSide, map: tex(8, 64, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#ff7a22'); s.addColorStop(0.35, '#b5421a'); s.addColorStop(0.75, '#7a3018'); s.addColorStop(1, '#8a4a2a'); fill(g, s, 0, 0, w, h); }) })); wall.position.set(OVEN_AT.x, 0.985, 0); wall.scale.x = wall.scale.z = 0.96; counter.add(wall); const c = new T.Mesh(new T.CircleGeometry(0.42, 28), coal); c.rotation.x = -PI / 2; c.position.set(OVEN_AT.x, 0.26, 0); counter.add(c); }
  const ovenGlow = glow('#ff6a1c', 1.25, OVEN_AT.x, 0.95, 0), ovenLight = new T.PointLight('#ff7a30', 3, 4, 1.6); ovenLight.position.set(OVEN_AT.x, 1.35, -0.1); scene.add(ovenLight);

  // chai and dal: one surface shader, with foam that climbs as the chai boils
  const pool = (R, a, b, kind) => { const u = { t: flameU.t, R: { value: R }, a: { value: new T.Color(a) }, b: { value: new T.Color(b) }, boil: { value: 0 }, lit: { value: 1 }, kind: { value: kind } };
    const m = new T.Mesh(new T.CircleGeometry(R, 40), new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 p; uniform float t, R, boil, lit, kind; uniform vec3 a, b;
        float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        float cells(vec2 g, float s){ vec2 i = floor(g), f = fract(g); float m = 1.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 o = vec2(x, y); vec2 q = o + .5 + .36 * sin(t * s + 6.28 * vec2(h(i + o), h(i + o + 7.))) - f; m = min(m, dot(q, q)); } return sqrt(m); }
        void main(){ float r = length(p) / R, w = n(p * 14. + t * .2) * .6 + n(p * 34. - t * .25) * .4; vec3 c = mix(b, a, w);
          if (kind < .5) { float e = cells(p * mix(34., 20., boil), 1.2 + boil * 4.), foam = smoothstep(1.05 - boil * 1.1, 1.25 - boil * .95, r + n(p * 20. + t) * .3); vec3 fo = mix(vec3(.93, .78, .56), vec3(1., .92, .76), smoothstep(.1, .5, e)); c = mix(c, fo, clamp(foam + boil * .55 * smoothstep(.45, .1, e), 0., 1.)); }
          else { float an = atan(p.y, p.x), sw = smoothstep(.09, .03, abs(fract((an + r * 9. + .4) / 6.2832 * 2.) - .5) * r) * smoothstep(.85, .5, r); c = mix(c, vec3(1., .95, .84), sw * .85); vec2 g = p * 60.; vec2 i = floor(g); if (h(i) > .86 && r < .86) c = mix(c, vec3(.24, .5, .14), smoothstep(.34, .16, length(g - i - .5))); c += vec3(1., .6, .2) * smoothstep(.62, .9, n(p * 20. + 3.)) * .16; }
          c *= mix(1., .5, smoothstep(.8, 1., r)) * lit; gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); m.rotation.x = -PI / 2; counter.add(m); return { m, u }; };
  const tea = pool(0.31, '#c98a4e', '#9a5a28', 0), dal = pool(0.262, '#6e2c14', '#4a1a0e', 1); tea.m.position.set(PAN.x, PAN.y + 0.1, PAN.z); dal.m.position.set(HANDI.x, HANDI.y + 0.32, HANDI.z);
  const froth = new T.Mesh(ball(0.33, 22), new T.MeshStandardMaterial({ color: '#e8c79a', roughness: 0.9 })); froth.position.set(PAN.x, PAN.y + 0.24, PAN.z); froth.visible = false; counter.add(froth);
  const under = [flame(0.5, 0.2, TAWA.x, TOP + 0.08, TAWA.z + 0.3, counter, 1), flame(0.44, 0.2, PAN.x, TOP + 0.06, PAN.z + 0.26, counter, 1)];

  // ---- charpais: a rope bed to sit on, a painted plank to eat off
  const weave = tex(128, 64, (g, w, h) => { fill(g, '#cdb486', 0, 0, w, h); for (let i = -8; i < 24; i++) { g.strokeStyle = i % 2 ? '#e8d6ac' : '#a98d5c'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(i * 8, 0); g.lineTo(i * 8 + 64, 64); g.stroke(); g.beginPath(); g.moveTo(i * 8 + 64, 0); g.lineTo(i * 8, 64); g.stroke(); } }, [2, 1]);
  const cot = (x, z, id, vip) => { const g = group(), k = new Kit(), leg = ['#d6282b', '#1f8a4c', '#ffb81c', '#2f6fb0', '#e5397f', '#159aa0', '#7a4a9a'][id % 7], plank = ['#2f8f96', '#d94a3a', '#3f8a4f', '#e2a21c', '#3f6fb0', '#c9508a', '#8a5a34'][id % 7], w = vip ? 1.5 : 1.86;
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(turn([[0.03, 0], [0.045, 0.08], [0.03, 0.16], [0.052, 0.26], [0.04, 0.36], [0.055, 0.44], [0.03, 0.5], [0.001, 0.5]], 9), leg, a * w / 2, 0, -0.3 + b * 0.4); for (const b of [-1, 1]) k.add(box(w, 0.055, 0.055), '#7a4f2e', 0, 0.4, -0.3 + b * 0.4); for (const a of [-1, 1]) k.add(box(0.055, 0.055, 0.8), '#7a4f2e', a * w / 2, 0.4, -0.3);
    k.add(box(w - 0.1, 0.045, 0.42), plank, 0, 0.55, 0.52, { top: plank }).add(box(w - 0.08, 0.03, 0.03), '#fff0c9', 0, 0.56, 0.735); for (const a of [-1, 1]) k.add(box(0.05, 0.54, 0.36), '#6a4a2e', a * (w / 2 - 0.18), 0.27, 0.52); if (vip) k.add(soft(1.3, 0.09, 0.66, 0.04, 2), '#c1262c', 0, 0.45, -0.3).add(soft(0.42, 0.2, 0.22, 0.07, 2), '#ffb81c', -0.42, 0.55, -0.55);
    k.mesh(paint, g); const top = new T.Mesh(new T.PlaneGeometry(w - 0.04, 0.78), new T.MeshStandardMaterial({ map: weave, roughness: 0.95 })); top.rotation.x = -PI / 2; top.position.set(0, 0.415, -0.3); top.receiveShadow = true; g.add(top); g.position.set(x, 0, z); return g; };
  const cots = TABLES.map(([x, z], i) => cot(x, z, i)), seats = SEATS.map(([x, z], i) => cot(x, z, i + 3, 1));

  // ---- what you can add
  const add = {};
  { // a fire in the yard. On Lohri it is a proper one.
    const g = add.fire = group(), k = new Kit(); g.position.set(0.12, 0, -2.95); k.add(turn([[0.001, 0.2], [0.2, 0.2], [0.3, 0.36], [0.31, 0.36], [0.22, 0.16], [0.001, 0.16]], 16), '#3a3532', 0, 0, 0); for (let i = 0; i < 3; i++) { const a = i * 2.1; bar(k, '#3a3532', [Math.cos(a) * 0.16, 0.2, Math.sin(a) * 0.16], [Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25], 0.03); } for (let i = 0; i < 6; i++) k.add(cyl(0.03, 0.035, 0.42, 6), '#4a2f1e', (hash(i) - 0.5) * 0.16, 0.34, (hash(i * 3) - 0.5) * 0.16, { r: [PI / 2 + 0.4, hash(i) * 6, 0] }); k.mesh(paint, g); g.f = flame(0.62, 0.72, 0, 0.3, 0, g); g.light = new T.PointLight('#ff8a3c', 0, 7, 1.5); g.light.position.y = 1; g.add(g.light); g.glow = glow('#ff8a3c', 1.8, 0, 0.6, 0, g);
    const b = add.lohri = group(), q = new Kit(); b.position.copy(g.position); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; bar(q, pick(['#7a5638', '#5a3a24', '#8d6844'], i), [Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62], [Math.cos(a) * 0.08, 1.15, Math.sin(a) * 0.08], 0.1); } q.mesh(paint, b); b.f = flame(1.5, 2.3, 0, 0.35, 0, b); b.light = new T.PointLight('#ff8a3c', 0, 16, 1.3); b.light.position.y = 2; b.add(b.light); b.glow = glow('#ff8a3c', 5, 0, 1.4, 0, b); b.visible = false;
  }
  { // the lit sign out by the road
    const g = add.sign = group(), k = new Kit(); g.position.set(3.3, 0, -15.4); k.add(cyl(0.1, 0.13, 5.6, 9), '#3a4048', 0, 2.8, -0.22).add(box(3.1, 1.6, 0.16), '#23272d', 0, 5, 0); k.mesh(paint, g); pic(tex(512, 256, (c, w, h) => { fill(c, '#d6282b', 0, 0, w, h); c.strokeStyle = '#ffd23f'; c.lineWidth = 12; c.strokeRect(12, 12, w - 24, h - 24); word(c, 'बस ढाबा', w / 2, 122, 104, '#fff6df', SIGN, 0, w - 60); word(c, 'TURN IN  →', w / 2, 212, 74, '#ffd23f', ROAD); }), 3, 1.5, 0, 5, 0.09, 0, g, 0.95, { toneMapped: false }); g.glow = glow('#ff5a3c', 6, 0, 5, 0.3, g);
  }
  { // toilets, at the back on the left
    const g = add.toilet = group(), k = new Kit(), l = new Kit(); g.position.set(-5.7, 0, -7.6); g.rotation.y = 0.75; k.add(box(3, 2.5, 1.8), '#e6f2f4', 0, 1.25, 0).add(box(3.3, 0.14, 2.2), '#2f8f96', 0, 2.57, 0.1); for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) k.add(box(0.28, 0.28, 0.02), (i + j) % 2 ? '#7fd0d6' : '#ffffff', -1.35 + i * 0.3, 0.16 + j * 0.3, 0.905); for (const s of [-1, 1]) k.add(box(0.78, 1.9, 0.05), s < 0 ? '#d94a7f' : '#2f6fb0', s * 0.7, 0.96, 0.92); k.add(cyl(0.55, 0.55, 0.9, 14), '#1c1c22', 0, 3.1, -0.2); l.add(box(0.9, 0.07, 0.07), '#ffffff', 0, 2.36, 0.98); k.mesh(paint, g); l.mesh(lit, g, false); pic(tex(512, 90, (c, w, h) => { fill(c, '#2f8f96', 0, 0, w, h); word(c, 'साफ़ शौचालय · TOILETS', w / 2, 64, 50, '#fff', ROAD, 0, w - 20); }), 2.2, 0.36, 0, 2.18, 0.94, 0, g, 0.3);
  }
  { const g = add.munshi = group(), k = new Kit(); g.position.set(2.75, 0, -1.55); k.add(box(0.9, 0.72, 0.5), '#7a4a2a', 0, 0.36, 0).add(box(0.96, 0.05, 0.56), '#9a6a40', 0, 0.74, 0).add(box(0.34, 0.03, 0.24), '#c1262c', -0.18, 0.78, 0).add(soft(0.26, 0.16, 0.2, 0.03, 2), '#3f7a5a', 0.24, 0.85, 0); k.mesh(paint, g); } // the galla
  for (const k in add) add[k].visible = false;

  const setStone = (a, b) => { stoneText = [a, b]; stone.paint(); };
  return { C, murthal, yardFloor, apron, plane, earth, tar, crop, setStone, TOP, OVEN_AT, HANDI, TAWA, PAN, BASKET: V(OVEN_AT.x, 0.68, -0.86), TRAY: V(TAWA.x, TOP + 0.03, -0.68), RACK: V(PAN.x - 0.02, TOP + 0.03, -0.7), old, counter, bunty, theirs, cots, seats, add, yard, lampGlow, tea, dal, froth, under, coal, ovenGlow, ovenLight, tree };
})();
