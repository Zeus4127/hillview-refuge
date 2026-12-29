#!/usr/bin/env node
/* Gate privacy test. Fails if a property gate, exact outline, old aerial, GPS metadata,
   decimal road distance, or old wording comes back anywhere in the published site.
   Run:  node tests/gate-privacy.test.js [folder]      (Node 22.15 or newer, no packages needed)
   It reads plain text, \x-escaped strings, encoded strings and the packed game files.
   It never lists a gate position: do not add one here, this file is public too. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
if (!zlib.zstdDecompressSync) { console.error('Needs Node 22.15 or newer to read the packed game files.'); process.exit(2); }

const problems = {}; let checks = 0;
const fail = (rule, where) => { (problems[rule] = problems[rule] || []).push(where); };
const check = (ok, rule, where) => { checks++; if (!ok) fail(rule, where); };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const has = f => fs.existsSync(path.join(ROOT, f));
const sha = b => crypto.createHash('sha256').update(b).digest('hex');

/* ---- every published file ---- */
const all = [];
(function list(d) {
  for (const n of fs.readdirSync(path.join(ROOT, d))) {
    if (['.git', 'node_modules', 'tests'].includes(n)) continue;
    const p = d ? d + '/' + n : n;
    if (fs.statSync(path.join(ROOT, p)).isDirectory()) list(p); else all.push(p);
  }
})('');

/* ---- 1. wording ---- */
// "gate" as a word or as part of a name: main gate, gate_camp, GateToCamp, .gate, gates
const GATE = /(?<![A-Za-z])[Gg][Aa][Tt][Ee][Ss]?(?![a-z])|(?<=[a-z_])Gates?(?![a-z])/g;
// Harmless uses. Each one says nothing about where a property gate is.
const OK = [
  /farm gates/gi,                                                  // shops
  /farm stall at the gate/gi,                                      // a cafe near Goomburra
  /gate details (?:come with|are (?:provided|shared|sent) privately)/gi,
  /the gate code arrive before your stay/gi,
  /(?:zero|no) private gate codes/gi, /zero gate (?:codes|pins)/gi, // code comments
  /colour gate/gi,                                                 // a design note in a style sheet
  /r\.id==='gate'|idbDel\('walks','gate'\)/g                       // carries an old saved tick across
];
const scrub = s => OK.reduce((t, r) => t.replace(r, ' '), s);
const hits = s => { const t = scrub(s), out = []; let m; GATE.lastIndex = 0; while ((m = GATE.exec(t))) out.push(t.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, ' ')); return out; };
const say = (f, view, s) => { checks++; const h = hits(s); if (h.length) fail('gate wording', f + ' (' + view + '): ' + h.length + ' found'); };

const OLD_WORDING = [
  [/\bon the main track\b/i, 'old Walk 4 wording ("on the main track")'],
  [/\boff the main track\b/i, 'old track wording ("off the main track")'],
  [/\bthe main northern track\b/i, 'old track wording ("the main northern track")'],
  [/from the south fence to the north-east corner/i, 'old fence/corner wording'],
  [/traced from the property's site plan/i, 'old site plan wording'],
  [/from the 2007 site plan/i, 'old site plan wording'],
  [/\bthe low corner\b/i, 'old corner wording'],
  [/the dam in the top corner/i, 'old corner wording'],
  [/saved on this phone/i, 'old wording ("saved on this phone")'],
  [/(?<![\d.])23 km\b/i, 'old track total ("23 km", now 22 km)']
];

const unesc = s => s.replace(/\\x([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
const swap = s => s.replace(/[a-z]/gi, c => c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase());
function encoded(s) { // short base64 strings, normal and swapped-case alphabets
  const out = [];
  for (const m of s.matchAll(/(['"`])([A-Za-z0-9+\/]{5,4000}={0,2})\1/g)) for (const c of [m[2], swap(m[2])]) {
    const b = Buffer.from(c, 'base64').toString('utf8');
    if (/^[\x09\x0a\x20-\x7e\u00a0-\u2fff\u{1f000}-\u{1ffff}]+$/u.test(b)) out.push(b);
  }
  return out;
}
const TEXT = /\.(html?|js|mjs|json|css|ics|webmanifest|txt|md|xml|svg|geojson|gpx|kml|csv|vtt)$/i;
for (const f of all.filter(f => TEXT.test(f))) {
  const raw = read(f);
  if (/\/lib\/three|index\.wasm/.test(f)) continue;
  const noData = raw.replace(/data:[\w\/+.-]+;base64,[A-Za-z0-9+\/=]+/g, 'data:');
  const plain = unesc(noData);
  say(f, 'text', plain);
  const dec = encoded(noData);
  const enc = dec.filter(s => hits(s).length); checks++;
  if (enc.length) fail('gate wording', f + ' (encoded strings): ' + enc.length + ' found');
  const combined = plain + '\n' + dec.join('\n');
  for (const [re, label] of OLD_WORDING) check(!re.test(combined), label, f);
}
if (has('nearby.html')) check(!/content="163 /.test(read('nearby.html')), 'old nearby count ("163", now 161)', 'nearby.html');
if (has('game-classic/index.html')) {
  const gc = unesc(read('game-classic/index.html'));
  const gcDec = encoded(gc.replace(/data:[\w\/+.-]+;base64,[A-Za-z0-9+\/=]+/g, 'data:')).join('\n');
  check(!/Emu Swamp Creek/i.test(gc + '\n' + gcDec), 'old corner place label in classic game', 'game-classic/index.html');
}

/* ---- 2. packed game ---- */
const isReal = v => typeof v === 'number' && Math.abs(v * 100 - Math.round(v * 100)) > 1e-6 && ((v > 112 && v < 154) || (v > -44 && v < -10));
const REAL = /(?<![\d.])(?:1[1-4]\d|15[0-3])\.\d{3,}|-(?:[1-3]\d|4[0-3])\.\d{4,}/;
const GODOT_OUTLINE = [[0.143171, -0.16961], [0.157201, -0.16561], [0.15194, -0.20161], [0.138787, -0.20061]];
const CHECKED_PCK = {
  aerial: '3f9e6f78a561a3a386cd17c3a4334c847a86da7f6b374b54d8b19b48ff51df19',
  'data/geo.json': 'c7df6c901ff5afff52925c1ebb0daf38b0eb4c8b82772b047656a09b5189cebe'
};
function packFiles(p) {
  const base = Number(p.readBigUInt64LE(24)); let o = p.readUInt32LE(4) >= 3 ? Number(p.readBigUInt64LE(32)) : 96;
  const n = p.readUInt32LE(o), out = []; o += 4;
  for (let i = 0; i < n; i++) {
    const l = p.readUInt32LE(o); o += 4; const name = p.toString('utf8', o, o + l).replace(/\0+$/, ''); o += l;
    const at = Number(p.readBigUInt64LE(o)) + base, size = Number(p.readBigUInt64LE(o + 8)); out.push({ name, data: p.subarray(at, at + size), md5: p.toString('hex', o + 16, o + 32) }); o += 36;
  }
  return out;
}
function script(b) {
  const d = b.readUInt32LE(8) ? zlib.zstdDecompressSync(b.subarray(12)) : b.subarray(12), names = [], values = []; let q = 16;
  for (let k = d.readUInt32LE(0); k > 0; k--) { let s = ''; const L = d.readUInt32LE(q); q += 4; for (let c = 0; c < L; c++, q += 4) s += String.fromCodePoint((d.readUInt32LE(q) ^ 0xb6b6b6b6) >>> 0); names.push(s); }
  for (let k = d.readUInt32LE(4); k > 0; k--) {
    const h = d.readUInt32LE(q), ty = h & 255, wide = (h & 0x10000) !== 0; q += 4;
    if (ty === 0) values.push(null);
    else if (ty === 1) { values.push(!!d.readUInt32LE(q)); q += 4; }
    else if (ty === 2) { values.push(wide ? Number(d.readBigInt64LE(q)) : d.readInt32LE(q)); q += wide ? 8 : 4; }
    else if (ty === 3) { values.push(wide ? d.readDoubleLE(q) : d.readFloatLE(q)); q += wide ? 8 : 4; }
    else if (ty === 4 || ty === 21) { const L = d.readUInt32LE(q); q += 4; values.push(d.toString('utf8', q, q + L)); q += (L + 3) & ~3; }
    else throw Error('unknown value type ' + ty);
  }
  return { names, values };
}
const trailsToCheck = [];
for (const f of all.filter(f => /\.pck$/.test(f))) {
  const buf = fs.readFileSync(path.join(ROOT, f)), fl = packFiles(buf);
  check(fl.length >= 10, 'packed game unreadable', f);
  say(f, 'raw bytes', (buf.toString('latin1').match(/[ -~]{6,}/g) || []).filter(s => /gate/i.test(s) && !/gdextension/.test(s)).filter(s => /[a-z]{3}.*gate|"gate|gate[ _"]/i.test(s)).join('\n'));
  for (const x of fl) {
    if (/\.gdc$/.test(x.name)) {
      const s = script(x.data);
      say(f + ':' + x.name, 'script', s.names.concat(s.values.filter(v => typeof v === 'string')).join(' ; '));
      check(!s.values.some(v => typeof v === 'string' && /\bthe \w+ corner\b/i.test(v)), 'label names a property corner', f + ':' + x.name);
      check(!s.values.some(v => typeof v === 'string' && /Emu Swamp Creek/i.test(v)), 'old corner place label in big game', f + ':' + x.name);
      check(!s.values.some(v => isReal(v) || (typeof v === 'string' && REAL.test(v))), 'real map position in packed game', f + ':' + x.name);
    } else if (/\.(json|csv|md|txt|cfg)$/.test(x.name)) {
      say(f + ':' + x.name, 'text', x.data.toString('utf8'));
    }
    if (/\.(json|gdc|md)$/.test(x.name)) check(crypto.createHash('md5').update(x.data).digest('hex') === x.md5, 'packed game checksum', x.name);
    if (x.name === 'data/geo.json') {
      check(sha(x.data) === CHECKED_PCK['data/geo.json'], 'big game track lines are not the checked ones', f + ':' + x.name);
      const g = JSON.parse(x.data.toString('utf8').replace(/\0+$/, ''));
      for (const t of g.trails) trailsToCheck.push([f + ':' + x.name, t]);
    }
  }
  const w = fl.find(x => x.name === 'scripts/world.gdc');
  if (w) {
    const wv = script(w.data).values, first = wv.findIndex((v, i) => v > 0.1 && v < 0.2 && wv[i + 1] < -0.15 && wv[i + 1] > -0.25);
    check(first >= 0 && JSON.stringify(wv.slice(first, first + 8)) === JSON.stringify(GODOT_OUTLINE.flat()), 'big game outline is not the rounded one', f + ':scripts/world.gdc');
  }
  const air = fl.filter(x => /aerial/i.test(x.name) && /\.(ctex|jpe?g|png|webp)$/.test(x.name));
  check(air.length > 0 && air.every(x => sha(x.data) === CHECKED_PCK.aerial), 'big game air photo is not the checked one', f + ':' + air.map(x => x.name).join(', '));
}

/* ---- 3. pictures, EXIF/GPS and rounded outlines ---- */
// The scanned site plan marked every gate and printed exact corner positions.
const BANNED = new Set(['6be05a2e08dd5d016f1b579aabf3cd0ee7d1b543f515e365d8f9503dcf6fb727']);
// Checked aerials, 3D poster, and floating island cutout: edges, entry track end and road junction removed.
// If you edit one of these pictures, inspect it for natural bush and no gate/edge clues, then update its hash here.
const CHECKED_IMAGES = {
  'map/walks-hd.jpg': '4f0fdea1af2290b5a12281732d458d64566921313052fa1efd33e3ef5386a018',
  'map/poster.jpg': '245532e91888706230c3de207ee03ee1a9b19b53a73e651fe86f48c22d754915',
  'earth/media/hillview-island.webp': '71b756962f974acb9c7d2d89989bfae6cc18c3a7e64270a19146e84fb3e11d93',
  'map3d/aerial-hd.jpg': 'f684c3c74c5a81eb384b5566975776cc95969874faeb1141b35c8a0fabf2f546',
  'map3d/aerial-camp.jpg': '28b48ed8f99b31c5955f71c09d5da901148abdf909580a0afc0388c7b48cff58',
  'map3d/aerial50/aer_r0_c0.jpg': '876b7f987e353569c55e461d794671bc0b578488d49638c8d2b9751103612cd9',
  'map3d/aerial50/aer_r0_c1.jpg': 'fe74cbcfd588d5e2495bee2b03fd0026cf9909c07d096a7586dbecb72074c1f2',
  'map3d/aerial50/aer_r1_c0.jpg': 'b40b636f67764663b8864e348fd67fc63269b307e4308460238a03258a66f0c8',
  'map3d/aerial50/aer_r1_c1.jpg': 'fef9f1605c4e161e61946aa7200acecd369b766ad182106e505750918f74cb28',
  'map3d/aerial50/aer_r2_c0.jpg': '64f413d196f1feddf6d77ad48636c1952447e55f9e0a85b6c1617554d49ae752',
  'map3d/aerial50/aer_r2_c1.jpg': '2b27ef807c69180e9b6fb579e17ba39b8715185acdbd84b34192dcb211257e2c'
};
const CHECKED_EMBED = '1694a97ef5a31a57c36c79505d9057cb07556906f7e8c8fba3c3ac94e4011482';
const ROUNDED_BOUNDARY = [[0.175, -0.128], [0.191, -0.124], [0.185, -0.16], [0.17, -0.159]];

function hasPhotoMeta(b) {
  const s = b.toString('latin1');
  if (/Exif\0\0|eXIf|GPSLatitude|exif:GPS/.test(s)) return true;
  const x = b.indexOf('Exif\0\0'); if (x < 0) return false;
  const st = x + 6, le = b.toString('latin1', st, st + 2) === 'II';
  const u16 = o => le ? b.readUInt16LE(o) : b.readUInt16BE(o), u32 = o => le ? b.readUInt32LE(o) : b.readUInt32BE(o);
  try { const o = st + u32(st + 4); for (let i = 0, c = u16(o); i < c; i++) if (u16(o + 2 + i * 12) === 0x8825) return true; } catch (_) {}
  return false;
}
for (const f of all) {
  if (/\.(jpe?g|png|webp|gif|pdf)$/i.test(f)) {
    const b = fs.readFileSync(path.join(ROOT, f));
    check(!BANNED.has(sha(b)), 'site plan picture', f);
    check(!hasPhotoMeta(b), 'photo carries camera or GPS details', f);
  }
  if (/\.(html|js|css)$/.test(f)) for (const m of read(f).matchAll(/data:image\/[\w+.-]+;base64,([A-Za-z0-9+\/=]+)/g)) {
    const b = Buffer.from(m[1], 'base64');
    check(!BANNED.has(sha(b)), 'site plan picture', f + ' (built in)');
    check(!hasPhotoMeta(b), 'photo carries camera or GPS details', f + ' (built in)');
  }
}
for (const [f, want] of Object.entries(CHECKED_IMAGES)) {
  check(has(f) && sha(fs.readFileSync(path.join(ROOT, f))) === want, 'aerial or 3D image is not the checked one', f);
}
for (const f of ['map/data.png', 'map/texture.jpg', 'map/meta.json']) check(!has(f), 'old map layer that draws tracks up to the gates', f);

const grab = (s, n) => { const m = s.match(new RegExp(n + '=(\\[\\[[^;]*?\\]\\])')); return m ? Function('return ' + m[1])() : null; };
for (const f of ['map3d/index.html', 'game-classic/index.html']) {
  if (!has(f)) continue;
  const s = read(f);
  const emb = [...s.matchAll(/data:image\/jpeg;base64,([A-Za-z0-9+\/=]{200000,})/g)];
  check(emb.length === 1 && sha(Buffer.from(emb[0][1], 'base64')) === CHECKED_EMBED, 'built-in aerial image is not the checked one', f);
  const bnd = grab(s, 'BOUNDARY');
  check(!!bnd && JSON.stringify(bnd) === JSON.stringify(ROUNDED_BOUNDARY), 'outline is not the rounded one', f);
  if (f === 'map3d/index.html') {
    check(!/id="l-plan"/.test(s), 'site plan button', f);
    check(!/\bPLAN_PX\b|\bplanToLonLat\b/.test(s), 'exact site-plan outline still in 3D map', f);
  }
}

/* ---- 4. road distances (whole km, nearest "under 5 km") ---- */
if (has('data/nearby.js')) {
  const win = {}; Function('window', read('data/nearby.js'))(win);
  const list = win.HV_NEARBY || [];
  check(list.length === 161, 'nearby list count changed', 'data/nearby.js: ' + list.length);
  for (const x of list) check(typeof x.km === 'number' && Number.isInteger(x.km), 'decimal road distance', 'data/nearby.js: ' + x.n);
}
if (has('data/qa.js')) check(!/\b2\.4 km\b|\bclosest at about \d/i.test(read('data/qa.js')), 'decimal road distance', 'data/qa.js');
if (has('hv-pages.js')) {
  const hp = read('hv-pages.js');
  check(!/\d+\.\d+(?:&ndash;|[-–])?\d*\.?\d*\s*km/i.test(hp), 'decimal road distance', 'hv-pages.js');
  check(!/\b2\.4&ndash;|\b12\.5&ndash;|\b23\.9&ndash;|70\.3 km/i.test(hp), 'decimal road distance', 'hv-pages.js');
}

/* ---- 5. walks and track lines ---- */
const PAGES = ['index', 'stay', 'book', 'walks', 'wildlife', 'nearby', 'about'].map(p => p + '.html').filter(has);
const NEUTRAL = new Set(['camp', 'the northern track', 'the junction where the Summit Track meets the northern tracks']);
for (const f of PAGES) {
  const t = read(f), a = t.indexOf("{'walks':["), b = t.indexOf(';!(function(){', a);
  check(a >= 0 && b >= 0, 'walks data not found', f);
  if (a < 0 || b < 0) continue;
  check(!/\['km'\]\[(?:_0x\w+\(0x[0-9a-f]+\)|'toFixed')\]\(0x1\)/.test(t), 'page formats road distances to 0.1 km', f);
  check(t.includes("'km':22.3") && !t.includes("'km':23.1"), 'walks total km not updated from 23.1 to 22.3', f);
  const o = Function('return ' + t.slice(a, b).replace(/_0x[0-9a-f]+\((0x[0-9a-f]+)\)/g, '"#$1"'))();
  const strings = runStrings(t); const dec = v => typeof v === 'string' && v[0] === '#' && v.startsWith('#0x') ? strings(parseInt(v.slice(1), 16)) : v;
  for (const k of Object.keys(o)) if (/gate|entr|drive/i.test(k)) fail('gate positions in the walks data', f + ': "' + k + '"');
  for (const w of o.walks) {
    const start = dec(w.start);
    check(NEUTRAL.has(start), 'walk does not start at a neutral place', f + ': ' + dec(w.name) + ' (' + start + ')');
  }
}
function runStrings(t) { // run only the page's own string table, nothing else
  const m = t.match(/<script>(\(function\(_0x\w+,_0x\w+\)\{[\s\S]*?\}\((\w+),0x[0-9a-f]+\)),/), s = t.slice(m.index);
  const fn = n => { const i = s.indexOf('function ' + n + '('); let d = 0, j = s.indexOf('{', i), qt = ''; for (; j < s.length; j++) { const c = s[j]; if (qt) { if (c === '\\') j++; else if (c === qt) qt = ''; } else if (c === "'" || c === '"') qt = c; else if (c === '{') d++; else if (c === '}' && --d === 0) break; } return s.slice(i, j + 1); };
  const get = m[1].match(/=(a0_0x\w+),/)[1];
  return Function(fn(m[2]) + ';' + fn(get) + ';' + m[1] + ');return ' + get)();
}
if (has('data/trails.json')) {
  const tj = JSON.parse(read('data/trails.json'));
  for (const t of tj.trails) {
    check(!/creek, climbing|walk in from/i.test(t.desc), 'walk described from the entrance', 'data/trails.json: ' + t.name);
    if (t.line) check(t.line[0].join() === tj.trails[0].line[0].join(), 'walk does not start at camp', 'data/trails.json: ' + t.id);
  }
  const lw = tj.trails.find(t => t.id === 'lower');
  check(!!lw && lw.km === 2 && lw.mins === 35, 'Walk 4 stats mismatch in trails.json', 'data/trails.json: lower');
}
if (has('game-classic/index.html')) {
  const s = read('game-classic/index.html').match(/GEO=\{'trails':(\[[\s\S]*?\]\]\}\])/);
  check(!!s, 'trails not found', 'game-classic/index.html');
  if (s) {
    const T = Function('return ' + s[1].replace(/_0x[0-9a-f]+\(0x[0-9a-f]+\)/g, '""'))();
    for (const t of T) trailsToCheck.push(['game-classic/index.html', t]);
  }
}
const camp = {};
for (const [f, t] of trailsToCheck) {
  camp[f] = camp[f] || t.line[0].join();
  check(t.line[0].join() === camp[f], 'walk does not start at camp', f + ': track ' + (t.name || t.id || ''));
}

/* ---- 6. saved offline copies ---- */
if (has('sw.js')) {
  const s = read('sw.js'), name = (s.match(/CACHE="([^"]+)"/) || [])[1];
  check(!!name && !/^hillview-(v1[0-5]|v\d(?!\d))/.test(name), 'offline copy still uses an old name', String(name));
  check(!has('hv-bush-pack.js') || read('hv-bush-pack.js').includes("CACHE_NAME='" + name + "'"), 'offline names differ', 'sw.js / hv-bush-pack.js');
  check(/keys\.filter\([^)]*startsWith\("hillview-"\)&&k!==CACHE\)\.map\(k=>caches\.delete\(k\)\)/.test(s), 'old offline copies are not deleted', 'sw.js');
  check(/addAll\(CORE_FILES\.map\(u=>new Request\(u,\{cache:"reload"\}\)\)\)/.test(s), 'install may reuse stale files', 'sw.js');
  for (const m of s.matchAll(/"\.\/([^"]+)"/g)) check(has(m[1]), 'offline list names a missing file', m[1]);
}

/* ---- result ---- */
const rules = Object.keys(problems);
if (!rules.length) { console.log('PASS  gate privacy: ' + checks + ' checks over ' + all.length + ' files'); process.exit(0); }
console.log('FAIL  gate privacy in ' + ROOT);
for (const r of rules) { console.log('\n  ' + r + ' (' + problems[r].length + ')'); problems[r].slice(0, 12).forEach(x => console.log('    - ' + x)); if (problems[r].length > 12) console.log('    ... ' + (problems[r].length - 12) + ' more'); }
process.exit(1);
