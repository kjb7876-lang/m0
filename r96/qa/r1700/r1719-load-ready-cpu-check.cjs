'use strict';
// R1719 — 싸우다 처음 부른 그림(몹 걷기 시트·보스 패턴 시트·이펙트)이 도착한 바로 다음 장면에 주 스레드에서 풀리고 올라가던 것.
//  실제 PC(RTX 4060 Ti, 12-24): <img> 를 그대로 올리는 데 11~15초 동안 264~482ms, 한 장에 최대 33ms. 클라우드에서도 몹 걷기 시트 한 장의 테두리를 굽느라 25~31ms.
//  고친 뒤: 엔진 addImage 가 '다 왔다'고 하기 전에 뒤에서 풀어 그래픽 카드에 올려 둔다. 그동안은 아직 불러오는 중인 때와 같다(부르는 쪽은 그림이 올 때까지 앞 그림을 쓴다).
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { browser, read, settle, ROOT } = require('./fake-browser.cjs'), REPO = path.resolve(ROOT, '..');
let failed = 0, count = 0;
const ok = (name, pass, detail) => { count++; if (!pass) failed++; console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 300))); };
/* 약속이 끝났는지 본다. 약속이 아니면(null) 기다릴 것이 없다는 뜻 */
const watch = p => { const w = { waits: !!p?.then, done: !p?.then }; p?.then?.(() => { w.done = true; }, () => { w.done = w.broken = true; }); return w; };
const start = o => { const b = browser(o); let drawn = null; b.ctx.readyImage = p => { const v = b.ctx.imageCache.get(p); return v?.ready ? v : null; }; b.ctx.cleanPath = p => String(p).replace(/^\.\//, ''); b.ctx.draw = function (...a) { drawn?.(...a); return 'draw'; }; const api = b.ahead(); if (typeof api.prepare !== 'function') { ok('창구가 있다(prepare)', false); console.log((count - failed) + '/' + count + ' 통과'); process.exit(1); } b.log.timers.forEach(f => f()); 
  const tick = () => b.log.timers.forEach(f => f()), draw = f => { drawn = f; try { return b.ctx.draw(1, 2); } finally { drawn = null; } };
  /* 화면을 그리다가 찾은 그림이 도착했다 */
  const load = (im, p = im?.src || 'x') => { draw(() => b.ctx.readyImage(p)); return api.prepare(im, p); };
  return { ...b, api, tick, draw, load }; };

(async () => {
  // ---- ① 싸우다 온 그림: 풀어서 올린 뒤에 알린다 ----
  { const b = start(), im = b.image(2048, 512), w = watch(b.load(im)); await settle(); ok('큰 그림은 기다리게 한다', w.waits && !w.done); await b.frames();
    ok('풀리면 끝난다', w.done && !w.broken); ok('푼 결과로 그래픽 카드에 올려 두었다', b.log.gpu.length === 1 && b.log.gpu[0][0] === im && b.log.gpu[0][1] === 'bitmap', b.log.gpu.map(v => v[1])); ok('되읽을 때 쓸 것도 있다', b.api.ready(im) === true && b.api.inspect().copies === 1);
    ok('주 스레드에서 풀지 않았다', b.log.decodes === 0 && b.log.native.every(c => c[0] !== im)); ok('올린 비트맵은 닫고 하나만 들고 있다', b.log.open === 1, b.log.open);
    ok('이미 준비된 그림은 바로 끝난다', watch(b.load(im)).done); }
  { const b = start(), ims = Array.from({ length: 30 }, (_, i) => b.image(512, 512, i + '.webp')), ws = ims.map(im => watch(b.load(im))); await b.frames(40); ok('한꺼번에 서른 장이 와도 모두 끝난다', ws.every(w => w.done && !w.broken), ws.filter(w => !w.done).length); ok('모두 비트맵으로 올렸다', b.log.gpu.length === 30 && b.log.gpu.every(v => v[1] === 'bitmap'), b.log.gpu.length); }
  { // 뒤에서 미리 풀던 이펙트보다 먼저
    const b = start(), order = []; const list = Array.from({ length: 40 }, (_, i) => { const im = b.image(256, 256, 'fx' + i + '.webp'); b.ctx.imageCache.set('fx' + i, { ready: true, image: im }); return 'fx' + i; }); b.ctx.fetch = async u => { order.push(u); await null; return { ok: true, blob: async () => ({}) }; }; b.api.want(list); const im = b.image(256, 256, 'mob.webp'), w = watch(b.load(im)); await b.frames(40);
    ok('기다리는 그림이 미리 풀던 이펙트보다 먼저다', w.done && order.findIndex(u => u.endsWith('mob.webp')) <= b.api.CFG.parallel, order.findIndex(u => u.endsWith('mob.webp'))); }

  { // 미리 불러오는 그림(지역마다 수백 장)까지 기다리게 하면 정작 지금 필요한 그림이 뒤로 밀린다(첫 판에서 영웅이 늦게 나타났다)
    const b = start(), im = b.image(1024, 1024, 'pre.webp'); ok('화면이 찾지 않은 그림은 기다리지 않는다', b.api.prepare(im, 'pre.webp') === null); b.ctx.readyImage('tick.webp'); ok('그리는 중이 아닐 때 찾은 그림도 기다리지 않는다', b.api.prepare(b.image(1024, 1024, 'tick.webp'), 'tick.webp') === null);
    b.draw(() => b.ctx.readyImage('./late.webp')); ok('경로를 달리 적어도 같은 그림으로 본다', watch(b.api.prepare(b.image(1024, 1024, 'late.webp'), 'late.webp')).waits);
    b.draw(() => { b.ctx.imageCache.set('have.webp', { ready: true, image: im }); b.ctx.readyImage('have.webp'); }); ok('이미 온 그림을 찾은 것은 세지 않는다', b.api.prepare(b.image(1024, 1024, 'have.webp'), 'have.webp') === null);
    ok('그리기 함수가 돌려주는 값은 그대로다', b.draw(() => {}) === 'draw'); let e = null; try { b.draw(() => { throw Error('그리다 난 오류'); }); } catch (x) { e = x; } ok('그리다 난 오류를 삼키지 않는다', e?.message === '그리다 난 오류'); b.ctx.readyImage('after.webp'); ok('오류가 난 뒤에도 그리는 중으로 남지 않는다', b.api.prepare(b.image(1024, 1024, 'after.webp'), 'after.webp') === null);
    b.draw(() => b.ctx.readyImage('old.webp')); b.ctx.room = { id: 'kair03', enemies: [] }; b.tick(); ok('지역이 바뀌면 앞 지역에서 찾던 것은 잊는다', b.api.prepare(b.image(1024, 1024, 'old.webp'), 'old.webp') === null); }
  { const b = start(), ws = Array.from({ length: 80 }, (_, i) => watch(b.load(b.image(512, 512, i + '.webp')))); ok('한꺼번에 기다리는 수에 상한이 있다', ws.filter(w => w.waits).length === b.api.CFG.holdMax && b.api.CFG.holdMax >= 16 && b.api.CFG.holdMax <= 48, ws.filter(w => w.waits).length); await b.frames(60); ok('상한을 넘겨도 모두 끝난다', ws.every(w => w.done)); }

  { // 느린 기기: 풀지 못한 채 시간만 넘기면 그림만 늦게 나타난다 → 제때 끝낼 만큼만 기다린다
    ok('기다려서 그림이 늦게 나타나는 시간은 0.3초를 넘지 않는다', start().api.CFG.holdMs <= 300);
    const b = start(), fast = b.ctx.createImageBitmap, stuck = [], many = (n, t) => Array.from({ length: n }, (_, i) => watch(b.load(b.image(512, 512, t + i + '.webp')))), waits = l => l.filter(w => w.waits).length;
    b.ctx.createImageBitmap = (...a) => new Promise(r => stuck.push(() => r(fast(...a)))); const one = many(80, 'a'); await b.frames(3, b.api.CFG.holdMs); ok('다 늦으면 다음에는 적게 기다린다', waits(one) === b.api.CFG.holdMax && one.every(w => w.done) && waits(many(80, 'b')) <= b.api.CFG.holdMax / 2); await b.frames(3, b.api.CFG.holdMs);
    for (let i = 0; i < 6; i++) { many(80, 'c' + i); await b.frames(3, b.api.CFG.holdMs); } const low = waits(many(80, 'd')); ok('그래도 몇 장은 계속 기다려 본다', low >= 2 && low <= 8, low); await b.frames(3, b.api.CFG.holdMs);
    b.ctx.createImageBitmap = fast; for (const f of stuck.splice(0)) f(); await b.frames(80); for (let i = 0; i < 60; i++) { many(4, 'e' + i); await b.frames(4); } const back = waits(many(80, 'f')); ok('제때 끝나기 시작하면 다시 늘린다', back === b.api.CFG.holdMax, back); }
  { // 다 풀렸는데 올릴 차례만 기다리다 시간이 되면, 풀어 둔 것으로 바로 올리고 끝낸다(그냥 끝내면 다음 장면에 <img> 를 다시 푼다)
    const b = start(); b.ctx.requestAnimationFrame = () => {}; const im = b.image(1024, 1024), w = watch(b.load(im)); await b.frames(4); const mid = w.done; await b.frames(3, b.api.CFG.holdMs);
    ok('풀어 둔 그림은 시간이 되면 바로 올린다', !mid && w.done && b.log.gpu.length === 1 && b.log.gpu[0][1] === 'bitmap', [mid, w.done, b.log.gpu.length]); ok('늦은 것으로 세지 않는다', b.api.inspect().heldLate === 0 && b.log.open === 1, [b.api.inspect().heldLate, b.log.open]); }

  // ---- ② 기다리지 않는 때: 예전 그대로 ----
  const now = (name, b, im) => ok(name, watch(b.load(im)).done);
  { const b = start(); now('작은 그림', b, b.image(128, 128)); now('경계: 기준 화소 바로 아래', b, b.image(255, 128)); ok('경계: 기준 화소부터는 기다린다', watch(b.load(b.image(256, 128))).waits); now('그림이 아닌 것', b, { width: 900, height: 900 }); now('빈 값', b, null); now('아직 안 온 그림', b, b.image(0, 0)); }
  { const b = start(); b.ctx.document.getElementById = id => id === 'r1138Curtain' ? {} : null; now('가림막이 아직 덮고 있을 때(기다리면 가림막이 걷힌 뒤에 나타난다)', b, b.image()); }
  { const b = start(); b.ctx.loading = true; now('지역을 불러오는 동안(가림막 뒤에서 모두 올린다)', b, b.image()); b.ctx.loading = false; b.ctx.started = false; now('게임을 시작하기 전', b, b.image()); }
  for (const [name, o] of [['크롬이 아니면', { chromium: false }], ['createImageBitmap 이 없으면', { bitmap: false }], ['꺼 두면', { store: { 'storyworld.r1714.decodeAhead': 'off' } }]]) { const b = start(o); now(name, b, b.image()); }

  // ---- ③ 끝나지 않는 일이 없다 ----
  for (const [name, o] of [['파일을 못 받아도', { fetchOk: false }], ['푼 크기가 달라도', { size: [3, 3] }]]) { const b = start(o), w = watch(b.load(b.image())); await b.frames(); ok(name + ' 끝난다(그 뒤는 예전처럼 바로 읽는다)', w.done && !w.broken); ok(name + ' 비트맵을 흘리지 않는다', b.log.open === 0, b.log.open); }
  { const b = start(); b.ctx.createImageBitmap = () => new Promise(() => {}); const w = watch(b.load(b.image())); await b.frames(5); const mid = w.done; await b.frames(3, b.api.CFG.holdMs); ok('끝내 안 풀려도 정한 시간 뒤에는 끝난다', !mid && w.done); ok('그 시간은 1초를 넘지 않는다', b.api.CFG.holdMs > 0 && b.api.CFG.holdMs <= 1000, b.api.CFG.holdMs); }
  { const b = start(), w = watch(b.load(b.image())); b.ctx.loading = true; await b.frames(3); ok('기다리는 사이 지역을 옮기면 바로 끝난다', w.done); }
  { const b = start(), w = watch(b.load(b.image())); b.api.set(false); await settle(); ok('기다리는 사이 꺼도 바로 끝난다', w.done); }
  { const b = start(), im = b.image(); b.ctx.__STORYWORLD_PHASE1__.controller.state.three.renderer.initTexture = () => { throw Error('문맥 잃음'); }; const w = watch(b.load(im)); await b.frames(); ok('올리다 오류가 나도 끝난다', w.done && !w.broken); }
  { const b = start(); delete b.ctx.__STORYWORLD_PHASE1__; const w = watch(b.load(b.image())); await b.frames(); ok('3D 화면이 없어도(2D 로 그릴 때) 끝난다', w.done); }

  // ---- ④ 저사양: 되읽기용 사본은 물을 때만 ----
  { const b = start(); b.ctx.settings.lowFx = true; const w = watch(b.load(b.image())); await b.frames(); ok('저사양은 텍스처만 올려 메모리를 아낀다', w.done && b.log.gpu.length === 1 && b.api.inspect().copies === 0, [b.log.gpu.length, b.api.inspect().copies]); }

  // ---- ⑤ 엔진 addImage ----
  const html = fs.readFileSync(path.join(ROOT, 'runtime-text/index.html'), 'utf8'), from = html.indexOf('function addImage('), src = html.slice(from, html.indexOf('\nfunction imageCrop(', from));
  const loader = ahead => { class Image { constructor() { this.naturalWidth = 512; this.naturalHeight = 256; } set src(_) { queueMicrotask(() => this.onload()); } decode() { return Promise.resolve(); } }
    const assets = new Map(), c = { Image, Error, Promise, Map, Object, String, console, queueMicrotask, location: { protocol: 'https:', href: 'https://x/' }, document: { baseURI: 'https://x/' }, navigator: { userAgentData: {} }, assets, imageCache: new Map(), register: p => (assets.set(p, {}), p), urlFor: p => p, safeImageURL153: String, imageCrop: () => ({}), setTimeout: () => 0, clearTimeout() {} }; c.window = c; if (ahead) c.__STORYWORLD_DECODE_AHEAD_R1714__ = ahead; vm.runInNewContext(src, c); return c.addImage('a.webp'); };
  { let go; const row = loader({ prepare: (im, p) => new Promise(r => { if (p === 'a.webp' && im?.naturalWidth === 512) go = r; }) }), w = watch(row.promise); await settle(); const mid = [row.ready, !!row.image, w.done]; go?.(); await settle(); ok('엔진: 준비가 끝나야 그림이 왔다고 한다', !!go && mid.every(v => v === false) && row.ready === true && !!row.image && w.done && !w.broken, [mid, row.ready]); }
  for (const [name, a] of [['창구가 없으면', null], ['기다릴 것이 없으면', { prepare: () => null }], ['창구가 오류를 내도', { prepare: () => { throw Error('x'); } }], ['준비가 실패해도', { prepare: () => Promise.reject(Error('x')) }]]) { const row = loader(a), w = watch(row.promise); await settle(); ok('엔진: ' + name + ' 바로 쓴다', row.ready === true && w.done && !w.broken && !row.error, row.error); }

  ok('배포본이 같다', read('decode-ahead-r1714.js') === fs.readFileSync(path.join(ROOT, 'runtime-text/decode-ahead-r1714.js'), 'utf8'));
  ok('CI 에서 돈다', fs.readFileSync(path.join(REPO, '.github/workflows/pages.yml'), 'utf8').includes('node r96/qa/r1700/r1719-load-ready-cpu-check.cjs'));
  console.log((count - failed) + '/' + count + ' 통과'); process.exit(failed ? 1 : 0);
})();
