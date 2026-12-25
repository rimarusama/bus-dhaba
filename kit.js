// The drawing kit: the renderer, soft shapes that merge into one mesh, painted signs, lights that blink, flames and smoke.
const Kit3 = (() => {
  const T = THREE, PI = Math.PI, cv = document.getElementById('cv'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let gl; try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.getElementById('go').replaceWith('This game draws in 3D (WebGL), and this browser has that switched off. Try another browser.'); throw e; }
  gl.toneMapping = T.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), V = (x, y, z) => new T.Vector3(x, y, z);
  const lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), hash = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, pick = (a, n) => a[Math.floor(hash(n) * a.length)];
  const mixCol = (out, stops, t) => { let i = 1; while (i < stops.length - 1 && stops[i][0] < t) i++; const [a, p] = stops[i - 1], [b, q] = stops[i]; return out.copy(p).lerp(q, clamp((t - a) / (b - a), 0, 1)); };
  const stops = list => list.map(([t, h]) => [t, new T.Color(h)]);

  // ---- shapes
  const box = (w, h, d) => new T.BoxGeometry(w, h, d), ball = (r, n = 14) => new T.SphereGeometry(r, n, Math.round(n * 0.7)), cyl = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n), cone = (r, h, n = 10) => new T.ConeGeometry(r, h, n);
  const ring = (R, r, n = 28, arc = PI * 2) => new T.TorusGeometry(R, r, 7, n, arc), turn = (pts, n = 36) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n);
  function soft(w, h, d, r = 0.02, fine = 4) { // a box with rounded edges
    const g = new T.BoxGeometry(1, 1, 1, fine, fine, fine).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, half = [w / 2 - r, h / 2 - r, d / 2 - r];
    for (let i = 0; i < P.count; i++) {
      const p = [P.getX(i), P.getY(i), P.getZ(i)], n = V(...p.map(v => v - Math.sign(v) * 0.5 / fine)).normalize().toArray();
      P.setXYZ(i, ...p.map((v, k) => half[k] * Math.sign(v) + n[k] * r)); N.setXYZ(i, ...n);
    }
    return g;
  }
  class Kit { // collects shapes into one mesh, with the colours baked in
    constructor() { this.a = { position: [], normal: [], color: [], uv: [], part: [], tone: [] }; }
    add(geo, col, x = 0, y = 0, z = 0, { r = [0, 0, 0], s = 1, top, uv = [1, 1], part = 0, tone = 0 } = {}) { // top: a second colour for faces that look up
      const g = geo.index ? geo.toNonIndexed() : geo.clone(), A = new T.Color(col), B = new T.Color(top ?? col), C = new T.Color(), a = this.a;
      g.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? V(...s) : V(s, s, s)));
      const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
      for (let i = 0; i < P.count; i++) {
        a.position.push(P.getX(i), P.getY(i), P.getZ(i)); a.normal.push(N.getX(i), N.getY(i), N.getZ(i)); a.uv.push(U.getX(i) * uv[0], U.getY(i) * uv[1]); a.part.push(part); a.tone.push(tone);
        C.copy(A).lerp(B, clamp(N.getY(i) * 1.5, 0, 1)); a.color.push(C.r, C.g, C.b);
      }
      return this;
    }
    geo(all) { const g = new T.BufferGeometry(); for (const k in this.a) if (all || k !== 'part' && k !== 'tone') g.setAttribute(k, new T.Float32BufferAttribute(this.a[k], { uv: 2, part: 1, tone: 1 }[k] || 3)); return g; }
    mesh(mat, to = scene, cast = true) { const m = new T.Mesh(this.geo(), mat); m.castShadow = cast; m.receiveShadow = true; to.add(m); return m; }
  }
  const bar = (k, col, a, b, w = 0.05, d = w) => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], n = Math.hypot(x, y, z); return k.add(box(n, w, d), col, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, { r: [0, Math.atan2(-z, x), Math.asin(y / n)] }); };
  const sag = (a, b, drop, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * PI) * drop, lerp(a[2], b[2], u)];
  const wire = (k, col, a, b, drop, n = 8, w = 0.022) => { for (let i = 0; i < n; i++) bar(k, col, sag(a, b, drop, i / n), sag(a, b, drop, (i + 1) / n), w); };
  const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.76 }), steel = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.85 });
  const lit = new T.MeshBasicMaterial({ vertexColors: true }); // windows and bulbs: dull by day, bright by night
  const both = paint.clone(); both.side = T.DoubleSide;

  // ---- pictures painted on small canvases. They are painted again once the lettering has loaded.
  const paints = [];
  function tex(w, h, draw, repeat) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...repeat); }
    t.paint = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; }; t.paint(); paints.push(t); return t;
  }
  const fill = (g, f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); }, dot = (g, f, x, y, a, b = a, rot = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, 7); g.fill(); }, poly = (g, f, pts) => { g.fillStyle = f; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.fill(); };
  const SIGN = '"Rozha One"', ROAD = 'Khand', PLAIN = 'Mukta';
  const word = (g, s, x, y, px, f, font = SIGN, shade, max) => { g.font = `${font === SIGN ? 400 : 700} ${px}px ${font}, Mukta, sans-serif`; g.textAlign = 'center'; if (shade) for (let i = 4; i > 0; i--) { g.fillStyle = shade; g.fillText(s, x + px * 0.018 * i, y + px * 0.02 * i, max); } g.fillStyle = f; g.fillText(s, x, y, max); };
  const pic = (t, w, h, x, y, z, ry = 0, to = scene, glowing = 0, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.7, emissiveMap: t, emissive: '#fff', emissiveIntensity: glowing, ...o })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; to.add(m); return m; };
  // the lotus, the border and the rays that every painted truck and bus in the north carries
  const lotus = (g, x, y, r, a = '#e5397f', b = '#ffd23f') => { for (let i = 0; i < 7; i++) { const t = (i - 3) * 0.42; dot(g, i % 2 ? a : '#ff8fb4', x + Math.sin(t) * r * 0.55, y - Math.cos(t) * r * 0.5, r * 0.2, r * 0.52, t); } dot(g, b, x, y - r * 0.12, r * 0.26, r * 0.2); poly(g, '#1f8a4c', [[x - r, y + r * 0.05], [x, y + r * 0.4], [x + r, y + r * 0.05], [x, y + r * 0.2]]); };
  const zigzag = (g, x, y, w, h, n, cols) => { for (let i = 0; i < n; i++) poly(g, cols[i % cols.length], [[x + i * w / n, y], [x + (i + 1) * w / n, y], [x + (i + 0.5) * w / n, y + h]]); };
  const ready = Promise.all([['400 80px "Rozha One"', 'बस ढाबा'], ['400 80px "Rozha One"', 'Bus Dhaba'], ['700 60px Khand', 'शिमला'], ['700 60px Khand', 'BUNTY ₹20'], ['700 40px Mukta', 'चाय ₹20']].map(([f, s]) => document.fonts?.load(f, s))).catch(() => {}).then(() => paints.forEach(t => t.paint()));

  // ---- light: glows, bulbs on strings, flames
  const softDot = tex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); fill(g, r, 0, 0, 64, 64); });
  const glow = (col, size, x, y, z, to = scene) => { const s = new T.Sprite(new T.SpriteMaterial({ map: softDot, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.scale.setScalar(size); s.position.set(x, y, z); to.add(s); return s; };
  const ledU = { t: { value: 0 }, k: { value: 1 }, on: { value: 1 } }, ledMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: ledU,
    vertexShader: 'attribute vec3 color; attribute vec2 ph; uniform float t, k, on; varying vec3 c; void main(){ float b = ph.y > 0. ? .28 + .72 * smoothstep(.35, .65, abs(fract(ph.x - t * ph.y) * 2. - 1.)) : 1.; c = color * b * on; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = clamp(.26 * k / -p.z, 2.5, k * .016); }',
    fragmentShader: 'varying vec3 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * (smoothstep(.42, .16, d) * 1.5 + .55 * pow(max(0., 1. - d), 2.)), 1.); }' });
  function leds(list, to) { const g = new T.BufferGeometry(), C = new T.Color(); g.setAttribute('position', new T.Float32BufferAttribute(list.flatMap(l => l.p), 3)); g.setAttribute('color', new T.Float32BufferAttribute(list.flatMap(l => C.set(l.c).toArray()), 3)); g.setAttribute('ph', new T.Float32BufferAttribute(list.flatMap(l => [l.f || 0, l.v ?? 0]), 2)); const m = new T.Points(g, ledMat); m.frustumCulled = false; to.add(m); return m; }
  const bulbs = (a, b, drop, n, cols, v = 0) => Array.from({ length: n + 1 }, (_, i) => ({ p: sag(a, b, drop, i / n), c: cols[i % cols.length], f: i / 7, v }));
  const flameU = { t: { value: 0 } };
  const flame = (w, h, x, y, z, to = scene, blue = 0) => { // three crossed cards with moving fire on them
    const g = new T.Group(), mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { ...flameU, k: { value: 1 }, blue: { value: blue }, o: { value: hash(x + z) * 9 } }, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 q; uniform float t, k, blue, o;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){ vec2 p = q; float y = p.y; p.x += (n(vec2(p.x * 3. + o, y * 2.6 - t * 2.4)) - .5) * .55 * y; float d = abs(p.x - .5) * 2., w = (1. - y) * (.55 + .45 * n(vec2(p.x * 5. + o, y * 4. - t * 3.6))), f = smoothstep(w, w * .15, d) * smoothstep(0., .1, y) * smoothstep(1., .45, y + .25 * n(vec2(t * 2. + o, 1.)));
          vec3 c = mix(vec3(1., .22, .03), vec3(1., .78, .28), smoothstep(.25, .9, f)); c = mix(c, vec3(.18, .42, 1.) * 1.1, blue * (1. - f * .5)); gl_FragColor = vec4(c * f * 1.6 * k, 1.); }` });
    for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.y = h / 2; m.rotation.y = i * PI / 3; g.add(m); } g.position.set(x, y, z); g.mat = mat; to.add(g); return g;
  };

  // ---- smoke, steam, sparks and dust
  const NP = 220, puffs = Array.from({ length: NP }, () => ({ l: 0 })), pg = new T.BufferGeometry(), pa = { position: 3, tint: 4, size: 1 }; let np = 0;
  for (const k in pa) pg.setAttribute(k, pa[k] = new T.BufferAttribute(new Float32Array(NP * pa[k]), pa[k]).setUsage(T.DynamicDrawUsage));
  const haze = new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: ledU.k }, vertexShader: 'attribute vec4 tint; attribute float size; varying vec4 c; uniform float k; void main(){ c = tint; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = size * k / -p.z; }', fragmentShader: 'varying vec4 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c.rgb, c.a * pow(max(0., 1. - d), 1.6)); }' })); haze.frustumCulled = false; haze.renderOrder = 5; scene.add(haze);
  const puff = (x, y, z, o) => { puffs[np = (np + 1) % NP] = { x, y, z, vx: (Math.random() - 0.5) * 0.12, vy: 0.42, vz: (Math.random() - 0.5) * 0.12, g: 0, l: 1, d: 1.5, s: 0.16, grow: 0.5, a: 0.2, c: [1, 0.96, 0.9], ...o }; };
  const spray = (x, y, z, n, c, o) => { for (let i = 0; i < n; i++) puff(x, y, z, { s: 0.03, grow: 0, a: 1, vx: (Math.random() - 0.5) * 0.9, vz: (Math.random() - 0.5) * 0.9, vy: 0.8 + Math.random() * 0.7, g: 5, d: 0.45, c, ...o }); };
  function drift(dt, dim) { puffs.forEach((q, i) => { if (q.l > 0) { q.l -= dt / q.d; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; } const on = q.l > 0; pa.position.setXYZ(i, on ? q.x : 0, on ? q.y : -9, on ? q.z : 0); pa.size.setX(i, on ? q.s + (1 - q.l) * q.grow : 0); if (on) pa.tint.setXYZW(i, ...q.c.map(v => v * (q.g < 0 ? 1 : dim)), q.a * Math.min(1, q.l * 1.6) * Math.min(1, (1 - q.l) * 9 + (q.g ? 1 : 0))); }); for (const k in pa) pa[k].needsUpdate = true; }

  return { T, PI, cv, gl, scene, calm, V, lerp, ease, hash, pick, mixCol, stops, box, ball, cyl, cone, ring, turn, soft, Kit, bar, sag, wire, paint, steel, lit, both, tex, fill, dot, poly, SIGN, ROAD, PLAIN, word, pic, lotus, zigzag, ready, softDot, glow, ledU, leds, bulbs, flameU, flame, puff, spray, drift };
})();
