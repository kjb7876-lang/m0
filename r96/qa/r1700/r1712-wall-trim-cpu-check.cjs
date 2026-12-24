'use strict';
// R1712 — 지역에 들어간 직후 한 장면이 0.4~0.8초 멈추던 것.
//  ① R287 이 맵 전체를 4×4 화면 밖 판에 미리 그릴 때, three 가 그 판의 색 규격을 화면과 다르게 보아
//     화면에는 한 번도 안 쓰는 셰이더 한 벌(27개)을 통째로 더 만들었다 → 판의 규격을 화면과 같게.
//  ② 벽 테두리(R90)는 벽 목록이 바뀔 때마다 상자를 하나씩 만들어 배열로 이어 붙였다(한 번 40~216ms) → 숫자 배열에 바로 쓴다.
//  그림은 그대로여야 하므로 점·법선·그림 좌표를 옛 코드(fixtures/wall-trim-reference.cjs)와 바이트로 견준다.
//  SRC_DIR=<옛 client-source> 를 주면 고치기 전 코드로 돌려 볼 수 있다.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.resolve(__dirname, '../..'), REPO = path.resolve(ROOT, '..');
const SRC = process.env.SRC_DIR || path.join(ROOT, 'client-source');
const read = name => fs.readFileSync(path.join(SRC, name), 'utf8');
const THREE_FILE = path.join(REPO, 'docs/vendor/three/build/three.module.js');
let failed = 0, count = 0;
const ok = (name, pass, detail) => { count++; if (!pass) failed++; console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' ' + JSON.stringify(detail))); };

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

// 실제 벽처럼: 상자 벽, 겹침, 맞닿음, 비스듬한 벽, 색인 없는 벽, 바닥에 붙은 낮은 판, 크기 0
function walls(T, seed, n, materials) {
  const R = rng(seed), out = [], grid = v => Math.round(v * 4) / 4;
  for (let k = 0; k < n; k++) {
    const across = R() < .5, len = grid(1 + R() * 7), thick = R() < .2 ? grid(.5 + R()) : .24, h = R() < .85 ? 2.85 : grid(.5 + R() * 3);
    let g = new T.BoxGeometry(across ? len : thick, h, across ? thick : len);
    if (R() < .25) g = g.toNonIndexed();
    const m = new T.Mesh(g, R() < .3 ? [materials[k % materials.length], materials[0]] : materials[k % materials.length]);
    m.position.set(grid(R() * 44) - 12, h / 2, grid(R() * 44) - 12);
    if (R() < .12) m.rotation.y = R() * Math.PI;
    if (R() < .05) m.scale.set(1, 1, 0);
    if (R() < .06) m.position.y = -h / 2 + .1;
    m.layers.set(2); m.name = 'wall-' + k; out.push(m);
  }
  return out;
}

const bytes = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
const same = (a, b) => a.length === b.length && bytes(a).equals(bytes(b));

(async () => {
  const T0 = await import(THREE_FILE), reference = require('./fixtures/wall-trim-reference.cjs')();
  // 새 물체를 몇 개나 만드는지 세는 three
  const made = { box: 0, vector: 0 }, T = { ...T0 };
  T.BoxGeometry = class extends T0.BoxGeometry { constructor(...a) { super(...a); made.box++; } };
  T.Vector3 = class extends T0.Vector3 { constructor(...a) { super(...a); made.vector++; } clone() { return new T.Vector3(this.x, this.y, this.z); } };

  function world() {
    class Renderer {
      render() { this.camera.layers.set(1); this.renderer.render(this.scene, this.camera); this.camera.layers.set(2); this.renderer.render(this.scene, this.camera); }
      clearScene() { this.spatialRoot.clear(); } dispose() { this.clearScene(); }
    }
    const pref = { localLights: false, walls: true, atmosphere: false };
    const window = { StoryPhase1: { ThreeRenderer: Renderer, explorationBlocked: () => false }, __STORYWORLD_VISUAL_R90__: { prefs: () => ({ ...pref }) } };
    const context = vm.createContext({ window, document: { querySelector: () => null }, localStorage: { getItem: () => null, setItem() {} }, performance: { now: () => 0 }, console });
    vm.runInContext(read('visual-r90-world.js'), context);
    const r = new Renderer(); r.T = T; r.scene = new T0.Scene(); r.camera = new T0.PerspectiveCamera(); r.spatialRoot = new T0.Group(); r.scene.add(r.spatialRoot);
    r.wallRows = new Map(); r.floorRows = new Map(); r.backdropRows = new Map(); r.commands = { rows: new Map() };
    r.projection = { width: 1280, height: 720, zoom: 1, worldToScreen: (x, y) => ({ x: 640 + (x - y) * 24, y: 360 + (x + y) * 12 }) };
    r.renderer = { domElement: { width: 1280, height: 720 }, render() {} };
    const frame = { layer: 'STORY', zone: 'u201', time: 1, entities: [{ hero: true, x: 0, y: 0 }], props: [], commands: [], settings: {}, exploration: {} };
    const put = list => { for (const e of r.wallRows.values()) r.spatialRoot.remove(e.mesh); r.wallRows.clear(); list.forEach((mesh, i) => { r.spatialRoot.add(mesh); r.wallRows.set('w' + i, { mesh }); }); };
    return { r, frame, put, pref, api: window.__STORYWORLD_SPATIAL_R90__, trim: () => r.r90WallTrim };
  }
  const materials = [0x777777, 0x555555, 0x333333].map(color => new T0.MeshStandardMaterial({ color }));
  function against(name, list) {
    const w = world(); w.put(list); w.r.render(w.frame);
    const want = reference.rims({ T: T0 }, w.api.wallSources(w.r)), got = w.trim(), detail = { want: want.groups.length, got: got?.children.length };
    let good = w.api.inspect().stats.errors === 0 && !!got && got.children.length === want.groups.length;
    if (good) want.groups.forEach((g, i) => {
      const mesh = got.children[i], A = mesh.geometry.attributes, B = g.geometry.attributes;
      if (mesh.userData.r90SourceMaterial !== g.material || !!mesh.geometry.index !== !!g.geometry.index || Object.keys(A).join() !== Object.keys(B).join()) { good = false; detail.group = i; return; }
      for (const k of Object.keys(B)) if (A[k].itemSize !== B[k].itemSize || A[k].count !== B[k].count || !same(A[k].array, B[k].array)) { good = false; detail[k] = i; }
    });
    const c = got?.userData.counts || {};
    ok(name, good && c.edges === want.data.edges.length && c.posts === want.data.posts.length && c.topTriangles === want.data.topTriangles, { ...detail, counts: c, edges: want.data.edges.length, posts: want.data.posts.length });
    return want.data.edges.length;
  }

  // ---- 그림 그대로 ----
  let edges = 0;
  for (const [seed, n] of [[3, 1], [11, 2], [19, 12], [29, 60], [41, 140], [53, 300]]) edges += against('벽 ' + n + '개의 테두리가 옛 코드와 바이트까지 같다', walls(T0, seed, n, materials));
  ok('견준 테두리가 충분히 많다(500줄 이상)', edges > 500, edges);
  {
    const flat = [0, 1, 2].map(i => { const m = new T0.Mesh(new T0.PlaneGeometry(2, 2), materials[0]); m.position.set(i * 3, 1, 0); return m; });
    const w = world(); w.put(flat); w.r.render(w.frame);
    ok('윗면이 없는 벽만 있으면 테두리도 없다(오류 없음)', w.trim()?.children.length === 0 && w.api.inspect().stats.errors === 0, w.api.inspect());
    w.put([]); w.r.render(w.frame); ok('벽이 하나도 없으면 테두리 묶음을 두지 않는다', !w.trim());
  }

  // ---- 일의 양 ----
  {
    const w = world(), list = walls(T0, 71, 260, materials); w.put(list); made.box = made.vector = 0; w.r.render(w.frame);
    const n = w.trim().userData.counts.edges;
    ok('테두리를 만들 때 상자 물체를 하나도 만들지 않는다', made.box === 0, { boxes: made.box, edges: n });
    ok('새 점 물체는 결과에 남는 점 수(테두리 1줄에 2개)를 넘지 않는다', made.vector <= n * 2 + 8, { vectors: made.vector, edges: n });
    const g = w.trim().children[0].geometry.attributes.position; ok('점 배열은 필요한 크기로 한 번에 잡는다', g.array.length === g.count * 3 && g.array.buffer.byteLength === g.array.byteLength);
  }

  // ---- 언제 다시 짓는가 ----
  {
    const w = world(), list = walls(T0, 83, 40, materials), builds = () => w.api.inspect().stats.wallBuilds; w.put(list); w.r.render(w.frame); const first = w.trim(), b0 = builds();
    for (let i = 0; i < 45; i++) w.r.render(w.frame);
    ok('벽이 그대로면 45장면 동안 다시 짓지 않는다', builds() === b0 && w.trim() === first);
    const until = change => { const before = builds(); change(); for (let i = 0; i < 12 && builds() === before; i++) w.r.render(w.frame); return builds() - before; };
    ok('벽 하나가 움직이면 다시 짓는다', until(() => { list[5].position.x += .5; }) === 1);
    ok('벽 하나의 모양이 바뀌면 다시 짓는다', until(() => { list[6].geometry = new T0.BoxGeometry(2, 2.85, .24); }) === 1);
    ok('모양의 점만 고쳐도(버전) 다시 짓는다', until(() => { list[7].geometry.attributes.position.needsUpdate = true; }) === 1);
    ok('벽 재질이 바뀌면 다시 짓는다', until(() => { list[8].material = materials[2] === list[8].material ? materials[1] : materials[2]; }) === 1);
    ok('벽이 하나 빠지면 바로 다음 장면에 다시 짓는다', (() => { const b = builds(); w.put(list.slice(1)); w.r.render(w.frame); return builds() === b + 1; })());
    ok('밖에서 서명을 지우면(r1497 검사 방식) 다시 짓는다', until(() => { w.r.r90WallSignature = 'force'; }) === 1);
    const kept = w.trim().children.map(m => m.material); until(() => { list[9].position.z += .25; });
    ok('다시 지어도 테두리 재질은 그대로 쓴다(셰이더를 다시 만들지 않음, R141)', w.trim().children.every(m => kept.includes(m.material)));
    const src = w.trim().children[0].userData.r90SourceMaterial; src.opacity = .4; src.transparent = true; w.r.render(w.frame);
    ok('벽이 흐려지면 테두리도 같은 장면에 흐려진다', w.trim().children[0].material.opacity === .4 && w.trim().children[0].material.transparent === true); src.opacity = 1; src.transparent = false;
    w.pref.walls = false; w.r.render(w.frame); ok('테두리를 끄면 숨는다', w.trim().visible === false); w.pref.walls = true; w.r.render(w.frame); ok('다시 켜면 보인다', w.trim().visible === true);
  }

  // ---- 화면 밖 판의 색 규격: three 가 셰이더를 고르는 식을 three 파일에서 그대로 꺼내 계산한다 ----
  {
    const three = fs.readFileSync(THREE_FILE, 'utf8'), rule = /outputColorSpace: (\( currentRenderTarget === null \) \?[^\n]*),\n/.exec(three), tone = /if \( (currentRenderTarget === null \|\| currentRenderTarget\.isXRRenderTarget === true) \) \{/.exec(three);
    ok('three 의 색 규격 고르는 식을 찾았다', !!rule && !!tone);
    const space = target => new Function('currentRenderTarget', 'renderer', 'ColorManagement', 'return ' + rule[1])(target, { outputColorSpace: 'srgb' }, T0.ColorManagement);
    const toned = target => new Function('currentRenderTarget', 'return ' + tone[1])(target);
    ok('보통의 화면 밖 판은 화면과 다른 셰이더를 만든다(원인 확인)', space(new T0.WebGLRenderTarget(4, 4)) !== space(null));
    const targets = [], store = {}, mesh = { isMesh: true, frustumCulled: true, layers: { mask: 4 }, geometry: { boundingBox: { min: { x: 0, y: 0, z: 0 }, max: { x: 1, y: 1, z: 1 } } }, matrixWorld: { elements: new T0.Matrix4().elements } };
    const gl = { rt: null, shadowMap: { needsUpdate: false }, outputColorSpace: 'srgb', render() { if (this.rt) targets.push({ rt: this.rt, space: space(this.rt), toned: toned(this.rt) }); }, getRenderTarget() { return this.rt; }, setRenderTarget(t) { this.rt = t; }, initTexture() {} };
    const chunks = { size: 10, rows: new Map([['0,0', { assets: [] }]]), update() { return Promise.resolve(); } };
    const three3 = { T: T0, renderer: gl, chunks, scene: { traverse(f) { f(mesh); } }, camera: { layers: { mask: 7, enableAll() { this.mask = -1; } } }, spatialRoot: { children: [mesh] }, assets: { lease: () => ({ release() {} }) }, commands: { texture: () => ({}), release() {} }, spatialBuilt: true, visibleTerrainBounds: [0, 0, 10, 10], lastViewportWidth: 1280,
      render(frame) { this.renderer.render(this.scene, this.camera); this.chunks.update(5, 5, frame.layer + ':' + frame.zone, { columns: 2, rows: 2, visibleBounds: [0, 0, 10, 10] }); } };
    const ctx = { console, Math, JSON, Promise, Object, Array, Number, String, Set, Map, WeakMap, WeakSet, Infinity, isFinite, localStorage: { getItem: k => store[k] ?? null, setItem() {} }, setInterval: () => 1, performance: { now: () => 0 }, innerWidth: 1280, innerHeight: 720, matchMedia: () => ({ matches: false }), W: 1280, H: 720, zoom: 1, TILE: 34, cam: { x: 0, y: 0 }, HTMLImageElement: function () {}, room: { props: [], enemies: [] }, draw() {}, drawProp() {}, findPath: () => [], blocked: () => false, project: () => ({ x: 0, y: 0 }) };
    ctx.window = ctx; ctx.__STORYWORLD_PHASE1__ = { controller: { state: { three: three3 } } };
    vm.createContext(ctx); vm.runInContext(read('render-lod-r287.js'), ctx);
    for (let i = 0; i < 4; i++) { ctx.draw(); three3.render({ layer: 'STORY', zone: 'u201', commands: [] }); await new Promise(done => setImmediate(done)); }
    ok('맵 전체 미리 그리기가 화면 밖 판에 한 번 돌았다', targets.length === 1, { n: targets.length, api: ctx.__STORYWORLD_RENDER_LOD_R287__?.inspect?.() });
    ok('미리 그리기가 만드는 셰이더의 색 규격이 화면과 같다', targets.length === 1 && targets[0].space === space(null), targets.map(t => t.space));
    ok('밝기 곡선(톤 매핑)도 화면과 같은 길을 탄다', targets.length === 1 && targets[0].toned === toned(null));
    ok('미리 그린 뒤 화면으로 되돌려 놓는다', gl.rt === null && mesh.frustumCulled === true);
  }

  // ---- 연결 ----
  for (const f of ['visual-r90-world.js', 'render-lod-r287.js']) ok(f + ' 실행본이 원본과 같다', fs.readFileSync(path.join(ROOT, 'runtime-text', f), 'utf8') === fs.readFileSync(path.join(ROOT, 'client-source', f), 'utf8'));
  ok('CI 가 이 검사를 돌린다', fs.readFileSync(path.join(REPO, '.github/workflows/pages.yml'), 'utf8').includes('r96/qa/r1700/r1712-wall-trim-cpu-check.cjs'));
  console.log(count - failed + '/' + count + ' 통과'); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
