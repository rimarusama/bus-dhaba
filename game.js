// The page: what you tap, what you read, the sounds, the saves and the clock.
{
const $ = id => document.getElementById(id), KEY = 'bus-dhaba', stage = $('stage'), layer = $('layer'), sheet = $('sheet'), calm = Kit3.calm;
const inr = n => (n <= -0.5 ? '−₹' : '₹') + Math.abs(Math.round(n)).toLocaleString('en-IN'), big = n => n >= 1e7 ? `₹${+(n / 1e7).toFixed(2)} crore` : n >= 1e5 ? `₹${+(n / 1e5).toFixed(1)} lakh` : inr(n), many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`, and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a[0];
const clockOf = h => { const m = Math.round(h * 60), q = Math.floor(m / 60) % 24; return `${q % 12 || 12}:${String(m % 60).padStart(2, '0')} ${q < 12 ? 'am' : 'pm'}`; }, dayOf = d => { const t = dateOf(d); return `${WEEK[t.w]} ${t.n} ${MONTHS[t.m]}`; };
const text = (e, s) => { if (e.textContent !== s) e.textContent = s; }, seed = () => Math.random() * 1e9 | 0;
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; } catch { return null; } };
const sane = c => c?.v === 1 && Number.isFinite(c.cash) && Number.isInteger(c.d) && Array.isArray(c.log) && Array.isArray(c.at) && c.at.length > 0 && !!c.at[c.here] && c.at.every((s, i) => s.p === i && PLACES[i] && s.L?.length === 12 && s.d === c.d);
const adopt = c => { for (const k in did) delete did[k]; Object.assign(did, c.did); c.did = did; for (const s of c.at) s.day = null; return c; };
const kept = store(KEY); let C = adopt(sane(kept) ? kept : newGame()), G = null, list = [], turn = 0, tab = 'grow', shown = 0, gone = 0, last = 0, hold = 0;
const S = () => C.at[C.here];

// ---- saves: this browser at once, and your Claude account once it has answered. Nothing is written there before the first read.
const TAB = Math.random().toString(36).slice(2); let copy = '', doc = null, base = C.saved || 0, sent = 0, busy = false, looked = 0, newer = null, local = true, away = false; // copy: what was saved, because C changes while a bus is in. base: the save this page started from, or last sent
function save() { C.saved = Date.now(); copy = JSON.stringify(C); local = store(KEY, copy); push(); }
async function push() {
  if (!doc || busy || !copy || sent === C.saved) return; busy = true; const at = C.saved; let ok = true;
  try { await doc.set({ at, by: TAB, s: copy }); sent = base = at; away = true; } catch (e) { ok = away = false; if (/invalid|revoked|granted|disabled|removed/.test(e?.code || '')) doc = null; }
  busy = false; if (ok && sent !== C.saved) push();
}
async function cloud(tries = 0) {
  looked = Date.now(); if (!window.claude?.use) return; const again = () => { if (tries < 5) setTimeout(cloud, 12000, tries + 1); };
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = db && user && await user.id(); if (!id) return;
    const d = db.doc(`data/users/${id}/main`), snap = await d.get(); if (snap.metadata?.fromCache) return again();
    const s = snap.exists ? snap.data() : null, theirs = s?.s && s.by !== TAB && s.at > base ? JSON.parse(s.s) : null;
    if (!sane(theirs)) { doc = d; if (C.saved) { copy ||= JSON.stringify(C); push(); } return; }
    newer = { d, C: theirs }; if (!G && list.length === 0) offerSave();
  } catch { again(); }
}
function offerSave() { // another device has played on since this one last saved
  const n = newer; if (!n) return false; const take = () => { newer = null; doc = n.d; C = adopt(n.C); sent = base = C.saved; store(KEY, C); plan(1); }, tell = c => `day ${c.d + 1}, ${big(c.cash)}`;
  if (!C.d) { take(); return true; }
  card('You played on another device', `Only one can be kept. This one is on ${tell(C)}. The other is on ${tell(n.C)}. The one you leave will be replaced.`, ['Take the other one', take], ['Keep this one', () => { newer = null; doc = n.d; save(); plan(1); }]); return true;
}

// ---- sound: everything is synthesised, and it starts with the first tap
const Snd = {
  on: store(KEY + '-sound') !== false, beat: 0, n: 0,
  start() {
    if (this.c) return this.c.resume(); const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.c = new A(), n = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const lim = c.createDynamicsCompressor(); lim.connect(c.destination); this.out = c.createGain(); this.out.gain.value = this.on ? 0.7 : 0; this.out.connect(lim);
    this.road = this.loop('lowpass', 300, 0.5); this.crowd = this.loop('bandpass', 600, 0.8); this.fry = this.loop('highpass', 3600, 0.4); this.boil = this.loop('bandpass', 900, 1.5); this.coal = this.loop('bandpass', 240, 0.8); this.motor = this.loop('lowpass', 130, 1.2);
    const o = this.hum = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 46; f.type = 'lowpass'; f.frequency.value = 210; g.gain.value = 0; o.connect(f).connect(g).connect(this.out); o.start(); this.humGain = g.gain;
  },
  loop(type, f, q) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(this.out); s.start(0, Math.random()); return g.gain; },
  tone(f, d, v, { at = 0, to, w = 'sine' } = {}) { const c = this.c; if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = w; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d); },
  hiss(d, v, f, at = 0, rise = 0) { const c = this.c; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 0.8; g.gain.setValueAtTime(rise ? 0.0001 : v, t); if (rise) g.gain.exponentialRampToValueAtTime(v, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + d); },
  strike(f, d, v, at = 0) { [1, 2.02, 2.74, 4.1].forEach((k, i) => this.tone(f * k, d / (1 + i * 0.6), v / (1 + i * 1.3), { at })); },
  pom(f, d, at, v = 0.1) { for (const k of [1, 1.26, 1.5]) this.tone(f * k, d, v, { at, w: 'sawtooth' }); }, // a pressure horn
  bed() { // the steady sounds, and a dhol that speeds up towards the horn
    const c = this.c; if (!c) return; const t = c.currentTime, live = G && !G.over, set = (g, v) => g.setTargetAtTime(v, t, 0.15), near = clamp(1 - Math.abs(Scene.busX) / 60, 0, 1), rolling = near > 0 && (!G || G.t < 0.6 || G.t > G.end + RUN - 1.4);
    set(this.road, 0.07); set(this.coal, 0.05); set(this.crowd, live ? Math.min(0.055, Scene.folk.size * 0.006) : 0.008); set(this.fry, live && G.tawa ? 0.05 : 0); set(this.boil, live && G.chai ? 0.02 + 0.09 * clamp(G.chai.t / CHAI_T[0], 0, 1.4) : 0); set(this.motor, near * (rolling ? 0.5 : 0.12)); set(this.humGain, near * (rolling ? 0.13 : 0.03)); this.hum.frequency.setTargetAtTime(rolling ? 40 + near * 34 : 38, t, 0.2);
    if (!live || G.t < -3 || G.t > G.end || !this.on) { this.beat = 0; return; } if (this.beat < t) { this.beat = t + 0.05; this.n = 0; } const late = clamp((G.t - G.end + 16) / 14, 0, 1);
    while (this.beat < t + 0.2) { const i = this.n++ % 8, at = this.beat - t, lo = [1, 0, 0, 0.7, 0, 0, 0.8, 0][i], hi = [0, 0.6, 0.6, 0, 1, 0.5, 0, 0.8][i], v = 0.05 + late * 0.07; if (lo) this.tone(150, 0.2, v * 2.2 * lo, { at, to: 78 }); if (hi) { this.hiss(0.035, v * 1.7 * hi, 2300, at); this.tone(410, 0.05, v * 0.5 * hi, { at, to: 300 }); } this.beat += 0.19 - late * 0.065; }
  },
  fx: {
    slap: s => { s.hiss(0.06, 0.6, 1000); s.tone(190, 0.08, 0.2, { to: 95 }); }, puff: s => s.tone(880, 0.14, 0.05), pull: s => { s.hiss(0.16, 0.25, 1900); s.tone(520, 0.12, 0.09, { to: 780 }); }, lay: s => s.hiss(0.8, 0.4, 5200), flip: s => { s.hiss(0.45, 0.5, 4400, 0.2); s.tone(300, 0.1, 0.08, { to: 520 }); }, plate: s => { s.strike(1480, 0.25, 0.05, 0.25); s.hiss(0.12, 0.25, 2200); }, char: s => { s.tone(190, 0.35, 0.16, { w: 'triangle', to: 120 }); s.hiss(0.5, 0.3, 1200); },
    brew: s => { s.hiss(0.6, 0.18, 2500); s.tone(300, 0.4, 0.05, { to: 640 }); }, rise: s => [660, 830, 990].forEach((f, i) => s.tone(f, 0.12, 0.09, { at: i * 0.08 })), spill: s => s.hiss(0.9, 0.7, 3100), pour: s => { s.hiss(0.5, 0.2, 2700); s.tone(430, 0.5, 0.06, { to: 920 }); },
    send: s => { s.strike(1568, 0.5, 0.06); }, down: s => s.strike(1900, 0.12, 0.02), eat: s => s.tone(560, 0.09, 0.05, { to: 700 }), order: s => s.tone(660, 0.07, 0.035), more: s => { s.tone(587, 0.12, 0.08); s.tone(784, 0.18, 0.08, { at: 0.1 }); }, longer: s => [523, 659, 784, 1047].forEach((f, i) => s.tone(f, 0.22, 0.09, { at: i * 0.07, w: 'triangle' })),
    paid: s => { s.tone(1319, 0.1, 0.12); s.tone(1976, 0.3, 0.12, { at: 0.07 }); }, angry: s => { s.tone(294, 0.18, 0.13, { w: 'triangle' }); s.tone(220, 0.3, 0.13, { at: 0.15, w: 'triangle' }); }, fled: s => { s.tone(330, 0.2, 0.14, { w: 'triangle' }); s.tone(196, 0.4, 0.14, { at: 0.16, w: 'triangle' }); }, none: s => s.tone(150, 0.14, 0.18, { w: 'triangle' }),
    open: s => { s.hiss(0.9, 0.5, 2600, 0, 0.05); s.pom(311, 0.18, 0.5); s.pom(311, 0.34, 0.74); }, soon: s => { for (const at of [0, 0.36]) for (const f of [2280, 2350]) s.tone(f, 0.3, 0.07, { at, w: 'square' }); }, horn: s => [[392, 0], [494, 0.16], [587, 0.32], [494, 0.48], [587, 0.64], [784, 0.8]].forEach(([f, at], i) => s.pom(f / 1.5, i === 5 ? 0.9 : 0.15, at, 0.09)),
    inside: s => s.tone(600, 0.1, 0.05, { to: 450 }), out: s => { s.tone(1319, 0.1, 0.05); s.tone(1760, 0.24, 0.05, { at: 0.07 }); }, build: s => { for (let i = 0; i < 7; i++) { const at = i * 0.17; s.tone(210, 0.07, 0.2, { at, to: 100 }); s.hiss(0.05, 0.35, 1500, at); } [392, 494, 587, 784].forEach((f, i) => s.tone(f, 0.7, 0.1, { at: 1.25 + i * 0.1, w: 'triangle' })); },
    buy: s => { s.hiss(0.1, 0.3, 1800); [1568, 2093, 2637].forEach((f, i) => s.tone(f, 0.4, 0.08, { at: 0.06 + i * 0.05 })); }, step: s => s.tone(740, 0.05, 0.06), card: s => { s.tone(587, 0.18, 0.1, { w: 'triangle' }); s.tone(880, 0.3, 0.1, { at: 0.12, w: 'triangle' }); }, board: s => { for (let i = 0; i < 12; i++) { const at = i * 0.16; s.tone(150, 0.24, 0.24, { at, to: 78 }); s.hiss(0.04, 0.16, 2300, at + 0.08); } [523, 659, 784, 1047, 1319].forEach((f, i) => s.tone(f, 0.8, 0.1, { at: 0.2 + i * 0.13, w: 'triangle' })); },
  },
  play(k) { if (this.c && this.on) this.fx[k]?.(this); },
};

// ---- what floats over the yard
const ICON = Object.fromEntries(['chai', 'paratha', 'roti', 'dal'].map(k => [k, `<svg aria-hidden="true"><use href="#i-${k}"/></svg>`])), NAME = { chai: ['chai', 'chai'], paratha: ['paratha', 'parathas'], roti: ['roti', 'rotis'], dal: ['dal', 'dal'] }, wordsOf = w => and(Object.keys(w).map(k => `${w[k]} ${NAME[k][w[k] === 1 ? 0 : 1]}`));
const el = (cls, html = '', tag = 'div', hidden = false) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; e.hidden = hidden; layer.append(e); return e; }, move = (e, x, y) => { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
const press = (b, go) => { b.onpointerdown = e => { if (!e.button) go(e); }; b.onclick = e => { if (!e.detail) go(e); }; return b; }; // a finger acts on touch, a keyboard on click
const live = () => G && !G.over, act = f => { if (live()) { f(); heard(); } };
const bubs = Array.from({ length: 16 }, (_, i) => { const b = el('bub', '', 'button', true); return press(b, () => act(() => tap(G, b.c))); }); // 7 charpais, 2 drivers, 7 people running for the bus
const TOOL = { tandoor: { r: 0.42, go: () => { if (tandoor(G) && G.ev.at(-1)?.k === 'slap') hold = 0.3; } }, tawa: { r: 0.45, go: () => tawa(G) }, chai: { r: 0.42, go: () => chai(G) } };
for (const k in TOOL) { TOOL[k].b = press(el('stove', '', 'button', true), () => act(TOOL[k].go)); } TOOL.tandoor.b.oncontextmenu = e => e.preventDefault(); for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => { hold = 0; });
const chips = Object.fromEntries(['roti', 'dal', 'paratha', 'chai'].map(k => [k, el('chip', '<span></span><b></b>', 'div', true)])), queue = el('tag', '', 'div', true), hint = el('hint', '<span></span>', 'div', true); let talk = [];
const wipe = () => { for (const e of layer.children) e.hidden = true; talk.forEach(q => q.e.remove()); talk = []; layer.querySelectorAll('.pop').forEach(e => e.remove()); $('say').textContent = ''; $('say').className = ''; };
function pop(p, s, bad) { const e = el('pop' + (bad ? ' bad' : ''), ''), w = stage.clientWidth; e.textContent = s; const m = e.offsetWidth / 2 + 6; e.style.left = clamp(p.x, m, w - m) + 'px'; e.style.top = p.y + 'px'; e.onanimationend = () => e.remove(); if (calm) setTimeout(() => e.remove(), 900); }
function shout(s, more) { const e = $('say'); e.textContent = s; e.classList.toggle('long', !s); if (more) { const m = document.createElement('small'); m.textContent = more; e.append(m); } e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); if (calm) setTimeout(() => { if (!s || e.firstChild?.data === s) e.textContent = ''; }, s ? 1800 : 4000); }

const TALK = { angry: ['Itni der?', 'Rehne do didi', 'Bus nikal jayegi!'], run: ['Ruko! Ruko!', 'Meri bus!', 'Aa raha hoon!'], eat: ['Wah ji wah!', 'Kya makhan hai!', 'Ghar jaisa!', 'Mazaa aa gaya'], more: ['Ek chai aur?'], full: ['Bas, pet full'], longer: ['Paanch minute aur!'], come: ['Jaldi didi!', 'Kya milega?', 'Bhook lagi hai'], paid: ['Lo didi', 'Chhutta hai?'] }, ODDS = { eat: 0.4, come: 0.16, paid: 0.15, run: 0.5 };
// Preeto's own face and voice. Each: her mood (0 glad, 1 worried, 2 calling out), what she may say, and how often she says it.
const HERS = { open: [2, ['Aaiye ji, aaiye!', 'Baitho ji, baitho!'], 1], eat: [0, ['Garam garam!', 'Makhan zyada diya hai'], 0.3], paid: [0, ['Shukriya ji!', 'Phir aana ji!'], 0.25], fed: [0, ['Driver khush!'], 0.7], longer: [0, ['Chai ka kamaal!'], 1], inside: [2, ['Andar aa jao ji!'], 0.5], angry: [1, ['Arre, ruko na!', 'Haye, chale gaye'], 0.8], char: [1, ['Haye, jal gaya!'], 1], spill: [1, ['Chai! Chai!'], 1], none: [1, ['Do minute ji!', 'Abhi bana rahi hoon'], 0.8], soon: [2, ['Pehle paise ji!'], 1], fled: [1, ['Oye! Paise!'], 1] }, me = $('me'); let quiet = 0, moody = 0;
function herSay(k) { const [m, lines, odds] = HERS[k] || []; if (!lines) return; const say = quiet <= 0.5 && Math.random() < odds; if (say || quiet <= 0.5 && (m || moody <= 0)) { me.dataset.m = m; moody = 1.6; } if (!say) return; quiet = 2.3; text(me.lastElementChild, lines[Math.floor(Math.random() * lines.length)]); me.classList.remove('hop'); void me.offsetWidth; me.classList.add('hop'); }
const whereIs = c => { const l = Scene.folk.get(c.driver ? 'd' + c.seat : c.id); return l?.[0] && !l[0].gone ? Scene.place('head', l) : c.driver ? Scene.place('seat', c.seat) : c.table >= 0 ? Scene.place('table', c.table) : { x: stage.clientWidth / 2, y: stage.clientHeight * 0.4 }; };
function heard() { // turn what happened in the rules into sights and sounds
  let hall = 0;
  for (const e of G.ev.splice(0)) {
    const c = e.c; Scene.event(e, G); Snd.play(e.k); herSay(e.k); const say = TALK[e.k];
    if (say && c && talk.length < 3 && Math.random() < (ODDS[e.k] ?? 1)) { const t = el('talk'); t.textContent = say[Math.floor(Math.random() * say.length)]; talk.push({ c, t: 1.5, e: t }); }
    if (e.k === 'open') shout('Bees minute!', G.h.buses.length > 1 ? 'Two buses, one kitchen' : `${bus(G.S, G.h.buses[0]).to} bus`); if (e.k === 'soon') shout('Chalo chalo!', 'Take the money, the horn is next'); if (e.k === 'horn') shout('Pom-pom!');
    if (e.k === 'paid') pop(whereIs(c), '+' + inr(e.n)); if (e.k === 'out') hall += e.n; if (e.k === 'fled') pop(whereIs(c), `${inr(c.owes)} ran off`, 1); if (e.k === 'longer') { const r = $('clock').getBoundingClientRect(); pop({ x: r.x + r.width / 2, y: r.bottom + 22 }, 'More time!'); }
    if (e.k === 'char') pop(Scene.place('tawa'), 'Burnt', 1); if (e.k === 'pull' && e.bad) pop(Scene.place('tandoor'), `${e.bad} burnt`, 1); if (e.k === 'spill') pop(Scene.place('chai'), 'Boiling over!', 1);
    if (e.k === 'none') { const b = bubs.find(b => b.c === c && !b.hidden); if (b) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } pop(whereIs(c), `No ${and(Object.keys(e.need).map(k => NAME[k][0]))} ready`, 1); }
    if (e.k === 'over') { gone = 0; hold = 0; }
  }
  if (hall) pop(Scene.place('hall'), '+' + inr(hall));
}

const fits = c => { const n = left(c), k = Object.keys(n); return k.length > 0 && k.every(k => (k === 'dal' ? G.dal : G.pass[k]) >= n[k]); };
function bubble(b, c, run) { // one group's bubble: what they still want, or what they owe
  b.c = c; let sig = '', cls = 'bub' + (c?.driver ? ' driver' : ''); if (!c || c.st === 'walk' || c.st === 'eat' || c.st === 'due' || c.st === 'done' || run && !c.owes) { b.hidden = true; b.sig = ''; return; }
  const n = left(c), keys = Object.keys(n), pay = c.st === 'pay' || c.st === 'run';
  if (pay) { sig = inr(c.owes); cls += c.st === 'run' ? ' run' : ' pay'; } else if (!keys.length) { sig = 'way'; cls += ' way'; } else { sig = keys.map(k => k + n[k] + ((k === 'dal' ? G.dal : G.pass[k]) >= n[k] ? 'y' : 'n')).join(); if (fits(c)) cls += ' ok'; if (c.p < 0.33) cls += ' low'; }
  if (b.sig !== sig) { b.sig = sig; b.innerHTML = pay ? sig : sig === 'way' ? 'Coming' : keys.map(k => `<span${(k === 'dal' ? G.dal : G.pass[k]) >= n[k] ? ' class="has"' : ''}>${n[k]}${ICON[k]}</span>`).join('') + (c.st === 'more' ? '' : '<i></i>'); b.setAttribute('aria-label', (c.driver ? 'Driver: ' : `Table ${c.table + 1}: `) + (pay ? `take ${sig}` : sig === 'way' ? 'food on the way' : c.st === 'more' ? 'one more chai for more time' : 'wants ' + wordsOf(n))); }
  if (b.cls !== cls) { b.className = b.cls = cls; } b.hidden = false; b.style.setProperty('--p', clamp(c.p, 0, 1).toFixed(2)); const at = run ? whereIs(c) : Scene.place(c.driver ? 'seat' : 'table', c.driver ? c.seat : c.table), w = b.offsetWidth / 2 + 4; move(b, clamp(at.x, w, stage.clientWidth - w), run ? at.y - 26 : at.y);
}
function ring(k, p, state, label) { const { b, r } = TOOL[k], at = Scene.place(k), d = Scene.sizeOf(k, r); b.hidden = false; b.style.width = b.style.height = d + 'px'; move(b, at.x, at.y); b.style.setProperty('--p', clamp(p, 0, 1).toFixed(2)); const cls = 'stove' + state; if (b.cls !== cls) b.className = b.cls = cls; if (b.say !== label) { b.say = label; b.setAttribute('aria-label', label); } }
function chip(k, n, x, now) { const e = chips[k], w = stage.clientWidth; e.hidden = false; const s = now || { roti: 'Roti', dal: 'Dal', paratha: 'Paratha', chai: 'Chai' }[k]; text(e.firstChild, s); text(e.lastChild, now ? '' : String(n)); e.className = 'chip' + (now ? ' now' : n ? '' : ' none'); const m = e.offsetWidth / 2 + 3; move(e, clamp(x, m, w - m), 0); }
const heat = (t, ready, ruin) => t < ready ? [t / ready, ''] : t < ruin ? [1 - (t - ready) / (ruin - ready), t > ruin - 1.3 ? ' now bad' : ' now'] : [1, ' now bad'];
function overlay(dt) {
  if (!live()) return; layer.classList.toggle('fly', Scene.near < 0.97); // nothing to tap while the camera is on its way
  const { S, oven, pass } = G, w = G.tawa, c = G.chai, W = stage.clientWidth;
  for (let i = 0; i < 7; i++) bubble(bubs[i], G.table[i]); for (let j = 0; j < 2; j++) bubble(bubs[7 + j], G.drivers[j]); for (let j = 0; j < 7; j++) bubble(bubs[9 + j], G.away[j], 1);
  const hot = Math.max(-1, ...oven.map(a => a ?? -1)), ripe = oven.filter(a => a >= ROTI_T[0]).length, [tp, ts] = hot < 0 ? [0, ''] : heat(hot, ...ROTI_T), [wp, ws] = w ? heat(w.t, ...TAWA_T[w.side]) : [0, ''], [cp, cs] = c ? heat(c.t, ...CHAI_T) : [0, ''];
  if (S.d) ring('tandoor', tp, ts, ripe ? `Tandoor: pull out ${many(ripe, 'roti')}` : 'Tandoor: slap a roti on'); ring('tawa', wp, ws, !w ? `Tawa: put ${G.batch[0]} parathas on` : ws ? w.side ? 'Tawa: take them off' : 'Tawa: flip' : 'Tawa: cooking'); ring('chai', cp, cs, !c ? `Chai: put ${G.batch[1]} on` : cs ? 'Chai: take it off' : 'Chai: on the flame');
  if (S.d) { chip('roti', pass.roti, Scene.place('tandoor').x, ripe && 'Pull'); chip('dal', G.dal, Scene.place('dal').x); } chip('paratha', pass.paratha, Scene.place('tawa').x, ws && (w.side ? 'Take' : 'Flip')); chip('chai', pass.chai, Scene.place('chai').x, cs && 'Lift');
  const wait = G.stand.length; text($('inn').firstChild, `${G.hall.length}/${G.room}`); queue.hidden = !wait || G.t > G.end; if (wait) { text(queue, `${many(wait, 'group')} standing`); const q = Scene.place('table', 6), m = queue.offsetWidth / 2 + 6; move(queue, clamp(Math.max(q.x, W * 0.5), m, W - m), Scene.place('stand').y); }
  for (let i = talk.length - 1; i >= 0; i--) { const q = talk[i], at = whereIs(q.c), m = q.e.offsetWidth / 2 + 5; move(q.e, clamp(at.x, m, W - m), at.y - 6); if ((q.t -= dt) <= 0) { q.e.remove(); talk.splice(i, 1); } }
  const mins = Math.max(0, Math.ceil((G.end - Math.max(0, G.t)) * MIN)), clock = $('clock'), out = G.t > G.end, B = bus(S, G.h.buses[0]); text(clock.children[0], G.t < 0 ? String(Math.ceil(-G.t * MIN)) : out ? '0' : String(mins)); text(clock.children[1], 'min'); text(clock.children[2], G.t < 0 ? `${G.h.buses.length > 1 ? 'Two buses' : B.to + ' bus'} coming` : out ? 'Bus is leaving' : `then ${G.h.buses.length > 1 ? 'they leave' : B.to}`); clock.classList.toggle('hurry', G.t > G.end - 8);
  if (quiet > 0 && (quiet -= dt) <= 0.5) text(me.lastElementChild, ''); if (moody > 0 && (moody -= dt) <= 0) me.dataset.m = 0; text($('cash').firstChild, inr(G.cash)); guide();
}
function guide() { // one hint at a time, for the things you have not done yet
  let at = null, s = '', up = 0; const w = G.tawa, c = G.chai, ripe = w && w.t >= TAWA_T[w.side][0], go = (k, words) => { at = Scene.place(k); up = Scene.sizeOf(k, TOOL[k].r) / 2; s = words; }, on = (b, words) => { at = { x: b.offsetWidth ? b.getBoundingClientRect().x + b.offsetWidth / 2 : 0, y: b.getBoundingClientRect().y }; up = 0; s = words; }, find = f => bubs.find(b => !b.hidden && f(b.c));
  if (!did.tawa) go('tawa', `Tap the tawa to put ${G.batch[0]} parathas on`); else if (!did.chai) go('chai', 'Now tap the pan to start the chai');
  else if (ripe && (!did.flip || !did.take)) go('tawa', w.side ? 'Done. Tap to take them off' : 'Golden? Tap to flip them'); else if (c && c.t >= CHAI_T[0] && !did.pour) go('chai', 'It is rising! Tap to lift it off');
  else if (!did.serve && find(c => c.st === 'wait' && fits(c))) on(find(c => c.st === 'wait' && fits(c)), 'Yellow means you have it all. Tap to send it'); else if (!did.pay && find(c => c.st === 'pay')) on(find(c => c.st === 'pay'), 'They have eaten. Tap to take the money');
  else if (G.S.d && !did.slap) go('tandoor', 'Tap to slap a roti on. Hold to keep going'); else if (!did.pull && G.oven.some(a => a >= ROTI_T[0])) go('tandoor', 'They puffed up. Tap to pull them out'); else if (!did.more && find(c => c.driver && c.st === 'more')) on(find(c => c.driver && c.st === 'more'), 'Another chai for the driver, and he waits longer');
  hint.hidden = !at; if (at) { text(hint.firstChild, s); const m = hint.offsetWidth / 2 + 8, x = clamp(at.x, m, stage.clientWidth - m); hint.style.setProperty('--x', clamp(at.x - x, -m + 24, m - 24) + 'px'); move(hint, x - hint.offsetWidth / 2, at.y - up - hint.offsetHeight - 14); }
}

addEventListener('keydown', e => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !live()) return; const k = e.key.toLowerCase(), t = { a: 'tandoor', s: 'tawa', d: 'chai' }[k]; if (t) act(TOOL[t].go); else if (/^[0-7]$/.test(k)) act(() => { const c = +k ? G.table[k - 1] : G.drivers.find(c => c.st === 'wait' || c.st === 'more'); tap(G, c || +k && G.away.find(c => c.owes)); }); else return; e.preventDefault();
});
addEventListener('keyup', e => { if (e.key.toLowerCase() === 'a') hold = 0; });
$('snd').onclick = () => { Snd.on = !Snd.on; store(KEY + '-sound', Snd.on); $('snd').setAttribute('aria-pressed', Snd.on); if (Snd.out) Snd.out.gain.value = Snd.on ? 0.7 : 0; }; $('snd').setAttribute('aria-pressed', Snd.on);
document.addEventListener('visibilitychange', () => { if (Snd.c) document.hidden ? Snd.c.suspend() : Snd.c.resume(); if (!document.hidden && doc && Date.now() - looked > 120000) { doc = null; cloud(); } }); // another device may have played on

// ---- the painted board: one screen at a time, with its buttons at the bottom
function fit() { const W = stage.clientWidth, H = stage.clientHeight, off = sheet.classList.contains('away'), wide = W >= 860; Scene.fit(W, H, off ? null : { x: 0, y: 0, w: W - (wide ? 440 : 0), h: H - (wide ? 0 : sheet.offsetHeight - 12) }); }
const wire = (b, x) => { b.hidden = !x; if (!x) return; text(b, x[0]); b.disabled = !!x[2]; b.onclick = () => { if (performance.now() - shown < 350) return; Snd.start(); x[1](); }; }; // a second tap by mistake does not press the next screen's button
function show(id, go, alt) { for (const k of ['intro', 'plan', 'done', 'night', 'card']) $(k).hidden = k !== id; wire($('go'), go); wire($('alt'), alt); sheet.classList.toggle('away', !id); stage.classList.toggle('shut', !!id); shown = performance.now(); if (id) { $('body').scrollTop = 0; if (last) $(id).querySelector('h1,h2')?.focus({ preventScroll: true }); } fit(); }
function card(title, words, go, alt) { text($('card').children[0], title); text($('card').children[1], words); show('card', go, alt); Snd.play('card'); }
new ResizeObserver(fit).observe(sheet); addEventListener('resize', fit);

// ---- the morning: what you charge, whom you pay, what you build
const TIPS = { 1: 'Dal cooks all night, so I guessed how much you will need. Change it if you know better.', 2: 'Drivers talk. Feed Baldev well, and the others hear about it by evening.', 3: 'Bunty wins drivers with envelopes. Match him, or cook better than him. Best is both.', 4: 'AC buses don’t stop where there is no clean toilet. I never needed one. Times change.', 5: 'If you are short of money, Lala ji lends. He also remembers.', 6: 'People in cars slow down, look at the mud, and drive on. Give them a floor, and they will stop.', 7: 'When four buses stop in a day, one waiter is not enough. Look at Bhola’s feet.' };
const row = (id, label, note, value, lo, hi) => `<div class="step"><div><b>${label}</b><small>${note}</small></div><button data-do="${id}" data-by="-1" aria-label="${label}: less"${lo ? ' disabled' : ''}>−</button><output>${value}</output><button data-do="${id}" data-by="1" aria-label="${label}: more"${hi ? ' disabled' : ''}>+</button></div>`;
const little = (s, n = 12) => Array.from({ length: n }, (_, i) => `<svg aria-hidden="true"${i < s ? ' class="on"' : ''}><use href="#i-bus"/></svg>`).join('');
const PANEL = {
  menu(s) {
    const o = over(s), name = { chai: 'Chai', paratha: 'Aloo paratha', dal: 'Dal makhani' }; return Object.keys(name).map(k => { const [lo, hi] = span(s, k), v = s.rate[k]; return row(k, name[k], `${inr(costOf(s, k))} to make${k === 'dal' ? `, roti ${inr(roti(s))} each` : ''}`, inr(v), v <= lo, v >= hi); }).join('')
      + row('pot', 'Dal to cook tonight', `${s.pot ? inr(potCost(s)) + ' for ' + many(s.pot, 'plate') : 'No dal today'}. ${s.own ? 'What is left gets thrown away' : 'My guess for today'}`, s.pot, s.pot <= 0, s.pot >= 200)
      + `<p class="note${o > 0.12 ? ' bad' : ''}">${o > 0.3 ? 'Far too dear. Passengers are writing to the depot, and it fines dhabas that cheat them.' : o > 0.12 ? 'Dear. Keep this up and passengers will complain to the depot.' : o > 0.03 ? 'A little dearer than most. Some passengers will grumble.' : o < -0.08 ? 'Cheap. Passengers love it, and more of them will eat.' : 'Fair prices for this road.'}</p>`;
  },
  drivers(s) {
    const g = s.env - s.rival; return row('env', 'In every envelope', `Bunty gives ${inr(s.rival)}. ${g < 0 ? `That is ${inr(-g)} more than you` : g > 100 ? 'More than ₹100 above him buys nothing extra' : g ? `You give ${inr(g)} more` : 'You give the same'}`, inr(s.env), s.env <= 0, s.env >= s.rival + 400) + '<p class="note">Past the white mark, a driver stops here.</p><ul class="men">'
      + s.L.map((l, i) => { const b = bus(s, i), no = b.ac && !s.up.toilet, on = l >= 50 && !no, d = on ? 0 : drift(s, i); return `<li class="${on ? 'on' : ''}"><div><b>${b.who}</b><small>${clockOf(b.at)} to ${b.to}${b.ac ? ', AC' : ''}. ${b.wants}</small></div><div><div class="lean" style="--l:${l.toFixed(0)}"></div><em>${on ? 'Stops here' : no ? 'Needs a toilet' : d > 0.15 ? `Coming round, +${d.toFixed(1)}` : d < -0.15 ? `Drifting off, −${(-d).toFixed(1)}` : 'Not moving'}</em></div></li>`; }).join('') + '</ul>';
  },
  dhaba(s) {
    const B = lender(C); return '<ul class="buy">' + Object.entries(UPS).filter(([k]) => upOpen(s, k)).map(([k, u]) => { const n = s.up[k] || 0, hire = !u.cost, maxed = upFull(s, k), c = upCost(s, k); return `<li><b>${k === 'cots' && s.grow ? 'One more table' : u.name}${u.max && n ? ` (${n} of ${u.max})` : ''}</b>${hire ? `<button data-do="${k}" class="${n ? 'off' : ''}">${n ? 'Let go' : 'Hire'}</button>` : maxed ? '<em>Yours</em>' : `<button data-do="${k}"${C.cash < c ? ' disabled' : ''}>${inr(c)}</button>`}<p>${u.text}${u.each ? ` ${inr(u.each)} a day.` : ''}</p></li>`; }).join('')
      + `<li><b>${B.name} lends at ${B.say}</b><button data-do="lend"${C.owe + B.step > B.max ? ' disabled' : ''}>Take ${big(B.step)}</button><p>${C.owe ? `You owe ${big(C.owe)}.` : 'You owe nothing.'}</p></li>${C.owe ? `<li><b>Pay back</b><button data-do="repay" class="off"${C.cash < Math.min(C.owe, B.step) ? ' disabled' : ''}>${big(Math.min(C.owe, B.step))}</button><p></p></li>` : ''}</ul><p class="note">${away ? 'Saved to your Claude account, so you can carry on from any device.' : local ? 'Saved in this browser.' : 'This browser is not letting the game save. Your dhaba will be lost when you close the page.'}</p><button class="plain" data-do="reset">Start again from day one</button>`;
  },
  grow(s) { // from a bus in a field to a restaurant
    const n = s.grow || 0, c = growCost(s), next = GROW[n + 1], B = lender(C), bank = B.name === 'The bank', short = c - C.cash, more = c && worth({ ...s, grow: n + 1 }) - worth(s), days = Math.ceil(c / more);
    return `<ul class="buy big">${GROW.slice(1).map((g, j) => { const i = j + 1, now = i === n + 1, open = now && growOpen(s); return `<li class="${now ? 'next' : i <= n ? 'has' : ''}"><svg aria-hidden="true"><use href="#i-g${i}"/></svg><b>${g.name}</b>${i <= n ? '<em>Built</em>' : open ? `<button data-do="grow"${short > 0 ? ' disabled' : ''}>${big(c)}</button>` : now ? '<em>After the board</em>' : `<em>${big(growCost({ ...s, grow: j }))}</em>`}${i <= n ? '' : `<div><p>${g.text}</p>${now ? `<p>${g.cars} families a day${g.seats ? `, and room inside for ${many(g.seats, 'group')} at a time` : ''}. The families alone add about ${inr(Math.round(more / 100) * 100)} a day${days < 400 ? `, so it pays for itself within ${many(days, 'day')}` : ''}.</p>` : ''}${open && short > 0 ? `<p>You are ${big(short)} short.</p>${C.owe + B.step > B.max ? '' : `<button data-do="lend" class="off">Borrow ${big(B.step)} from ${bank ? 'the bank' : B.name}</button><p>${bank ? 'It' : 'He'} lends at ${B.say}.${C.owe ? ` You owe ${big(C.owe)} already.` : ''}</p>`}` : ''}</div>`}</li>`; }).join('')}</ul>`
      + (!next ? '<p class="note">Nothing left to build here. People drive out just to look at it.</p>' : !growOpen(s) ? '<p class="note">You can build this once the depot makes you its official halt.</p>' : '');
  },
  road() {
    const next = canOpen(C); return '<ul class="buy">' + PLACES.map((q, p) => { const s = C.at[p]; return `<li><b>${q.name} <span lang="hi">${q.hi}</span></b>${s ? p === C.here ? '<em>You cook here</em>' : `<button data-go="${p}" class="off">Cook here</button>` : p === next && p ? `<button data-open="${p}"${C.cash < q.cost ? ' disabled' : ''}>${big(q.cost)}</button>` : '<em>Later</em>'}<p>${s ? `${many(yours(s), 'bus', 'buses')} of 12. ${s.board ? 'Official halt.' : 'Not official yet.'}${p === C.here ? '' : ' Bhola’s cousins run it.'}` : `${q.text}${p === next && p ? ' Open it now.' : ''}`}</p></li>`; }).join('') + `</ul><p class="note">A place opens when the one before it is an official halt.</p>`;
  },
};
const TABS = { menu: 'Menu', drivers: 'Drivers', dhaba: 'Dhaba', grow: 'Expand', road: 'Road' };
function goalOf(s) {
  const n = yours(s), d = nextLook(s), days = d - s.d, when = days ? `in ${many(days, 'day')}` : 'tonight';
  if (!s.board) return n >= NEED ? `${many(n, 'bus', 'buses')} stop here. Hold on to ${NEED} until the depot counts ${when}, and you become its official halt.` : !s.p && s.d <= LOHRI ? `${many(n, 'bus stops', 'buses stop')} here. Get ${NEED} by Lohri, 13 January, and the depot makes you its official halt. It counts ${when}.` : `${many(n, 'bus stops', 'buses stop')} here. The depot counts ${when} and wants ${NEED}.`;
  const p = canOpen(C); return p ? `Official halt. Next on the road is ${PLACES[p].name}, for ${big(PLACES[p].cost)}.` : C.at.length < PLACES.length ? `Official halt. ${PLACES[C.at.length - 1].name} is still waiting for its board.` : `Official halt. ${sum(C.at.map(yours))} of all 72 buses stop at your dhabas.`;
}
function plan(fresh) {
  const s = S(), B = bookOf(s); if (fresh) { G = null; list = []; turn = 0; gone = 0; wipe(); $('hud').hidden = me.hidden = true; Scene.clear(); save(); if (offerSave()) return; } if (!s.own) s.pot = Math.round(dalFor(s));
  const { list: L, lost } = haltsOf(s), mine = L.filter(h => h.play).length, road = C.at.length > 1 || C.at[0].board, news = s.env < s.rival;
  text($('date'), dayOf(s.d)); text($('purse'), `${big(C.cash)} in hand`); text($('head'), B.head); text($('text'), B.text);
  text($('today'), (L.length ? `Your buses today: ${and(L.filter(h => h.play).map(h => `${h.buses.map(b => bus(s, b).to).join(' with ')} at ${clockOf(h.at)}`))}.` : 'No bus will stop today. Truck drivers still will.') + (L.length > mine ? ` Bhola runs the other ${L.length - mine}.` : '') + (lost.length ? ` ${and(lost.map(i => bus(s, i).short))} will miss the turn in this fog.` : '') + (!B.extra && L.some(h => h.buses.includes(12)) ? ' The toll man is sending a lost bus your way.' : ''));
  $('score').innerHTML = little(yours(s)); $('score').setAttribute('aria-label', `${yours(s)} of 12 buses stop here`); text($('goal'), goalOf(s)); const tip = !s.p && !(s.d === 6 && s.grow) && TIPS[s.d]; $('tip').hidden = !tip; if (tip) text($('tip').lastElementChild, tip);
  if (tab === 'road' && !road) tab = 'menu'; const keep = document.activeElement?.dataset; $('tabs').innerHTML = Object.keys(TABS).filter(k => k !== 'road' || road).map(k => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}"${k === 'drivers' && news && k !== tab || (k === 'road' && canOpen(C) && C.cash >= PLACES[canOpen(C)].cost || k === 'grow' && growOpen(s) && C.cash >= growCost(s)) && k !== tab ? ' class="dot"' : ''}>${TABS[k]}</button>`).join(''); const f = keep && { ...keep }; $('panel').innerHTML = PANEL[tab](s);
  if (f?.do) ($('panel').querySelector(`[data-do="${f.do}"]${f.by ? `[data-by="${f.by}"]` : ''}:enabled`) || $('panel').querySelector(`[data-do="${f.do}"]:enabled`))?.focus({ preventScroll: true }); if (f?.tab) $('tabs').querySelector(`[data-tab="${tab}"]`).focus({ preventScroll: true });
  Scene.set(s); if (fresh) { Scene.sky.goal = B.fog ? 7.4 : 7.8; Scene.zoom(0); show('plan', [L.length ? 'Open the dhaba' : 'Wait for the trucks', () => openUp(0)], s.d > 1 && L.length ? ['Let Bhola run', () => openUp(1)] : null); }
}
$('plan').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const s = S(), k = b.dataset.do, by = +b.dataset.by; Snd.start();
  if (b.dataset.tab) { tab = b.dataset.tab; Snd.play('step'); return plan(); }
  if (b.dataset.go) { C.here = +b.dataset.go; Snd.play('card'); return plan(1); }
  if (b.dataset.open) { if (!openPlace(C)) return; const p = C.here = C.at.length - 1, q = PLACES[p]; save(); Snd.play('board'); Scene.set(S()); Scene.party(); tab = 'menu'; return card(`${q.name} is yours`, `${q.text} You cook here now, and Bhola’s cousins look after the others. Twelve new drivers pass on ${q.road}, and ${yours(S())} of them already want to stop. Everything costs more here, and people expect it to.`, [`Look around`, () => plan(1)]); }
  if (!k) return; if (k === 'reset') { if (!b.dataset.sure) { b.dataset.sure = 1; text(b, 'Sure? Everything you built goes. Tap again to start over.'); return; } const old = { ...did }; C = newGame(); C.did = old; adopt(C); C.here = 0; tab = 'menu'; save(); return begin(); }
  if (k === 'grow') { const c = growCost(s); if (!growOpen(s) || C.cash < c) return; C.cash -= c; s.grow = (s.grow || 0) + 1; save(); Snd.play('build'); Scene.set(s); Grow.up(); if (s.grow > 2) Scene.party(); return card(...OPENED[s.grow], ['Carry on', () => plan(1)]); }
  if (k === 'env') s.env = Math.max(0, Math.round((s.env + by * 25) / 25) * 25); else if (k === 'pot') { s.pot = clamp(s.pot + by * (s.pot + (by < 0 ? -1 : 0) >= 30 ? 5 : 1), 0, 200); s.own = 1; } else if (s.rate[k] !== undefined) s.rate[k] = clamp(s.rate[k] + by * STEP[k], ...span(s, k));
  else if (k === 'lend') { const { step } = lender(C); C.owe += step; C.cash += step; } else if (k === 'repay') { const x = Math.min(C.owe, lender(C).step, C.cash); C.owe -= x; C.cash -= x; }
  else if (!UPS[k].cost) s.up[k] = s.up[k] ? 0 : 1; else { const c = upCost(s, k); if (upFull(s, k) || C.cash < c) return; C.cash -= c; s.up[k] = (s.up[k] || 0) + 1; Scene.zoom(0); }
  Snd.play(UPS[k] || k === 'lend' ? 'buy' : 'step'); plan(); save();
});

const OPENED = [0, ['The yard is pakka', 'No more dust in the dal. Families in cars will start to pull in from today. Nana ji walked across the new bricks twice, to hear his own shoes.'], ['The family hall is open', 'When every table outside is taken, passengers go in and eat there, and the hall’s own cook feeds them. Nana ji sat under the new fan for an hour. In December.'], ['Preeto’s AC Restaurant', 'Glass, cold air and sofas in the yard. The doors open by themselves, and Nana ji has thanked them four times.'], ['Upstairs is open', 'The first booking is a wedding: four hundred people, and they all want the balcony.'], ['Your name is in lights', 'You can read it from Bunty’s, across the road. He has bought curtains. Nana ji looks up at the bus on the roof and says she always wanted to fly.']];

// ---- the day
function openUp(skip) { save(); const s = S(); Scene.set(s); openDay(s); list = haltsOf(s).list; turn = 0; next(skip); }
function next(skip) { // Bhola's halts go by quickly, yours you play
  const s = S(), his = []; let took = 0; while (turn < list.length && (skip || !list[turn].play)) { const h = list[turn++], g = runHalt(s, h, seed(), 1.5); settle(s, g); took += g.cash; his.push(...h.buses.map(b => bus(s, b).to)); }
  if (turn >= list.length) return night(); const h = list[turn++]; G = openHalt(s, h, seed()); gone = 0; wipe(); Scene.open(G); Scene.zoom(1); show('', null, null); $('hud').hidden = me.hidden = false; $('inn').hidden = !G.room; quiet = moody = 0; me.dataset.m = 0; text(me.lastElementChild, ''); Snd.start(); if (his.length) shout('', `Bhola ran ${and(his)} and took ${inr(took)}.`); else if (!s.d && turn === 1) shout('', 'Only chai and paratha today. The tandoor has a crack.');
}
const WHY = { food: ['Fed hot and fast', 'Kept waiting for food'], crowd: ['Happy passengers', 'Passengers complained'], cash: ['Good envelope', 'Bunty pays more'] };
const verdict = (s, a) => { const b = bus(s, a.b), [k, v] = Object.entries(a.bits).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]))[0], up = a.by >= 0; return `<li class="${b.once ? '' : up ? 'good' : 'bad'}"><b>${b.short}</b><span>${WHY[k][v >= 0 ? 0 : 1]}</span>${b.once ? '' : `<i>${up ? '+' : '−'}${Math.abs(a.by).toFixed(1)}</i>`}</li>`; };
function after() { // your bus has gone
  const s = S(), all = settle(s, G), g = G, two = g.h.buses.length > 1, up = list.slice(turn), mine = up.find(h => h.play), rest = up.slice(0, mine ? up.indexOf(mine) : up.length), bits = [`${g.served} of ${many(g.came, 'group')} fed`, g.nfled && `${g.nfled} ran off with ${inr(g.fled)}`, g.burnt && `${g.burnt} burnt`].filter(Boolean); wipe(); $('hud').hidden = me.hidden = true;
  $('done').innerHTML = `<h2 tabindex="-1">${two ? 'Both buses have' : `The ${bus(s, g.h.buses[0]).to} bus has`} gone</h2><p class="net">${inr(g.cash)}<small> taken</small></p><p>${bits.join(', ')}.</p><ul class="says">${all.map(a => verdict(s, a)).join('')}</ul>${all.some(a => !bus(s, a.b).once && s.L[a.b] < 50) ? `<p class="note bad">${and(all.filter(a => s.L[a.b] < 50).map(a => bus(s, a.b).short))} may not stop tomorrow.</p>` : ''}${rest.length ? `<p class="note">Bhola runs ${and(rest.map(h => and(h.buses.map(b => bus(s, b).to))))}${mine ? ' before your next one' : ' for you'}.</p>` : ''}`;
  show('done', mine ? [`Next: ${and(mine.buses.map(b => bus(s, b).to))}, ${clockOf(mine.at)}`, () => next(0)] : ['Shut for the night', () => next(0)]);
}

// ---- the night: the depot, then the hisaab
function nana(A, L, s) { // he always picks the biggest mistake
  const missed = L.came - L.served, any = a => a[L.d % a.length], q = [
    [L.raid ? 1e6 : 0, 'The depot’s man read me eleven complaints, all about your prices. I have never been so quiet.'], [L.thrown > 4 ? L.thrown * costOf(s, 'dal') * 1.5 : 0, `${L.thrown} plates of dal went to the dogs tonight. They send their thanks.`], [L.gone.length * 500, 'A driver left us today. In my time I would have gone and sat in front of his bus.'], [L.joined.length * 380, any(['A new bus at our gate tomorrow. I have already washed my good kurta.', 'They are coming over from Bunty’s side. Don’t look too happy. Bunty is watching.'])],
    [L.fled * 1.3, any([`${inr(L.fled)} ran off on the bus. In the last few minutes, take money first and cook later.`, `Somebody is having a nice trip on our ${inr(L.fled)}. When they shout chalo, collect.`])], [missed > 3 ? missed * 60 : 0, any([`${missed} groups got back on hungry. Put the chai on before the bus comes, not after.`, `${missed} groups looked at the pan, then at the bus, and chose the bus.`, `${missed} groups went hungry. A charpai more, a waiter more, or faster hands.`])],
    [L.net < 0 ? -L.net : 0, any(['We lost money today. I also drove in reverse sometimes. It is still driving.', 'Less in the box than this morning. It happens. Not every day, please.', 'Today we paid people to eat here. Tomorrow let them pay us.'])],
  ].sort((a, b) => b[0] - a[0])[0]; return q[0] > 250 ? q[1] : ['A good day. The bus likes you. She never liked Bunty.', 'Preeto, your chai is almost mine now. Almost.', 'I counted the money twice, because I enjoyed it the first time.', 'Thirty years I drove past dhabas like this. I would have stopped here.', 'Eat something yourself, puttar. A thin cook worries people.'][L.d % 5];
}
function night() {
  const s = S(), B = bookOf(s), A = closeAll(C, seed()), L = A.here, boards = A.all.filter(l => l.board); G = null; list = []; turn = 0; wipe(); $('hud').hidden = me.hidden = true; save(); Scene.clear(); Scene.sky.goal = 22.4; Scene.zoom(0);
  const accounts = () => hisaab(A, L, s);
  if (boards.length) { Snd.play('board'); Scene.party(); const names = and(boards.map(l => PLACES[l.p].name)), p = canOpen(C); card(`${names}: official halt`, `${B.lohri ? 'Lohri night. ' : ''}The depot counted ${boards.length > 1 ? 'the buses' : many(boards[0].look, 'bus', 'buses')} and brought the board itself. Drivers will stop drifting off so easily, and a bank will lend to you now.${p ? ` The road is open too: ${PLACES[p].name} is next, for ${big(PLACES[p].cost)}.` : C.at.length === PLACES.length && C.at.every(s => s.board) ? ' All six are official. Nana ji has stopped pretending he is not crying.' : ''}`, ['See tonight’s hisaab', accounts]); Snd.play('board'); }
  else if (L.look !== undefined) card(`The depot counted ${many(L.look, 'bus', 'buses')}`, `${B.lohri ? 'The Lohri fire is burning, but the board goes to someone with' : 'It wants'} ${NEED}. It comes back on Sunday, and nothing you have built goes away.`, ['See tonight’s hisaab', accounts]); else accounts();
}
function hisaab(A, L, s) {
  const names = l => and(l.map(i => bus(s, i).short)), rows = [['Food sold', L.take], ['Truck drivers, between buses', L.trucks], L.cars && [many(L.cars, 'family', 'families') + ' in cars', L.fare], L.tips && ['Tips', L.tips], L.made && ['Ingredients', -L.made], L.dal && ['Dal', -L.dal], L.free && ['Free meals for drivers', -L.free], L.env && ['Envelopes', -L.env], ['Staff', -L.staff], ['Land, light and running costs', -L.land], L.raid && ['Fine from the depot', -L.raid], ...A.all.filter(l => l !== L).map(l => [PLACES[l.p].name, l.net]), A.interest && ['Interest', -A.interest]].filter(Boolean);
  const news = [L.joined.length && ['', `${names(L.joined)} will stop here from tomorrow.`], L.gone.length && ['bad', `${names(L.gone)} went back to Bunty.`], A.lent && ['bad', `You ran short, so ${lender(C).name} put in ${inr(A.lent)}. You owe ${big(C.owe)}.`], ...A.sold.map(([k, v]) => ['bad', `Nobody would lend, so you sold ${k === 'cots' ? s.grow ? 'a table' : 'a charpai' : UPS[k].name.toLowerCase()} for ${inr(v)}.`]), A.gift && ['', `Nana ji put ${inr(A.gift)} of his pension in the cash box and said nothing.`]].filter(Boolean), said = L.halts.flatMap(h => h.all);
  $('night').innerHTML = `<h2 tabindex="-1">${WEEK[dateOf(L.d).w]}’s hisaab</h2><p class="net${A.net < 0 ? ' bad' : ''}">${inr(A.net)}<small> ${A.net < 0 ? 'lost' : 'made'}</small></p>${news.length ? `<ul class="news">${news.map(([c, t]) => `<li class="${c}">${t}</li>`).join('')}</ul>` : ''}<blockquote><svg aria-hidden="true"><use href="#i-nana"/></svg><p></p></blockquote><ul class="sum" style="margin-top:12px">${rows.map(([t, n]) => `<li><span>${t}</span><b>${inr(n)}</b></li>`).join('')}</ul>${said.length ? `<h3 style="margin-top:14px">What the drivers said</h3><ul class="says" style="margin-top:4px">${said.map(a => verdict(s, a)).join('')}</ul>` : ''}`;
  $('night').querySelector('blockquote p').textContent = nana(A, L, s); show('night', [`Plan ${WEEK[dateOf(C.d).w]}`, () => plan(1)]);
}

// ---- go
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  if (live()) { if (did.tawa && did.chai || G.t > -LEAD) { if (hold && (hold -= dt) <= 0) { tandoor(G, 'slap'); hold = 0.13; } step(G, dt); } heard(); } // the first bus waits until both pans are on
  else if (G) { G.t += dt; if (gone >= 0 && (gone += dt) > 2.4) { gone = -1; after(); } } // the bus pulls out before the board comes up
  Scene.frame(G, dt); overlay(dt); Snd.bed();
}
function begin() { const s = S(), old = C.d > 0; Scene.set(s); Scene.zoom(0, 1); wipe(); show('intro', old ? [`Carry on: ${dayOf(C.d)}`, () => plan(1)] : ['Light the stove', () => openUp(0)]); }
Scene.jump(7.8); begin(); cloud(); requestAnimationFrame(loop);
}
