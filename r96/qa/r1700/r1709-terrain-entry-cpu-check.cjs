'use strict';
// R1709 지역에 들어설 때 첫 장면이 서던 일(유기 지형 cave-r204 의 거리장·그림·메시).
//  ① 값은 옛 코드와 비트까지 같다(기준: r1709-gold.json — 옛 코드로 뽑은 해시). ② 되풀이 계산이 크게 줄었다.
//  ③ 불러오는 화면에서 미리 센 것은 첫 장면에서 한 번만 쓰고, 그 전에는 판정·그림이 바뀌지 않는다. ④ 늦거나 어긋나면 버리고 예전처럼 센다.
//  실제 build 를 진짜 three.js 로 끝까지 돌린다(그래픽 카드 호출만 빈 껍데기). 기준을 다시 뽑기: CAVE=<옛 파일> GOLD=write node 이파일
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), assert = require('node:assert/strict');
const {createHash} = require('node:crypto'), {pathToFileURL} = require('node:url');
const root = path.join(__dirname, '../../..'), goldFile = path.join(__dirname, 'r1709-gold.json');
const source = fs.readFileSync(process.env.CAVE || path.join(root, 'r96/client-source/cave-r204.js'), 'utf8');
const writing = process.env.GOLD === 'write', gold = writing ? {} : JSON.parse(fs.readFileSync(goldFile, 'utf8'));
let failed = 0, passed = 0;
const check = async (name, run) => { try { await run(); passed++; console.log('PASS', name); } catch (e) { failed++; console.log('FAIL', name, '—', String(e.message).split('\n')[0].slice(0, 220)); } };
const digest = v => createHash('sha256').update(typeof v === 'string' ? v : Buffer.from(v.buffer, v.byteOffset, v.byteLength)).digest('hex').slice(0, 16);
const golden = (name, got) => { if (writing) gold[name] = got; else assert.deepEqual(got, gold[name]); };

// ---- 시험용 레이아웃 -------------------------------------------------------------------------
const cellsOf = rects => { const out = []; for (const [x0, y0, x1, y1] of rects) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) out.push([x, y]); return out; };
const door = (id, x, y) => ({id, x, y, width: 3, depth: .3});
const LAYOUTS = {
  방과통로: {bounds: [0, 0, 44, 36], floorCells: cellsOf([[3, 3, 16, 15], [16, 7, 25, 10], [25, 4, 41, 18], [30, 18, 33, 24], [22, 24, 41, 33], [8, 15, 10, 28], [8, 26, 22, 28]]), entry: {x: 6, y: 6}, gate: {x: 38, y: 30}, starts: [{x: 7, y: 8}], worldR74: {doors: [{x: 25, y: 8.5, width: 3}, {x: 31.5, y: 24, width: 3}]},
    walls: [{id: 'w1', endpoints: [[33, 5], [33, 13]], height: 2.8}, {id: 'w2', endpoints: [[26, 28], [34, 28]], height: 2.8}, door('door-1', 25, 8.5), {id: 'plain', x: 12, y: 9, width: 2, depth: .3}]},
  바닥없음: {bounds: [0, 0, 12, 10], floorCells: [], walls: []},
  가장자리: {bounds: [0, 0, 20, 18], floorCells: [...cellsOf([[0, 0, 9, 18], [9, 8, 20, 9], [16, 0, 20, 18]]), [3, 3], [3, 3], [-9, 2], [40, 5], {x: 12, y: 7}, {x: 12, y: 10}], entry: {x: 1, y: 1}, walls: [{id: 'thin', endpoints: [[4, 2], [4, 16]]}, {id: 'dot', endpoints: [[6, 6], [6, 6]]}]}
};
const PROTECT = {방과통로: [[6, 6, 1.6], [25, 8.5, 2.4], [39.6, 17.2, 1.3], [9, 27, 1], [28, 25, 1]], 바닥없음: [], 가장자리: [[1, 1, 1.6], [17, 9, 1]]};
const CONFIG = {
  야외: {seed: 0x2a17, bulge: 1.1, hiTop: 1.7, loTop: .5, boulders: 1 / 60, decalMix: null, web: true},
  실내: {seed: 0x51f3, bulge: 0, hiTop: 1.4, loTop: .4, thick: 1.4}
};

// ---- 순수 계산만 잘라 돌리기 -----------------------------------------------------------------
function pure(stats) {
  const cut = (a, b) => { const i = source.indexOf(a), j = source.indexOf(b, i); assert.ok(i >= 0 && j > i, `자를 자리 없음: ${a}`); return source.slice(i, j); };
  const tex = source.includes('function blotches(') ? 'function blotches(' : 'function fieldTex(';
  const body = [cut('// ---- 결정적 난수', '// ---- 통로 넓히기'), cut(tex, 'let SEED=1;'), cut('function topMesh(', '// R218 실내 골격'), cut('function decalMesh(', 'function blobTex(')].join('\n')
    .replace(/function hash2\(x,y,s\)\{/, '$&stats.corners++;').replace(/function rawTop\(F,cfg,x,y\)\{/, '$&stats.tops.push(x+","+y);');
  return new Function('stats', `'use strict';const R=4,M=8,prefs={round:true},keepVoid=()=>false;let SEED=1;const ZONES_SEED=()=>SEED;${body}
    return {field,fieldTex,faceMesh,pillarMesh,topMesh,decalMesh,vnoise,fbm,seed:v=>SEED=v,fbmRows:typeof fbmRows==='function'?fbmRows:null,hyp:typeof hyp==='function'?hyp:null};`)(stats);
}
const geometryDigest = g => digest(Object.keys(g.attributes).sort().map(k => k + digest(g.attributes[k].array)).join() + (g.index ? digest(g.index.array) : ''));

// ---- 가짜 브라우저 + 진짜 three.js ------------------------------------------------------------
function stage(T, options = {}) {
  const log = {pixelReads: 0, disposed: 0, atlases: 0, layoutAsked: 0}, timers = [], images = [];
  class Canvas {
    constructor() { this.width = 300; this.height = 150; this.ops = []; }
    getContext() {
      const canvas = this, style = {};
      return this.ctx ||= new Proxy(style, {
        get(_, key) {
          if (key === 'getImageData') return (x, y, w, h) => { log.pixelReads++; const data = new Uint8ClampedArray(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4, inside = i > w * .1 && i < w * .9 && j > h * .15 && j < h * .85; data[k] = 40 + i; data[k + 1] = 60 + j; data[k + 2] = 90; data[k + 3] = inside ? 255 : 0; } return {data, width: w, height: h}; };
          if (key === 'putImageData') return id => canvas.ops.push('put' + digest(id.data));
          if (/Gradient$/.test(key)) return (...a) => { canvas.ops.push(key + a); return {addColorStop: (...s) => canvas.ops.push('stop' + s)}; };
          if (key in style) return style[key];
          return (...a) => { canvas.ops.push(key + a.map(v => v instanceof Canvas ? 'canvas' + digest(v.ops.join()) : v?.name || v)); };
        },
        set(_, key, value) { style[key] = value; canvas.ops.push(key + '=' + (typeof value === 'object' ? 'obj' : value)); return true; }
      });
    }
  }
  class Image {
    constructor() { this.naturalWidth = 96; this.naturalHeight = 64; images.push(this); }
    set src(url) { this.name = url; if (!options.holdImages) queueMicrotask(() => this.onload()); }
  }
  const window = {matchMedia: () => ({matches: true}), localStorage: {getItem: () => null}};
  class ThreeRenderer { render() {} }
  window.StoryPhase1 = {ThreeRenderer};
  const layouts = options.layouts || {};
  window.__STORYWORLD_EXPLORATION__ = {layout: id => { log.layoutAsked++; return layouts[id]; }};
  const env = {window, Image, HTMLCanvasElement: Canvas, document: {createElement: () => new Canvas()}, localStorage: window.localStorage, setInterval() {}, setTimeout: fn => { timers.push(fn); },
    enterRegion: async (id, ...rest) => options.enter(game, id, ...rest), blocked: () => false};
  const names = ['window', 'Image', 'HTMLCanvasElement', 'document', 'localStorage', 'setInterval', 'setTimeout'];
  const page = new Function('env', `let {${names}}=env,{enterRegion,blocked}=env,room=null,player=null,layer='STORY',zone=null,loading=false,modal=false,storyScene=null,shake=0,route=[],time=0;const requestAnimationFrame=()=>{},toast=()=>{},ensureImages=async()=>{};
${source}
return {enter:(...a)=>enterRegion(...a),blocked:(...a)=>blocked(...a),set:o=>{if('room'in o)room=o.room;if('zone'in o)zone=o.zone;if('loading'in o)loading=o.loading;}};`)(env);
  const r = new ThreeRenderer();
  Object.assign(r, {T, spatialRoot: new T.Group(), spatialResources: new Set(), spatialBuilt: true, sceneGeneration: 1, camera: new T.OrthographicCamera(-10, 10, 10, -10, .1, 100),
    renderer: {domElement: {width: 640, height: 360}, capabilities: {getMaxAnisotropy: () => 4}, getRenderTarget: () => null, setRenderTarget() {}, render() {}, compile() {}}});
  r.camera.position.set(20, 16.3, 20); r.camera.lookAt(0, 0, 0); r.camera.updateMatrixWorld();
  if (!options.lateRenderer) window.__STORYWORLD_PHASE1__ = {controller: {state: {three: r}}};
  const game = {page, r, log, timers, images, layouts, inspect: () => window.__STORYWORLD_CAVE_R204__.inspect(),
    room: id => ({id, layer: 'STORY', exploration: layouts[id], props: [{id: 'box', x: 12, y: 8, radius: .5}], enemies: [{x: 30, y: 10}]}),
    async settle(rounds = 60) { for (let i = 0; i < rounds; i++) { const due = timers.splice(0); for (const fn of due) fn(); await new Promise(done => setImmediate(done)); } },
    async show(id) { const room = game.room(id); page.set({room, zone: id, loading: false}); r.render({zone: id, layer: 'STORY', exploration: room.exploration, commands: [], entities: []}); await game.settle(6); return room; }};
  return game;
}
// 지어진 지형 전체: 메시·그림·순서·재질까지
function sceneDigest(r) {
  const parts = [], picture = t => !t ? '-' : t.image?.data ? digest(t.image.data) : t.image?.ops ? digest(t.image.ops.join()) : t.image?.name || (t.image?.width + 'x' + t.image?.height);
  r.__r204.group.traverse(o => parts.push([o.name, o.type, o.renderOrder, o.layers.mask, o.position.toArray(), o.scale.toArray(), o.center?.toArray(), o.isMesh ? geometryDigest(o.geometry) : '', o.material ? [o.material.type, o.material.color.toArray(), o.material.opacity, picture(o.material.map), o.material.customProgramCacheKey?.()] : ''].flat(3).join('|')));
  const pictures = [...r.spatialResources].filter(x => x.isTexture).map(picture).sort();
  return {pieces: parts.length, scene: digest(parts.join('\n')), pictures: digest(pictures.join('\n'))};
}
// 엔진 enterRegion 흉내: 앞선 창 때문에 조금 늦게 loading 을 켜고, 지역 그림을 기다리는 동안 다른 일이 돌게 둔 뒤 끝낸다
const entering = (options = {}) => async (game, id) => { for (let i = 0; i < 3; i++) await new Promise(done => setImmediate(done)); if (options.refuse) return false; game.page.set({loading: true}); await game.settle(options.rounds ?? 40); options.beforeEnd?.(game, id); game.page.set({loading: false}); return true; };

(async () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'r1709-')), core = path.join(temp, 'three.core.mjs');
  fs.copyFileSync(path.join(root, 'docs/vendor/three/build/three.core.js'), core);
  const T = await import(pathToFileURL(core));
  const OUTDOOR = 'dist06', INDOOR = 'ep1a08';

  // ① 값이 비트까지 같다
  for (const [kind, cfg] of Object.entries(CONFIG)) for (const name of Object.keys(LAYOUTS)) await check(`거리장·그림·메시가 옛 값과 같다: ${kind} ${name}`, () => {
    const X = pure({corners: 0, tops: []}), F = X.field(LAYOUTS[name], cfg, PROTECT[name]);
    F.doors = (LAYOUTS[name].worldR74?.doors || []).map(d => [d.x, d.y, 4.5]); X.seed(cfg.seed);
    const out = {f: digest(F.f), raw: digest(F.raw), G: digest(F.G), inside: digest(F.inside), bulged: F.bulgedCells, tex: digest(X.fieldTex(T, {spatialResources: new Set()}, F).image.data)};
    for (const mesh of ['faceMesh', 'pillarMesh', 'topMesh', 'decalMesh']) out[mesh] = geometryDigest(X[mesh](T, F, cfg, null));
    golden(`${kind} ${name}`, out);
  });
  await check('줄 단위 노이즈가 점 단위 노이즈와 한 비트도 다르지 않다', () => {
    const X = pure({corners: 0, tops: []}); assert.ok(X.fbmRows, 'fbmRows 없음');
    for (const [k, b, s, o] of [[.2, 0, 77, 3], [.62, 0, 110, 2], [.11, 0, 7, 4], [.31, 9, 19, 3], [-.4, -3.3, -5, 1]]) { const row = X.fbmRows(97, k, b, s, o); for (const j of [0, 1, 2, 3, 9, 10, 60, 5]) { const got = row(j).slice(); for (let i = 0; i < 97; i++) assert.equal(got[i], X.fbm(((i + .5) / 4 - 8) * k + b, ((j + .5) / 4 - 8) * k, s, o), `k=${k} i=${i} j=${j}`); } }
  });
  await check('빗변 셈이 Math.hypot 과 한 비트도 다르지 않다(0·음수·아주 작고 큰 수)', () => {
    const X = pure({corners: 0, tops: []}); assert.ok(X.hyp, 'hyp 없음'); let seed = 9; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 - .5;
    for (const [a, b] of [[0, 0], [-0, 0], [3, 4], [-3, 0], [1e-300, 1e-300], [1e200, -1e200], [5e-324, 0]]) assert.equal(X.hyp(a, b), Math.hypot(a, b), `${a},${b}`);
    for (let i = 0; i < 20000; i++) { const a = rnd() * 10 ** (i % 9 - 4), b = rnd() * 10 ** (i % 7 - 3); assert.equal(X.hyp(a, b), Math.hypot(a, b), `${a},${b}`); }
  });

  // ② 되풀이가 줄었다(옛 코드: 거리장·그림에 모서리 난수 점당 48번, 윗면 높이 되재기)
  await check('모서리 난수를 옛 코드의 10분의 1도 뽑지 않는다', () => {
    const stats = {corners: 0, tops: []}, X = pure(stats), F = X.field(LAYOUTS.방과통로, CONFIG.야외, PROTECT.방과통로); F.doors = []; X.fieldTex(T, {spatialResources: new Set()}, F);
    if (writing) gold.corners = stats.corners; else assert.ok(stats.corners * 10 < gold.corners, `${stats.corners} / 옛 ${gold.corners}`);
  });
  await check('절벽 앞면과 윗면이 같은 자리의 바위 높이를 두 번 재지 않는다', () => {
    const stats = {corners: 0, tops: []}, X = pure(stats), F = X.field(LAYOUTS.방과통로, CONFIG.야외, PROTECT.방과통로); F.doors = []; stats.tops = []; X.faceMesh(T, F, CONFIG.야외, null); X.topMesh(T, F, CONFIG.야외, null);
    assert.ok(stats.tops.length > 1000); assert.equal(stats.tops.length - new Set(stats.tops).size, 0, `되잰 자리 ${stats.tops.length - new Set(stats.tops).size} / ${stats.tops.length}`);
  });
  await check('적어 둔 높이는 설정이나 문 자리가 바뀌면 다시 잰다', () => {
    const X = pure({corners: 0, tops: []}), F = X.field(LAYOUTS.방과통로, CONFIG.야외, PROTECT.방과통로), height = () => geometryDigest(X.topMesh(T, F, CONFIG.야외, null)); F.doors = [];
    const plain = height(); F.doors = [[25, 8.5, 4.5]]; const withDoor = height(), other = geometryDigest(X.topMesh(T, F, {...CONFIG.야외, hiTop: 2.4}, null));
    assert.notEqual(plain, withDoor); assert.notEqual(withDoor, other); F.doors = []; assert.equal(height(), plain);
  });

  // ③ 실제 build 를 끝까지
  const layouts = () => ({[OUTDOOR]: structuredClone(LAYOUTS.방과통로), [INDOOR]: structuredClone(LAYOUTS.방과통로)});
  const built = (game, name) => { const {stats, lastError} = game.inspect(); assert.equal(stats.errors, 0, lastError); assert.equal(stats.builds, 1); assert.equal(game.r.__r204.pending, false); golden(name, sceneDigest(game.r)); return stats; };
  for (const [id, name] of [[OUTDOOR, '야외 지형'], [INDOOR, '실내 장식']]) {
    await check(`${name}: 미리 세지 못해도 옛 장면 그대로 지어진다`, async () => { const game = stage(T, {layouts: layouts()}); await game.show(id); built(game, name); });
    await check(`${name}: 불러오는 동안 미리 세고, 첫 장면에서 그것을 써서 옛 장면 그대로 짓는다`, async () => {
      const game = stage(T, {layouts: layouts(), enter: entering()}); assert.equal(await game.page.enter(id), true);
      const ready = game.inspect(); assert.equal(ready.stats.warmed, 1, '미리 세기가 끝나지 않음'); assert.equal(ready.stats.builds, 0); assert.equal(game.r.spatialRoot.children.length, 0); assert.equal(ready.field, null);
      const reads = game.log.pixelReads; await game.show(id); const stats = built(game, name); assert.equal(stats.warmUsed, 1);
      if (id === INDOOR) assert.equal(game.log.pixelReads, reads, '첫 장면이 그림을 또 되읽음');
    });
  }
  await check('첫 장면을 그리기 전에는 판정이 바뀌지 않는다', async () => {
    const game = stage(T, {layouts: layouts(), enter: entering()}), spots = []; await game.page.enter(OUTDOOR); const room = game.room(OUTDOOR); game.page.set({room, zone: OUTDOOR});
    for (let x = 3; x < 42; x += .5) for (let y = 3; y < 34; y += .5) spots.push([x, y]);
    assert.ok(spots.every(([x, y]) => !game.page.blocked(x, y, .27, room))); game.r.render({zone: OUTDOOR, layer: 'STORY', exploration: room.exploration, commands: [], entities: []}); await game.settle(6);
    assert.ok(spots.some(([x, y]) => game.page.blocked(x, y, .27, room)), '지은 뒤에는 바위가 막아야 한다');
  });

  // ④ 어긋나면 버린다
  await check('미리 센 뒤 벽이 바뀌면 버리고 다시 센다', async () => {
    const wall = {id: 'late', endpoints: [[10, 4], [10, 12]], height: 2.8}, cold = stage(T, {layouts: layouts()}); cold.layouts[OUTDOOR].walls.push(wall); await cold.show(OUTDOOR);
    const game = stage(T, {layouts: layouts(), enter: entering({beforeEnd: (g, id) => g.layouts[id].walls.push(wall)})}); await game.page.enter(OUTDOOR); assert.equal(game.inspect().stats.warmed, 1); await game.show(OUTDOOR);
    assert.equal(game.inspect().stats.warmUsed || 0, 0); assert.equal(game.inspect().stats.errors, 0); assert.deepEqual(sceneDigest(game.r), sceneDigest(cold.r)); assert.notEqual(sceneDigest(game.r).scene, gold['야외 지형'].scene);
  });
  await check('다른 지역의 첫 장면은 앞 지역에서 미리 센 것을 쓰지 않고 놓아 준다', async () => {
    const game = stage(T, {layouts: layouts(), enter: entering()}); await game.page.enter(OUTDOOR); await game.show(INDOOR); const {stats, lastError} = game.inspect(); assert.equal(stats.errors, 0, lastError);
    assert.equal(stats.warmed, 1); assert.equal(stats.warmUsed || 0, 0); assert.deepEqual(sceneDigest(game.r), gold['실내 장식']); game.r.sceneGeneration++; await game.show(OUTDOOR); assert.equal(game.inspect().stats.warmUsed || 0, 0);
  });
  await check('입장이 거절되면 레이아웃을 묻지 않고 기다림도 끝낸다', async () => {
    const game = stage(T, {layouts: layouts(), enter: entering({refuse: true})}); assert.equal(await game.page.enter(OUTDOOR), false); game.timers.splice(0, 1); await game.settle(10);
    assert.equal(game.log.layoutAsked, 0); assert.equal(game.timers.length, 0); assert.equal(game.inspect().stats.warmed || 0, 0);
  });
  await check('그림이 늦으면 첫 장면이 기다리지 않고 거리장만 미리 센 것을 쓴다', async () => {
    const game = stage(T, {layouts: layouts(), holdImages: true, enter: entering()}); await game.page.enter(OUTDOOR); assert.equal(game.inspect().stats.warmed || 0, 0);
    const room = game.room(OUTDOOR); game.page.set({room, zone: OUTDOOR}); game.r.render({zone: OUTDOOR, layer: 'STORY', exploration: room.exploration, commands: [], entities: []}); for (const im of game.images) im.onload(); await game.settle(20);
    assert.equal(built(game, '야외 지형').warmUsed, 1);
  });
  await check('그래픽 화면이 아직 없을 때도 거리장은 미리 세고, 지형은 그대로 지어진다', async () => {
    const game = stage(T, {layouts: layouts(), lateRenderer: true, enter: entering()}); await game.page.enter(OUTDOOR); await game.show(OUTDOOR); assert.equal(built(game, '야외 지형').warmUsed, 1);
  });
  await check('두 번째 입장(이미 센 거리장)도 같은 장면이고 그림 둘레를 다시 재지 않는다', async () => {
    const game = stage(T, {layouts: layouts(), enter: entering()}); await game.page.enter(OUTDOOR); await game.show(OUTDOOR); const first = game.log.pixelReads, once = sceneDigest(game.r);
    game.r.sceneGeneration++; game.r.spatialRoot.clear(); game.r.spatialResources.clear(); await game.page.enter(OUTDOOR); await game.show(OUTDOOR);
    assert.equal(game.inspect().stats.errors, 0); assert.equal(game.inspect().stats.builds, 2); assert.deepEqual(sceneDigest(game.r), once); assert.ok(game.log.pixelReads - first < first, `되읽기 ${first} → ${game.log.pixelReads - first}`);
  });

  fs.rmSync(temp, {recursive: true, force: true});
  if (writing) { fs.writeFileSync(goldFile, JSON.stringify(gold, null, 1) + '\n'); console.log('기준을 새로 씀'); return; }
  console.log(`R1709 ${passed}/${passed + failed}`); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
