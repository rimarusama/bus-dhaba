// The people: one body drawn many times. Walking, sitting, eating and waving happen in the shader.
const People = (() => {
  const { T, PI, scene, hash, pick, box, ball, cyl, ring, soft, turn, cone, Kit, softDot } = Kit3;
  const SKIN = 1, SHIRT = 2, LOWER = 3, HAIR = 4, EXTRA = 5, bit = p => 1 << p - 9; // parts from 9 up are optional
  const SHORT = 9, LONG = 10, TASH = 11, SPECS = 12, BAG = 13, SAREE = 14, CAP = 15, GAMCHA = 16, GLASS = 17, BEARD = 18, SHOUT = 19, CHEEKS = 20, SHAWL = 21, BINDI = 22, PAGRI = 23, TOPI = 24, BAND = 25, HEAD = 26, KAMEEZ = 27, DUPATTA = 28, BANGLE = 29; // 26 to 29 are Preeto's own
  const build = own => {
    const k = new Kit(), W = '#fff', p = (part, tone, o = {}) => ({ part, tone, ...o }), S = (w, h, d, r) => soft(w, h, d, r, 2);
    k.add(S(0.38, 0.5, 0.235, 0.085), W, 0, 0.9, 0, p(0, SHIRT)).add(cyl(0.055, 0.065, 0.12, 8), '#e4dcd8', 0, 1.17, 0, p(0, SKIN));
    k.add(ball(0.168, 14), W, 0, 1.365, 0, p(1, SKIN, { s: [0.95, 1.1, 0.97] })).add(ball(0.024, 6), '#f0dcd4', 0, 1.352, 0.163, p(1, SKIN)); for (const s of [-1, 1]) { k.add(ball(0.034, 6), '#ecd6cc', s * 0.16, 1.355, 0, p(1, SKIN, { s: [0.6, 1.1, 1] })).add(ball(0.023, 7), '#161014', s * 0.062, 1.392, 0.147, p(1, 0, { s: [1, 1.35, 0.6] })); k.add(box(0.062, 0.017, 0.018), W, s * 0.063, 1.444, 0.148, p(s < 0 ? 2 : 3, HAIR)); }
    k.add(ring(0.042, 0.01, 8, PI), '#6b2320', 0, 1.292, 0.148, p(4, 0, { r: [0.15, 0, PI] }));
    for (const s of [-1, 1]) {
      const L = s < 0 ? 5 : 6, A = s < 0 ? 7 : 8; k.add(S(0.155, 0.38, 0.175, 0.05), W, s * 0.092, 0.52, 0, p(L, LOWER)).add(S(0.14, 0.34, 0.155, 0.045), W, s * 0.092, 0.22, 0, p(L, LOWER)).add(S(0.13, 0.08, 0.25, 0.035), '#241c20', s * 0.092, 0.04, 0.035, p(L, 0));
      k.add(S(0.115, 0.28, 0.125, 0.05), W, s * 0.236, 1.0, 0, p(A, SHIRT)).add(S(0.1, 0.24, 0.105, 0.04), W, s * 0.236, 0.77, 0, p(A, SHIRT)).add(ball(0.052, 7), W, s * 0.236, 0.625, 0, p(A, SKIN));
    }
    const cap = new T.SphereGeometry(0.178, 14, 6, 0, PI * 2, 0, PI * 0.53); k.add(cap, W, 0, 1.385, -0.012, p(SHORT, HAIR, { r: [-0.52, 0, 0], s: [0.97, 1.1, 1] })).add(cap, W, 0, 1.36, -0.026, p(SHORT, HAIR, { r: [-1.05, 0, 0], s: [0.96, 1, 1.02] }));
    k.add(S(0.27, 0.42, 0.09, 0.045), W, 0, 1.2, -0.135, p(LONG, HAIR)).add(ball(0.075, 8), W, 0, 1.49, -0.17, p(LONG, HAIR));
    for (const s of [-1, 1]) k.add(ball(0.036, 6), W, s * 0.032, 1.318, 0.158, p(TASH, HAIR, { s: [1.3, 0.46, 0.5], r: [0, 0, s * -0.25] })).add(ring(0.04, 0.006, 10), '#1c1820', s * 0.062, 1.392, 0.166, p(SPECS, 0)); k.add(box(0.03, 0.007, 0.007), '#1c1820', 0, 1.396, 0.17, p(SPECS, 0));
    k.add(ball(0.115, 10), W, 0, 1.268, 0.075, p(BEARD, HAIR, { s: [1.02, 0.95, 0.82] }));
    k.add(S(0.3, 0.42, 0.17, 0.06), W, 0, 0.95, -0.2, p(BAG, EXTRA)); for (const s of [-1, 1]) k.add(box(0.05, 0.36, 0.03), '#d6d6d6', s * 0.115, 1.0, 0.118, p(BAG, EXTRA));
    k.add(cyl(0.165, 0.245, 0.66, 14), W, 0, 0.4, 0, p(SAREE, LOWER, { s: [1, 1, 0.86] })).add(S(0.16, 0.6, 0.262, 0.03), W, 0.03, 0.95, 0.004, p(SAREE, EXTRA, { r: [0, 0, 0.55] })).add(cyl(0.249, 0.252, 0.05, 14), '#fff', 0, 0.1, 0, p(SAREE, EXTRA, { s: [1, 1, 0.86] })); k.add(ball(0.015, 6), '#c2182b', 0, 1.452, 0.163, p(BINDI, 0));
    { const gap = 0.72, q = { s: [0.99, 1.12, 1.02] }; k.add(new T.SphereGeometry(0.184, 14, 4, 0, PI * 2, 0, 0.98), W, 0, 1.367, -0.004, p(CAP, EXTRA, q)).add(new T.SphereGeometry(0.184, 16, 4, PI / 2 + gap, PI * 2 - gap * 2, 0.9, 1.35), W, 0, 1.367, -0.004, p(CAP, EXTRA, q)).add(cyl(0.12, 0.15, 0.13, 12), W, 0, 1.15, 0, p(CAP, EXTRA)).add(ball(0.045, 7), '#f2ead8', 0, 1.59, -0.02, p(CAP, 0)); } // the monkey cap
    for (let i = 0; i < 5; i++) for (const z of [0.128, -0.128]) k.add(box(0.12, 0.088, 0.018), i % 2 ? '#f7efe2' : '#fff', 0.115, 0.79 + i * 0.086, z, p(GAMCHA, i % 2 ? 0 : EXTRA)); k.add(box(0.13, 0.03, 0.27), W, 0.115, 1.17, 0, p(GAMCHA, EXTRA));
    k.add(cyl(0.036, 0.028, 0.1, 9), '#8a4a1e', 0.225, 0.63, 0.062, p(GLASS, 0, { r: [-1.2, 0, 0], top: '#c98a4e' }));
    k.add(ball(0.045, 10), '#4a0f14', 0, 1.284, 0.145, p(SHOUT, 0, { s: [0.95, 1.12, 0.5] }));
    for (const s of [-1, 1]) k.add(ball(0.066, 8), W, s * 0.088, 1.31, 0.1, p(CHEEKS, SKIN, { s: [1, 0.95, 0.85] }));
    k.add(S(0.47, 0.36, 0.31, 0.13), W, 0, 1.0, 0, p(SHAWL, EXTRA)).add(S(0.12, 0.5, 0.05, 0.02), W, 0.1, 0.86, 0.15, p(SHAWL, EXTRA, { r: [0, 0, 0.1] }));
    // a turban: two crossed folds over a full wrap
    k.add(ball(0.19, 14), W, 0, 1.5, -0.012, p(PAGRI, EXTRA, { s: [1.04, 0.7, 1.12] })); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.add(ring(0.165 - i * 0.012, 0.036, 16), i % 2 ? '#e2e2e2' : W, 0, 1.475 + i * 0.045, -0.004, p(PAGRI, EXTRA, { r: [PI / 2 - 0.12, s * (0.22 + i * 0.05), 0], s: [1.04, 1.12, 0.9] }));
    k.add(cyl(0.166, 0.17, 0.12, 16), '#9a948a', 0, 1.525, -0.006, p(TOPI, 0, { top: '#b5afa4' })).add(new T.CylinderGeometry(0.176, 0.178, 0.085, 14, 1, true, -1.25, 2.5), W, 0, 1.518, -0.006, p(TOPI, EXTRA)); // the hill cap, with its bright band
    k.add(ring(0.166, 0.017, 18), W, 0, 1.455, -0.004, p(BAND, EXTRA, { r: [PI / 2 + 0.1, 0, 0], s: [1, 1, 1.6] })).add(box(0.05, 0.2, 0.012), W, 0.05, 1.32, -0.18, p(BAND, EXTRA, { r: [0, 0, 0.2] }));
    if (own) {
      const G = '#f2b632', head = (tone, o = {}) => p(HEAD, tone, o); // the braid down her back, with a paranda at the end
      for (let i = 0; i < 9; i++) k.add(ball(0.062 - i * 0.0028, 9), i % 2 ? '#ffffff' : '#d8d2d2', (i % 2 ? 1 : -1) * 0.012, 1.27 - i * 0.062, -0.165 - Math.sin(i / 8 * 2.4) * 0.035, head(HAIR, { s: [1.05, 0.82, 0.8] })); k.add(ball(0.09, 10), W, 0, 1.33, -0.125, head(HAIR)).add(ring(0.036, 0.014, 10), G, 0, 0.735, -0.18, head(0, { r: [PI / 2, 0, 0] }));
      for (let i = 0; i < 5; i++) k.add(cone(0.017, 0.17, 5), i % 2 ? '#ffb81c' : '#e5397f', (i - 2) * 0.015, 0.65, -0.18 + (i % 2) * 0.014, head(0, { r: [0, 0, (i - 2) * -0.12] })); k.add(ball(0.03, 7), '#e5397f', 0, 0.725, -0.18, head(0));
      k.add(ring(0.183, 0.005, 12, 0.95), '#ffe6da', 0, 1.386, -0.008, head(SKIN, { r: [0, -PI / 2, 0.72], s: [1, 1.09, 1] })).add(ball(0.013, 7), G, 0, 1.494, 0.153, head(0)).add(ball(0.0085, 6), '#ffe9a8', 0.026, 1.35, 0.172, head(0)); // her parting, a tikka, a nose pin
      for (const s of [-1, 1]) k.add(ball(0.014, 7), G, s * 0.168, 1.318, 0.008, head(0)).add(cone(0.03, 0.04, 9), G, s * 0.17, 1.284, 0.008, head(0)).add(ring(0.026, 0.005, 9), '#d6282b', s * 0.17, 1.264, 0.008, head(0, { r: [PI / 2, 0, 0] })).add(ring(0.029, 0.005, 9, 2.3), '#17100f', s * 0.064, 1.394, 0.157, head(0, { r: [-0.12, s * 0.3, 0.42] })).add(ball(0.0065, 6), '#ffffff', s * 0.062 + 0.008, 1.404, 0.161, head(0)).add(ball(0.036, 8), '#ffc2b4', s * 0.096, 1.336, 0.108, head(SKIN, { s: [1, 0.7, 0.6] })).add(ball(0.088, 9), W, s * 0.196, 1.085, 0, p(0, SHIRT)); // lashes, a spark in the eye, a little colour, shoulders
      k.add(cyl(0.142, 0.268, 0.42, 18), W, 0, 0.5, 0, p(KAMEEZ, SHIRT, { s: [1.18, 1, 0.8] })).add(cyl(0.27, 0.274, 0.035, 18), G, 0, 0.305, 0, p(KAMEEZ, 0, { s: [1.18, 1, 0.8] })); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.add(ball(0.018, 5), '#fff0c9', Math.cos(a) * 0.262, 0.4 + (i % 2) * 0.09, Math.sin(a) * (0.178 - (i % 2) * 0.02), p(KAMEEZ, 0, { s: [i % 2 ? 0.9 : 1, 1, 1] })); }
      k.add(S(0.15, 0.6, 0.27, 0.03), W, 0.02, 0.95, 0.002, p(DUPATTA, EXTRA, { r: [0, 0, 0.55] })).add(S(0.12, 0.42, 0.05, 0.02), W, 0.235, 0.52, 0.06, p(DUPATTA, EXTRA, { r: [0.05, 0, -0.12] })).add(S(0.13, 0.03, 0.055, 0.012), '#d6282b', 0.26, 0.33, 0.07, p(DUPATTA, 0, { r: [0.05, 0, -0.12] })).add(ball(0.055, 9), W, 0.2, 0.72, 0.075, p(DUPATTA, EXTRA)); for (const z of [0.139, -0.135]) k.add(S(0.022, 0.5, 0.01, 0.004), '#d6282b', -0.022, 0.955, z, p(DUPATTA, 0, { r: [0, 0, 0.55] }));
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.add(ring(0.057, 0.0085, 12), ['#d6282b', G, '#1f8a4c', G][i], s * 0.236, 0.672 + i * 0.019, 0, p(BANGLE, 0, { r: [PI / 2, 0, 0] }));
    }
    return k.geo(true);
  };
  const FIELDS = [['iPos', 4], ['iAct', 4], ['iBits', 3], ['iSkin', 3], ['iTop', 3], ['iLow', 3], ['iHair', 3], ['iAcc', 3]], rig = (body, MAX) => { const geo = new T.InstancedBufferGeometry(), I = {}; for (const k in body.attributes) geo.setAttribute(k, body.attributes[k]); for (const [n, z] of FIELDS) { I[n] = new T.InstancedBufferAttribute(new Float32Array(MAX * z), z).setUsage(T.DynamicDrawUsage); geo.setAttribute(n, I[n]); } return { geo, I, MAX, n: 0 }; };
  const crowd = rig(build(0), 72), her = rig(build(1), 1);
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide });
  const shape = `
      attribute float part, tone; attribute vec4 iPos, iAct; attribute vec3 iBits; attribute vec3 iSkin, iTop, iLow, iHair, iAcc;
      bool has(float q){ return mod(floor(iBits.x / exp2(q - 9.) + .001), 2.) > .5; }
      vec2 swing(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(v.x * c + v.y * s, v.y * c - v.x * s); } // y,z: positive swings forward
      vec3 pos, nor; void joint(float y, float a){ pos.yz = swing(pos.yz - vec2(y, 0.), a) + vec2(y, 0.); nor.yz = swing(nor.yz, a); }
      void person(){ // iAct: step, walking 0..1, arm (0 down, 1 at the mouth, 2 waving), mood -1..1. iBits: parts, size, sitting 0..1
        pos = position; nor = normal; float P = part, ph = iAct.x, wk = iAct.y, arm = iAct.z, mood = iAct.w, sit = iBits.z, sd = (P == 5. || P == 7. || P == 29. && position.x < 0.) ? -1. : 1., st = sin(ph) * sd;
        float show = P < 8.5 || P > 25.5 ? 1. : has(P) ? 1. : 0.; bool saree = has(14.);
        if (P == 4. && (has(19.) || has(20.))) show = has(19.) ? 0. : 1.;
        if (P == 20.) pos.y += sin(ph * 5.) * .008;
        if (P == 2. || P == 3.) { float s = P == 2. ? -1. : 1., a = -s * min(mood, 0.) * .55; vec2 c = vec2(s * .063, 1.442 + mood * .008); pos.xy = mat2(cos(a), -sin(a), sin(a), cos(a)) * (pos.xy - c) + c; }
        if (P == 4.) { pos.y = 1.292 + (pos.y - 1.292) * (abs(mood) < .12 ? .12 : mood) - min(mood, 0.) * -.03; if (has(20.)) pos.x *= .55 + .25 * sin(ph * 5.); }
        if (P == 5. || P == 6.) { if (saree) show = pos.y < .1 ? 1. : 0.; if (pos.y < .37) joint(.37, -wk * .8 * max(0., sin(ph + (sd > 0. ? 0. : 3.14159) - 1.2)) - sit * 1.5); joint(.68, st * .62 * wk + sit * 1.5); }
        if (P == 14. && pos.y < .72) { if (sit > .5) { float t = clamp((.72 - pos.y) / .62, 0., 1.), a = min(t * 2., 1.), b = max(t * 2. - 1., 0.), z0 = pos.z, u = smoothstep(0., .3, b); pos.y = mix(.62 + z0 * .5, .62 - b * .5, u); pos.z = mix(a * .36, .37 + z0 * .6, u); } else pos.z += (.7 - pos.y) * wk * .16 * sin(ph) * sign(pos.x); }
        if (P == 26. && pos.y < 1.25) pos.x += (1.25 - pos.y) * .16 * sin(ph * .8) * (.35 + wk); if (P == 27.) pos.z += (.72 - pos.y) * (wk * .3 * sin(ph) * clamp(pos.x * 7., -1., 1.) + .02 * sin(ph * .6));
        if (P == 7. || P == 8. || P == 17. || P == 29.) { bool left = P == 7. || P == 29. && position.x < 0.; float up = left ? 0. : min(arm, 1.) * (2. - max(arm, 1.)), wv = left ? 0. : max(0., arm - 1.), rest = sit * (1. - up);
          float el = .22 + up * 1.75 + rest * .75 + wv * (.5 + sin(ph * 3.) * .35), sh = -st * .5 * wk * (1. - up) + up * .66 + rest * .42 + wv * 2.35; if (pos.y < .87) joint(.87, el); joint(1.1, sh); if (!left) pos.x -= up * .11; }
        if (P > .5 && P < 4.5 || P > 8.5 && P < 12.5 || P == 15. || P > 17.5 && P < 20.5 || P > 21.5 && P < 26.5) pos.yz = swing(pos.yz - vec2(1.18, 0.), sin(ph * .7) * .03 + wk * .05 + sit * .06) + vec2(1.18, 0.);
        pos.y += (P == 5. || P == 6. || P == 14.) ? 0. : abs(cos(ph)) * .03 * wk + sin(ph * .5) * .004; pos.y -= sit * .2; pos *= show * iBits.y;
        { float c = cos(iPos.w), s = sin(iPos.w); pos.xz = vec2(pos.x * c + pos.z * s, pos.z * c - pos.x * s); nor.xz = vec2(nor.x * c + nor.z * s, nor.z * c - nor.x * s); }
      }`;
  mat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + shape)
      .replace('#include <color_vertex>', 'vColor = color * (tone < .5 ? vec3(1.) : tone < 1.5 ? iSkin : tone < 2.5 ? iTop : tone < 3.5 ? iLow : tone < 4.5 ? iHair : iAcc);')
      .replace('#include <beginnormal_vertex>', 'person(); vec3 objectNormal = nor;').replace('#include <begin_vertex>', 'vec3 transformed = pos + iPos.xyz;');
  };
  for (const g of [crowd, her]) { const m = new T.Mesh(g.geo, mat); m.frustumCulled = false; scene.add(m); }
  const feet = new T.InstancedMesh(new T.PlaneGeometry(0.8, 0.62).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: softDot, color: '#0a0610', transparent: true, opacity: 0.55, depthWrite: false }), crowd.MAX + 1); feet.frustumCulled = false; scene.add(feet);

  // ---- who they are. Winter on the GT Road: shawls, mufflers and monkey caps.
  const lin = h => new T.Color(h).toArray(), BRIGHT = ['#d8402f', '#e8a628', '#2c8f7a', '#2f74bd', '#cb4f7f', '#7a4fb0', '#e8763a', '#f0ead8'], WOOL = ['#7a2434', '#2c4a7a', '#3f5f3a', '#b8322c', '#5a4a7a', '#8a5a2c', '#3a3f4c'], TURBAN = ['#e8452f', '#f2a71b', '#1f5fa8', '#d63a7a', '#2c8f5a', '#5b3a94', '#f3ede0', '#1d2b4f'];
  const WHO = { hill: ['kurta', 'saree', 'topi', 'student', 'uncle', 'kid', 'topi'], office: ['office', 'office', 'student', 'office', 'sardar'], family: ['saree', 'sardar', 'kurta', 'kid', 'uncle', 'saree', 'student'], yatra: ['pilgrim', 'pilgrimW', 'pilgrim', 'uncle', 'pilgrimW'], farmer: ['farmer', 'uncle', 'farmer', 'saree', 'sardar'], student: ['student', 'studentW', 'student', 'studentW', 'sardar'], tourist: ['tourist', 'studentW', 'tourist', 'kid', 'saree', 'student'], night: ['uncle', 'sardar', 'office', 'saree', 'kurta'], kabaddi: ['kabaddi'] };
  const DRIVER = [ // the twelve, and the yatra's
    { top: '#8a7a52', bits: [PAGRI, BEARD, TASH], acc: '#2a4fa0', hair: '#e9e6e2' }, { top: '#9a8555', bits: [SHORT, TASH, GAMCHA], acc: '#c1322b' }, { top: '#8f7d4e', low: '#8f7d4e', bits: [SHORT, LONG, BINDI, GAMCHA], acc: '#7a3fa0' }, { top: '#8a7a52', bits: [PAGRI, BEARD, TASH], acc: '#f08a1c' },
    { top: '#94845a', bits: [SHORT, TASH, SPECS, SHAWL], acc: '#a03a2c', hair: '#6d6a6a' }, { top: '#7c8a5a', bits: [SHORT, BEARD, TASH] }, { top: '#23252e', bits: [PAGRI, TASH, SPECS], acc: '#e23f86' }, { top: '#efe9da', low: '#efe9da', bits: [PAGRI, TASH, SHAWL], acc: '#f3ede0', hair: '#8f8c8c' },
    { top: '#5a5f66', bits: [SHORT, TOPI, TASH], acc: '#2f8a4a' }, { top: '#6a4a34', bits: [SHORT, BEARD, TASH, SHAWL], acc: '#7a5a44', hair: '#9a9694' }, { top: '#6f6a58', bits: [SHORT, TOPI, SPECS], acc: '#b0303c' }, { top: '#c22d2a', bits: [SHORT, SPECS] }, { top: '#94845a', bits: [SHORT, TASH, BAND], acc: '#e2452a' }];
  const STAFF = {
    preeto: { skin: '#c68a5e', top: '#e5397f', low: '#12969a', acc: '#ffb81c', hair: '#241614', bits: [SHORT, BINDI], size: 1.03, own: 1 }, bhola: { skin: '#a06a45', top: '#f2b21c', low: '#38404f', acc: '#1c7f86', bits: [SHORT, GAMCHA], size: 1.03 }, sonu: { skin: '#b87d54', top: '#e2553a', low: '#3b4252', acc: '#f0ead8', bits: [SHORT, GAMCHA], size: 1 },
    munshi: { skin: '#c08a60', top: '#5a3a44', low: '#e9e2d0', acc: '#20242c', hair: '#8f8c8c', bits: [SHORT, SPECS, TASH, BAG], size: 0.98 }, nana: { skin: '#b07a50', top: '#f4f0e4', low: '#f4f0e4', acc: '#f3ede0', hair: '#efedea', bits: [PAGRI, BEARD, TASH, SHAWL], size: 1 }, kamla: { skin: '#a06a45', top: '#a8213c', low: '#1f7a6b', acc: '#e8a628', bits: [SHORT, LONG, SAREE, BINDI], size: 0.95 },
    conductor: { skin: '#b07a50', top: '#a08a52', low: '#6f6242', acc: '#5a3a22', bits: [SHORT, TASH, BAG], size: 1.03 },
  };
  function look(id, kind) {
    let q = STAFF[kind]; if (kind === 'driver') q = { low: '#6f6242', skin: pick(['#a86f45', '#b87d54', '#c58c60'], id * 3), size: 1.05, ...DRIVER[id] };
    const L = q ? { hair: '#17100f', acc: '#888', ...q, bits: q.bits.reduce((a, b) => a | bit(b), 0) } : null; if (L) { for (const k of ['skin', 'hair', 'top', 'low', 'acc']) L[k] = lin(L[k]); return L; }
    const f = /W$|saree/.test(kind) || kind === 'kid' && hash(id * 5) > 0.5, h = n => hash(id * n), M = { skin: pick(['#a06a45', '#b87d54', '#cc9468', '#dcab80', '#8d5a3a'], id * 2.3), hair: '#17100f', top: pick(BRIGHT, id * 3.1), low: pick(['#28344f', '#3a3c46', '#5d4a3b', '#24476f'], id * 4.7), acc: pick(WOOL, id * 6.1) }, b = [SHORT];
    if (f) b.push(LONG); else if (h(9) > 0.45 && kind !== 'kid') b.push(TASH);
    if (kind === 'office') { M.top = pick(['#4a5568', '#6b5344', '#2f3b52', '#7a828c', '#8a6a4a'], id * 3.1); b.push(BAG); if (h(8) > 0.5) b.push(SPECS); }
    if (/student|tourist/.test(kind)) { b.push(BAG); M.acc = pick(BRIGHT, id * 6.1); if (h(8) > 0.72) b.push(SPECS); }
    if (kind === 'saree') { b.push(SAREE, BINDI); M.low = M.top = pick(['#a8213c', '#1f7a6b', '#c4541d', '#5b3a94', '#d49a1d', '#1f5fa8'], id * 3.1); M.acc = pick(BRIGHT, id * 5.3); }
    if (kind === 'uncle') { M.top = pick(['#e9e2d0', '#c9b48a', '#8a9a88', '#6b5a4a'], id); b.push(SPECS); M.hair = '#8f8c8c'; }
    if (kind === 'farmer') { M.top = M.low = pick(['#f0ead8', '#e3dcc8', '#d8cdb0'], id); b.push(PAGRI, SHAWL); M.acc = pick(['#f3ede0', '#c9a86a', '#a04a3a', '#7a8a94'], id * 7); if (h(4) > 0.5) M.hair = '#8f8c8c'; }
    if (kind === 'sardar') { b.push(PAGRI, BEARD); M.acc = pick(TURBAN, id * 7); if (h(4) > 0.7) M.hair = '#c9c5c0'; }
    if (kind === 'topi') { b.push(TOPI); M.top = pick(['#5a5f66', '#7a6a54', '#3f4f5a'], id); M.acc = pick(['#2f8a4a', '#b0303c', '#d08a1c'], id * 3); }
    if (/pilgrim/.test(kind)) { b.push(BAND); M.acc = '#e2452a'; M.top = pick(['#e2452a', '#f2a71b', '#f0ead8', '#c1322b'], id * 3.1); if (f) { b.push(SAREE, BINDI); M.low = M.top; } }
    if (kind === 'kabaddi') { M.top = '#1f5fa8'; M.low = '#f2a71b'; M.acc = '#f2a71b'; b.push(BAND); }
    const cold = h(11); if (!/office|sardar|topi|farmer|pilgrim|kabaddi/.test(kind)) { if (kind === 'kid' && cold > 0.3 || cold > 0.78) { b.push(CAP); b.splice(b.indexOf(SHORT), 1); if (f) b.splice(b.indexOf(LONG), 1); M.acc = pick(WOOL, id * 7); } else if (cold > 0.45 && !b.includes(BAG)) { b.push(SHAWL); if (kind !== 'saree') M.acc = pick(WOOL, id * 7); } }
    for (const k of ['skin', 'hair', 'top', 'low', 'acc']) M[k] = lin(M[k]); M.bits = b.reduce((a, c) => a | bit(c), 0); M.size = kind === 'kid' ? 0.72 + h(7) * 0.08 : kind === 'kabaddi' ? 1.12 : (f ? 0.95 : 1) + h(7) * 0.06; return M;
  }

  let shades = 0; const M4 = new T.Matrix4();
  return {
    look, WHO, mat, begin() { crowd.n = her.n = shades = 0; },
    put(p) { // p: x, y, z, h (facing), ph (step), walk, a (arm), m (mood), sit, chew, glass, shout, L (looks)
      const L = p.L, g = L.own ? her : crowd, { I, n } = g, r = n * 3; if (n >= g.MAX) return; g.n++; I.iPos.array.set([p.x, p.y || 0, p.z, p.h || 0], n * 4); I.iAct.array.set([p.ph || 0, p.walk || 0, p.a || 0, p.m ?? 0.6], n * 4);
      I.iBits.array.set([L.bits | (p.chew ? bit(CHEEKS) : 0) | (p.glass ? bit(GLASS) : 0) | (p.shout ? bit(SHOUT) : 0), L.size, p.sit || 0], r); I.iSkin.array.set(L.skin, r); I.iTop.array.set(L.top, r); I.iLow.array.set(L.low, r); I.iHair.array.set(L.hair, r); I.iAcc.array.set(L.acc, r);
      M4.makeTranslation(p.x, (p.sit ? 0 : p.y || 0) + 0.015, p.z); feet.setMatrixAt(shades++, M4);
    },
    end() { for (const g of [crowd, her]) { g.geo.instanceCount = g.n; for (const k in g.I) g.I[k].needsUpdate = true; } feet.count = shades; feet.instanceMatrix.needsUpdate = true; },
  };
})();
