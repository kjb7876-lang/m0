'use strict';
// R1710 그림을 헛되이 푸는 일 두 가지.
//  ① 엔진 addImage 는 받은 그림마다 im.decode() 가 끝나기를 기다렸다. 크롬 계열의 2D 캔버스·WebGL 은 그 결과를 다시 쓰지 않으므로(첫 그리기 39.6ms → 41.3ms)
//    교단 dist06 에서 639장을 푸느라 불러오기만 약 0.9초 길어졌다 → 크롬 계열 데스크톱에서는 기다리지 않는다. 다른 브라우저와 휴대폰(R1000)은 그대로.
//  ② 테두리 굽기(R409)를 다음 장면으로 미루면 그 장면은 원본 시트를 통째로 그래픽 카드에 올린다(한 장 30~45ms) → 아직 올라가 있지 않은 시트는 미루지 않고 굽는다.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const root = path.join(__dirname, '../..'), html = fs.readFileSync(process.env.INDEX || path.join(root, 'runtime-text/index.html'), 'utf8');
const outline = fs.readFileSync(process.env.OUTLINE || path.join(root, 'client-source/combat-read-r409.js'), 'utf8');
let passed = 0, failed = 0;
const check = async (name, run) => { try { await run(); passed++; console.log('PASS', name); } catch (e) { failed++; console.log('FAIL', name, '—', String(e.message).split('\n')[0].slice(0, 200)); } };

// ---- ① 엔진 addImage ----------------------------------------------------------------------------
function loader({chromium = true, phone = false, decode = 'ok', load = 'ok', size = [64, 48]} = {}) {
  const start = html.indexOf('function addImage('), end = html.indexOf('\nfunction imageCrop(', start); assert.ok(start > 0 && end > start);
  const log = {requests: 0, decodes: 0, decoding: 0, crops: 0};
  class Image {
    constructor() { [this.naturalWidth, this.naturalHeight] = size; }
    set src(_) { log.requests++; queueMicrotask(() => (load === 'ok' ? this.onload() : this.onerror())); }
    decode() { log.decodes++; if (decode === 'broken') return Promise.reject(Object.assign(Error('The source image cannot be decoded.'), {name: 'EncodingError'})); if (decode === 'never') return new Promise(() => {}); return Promise.resolve(); }
  }
  const assets = new Map(), context = {Image, Error, Promise, Map, Object, String, console, queueMicrotask, location: {protocol: 'https:', href: 'https://game/'}, document: {baseURI: 'https://game/'}, navigator: chromium ? {userAgentData: {mobile: phone, brands: []}} : {},
    assets, imageCache: new Map(), register: p => (assets.set(p, {}), p), urlFor: p => 'https://game/' + p, safeImageURL153: v => String(v || ''), imageCrop: () => { log.crops++; return {x: 0, y: 0, w: 1, h: 1}; },
    setTimeout: (fn, ms) => (ms < 1000 ? setImmediate(fn) : 0), clearTimeout() {}};
  context.window = context; if (phone) context.__STORYWORLD_MOBILE_R63__ = {isMobile: () => true};
  vm.runInNewContext(html.slice(start, end), context);
  return {log, assets, add: p => context.addImage(p)};
}
const soon = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('끝나지 않음')), 300))]);

// ---- ② R409 굽기 --------------------------------------------------------------------------------
function baker(gpu) {
  let clock = 0; const canvas = () => ({width: 0, height: 0, getContext: () => ({drawImage() { clock += 2; }, getImageData: (x, y, w, h) => ({data: new Uint8ClampedArray(w * h * 4).fill(255)}), createImageData: (w, h) => ({data: new Uint8ClampedArray(w * h * 4)}), putImageData() {}, fillRect() {}})});
  const context = {console, performance: {now: () => clock}, setInterval: () => 0, document: {createElement: canvas}, localStorage: {getItem: () => null, setItem() {}}}; context.window = context;
  if (gpu) context.__STORYWORLD_PHASE1__ = {controller: {state: {three: {commands: gpu}}}};
  vm.runInNewContext(outline, context); const api = context.__STORYWORLD_COMBAT_READ_R409__;
  return {frame: () => api.process([{kind: 'image'}]), bake: (img, i) => !!api.bake(img, i * 10, 0, 60, 80, 4, 'enemy'), stats: () => api.inspect().stats};
}
const sheet = name => ({width: 2000, height: 800, src: 'https://game/assets/' + name});

(async () => {
  await check('크롬 데스크톱: 받은 그림을 풀지 않고 바로 쓸 수 있게 한다', async () => {
    const L = loader({decode: 'never'}), rows = Array.from({length: 40}, (_, i) => L.add(`assets/${i}.webp`)); await soon(Promise.all(rows.map(r => r.promise)));
    assert.equal(L.log.decodes, 0); assert.ok(rows.every(r => r.ready && r.image && r.crop && !r.error)); assert.equal(L.log.crops, 40); assert.ok([...L.assets.values()].every(a => a.loaded && !a.failed));
  });
  await check('다른 브라우저: 예전처럼 다 풀릴 때까지 기다린다', async () => {
    const L = loader({chromium: false}), row = L.add('assets/a.webp'); await soon(row.promise); assert.equal(L.log.decodes, 1); assert.equal(row.ready, true);
    const slow = loader({chromium: false, decode: 'never'}).add('assets/a.webp'); await assert.rejects(soon(slow.promise), /끝나지 않음/); assert.equal(slow.ready, false);
  });
  await check('다른 브라우저: 깨진 그림은 세 번 시도한 뒤 decode 단계 진단을 남긴다', async () => {
    const L = loader({chromium: false, decode: 'broken'}), row = L.add('assets/bad.webp'); await assert.rejects(soon(row.promise)); assert.equal(L.log.requests, 3);
    assert.equal(JSON.stringify(row.attempts153.map(a => [a.stage, a.attempt, a.errorClass])), JSON.stringify([['decode', 1, 'EncodingError'], ['decode', 2, 'EncodingError'], ['decode', 3, 'EncodingError']])); assert.equal(L.assets.get('assets/bad.webp').failed, true);
  });
  await check('휴대폰: decode 를 부르는 길을 그대로 둔다(R1000 이 받기 끝만 기다리게 바꿔 놓은 것)', async () => {
    const L = loader({phone: true}), row = L.add('assets/a.webp'); await soon(row.promise); assert.equal(L.log.decodes, 1); assert.equal(row.ready, true);
  });
  await check('크롬 데스크톱: 못 받은 그림·크기 0 인 그림은 여전히 세 번 시도하고 실패로 남는다', async () => {
    for (const [options, stage] of [[{load: 'fail'}, 'load'], [{size: [0, 0]}, 'dimensions']]) { const L = loader(options), row = L.add('assets/x.webp'); await assert.rejects(soon(row.promise)); assert.equal(L.log.requests, 3); assert.ok(row.attempts153.every(a => a.stage === stage)); assert.equal(row.ready, false); assert.ok(row.error); }
  });
  await check('같은 그림을 여러 번 부르면 한 번만 받는다', async () => { const L = loader(), a = L.add('assets/a.webp'), b = L.add('assets/a.webp'); await soon(a.promise); assert.equal(a, b); assert.equal(L.log.requests, 1); });

  const overBudget = (B, first) => { B.frame(); for (let i = 0; i < 8; i++) B.bake(first, i); };/* 가짜 시계: 그리기 한 번 2ms → 6ms 를 넘긴다 */
  await check('올라가 있지 않은 시트는 예산을 넘겨도 구워 원본이 통째로 올라가지 않게 한다', () => {
    const B = baker({textures: new Map(), r89Idle: new Map()}), late = sheet('late.webp'); overBudget(B, sheet('a.webp')); const before = B.stats().bakeDeferred || 0; assert.equal(B.bake(late, 0), true); assert.equal(B.stats().bakeDeferred || 0, before);
  });
  await check('이미 올라가 있는 시트(쓰는 중·쉬는 중)는 예전처럼 다음 장면으로 미룬다', () => {
    for (const where of ['textures', 'r89Idle']) { const late = sheet('late.webp'), first = sheet('a.webp'), gpu = {textures: new Map(), r89Idle: new Map()}, B = baker(gpu); gpu[where].set(late, {}); gpu.textures.set(first, {}); overBudget(B, first); const before = B.stats().bakeDeferred; assert.ok(before > 0); assert.equal(B.bake(late, 0), false, where); assert.equal(B.stats().bakeDeferred, before + 1); B.frame(); assert.equal(B.bake(late, 0), true); }
  });
  await check('쉬는 텍스처 목록이 없어도, 화면 정보가 없어도 멈추지 않는다(없으면 예전처럼 미룬다)', () => {
    const late = sheet('late.webp'), idle = baker({textures: new Map()}); overBudget(idle, sheet('a.webp')); assert.equal(idle.bake(late, 0), true);
    const none = baker(null); overBudget(none, sheet('a.webp')); assert.equal(none.bake(late, 0), false); assert.equal(none.stats().errors || 0, 0);
  });
  console.log(`R1710 ${passed}/${passed + failed}`); process.exit(failed ? 1 : 0);
})();
