#!/usr/bin/env node
/* Gate privacy test. Fails if a property gate comes back anywhere in the published site.
   Run:  node tests/gate-privacy.test.js [folder]      (Node 22.15 or newer, no packages needed)
   It reads plain text, \x-escaped strings, encoded strings and the packed game files.
   It never lists a gate position: do not add one here, this file is public too. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
if (!zlib.zstdDecompressSync) { console.error('Needs Node 22.15 or newer to read the packed game files.'); process.exit(2); }

const problems = {}; let checks = 0;
const fail = (rule, where) => { (problems[rule] = problems[rule] || []).push(where); };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const has = f => fs.existsSync(path.join(ROOT, f));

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
  say(f, 'text', unesc(noData));
  const enc = encoded(noData).filter(s => hits(s).length); checks++;
  if (enc.length) fail('gate wording', f + ' (encoded strings): ' + enc.length + ' found');
}

/* ---- 2. packed game ---- */
function packFiles(p) {
  const base = Number(p.readBigUInt64LE(24)); let o = p.readUInt32LE(4) >= 3 ? Number(p.readBigUInt64LE(32)) : 96;
  const n = p.readUInt32LE(o), out = []; o += 4;
  for (let i = 0; i < n; i++) {
    const l = p.readUInt32LE(o); o += 4; const name = p.toString('utf8', o, o + l).replace(/\0+$/, ''); o += l;
    const at = Number(p.readBigUInt64LE(o)) + base, size = Number(p.readBigUInt64LE(o + 8)); out.push({ name, data: p.subarray(at, at + size), md5: p.toString('hex', o + 16, o + 32) }); o += 36;
  }
  return out;
}
function scriptText(b) { // compiled Godot script -> names and strings
  const d = b.readUInt32LE(8) ? zlib.zstdDecompressSync(b.subarray(12)) : b.subarray(12); let q = 16; const ids = [];
  for (let k = d.readUInt32LE(0); k > 0; k--) { let s = ''; const L = d.readUInt32LE(q); q += 4; for (let c = 0; c < L; c++, q += 4) s += String.fromCodePoint((d.readUInt32LE(q) ^ 0xb6b6b6b6) >>> 0); ids.push(s); }
  return ids.join(' ; ') + ' ; ' + d.subarray(q).toString('latin1').replace(/[^\x20-\x7e]+/g, ' ; ');
}
const trailsToCheck = [];
for (const f of all.filter(f => /\.pck$/.test(f))) {
  const buf = fs.readFileSync(path.join(ROOT, f)), fl = packFiles(buf); checks++;
  if (fl.length < 10) fail('packed game unreadable', f);
  // nothing left over in the raw bytes either
  say(f, 'raw bytes', (buf.toString('latin1').match(/[ -~]{6,}/g) || []).filter(s => /gate/i.test(s) && !/gdextension/.test(s)).filter(s => /[a-z]{3}.*gate|"gate|gate[ _"]/i.test(s)).join('\n'));
  for (const x of fl) {
    if (/\.gdc$/.test(x.name)) say(f + ':' + x.name, 'script', scriptText(x.data));
    else if (/\.(json|csv|md|txt|cfg)$/.test(x.name)) say(f + ':' + x.name, 'text', x.data.toString('utf8'));
    if (/\.(json|gdc|md)$/.test(x.name)) { checks++; if (crypto.createHash('md5').update(x.data).digest('hex') !== x.md5) fail('packed game checksum', x.name); }
    if (x.name === 'data/geo.json') { const g = JSON.parse(x.data.toString('utf8').replace(/\0+$/, '')); for (const t of g.trails) trailsToCheck.push([f + ':' + x.name, t]); }
  }
}

/* ---- 3. pictures ---- */
// The scanned site plan marked every gate and printed exact corner positions.
const BANNED = new Set(['6be05a2e08dd5d016f1b579aabf3cd0ee7d1b543f515e365d8f9503dcf6fb727']);
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
for (const f of all) {
  if (/\.(jpe?g|png|webp|gif|pdf)$/i.test(f)) { checks++; const b = fs.readFileSync(path.join(ROOT, f)); if (BANNED.has(sha(b))) fail('site plan picture', f); if (gps(b)) fail('GPS inside a photo', f); }
  if (/\.(html|js|css)$/.test(f)) for (const m of read(f).matchAll(/data:image\/[\w+.-]+;base64,([A-Za-z0-9+\/=]+)/g)) { checks++; if (BANNED.has(sha(Buffer.from(m[1], 'base64')))) fail('site plan picture', f + ' (built in)'); }
}
for (const f of ['map/data.png', 'map/texture.jpg', 'map/meta.json']) { checks++; if (has(f)) fail('old map layer that draws tracks up to the gates', f); }
if (has('map3d/index.html')) { checks++; if (/id="l-plan"/.test(read('map3d/index.html'))) fail('site plan button', 'map3d/index.html'); }
function gps(b) {
  const x = b.indexOf('Exif\0\0'); if (x < 0) return false; const s = x + 6, le = b.toString('latin1', s, s + 2) === 'II';
  const u16 = o => le ? b.readUInt16LE(o) : b.readUInt16BE(o), u32 = o => le ? b.readUInt32LE(o) : b.readUInt32BE(o);
  try { const o = s + u32(s + 4); for (let i = 0, c = u16(o); i < c; i++) if (u16(o + 2 + i * 12) === 0x8825) return true; } catch (_) {} return false;
}

/* ---- 4. walks and track lines ---- */
const PAGES = ['index', 'stay', 'book', 'walks', 'wildlife', 'nearby', 'about'].map(p => p + '.html').filter(has);
const NEUTRAL = new Set(['camp', 'the main northern track', 'the junction where the Summit Track meets the northern tracks']);
// Fence outline in the walks map's own picture units, and in the 3D map's own local units (both already drawn on the site).
const map3d = has('map3d/index.html') ? read('map3d/index.html') : '';
const grab = (s, n) => { const m = s.match(new RegExp(n + '=(\\[\\[[^;]*?\\]\\])')); return m ? Function('return ' + m[1])() : null; };
const fencePx = grab(map3d, 'PLAN_PX'), fenceLL = grab(map3d, 'BOUNDARY');
checks++; if (!fencePx || !fenceLL) fail('test needs the fence outline', 'map3d/index.html');
const toFence = (p, F, kx, ky) => Math.min(...F.map((a, i) => { const b = F[(i + 1) % F.length], ax = a[0] * kx, ay = a[1] * ky, dx = b[0] * kx - ax, dy = b[1] * ky - ay, px = p[0] * kx, py = p[1] * ky, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }));
const MPP = 3.26; // metres per picture unit on the walks map
for (const f of PAGES) {
  const t = read(f), a = t.indexOf("{'walks':["), b = t.indexOf(';!(function(){', a); checks++;
  if (a < 0 || b < 0) { fail('walks data not found', f); continue; }
  const o = Function('return ' + t.slice(a, b).replace(/_0x[0-9a-f]+\((0x[0-9a-f]+)\)/g, '"#$1"'))();
  const strings = runStrings(t); const dec = v => typeof v === 'string' && v[0] === '#' && v.startsWith('#0x') ? strings(parseInt(v.slice(1), 16)) : v;
  for (const k of Object.keys(o)) if (/gate|entr|drive/i.test(k)) fail('gate positions in the walks data', f + ': "' + k + '"');
  for (const w of o.walks) {
    checks++; const start = dec(w.start); if (!NEUTRAL.has(start)) fail('walk does not start at a neutral place', f + ': ' + dec(w.name));
    if (!w.loop && fencePx && !/^(ndam|summit)$/.test(dec(w.id))) for (const p of [w.line[0], w.line[w.line.length - 1]]) if (toFence(p, fencePx, MPP, MPP) < 150) fail('walk line ends at the fence', f + ': ' + dec(w.name));
  }
}
function runStrings(t) { // run only the page's own string table, nothing else
  const m = t.match(/<script>(\(function\(_0x\w+,_0x\w+\)\{[\s\S]*?\}\((\w+),0x[0-9a-f]+\)),/), s = t.slice(m.index);
  const fn = n => { const i = s.indexOf('function ' + n + '('); let d = 0, j = s.indexOf('{', i), qt = ''; for (; j < s.length; j++) { const c = s[j]; if (qt) { if (c === '\\') j++; else if (c === qt) qt = ''; } else if (c === "'" || c === '"') qt = c; else if (c === '{') d++; else if (c === '}' && --d === 0) break; } return s.slice(i, j + 1); };
  const get = m[1].match(/=(a0_0x\w+),/)[1];
  return Function(fn(m[2]) + ';' + fn(get) + ';' + m[1] + ');return ' + get)();
}
if (has('data/trails.json')) for (const t of JSON.parse(read('data/trails.json')).trails) { checks++; if (/creek, climbing|walk in from/i.test(t.desc)) fail('walk described from the entrance', 'data/trails.json: ' + t.name); if (t.line && t.line[0].join() !== JSON.parse(read('data/trails.json')).trails[0].line[0].join()) fail('walk does not start at camp', 'data/trails.json: ' + t.id); }
if (has('game-classic/index.html')) { const s = read('game-classic/index.html').match(/GEO=\{'trails':(\[[\s\S]*?\]\]\}\])/); checks++; if (!s) fail('trails not found', 'game-classic/index.html'); else { const T = Function('return ' + s[1].replace(/_0x[0-9a-f]+\(0x[0-9a-f]+\)/g, '""'))(); for (const t of T) trailsToCheck.push(['game-classic/index.html', t]); } }
const camp = {}; for (const [f, t] of trailsToCheck) { checks++; camp[f] = camp[f] || t.line[0].join(); if (t.line[0].join() !== camp[f]) fail('walk does not start at camp', f + ': track ' + (t.name || t.id || '')); }

/* ---- 5. saved offline copies ---- */
if (has('sw.js')) {
  const s = read('sw.js'), name = (s.match(/CACHE="([^"]+)"/) || [])[1]; checks += 4;
  if (/^hillview-(v14|v1[0-3]|v\d(?!\d))/.test(name)) fail('offline copy still uses an old name', name);
  if (has('hv-bush-pack.js') && !read('hv-bush-pack.js').includes("CACHE_NAME='" + name + "'")) fail('offline names differ', 'sw.js / hv-bush-pack.js');
  if (!/keys\.filter\([^)]*startsWith\("hillview-"\)&&k!==CACHE\)\.map\(k=>caches\.delete\(k\)\)/.test(s)) fail('old offline copies are not deleted', 'sw.js');
  if (!/addAll\(CORE_FILES\.map\(u=>new Request\(u,\{cache:"reload"\}\)\)\)/.test(s)) fail('install may reuse stale files', 'sw.js');
  for (const m of s.matchAll(/"\.\/([^"]+)"/g)) { checks++; if (!has(m[1])) fail('offline list names a missing file', m[1]); }
}

/* ---- result ---- */
const rules = Object.keys(problems);
if (!rules.length) { console.log('PASS  gate privacy: ' + checks + ' checks over ' + all.length + ' files'); process.exit(0); }
console.log('FAIL  gate privacy in ' + ROOT);
for (const r of rules) { console.log('\n  ' + r + ' (' + problems[r].length + ')'); problems[r].slice(0, 12).forEach(x => console.log('    - ' + x)); if (problems[r].length > 12) console.log('    ... ' + (problems[r].length - 12) + ' more'); }
process.exit(1);
