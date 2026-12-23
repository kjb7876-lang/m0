'use strict';
// R1714 — 싸움 첫머리에 처음 쓰는 그림을 주 스레드에서 푸느라 0.1~0.3초씩 멈추던 것 → 다른 스레드에서 미리 풀어 둔다.
//  여기서는 규칙만 본다(가짜 캔버스는 정수 자리 1:1 과 위아래 뒤집기만 진짜로 그린다). 픽셀이 정말 같은지는 r1714-browser.mjs 가 크롬에서 본다.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.resolve(__dirname, '../..'), REPO = path.resolve(ROOT, '..'), F = 'decode-ahead-r1714.js';
const read = p => { try { return fs.readFileSync(path.join(ROOT, p), 'utf8'); } catch { return ''; } }, src = read('client-source/' + F);
let failed = 0, count = 0;
const ok = (name, pass, detail) => { count++; if (!pass) failed++; console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 500))); };
const settle = async () => { for (let i = 0; i < 12; i++) await new Promise(r => setImmediate(r)); };

function world({ chromium = true, protocol = 'https:', store = {}, bitmap = true, mobile = false, fetchOk = () => true, size = im => [im.naturalWidth, im.naturalHeight] } = {}) {
  const log = { fetch: [], bitmaps: [], uploads: [], timers: [], raf: [], running: 0, peak: 0, open: 0, native: 0 }, clock = { t: 0 };
  class Img { constructor(p, w = 8, h = 8) { this.src = this.currentSrc = 'https://x/' + p; this.naturalWidth = w; this.naturalHeight = h; this.px = w * h > 4096 ? null : Array.from({ length: w * h }, (_, i) => p + ':' + i); /* 큰 그림은 점을 만들지 않는다 */ } }
  class Bmp { constructor(im, w, h, flip) { this.width = w; this.height = h; this.flip = flip; this.px = im.px && []; if (im.px) for (let k = 0; k < h; k++) for (let x = 0; x < w; x++) this.px.push(im.px[(flip ? h - 1 - k : k) * w + x]); log.open++; } close() { if (!this.closed) { this.closed = true; log.open--; } } }
  class Ctx {
    constructor(c, wrf) { this.canvas = c; this.wrf = wrf; this.m = [1, 0, 0, 1, 0, 0]; this.stack = []; this.filter = 'none'; this.imageSmoothingEnabled = true; this.imageSmoothingQuality = 'low'; this.calls = []; this.out = new Map(); }
    getContextAttributes() { return { willReadFrequently: this.wrf }; }
    getTransform() { const m = this.m; return { isIdentity: m.join() === '1,0,0,1,0,0' }; }
    setTransform(...m) { this.m = m; } save() { this.stack.push(this.m); } restore() { this.m = this.stack.pop(); }
  }
  Ctx.prototype.drawImage = function (im, ...a) {
    log.native++; if (im.closed) throw Error('닫힌 비트맵을 그림'); const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    const [sx, sy, sw, sh, dx, dy, dw, dh] = a.length === 2 ? [0, 0, w, h, a[0], a[1], w, h] : a.length === 4 ? [0, 0, w, h, ...a] : a; this.calls.push({ im, sx, sy, sw, sh, dx, dy, dw, dh, m: [...this.m] });
    if (sw === dw && sh === dh && im.px) for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const X = this.m[0] * (dx + x) + this.m[4], Y = this.m[3] * (dy + y + (this.m[3] < 0 ? 1 : 0)) + this.m[5]; this.out.set(X + ',' + Y, im.px[(sy + y) * w + sx + x]); }
  };
  const imageCache = new Map(), load = (p, w, h) => { const image = new Img(p, w, h); imageCache.set(p, { ready: true, image }); return image; };
  const canvas = wrf => { const c = { width: 0, height: 0 }; c.getContext = (_, o) => c.g ||= new Ctx(c, wrf ?? !!o?.willReadFrequently); return c; };
  const S = { textures: new Map(), r89Idle: new Map(), texture(im) { let r = this.textures.get(im); if (!r) { const idle = this.r89Idle.get(im); this.r89Idle.delete(im); r = { texture: idle || { source: { data: S.half?.get(im) || im }, flipY: true, premultiplyAlpha: false }, refs: 0 }; this.textures.set(im, r); } r.refs++; return r.texture; }, release(im) { const r = this.textures.get(im); if (r && --r.refs === 0) { this.textures.delete(im); this.r89Idle.set(im, r.texture); } } };
  const three = { commands: S, renderer: { initTexture(tex) { if (log.initFails) throw Error('gl'); log.uploads.push(tex.source.data); } } };
  const ctx = { console, performance: { now: () => clock.t }, navigator: chromium ? { userAgentData: {} } : {}, location: { protocol }, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } },
    CanvasRenderingContext2D: Ctx, HTMLImageElement: Img, document: { getElementById: () => null, createElement: () => canvas() }, setInterval: f => { log.timers.push(f); }, requestAnimationFrame: f => { log.raf.push(f); }, WeakSet, WeakMap, Map, Set, Promise, Math, Number,
    fetch: async (url, o) => { log.fetch.push([url, o?.cache]); log.running++; log.peak = Math.max(log.peak, log.running); await null; return { ok: fetchOk(url), status: 404, blob: async () => ({ url }) }; },
    __STORYWORLD_PHASE1__: { controller: { state: { three } } }, __STORYWORLD_MOBILE_R63__: { isMobile: () => mobile }, imageCache, settings: { lowFx: false }, player: { hero: 'hwando', x: 0, y: 0 }, room: { id: 'u201', enemies: [] }, started: true, loading: false };
  if (bitmap) ctx.createImageBitmap = async (blob, o) => { await null; log.running -= log.half ^= 1; const im = [...imageCache.values()].map(r => r.image).concat(log.old || []).find(i => i.src === blob.url), b = new Bmp(im, ...size(im), o?.imageOrientation === 'flipY'); log.bitmaps.push([blob.url, o]); return b; };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(src, ctx);
  const frames = async (n = 30) => { for (let i = 0; i < n; i++) { await settle(); for (const f of log.raf.splice(0)) { clock.t += 16; f(); } } };
  return { ctx, log, clock, S, three, load, canvas, store, frames, imageCache, api: ctx.__STORYWORLD_DECODE_AHEAD_R1714__, tick: () => log.timers.forEach(f => f()), draw: (im, a, wrf = true, prep) => { const g = canvas(wrf).getContext('2d'); prep?.(g); g.drawImage(im, ...a); return g; } };
}

(async () => {
  ok('오버레이가 있다', !!src); if (!src) { console.log('0/1 통과'); process.exit(1); }
  { // 정상 경로
    const w = world(), p = w.api.FX.all[0], im = w.load(p, 8, 4); w.tick(); await w.frames();
    ok('공통 이펙트를 지역에 들어가면 푼다', w.log.bitmaps.length === 2 && w.log.fetch.length === 1, w.log.bitmaps);
    ok('이미 받은 파일을 다시 쓴다(force-cache)', w.log.fetch[0]?.[1] === 'force-cache');
    const o = w.log.bitmaps.find(b => b[1]?.imageOrientation)?.[1] || {}; ok('WebGL 이 <img> 를 올릴 때와 같은 꼴로 푼다', o.imageOrientation === 'flipY' && o.premultiplyAlpha === 'none' && o.colorSpaceConversion === 'none', o);
    ok('푼 결과로 텍스처를 올린다', w.log.uploads.length === 1 && w.log.uploads[0].width === 8 && w.log.uploads[0].flip === true && w.log.uploads[0].closed === true && w.log.open === 1);
    ok('올린 뒤 텍스처의 원본은 다시 <img>', w.S.r89Idle.get(im)?.source.data === im);
    ok('텍스처를 붙잡지 않고 기존 대기 캐시에 맡긴다', w.S.textures.size === 0 && w.S.r89Idle.size === 1);
    for (let i = 0; i < 5; i++) w.tick(); await w.frames(); ok('같은 지역에서 되풀이하지 않는다', w.log.fetch.length === 1);
    for (const [name, a] of [['통째로 옮겨 그리기', [0, 0]], ['자리를 옮겨', [3, 5]], ['같은 크기를 적어', [0, 0, 8, 4]], ['한 칸만', [2, 1, 4, 2, 0, 0, 4, 2]], ['한 칸을 다른 자리에', [4, 0, 4, 4, 7, 9, 4, 4]]]) {
      const before = w.api.inspect().served, g = w.draw(im, a, false), h = w.canvas(false).getContext('2d'); Object.getPrototypeOf(h).drawImage.call(h, { width: 8, height: 4, px: im.px }, ...a);
      ok('캔버스 ' + name + ': 푼 결과로 그리고 픽셀·자리가 같다', w.api.inspect().served === before + 1 && g.calls[0].im !== im && g.calls[0].im.flip === false && g.out.size > 0 && [...g.out].length === h.out.size && [...g.out].every(([k, v]) => h.out.get(k) === v), [...g.out].slice(0, 4));
      ok('캔버스 ' + name + ': 그린 뒤 변환이 그대로다', g.m.join() === '1,0,0,1,0,0');
    }
  }
  { // 바꾸면 안 되는 그리기
    const w = world(), im = w.load(w.api.FX.all[0], 64, 48), odd = w.load(w.api.FX.all[1], 66, 48); w.tick(); await w.frames();
    const orig = (name, pic, a, wrf, prep) => { const g = w.draw(pic, a, wrf, prep); ok('원래 그림으로 그린다: ' + name, g.calls.length === 1 && g.calls[0].im === pic, g.calls.map(c => [c.sw, c.dw])); };
    orig('기울이거나 뒤집은 캔버스', im, [0, 0], true, g => g.setTransform(-1, 0, 0, 1, 64, 0)); orig('필터를 건 캔버스', im, [0, 0], true, g => { g.filter = 'brightness(2)'; });
    orig('소수 자리', im, [.5, 0], true); orig('소수로 자른 칸', im, [.5, 0, 8, 8, 0, 0, 8, 8], true); orig('그림 밖까지 자른 칸', im, [60, 0, 8, 8, 0, 0, 8, 8], true); orig('뒤집힌 크기', im, [0, 0, -64, 48], true); orig('크기 0', im, [0, 0, 0, 0], true); orig('숫자가 아닌 자리', im, [NaN, 0], true);
    orig('한 칸을 2의 거듭제곱이 아닌 크기로 줄이기', im, [16, 0, 16, 24, 0, 0, 12, 12], true); orig('칸 자리가 딱 떨어지지 않는 줄이기', im, [5, 0, 32, 32, 0, 0, 16, 16], true); orig('키우기', im, [0, 0, 128, 96], true); orig('GPU 캔버스에 줄여 그리기', im, [0, 0, 16, 12], false); orig('보간을 끈 캔버스', im, [0, 0, 16, 12], true, g => { g.imageSmoothingEnabled = false; }); orig('보간 품질을 바꾼 캔버스', im, [0, 0, 16, 12], true, g => { g.imageSmoothingQuality = 'high'; });
    orig('2^L 로 나누어떨어지지 않는 그림을 줄이기', odd, [0, 0, 16, 12], true);
    const g = w.draw(im, [0, 0, 16, 12], true); ok('나누어떨어지면 절반 단계에서 그린다', g.calls.length === 1 && g.calls[0].im !== im && g.calls[0].im.width === 16 && g.calls[0].im.height === 12, g.calls.map(c => [c.im.width, c.sw]));
    const P = (a, c = { w: 64, h: 48 }) => w.api.plan(w.canvas(true).getContext('2d'), c, a); ok('절반 단계는 목표보다 작아지지 않는 가장 깊은 것', P([0, 0, 17, 12])?.L === 1 && P([0, 0, 16, 12])?.L === 2 && P([0, 0, 40, 30])?.L === 0 && P([0, 0, 32, 3])?.L === 1);
    const e = w.draw(im, [32, 16, 32, 32, 1, 2, 8, 8], true); ok('한 칸을 2의 거듭제곱으로 줄이면 떼어 낸 칸으로 그린다', e.calls.length === 1 && e.calls[0].im !== im && e.calls[0].im.width === 8 && e.calls[0].sx === 0 && e.calls[0].dx === 1 && e.calls[0].dy === 2, e.calls.map(c => [c.im.width, c.sx, c.dx]));
    const cell = w.log.native; w.draw(im, [0, 0, 32, 16, 0, 0, 8, 8], true); ok('칸 크기가 달라도 앞 칸이 남지 않는다', w.log.native > cell && w.api.inspect().errors === 0);
    ok('다른 그림은 건드리지 않는다', (() => { const x = w.load('assets/other.webp', 64, 48), h = w.draw(x, [0, 0], true); return h.calls[0].im === x; })());
  }
  { // 그림 객체가 새로 바뀌는 엔진(지역마다 imageCache 를 비움)
    const w = world(), p = w.api.FX.all[0]; w.tick(); await w.frames(3); ok('아직 안 불러온 그림은 새로 받지 않는다', w.log.fetch.length === 0);
    const a = w.load(p); w.tick(); await w.frames(); ok('나중에 불러와지면 그때 푼다', w.log.uploads.length === 1);
    w.log.old = [a]; const b = w.load(p); w.tick(); await w.frames(); ok('같은 경로라도 새 그림 객체면 다시 푼다', w.log.uploads.length === 2 && w.S.r89Idle.get(b)?.source.data === b);
    w.ctx.room = { id: 'kair03', enemies: [] }; w.tick(); await w.frames(); ok('다음 지역에서 텍스처가 살아 있으면 다시 풀지 않는다', w.log.fetch.length === 2);
    w.S.r89Idle.clear(); w.ctx.room = { id: 'dist06', enemies: [] }; w.tick(); await w.frames(); ok('다음 지역에서 텍스처가 버려졌으면 다시 올린다', w.log.uploads.length === 3);
    w.ctx.loading = true; w.ctx.room = { id: 'u202', enemies: [] }; w.S.r89Idle.clear(); w.tick(); await w.frames(); ok('불러오는 동안에는 시작하지 않는다(곧 지워질 그림)', w.log.uploads.length === 3);
  }
  { // 이펙트는 처음 쓰는 순간에야 불러오므로 먼저 불러 둔다
    const w = world(), asked = []; w.ctx.addImage = p => { asked.push(p); if (w.imageCache.has(p)) return w.imageCache.get(p); const row = { ready: false, promise: p === w.api.FX.all[1] ? Promise.reject(Error('404')) : Promise.resolve() }; w.imageCache.set(p, row); return row; };
    const first = w.api.FX.all[0], list = [...w.api.FX.all, ...w.api.FX.hwando]; w.load(first); w.tick(); ok('목록의 그림을 몇 장씩만 먼저 부르고 이미 있는 것은 건너뛴다', asked.length === w.api.CFG.askPerTick && !asked.includes(first) && asked.every(p => list.includes(p)), asked);
    for (let i = 0; i < 60; i++) w.tick(); await settle(); ok('한 지역에서 한 번씩만 부른다(못 받은 것도 되풀이하지 않음)', asked.length === list.length - 1 && new Set(asked).size === asked.length && w.api.inspect().errors === 0, asked.length);
    ok('다른 영웅의 그림은 부르지 않는다', !asked.some(p => !list.includes(p))); w.load(asked[0]); w.tick(); await w.frames(); ok('불러와지면 푼다', w.log.fetch.some(([u]) => u.endsWith(asked[0])));
    const o = world({ store: { 'storyworld.r1714.decodeAhead': 'off' } }), n = []; o.ctx.addImage = p => { n.push(p); return {}; }; o.tick(); o.api.set(true); o.ctx.loading = true; o.tick(); ok('꺼 두었거나 불러오는 동안에는 부르지 않는다', n.length === 0); }
  { // 영웅·몹
    const w = world(), heroes = Object.keys(w.api.FX).filter(k => k !== 'all'), only = heroes.map(h => w.api.FX[h].find(p => Object.values(w.api.FX).filter(l => l.includes(p)).length === 1)/* 그 영웅만 쓰는 그림 */); heroes.forEach((h, i) => { if (only[i]) w.load(only[i]); });
    ok('영웅 여덟 명의 이펙트 목록이 있다', ['hwando', 'seoha', 'neon', 'michaela', 'lauren', 'hunter', 'slayer', 'gunner'].every(h => w.api.FX[h]?.length > 3), heroes);
    w.tick(); await w.frames(); ok('지금 영웅의 이펙트만 푼다', w.log.fetch.every(([u]) => w.api.FX.hwando.some(p => u.endsWith(p)) || w.api.FX.all.some(p => u.endsWith(p))) && w.log.fetch.length === 1, w.log.fetch);
    w.ctx.player.hero = 'neon'; w.tick(); await w.frames(); ok('영웅을 바꾸면 그 영웅 것을 푼다', w.log.fetch.length === 2 && w.api.FX.neon.some(p => w.log.fetch[1][0].endsWith(p)));
    const every = Object.values(w.api.FX).flat(), man = new Set(JSON.parse(read('runtime-manifest.json')).files.map(f => f.path)), gone = every.filter(p => !man.has(p)); ok('목록의 그림이 모두 배포본에 있다', every.length > 60 && !gone.length, gone.slice(0, 5));
    ok('목록에 겹친 것이 없다', heroes.every(h => new Set([...w.api.FX.all, ...w.api.FX[h]]).size === w.api.FX.all.length + w.api.FX[h].length));
    ok('기본 이펙트 이름이 아닌 상속 이름에 속지 않는다', (() => { const v = world(); v.ctx.player.hero = 'constructor'; v.tick(); return v.api.inspect().errors === 0; })());
  }
  {
    const w = world(), D = k => ({ sheets: { walk_side: { path: k + '/walk' }, atk_side: { path: k + '/atk' }, death_side: { path: k + '/death' } } }), T = { a: D('a'), b: D('b'), c: D('c'), dead: D('dead') }; for (const k of Object.keys(T)) for (const s of ['walk', 'atk', 'death']) w.load(k + '/' + s);
    w.ctx.__STORYWORLD_MOB_DIR_ART_R1377__ = { entryOf: e => T[e.k] || null }; w.ctx.room.enemies = [{ k: 'b', x: 9, y: 0, hp: 1 }, { k: 'a', x: 2, y: 0, hp: 1 }, { k: 'a', x: 3, y: 0, hp: 1 }, { k: 'c', x: 90, y: 0, hp: 1 }, { k: 'dead', x: 1, y: 0, hp: 0 }, { k: '표 없음', x: 1, y: 0, hp: 1 }, null];
    w.tick(); await w.frames(); const got = w.log.fetch.map(([u]) => u.slice(10)); ok('가까운 몹부터 걷기·공격 시트를 푼다(먼 몹·죽은 몹·같은 몹 되풀이 제외)', got.join() === 'a/walk,a/atk,b/walk,b/atk', got);
    w.ctx.player.x = 90; w.tick(); await w.frames(); ok('다가가면 그 몹도 푼다', w.log.fetch.length === 6 && w.log.fetch[4][0].endsWith('c/walk'));
    const many = world(); many.ctx.__STORYWORLD_MOB_DIR_ART_R1377__ = { entryOf: e => e.D }; many.ctx.room.enemies = Array.from({ length: 40 }, (_, i) => { many.load('m' + i + '/walk'); return { D: { sheets: { walk_side: { path: 'm' + i + '/walk' } } }, x: 1, y: i / 10, hp: 1 }; }); for (let i = 0; i < 6; i++) many.tick(); await many.frames(); ok('몹 종류 수에 상한이 있다', many.log.fetch.length === many.api.CFG.mobKinds, many.log.fetch.length);
  }
  { // 상한·정리
    const w = world(); for (const p of w.api.FX.all) w.load(p, 1024, 1024); w.tick(); await w.frames(200); const s = w.api.inspect(), n = w.api.FX.all.length;
    ok('한꺼번에 푸는 수를 지킨다', w.log.peak > 1 && w.log.peak <= w.api.CFG.parallel, w.log.peak); ok('모두 올린다', w.log.uploads.length === n, [w.log.uploads.length, n]);
    ok('들고 있는 양이 상한을 넘지 않는다', s.peakBytes <= w.api.CFG.copyBytes && s.copyBytes === s.copies * 4194304 && w.log.open === s.copies, s);
    w.clock.t += w.api.CFG.copyMs + 1; w.tick(); ok('시간이 지나면 모두 놓는다', w.api.inspect().copies === 0 && w.api.inspect().copyBytes === 0 && w.log.open === 0);
    const v = world({ mobile: true }); for (const p of v.api.FX.all) v.load(p, 1024, 1024); v.tick(); await v.frames(200); ok('휴대폰은 더 적게 들고 더 적게 나란히 푼다', v.api.inspect().peakBytes <= v.api.CFG.copyBytesLow && v.log.peak <= v.api.CFG.parallelLow && v.log.uploads.length === n);
    const y = world({ mobile: true }), [p1, p2] = y.api.FX.all; y.ctx.__STORYWORLD_MOBILE_MEMORY_R980__ = { inspect: () => ({ live: true, halfMinPx: 5e5 }) }; y.load(p1, 1000, 500); y.load(p2, 1000, 499); y.tick(); await y.frames(); ok('휴대폰에서 절반 사본(R980)으로 바뀔 큰 그림은 풀지 않는다', y.log.fetch.length === 1 && y.log.fetch[0][0].endsWith(p2), y.log.fetch);
    const b = world(); for (const p of b.api.FX.all) b.load(p); b.ctx.performance.now = () => b.clock.t += 2; b.tick(); await settle(); await settle(); const f = b.log.raf.splice(0); const u0 = b.log.uploads.length; f.forEach(x => x()); ok('한 장면에 올리는 수를 시간으로 나눈다', b.log.uploads.length - u0 >= 1 && b.log.uploads.length - u0 <= 3, b.log.uploads.length - u0);
  }
  { // 장면이 느린 기기에서는 한 장면에 조금 더 올려 제때 끝낸다
    const run = async gap => { const w = world(); for (const p of w.api.FX.all) w.load(p); const init = w.three.renderer.initTexture; w.three.renderer.initTexture = t => { init(t); w.clock.t += 2; }; w.tick(); await settle(); w.clock.t += gap; w.log.raf.splice(0).forEach(f => f()); return w.log.uploads.length; };
    const fast = await run(16), slow = await run(100), stuck = await run(5000); ok('빠른 장면은 3ms, 느린 장면은 8%(많아야 14ms)만 쓴다', fast === 2 && slow === 4 && stuck >= slow && stuck <= 7, [fast, slow, stuck]); }
  { // 실패해도 원래대로
    const w = world({ fetchOk: () => false }), im = w.load(w.api.FX.all[0]); w.tick(); await w.frames(); for (let i = 0; i < 5; i++) w.tick(); await w.frames(); ok('받기에 실패하면 한 번으로 그치고 원래 길로 간다', w.log.fetch.length === 1 && w.log.uploads.length === 0 && w.draw(im, [0, 0]).calls[0].im === im);
    const z = world({ size: () => [4, 4] }); z.load(z.api.FX.all[0]); z.tick(); await z.frames(); ok('크기가 다른 결과는 쓰지 않고 닫는다', z.log.uploads.length === 0 && z.log.open === 0 && z.api.inspect().copies === 0);
    const h = world(), i2 = h.load(h.api.FX.all[0]), half = {}; h.S.half = new Map([[i2, half]]); h.tick(); await h.frames(); ok('절반 사본으로 바꿔 준 텍스처는 건드리지 않는다', h.log.uploads.length === 0 && h.S.r89Idle.get(i2).source.data === half);
    const g = world(), i3 = g.load(g.api.FX.all[0]); g.log.initFails = true; g.tick(); await g.frames(); ok('올리기가 실패해도 텍스처의 원본은 <img> 로 돌아온다', g.S.r89Idle.get(i3)?.source.data === i3 && g.S.textures.size === 0);
    const n = world(); n.ctx.__STORYWORLD_PHASE1__.controller.state.three = null; n.load(n.api.FX.all[0]); n.tick(); await n.frames(); ok('3D 화면이 없으면 아무것도 하지 않는다', n.log.fetch.length === 0 && n.api.inspect().errors === 0);
  }
  { // 지역을 옮길 때(넉넉한 PC): 이펙트를 버리지 않고, 불러오는 화면 동안 풀어 두었다가 새 지역에서 바로 올린다
    const make = (roomy, opt) => { const w = world(opt); w.ctx.__STORYWORLD_DRAW_CACHE_R1397__ = { roomy: () => roomy, warmList: () => ['assets/learned.webp', w.api.FX.all[0]] }; w.ctx.releaseImageMemory = Object.assign(() => { w.imageCache.clear(); return 7; }, { __r1229: true }); return w; };
    const w = make(true), [p, q] = w.api.FX.all, a = w.load(p), learned = w.load('assets/learned.webp'); w.load('assets/other.webp'); w.imageCache.set(q, { ready: false, image: null }); w.tick(); await w.frames();
    ok('R1397 이 배운 그림도 푼다', w.log.uploads.length === 2 && !!w.S.r89Idle.get(learned));
    ok('그림 기억을 비워도 목록의 이펙트는 같은 객체로 남고, 다른 그림과 덜 받은 그림은 엔진대로 지워진다', w.ctx.releaseImageMemory() === 7 && [...w.imageCache.keys()].sort().join() === ['assets/learned.webp', p].sort().join() && w.imageCache.get(p).image === a && w.api.inspect().kept === 2, [...w.imageCache.keys()]);
    ok('감싼 뒤에도 다른 오버레이의 표시가 남는다', w.ctx.releaseImageMemory.__r1229 === true); w.tick(); w.tick(); const once = w.ctx.releaseImageMemory; w.tick(); ok('한 번만 감싼다', w.ctx.releaseImageMemory === once);
    const n = w.log.uploads.length, b = w.log.bitmaps.length; w.clock.t += w.api.CFG.copyMs + 1; w.ctx.loading = true; w.tick(); w.tick(); await w.frames(); ok('불러오는 동안 풀기만 하고 올리지 않는다', w.log.bitmaps.length > b && w.log.uploads.length === n && w.log.bitmaps.slice(b).every(([, o]) => o.imageOrientation === 'flipY'), [w.log.bitmaps.length - b, w.log.uploads.length - n]);
    w.S.r89Idle.clear(); w.ctx.loading = false; w.ctx.room = { id: 'next', enemies: [] }; const f = w.log.fetch.length; w.tick(); await w.frames(); ok('새 지역이 시작되면 텍스처는 다시 풀지 않고 바로 올리고, 캔버스용만 새로 푼다', w.log.uploads.length === n + 2 && w.log.uploads.slice(n).every(x => x.closed) && w.log.bitmaps.slice(b + 2).every(([, o]) => !o.imageOrientation) && w.S.r89Idle.get(a)?.source.data === a, [w.log.uploads.length - n, w.log.fetch.length - f]);
    for (const [name, roomy, opt] of [['넉넉하지 않은 PC', false, {}], ['휴대폰', true, { mobile: true }], ['꺼 둔 판', true, { store: { 'storyworld.r1714.decodeAhead': 'off' } }]]) { const v = make(roomy, opt); v.load(v.api.FX.all[0]); v.tick(); await v.frames(); v.ctx.releaseImageMemory(); const k = v.log.fetch.length; v.load(v.api.FX.all[0]); v.ctx.loading = true; v.tick(); await v.frames(); ok(name + '에서는 엔진대로 비우고 불러오는 동안 풀지 않는다', v.api.inspect().kept === 0 && v.log.fetch.length === k); }
    const h = make(true); for (const x of h.api.FX.all) h.load(x, 2048, 1024); h.tick(); await h.frames(100); h.ctx.loading = true; const z0 = h.log.open; h.tick(); await h.frames(100); const held = h.log.bitmaps.length; ok('모아 두는 양에 상한이 있다', h.api.inspect().busy === 0 && h.api.inspect().queue > 0 && h.log.open - z0 <= (h.api.CFG.holdBytes / 16777216 + h.api.CFG.parallel) * 2, [held, h.log.open, z0, h.api.inspect().queue]);
  }
  { // 캔버스용 사본은 쓰는 동안 두고, 쓰지 않는 그림은 두 번까지만 들어 본다
    const w = world(), used = w.load(w.api.FX.all[0]), idle = w.load(w.api.FX.all[1]), ups = im => w.log.bitmaps.filter(([u, o]) => u === im.src && !o?.imageOrientation).length; w.tick(); await w.frames();
    w.clock.t += w.api.CFG.copyMs * .7; w.draw(used, [0, 0]); w.clock.t += w.api.CFG.copyMs * .7; w.tick(); ok('마지막으로 쓴 때부터 시간을 센다', w.api.inspect().copies === 1 && w.draw(used, [0, 0]).calls[0].im !== used && w.draw(idle, [0, 0]).calls[0].im === idle);
    for (let i = 0; i < 4; i++) { w.clock.t += w.api.CFG.copyMs + 1; w.tick(); w.S.r89Idle.clear(); w.ctx.room = { id: 'v' + i, enemies: [] }; w.tick(); await w.frames(); w.draw(used, [0, 0]); }
    ok('쓰이는 그림은 지역마다 다시 들고, 안 쓰이는 그림은 두 번에서 그친다', ups(used) === 5 && ups(idle) === w.api.CFG.wasteMax, [ups(used), ups(idle)]); ok('안 쓰이는 그림도 텍스처는 계속 미리 올린다', !!w.S.r89Idle.get(idle)); }
  { // 자리가 모자랄 때
    const w = world(), L = w.api.FX.all, cap = w.api.CFG.copyBytes / 4194304, spent = w.load(L[1], 1024, 1024), im = L.map((p, i) => i === 1 ? spent : w.load(p, 1024, 1024)); w.log.old = im; w.api.want(L); await w.frames(60); w.draw(spent, [0, 0]); w.clock.t += w.api.CFG.usedIdleMs + 1;
    const more = Array.from({ length: cap - L.length + 1 }, (_, i) => { w.load('m' + i, 1024, 1024); return 'm' + i; }); w.api.want(more); await w.frames(120);
    const has = x => w.draw(x, [0, 0]).calls[0].im !== x; ok('다 쓰고 쉬는 것부터 놓고, 아직 안 쓴 것은 남긴다', w.api.inspect().copies === cap && !has(spent) && has(im[0]) && has(im[2]), [w.api.inspect().copies, cap, has(spent), has(im[0])]);
    const r = world(); r.ctx.__STORYWORLD_DRAW_CACHE_R1397__ = { roomy: () => true, warmList: () => [] }; const many = Array.from({ length: 90 }, (_, i) => { r.load('n' + i, 1024, 1024); return 'n' + i; }); r.api.want(many); await r.frames(200); ok('넉넉한 PC 는 더 들되 상한을 지킨다', r.api.inspect().copyBytes > r.api.CFG.copyBytes && r.api.inspect().peakBytes <= r.api.CFG.copyBytesRoomy, r.api.inspect().peakBytes); }
  ok('R1397 의 미리 올리기는 이쪽이 도는 동안 쉰다', /__STORYWORLD_DECODE_AHEAD_R1714__\.active\(\),false\)\)return;/.test(read('client-source/draw-cache-r1397.js')) && world().api.active() === true && world({ chromium: false }).api.active() === false);
  { // 끄기·지원하지 않는 브라우저
    const o = world({ store: { 'storyworld.r1714.decodeAhead': 'off' } }); o.load(o.api.FX.all[0]); o.tick(); await o.frames(); ok('끄기 설정이면 풀지 않는다', o.log.fetch.length === 0);
    const w = world(), im = w.load(w.api.FX.all[0]); w.tick(); await w.frames(); w.api.set(false); ok('도는 중에 꺼도 모두 놓고 원래 그림으로 그린다', w.log.open === 0 && w.draw(im, [0, 0]).calls[0].im === im && w.store['storyworld.r1714.decodeAhead'] === 'off'); w.api.set(true); w.S.r89Idle.clear(); w.tick(); await w.frames(); ok('다시 켜면 이어서 한다', w.log.uploads.length === 2 && !('storyworld.r1714.decodeAhead' in w.store));
    for (const [name, opt] of [['크롬 계열이 아니면', { chromium: false }], ['파일로 연 판이면', { protocol: 'file:' }], ['createImageBitmap 이 없으면', { bitmap: false }]]) { const v = world(opt), i = v.load(v.api.FX.all[0]); v.tick(); await v.frames(3); ok(name + ' 손대지 않는다', v.log.timers.length === 0 && v.log.fetch.length === 0 && !v.api.inspect().usable && v.draw(i, [0, 0]).calls[0].im === i); }
  }
  const html = read('runtime-text/index.html'); ok('index.html 에 따로 한 줄로 한 번', html.split('"./' + F + '"').length === 2 && html.includes('\n<script src="./' + F + '"></script>\n'));
  ok('실행본이 원본과 같다', src === read('runtime-text/' + F));
  for (const p of ['scripts/verify-r96-public.py', '.github/workflows/pages.yml']) ok('연결 ' + p, fs.readFileSync(path.join(REPO, p), 'utf8').includes(p.endsWith('py') ? F : 'r96/qa/r1700/r1714-decode-ahead-cpu-check.cjs'));
  ok('배포 목록에 있다', read('runtime-manifest.json').includes('"' + F + '"'));
  console.log(count - failed + '/' + count + ' 통과'); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
