'use strict';
// R1713 — 지역마다 셰이더를 필요한 것보다 많이 만들던 것(실측: 93개 중 25개가 글이 똑같음, 새 지역마다 약 3분의 1은 만들자마자 버림).
//  ① 벽·바닥 재질을 복제하면 덧칠(R89 색보정·R435 벽면·R451 등불·R1055 수묵)이 한 번 더 붙는데, 덧칠은 '이미 있으면 그대로'라 글은 같고
//     구별 이름만 '|r89-wall|r451|r1055|r89-wall…' 로 길어져 three 가 다른 셰이더로 알고 또 만들었다 → 이미 붙은 이름은 다시 붙이지 않는다.
//  ② 등불은 새 재질을 그 장면에 붙이고 수묵은 다음 장면에 붙여, 사이 한 장면짜리 셰이더를 만들었다 → 만들기 직전에 수묵도 마저 붙인다.
//  ③ 이미 그려 본 재질이 덧칠로 바뀐 때에도 한꺼번에 만들기 시작한다(R1534).
//  가장 중요한 약속: 이름이 같으면 글도 같다. 다르면 엉뚱한 그림이 나온다 → 덧칠·복제를 무작위로 섞어 본다.
//  SRC_DIR=<옛 client-source> 를 주면 고치기 전 코드로 돌려 볼 수 있다.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.resolve(__dirname, '../..'), REPO = path.resolve(ROOT, '..');
const SRC = process.env.SRC_DIR || path.join(ROOT, 'client-source'), read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
let failed = 0, count = 0;
const ok = (name, pass, detail) => { count++; if (!pass) failed++; console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 700))); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw Error('자리를 못 찾음: ' + a); return s.slice(i, j); };

(async () => {
  const T = await import(path.join(REPO, 'docs/vendor/three/build/three.module.js'));
  // ---- 실제 덧칠 함수를 그대로 꺼낸다 ----
  const glob = { Object, WeakMap, WeakSet, Error, String, console };
  const I = read('ink-wash-r1055.js'), L = read('local-light-r451.js'), W = read('world-retro-r89.js'), S = read('surface-r435.js');
  const ink = vm.runInNewContext(`(()=>{const stats={patched:0},fail=e=>{throw e;},GLSL='uniform float r1055K;vec3 r1055Wash(vec3 c){return c;}\\n',uniforms=()=>({r1055K:{value:1}});${cut(I, 'const CALL=', 'let U=null;')}${cut(I, 'function inject(shader)', '// ---- 맵 재질')}const patched=new WeakMap();${cut(I, 'function patch(m,T)', 'function patchScene')}return patch;})()`, glob);
  const light = vm.runInNewContext(`(()=>{const stats={patched:0},HEAD='uniform float r451On;vec3 r451Light(){return vec3(1.);}\\n',uniforms=()=>({r451On:{value:1}});${cut(L, 'const patched=new WeakMap();', 'const SKIP_NAME')}${(L.match(/^const INK=.*$/m) || [''])[0]}${cut(L, 'function patch(m,T,board,grove)', 'function patchScene')}return patch;})()`, glob);
  const grade = vm.runInNewContext(`(()=>{const MAX_FOCUS=6,stats={patched:0},uniforms=()=>({r89Grade:{value:1}});${cut(W, ' const HEAD=`', ' const materialsOf')}return patch;})()`, glob);
  const surface = vm.runInNewContext(`(()=>{const stats={materials:0,compiles:0},fail=e=>{throw e;},states=new WeakMap(),NOISE='float r435n(vec2 p){return p.x;}\\n',U={on:{value:1},floorOn:{value:1},wallOn:{value:1},knee:{value:1},grime:{value:[1,1,1]}},fragFor=role=>'/*surface '+role+'*/\\n';${cut(S, 'function install(m,role)', "let lastRoom=''")}return install;})()`, glob);
  const PATCH = {
    ink: m => ink(m, T), light: m => light(m, T), board: m => light(m, T, true), grove: m => light(m, T, false, true),
    gradeWall: m => grade(m, 'wall', T), gradeFloor: m => grade(m, 'floor', T), surfWall: m => surface(m, 'wall'), surfFloor: m => surface(m, 'floor'),
  };
  const base = kind => { const m = kind === 'sprite' ? new T.SpriteMaterial() : kind === 'standard' ? new T.MeshStandardMaterial() : new T.MeshBasicMaterial(); m.userData.kind = kind;
    // 엔진(phase1 attachSight24)은 세계 재질마다 원본에 묶인 이름을 먼저 붙인다. 판 그림(Sprite)은 그대로다.
    if (kind !== 'sprite') { const own = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => own() + '|storyworld-sight24-physical'; }
    return m; };
  // 게임이 벽 재질을 복제하는 방식(three 의 clone 은 덧칠을 옮기지 않으므로 직접 옮긴다)
  const clone = m => { const c = m.clone(); c.userData.kind = m.userData.kind; c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c; };
  const text = m => { const lib = m.userData.kind === 'sprite' ? T.ShaderLib.sprite : m.userData.kind === 'standard' ? T.ShaderLib.standard : T.ShaderLib.basic, sh = { uniforms: {}, vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader }; m.onBeforeCompile(sh, {}); return { code: sh.vertexShader + '@@' + sh.fragmentShader, uniforms: Object.keys(sh.uniforms).sort().join() }; };
  const key = m => m.userData.kind + '#' + m.customProgramCacheKey();

  // ---- ① 다시 붙은 덧칠 ----
  const chain = (m, names) => { for (const n of names) PATCH[n](m); return m; };
  for (const [name, first, again] of [['벽', ['light', 'ink', 'gradeWall'], ['light', 'ink']], ['바닥', ['light', 'ink', 'gradeFloor'], ['light', 'ink', 'gradeFloor']], ['벽면까지', ['light', 'ink', 'surfWall', 'gradeWall'], ['surfWall', 'gradeWall', 'light', 'ink']], ['세운 판', ['board', 'ink'], ['light', 'ink']], ['숲 덩어리', ['grove', 'ink'], ['grove', 'ink']]]) {
    const a = chain(base('basic'), first), b = chain(clone(a), again), c = chain(clone(b), again);
    ok(name + ': 복제해 다시 덧칠해도 글이 같다(원인 확인)', text(a).code === text(b).code && text(b).code === text(c).code);
    ok(name + ': 글이 같으면 셰이더 이름도 같다', key(a) === key(b) && key(b) === key(c), { a: key(a).slice(-60), c: key(c).slice(-90) });
    ok(name + ': 복제본도 덧칠의 균일값을 모두 받는다', text(a).uniforms === text(c).uniforms, [text(a).uniforms, text(c).uniforms]);
  }
  { const a = chain(base('sprite'), ['light', 'ink']), b = chain(clone(a), ['light', 'ink']); ok('판 그림(Sprite)도 같다', key(a) === key(b) && text(a).code === text(b).code); }
  // 경계: 덧칠이 정말 다른 것은 이름도 달라야 한다
  const names = [['light'], ['light', 'ink'], ['ink', 'light'], ['board', 'ink'], ['grove', 'ink'], ['gradeWall'], ['gradeFloor'], ['light', 'ink', 'gradeWall'], ['light', 'ink', 'gradeFloor'], ['light', 'ink', 'surfWall'], ['light', 'ink', 'surfFloor']];
  { const K = new Map(); let bad = null; for (const n of names) { const m = chain(base('basic'), n), k = key(m), t = text(m).code; if (K.has(k) && K.get(k) !== t) bad = n; K.set(k, t); } ok('덧칠이 다르면 이름도 다르다(' + names.length + '가지)', !bad && K.size === names.length, { bad, size: K.size }); }
  { const m = base('basic'); m.onBeforeCompile = function (sh) { sh.fragmentShader = '// |r451 |r1055 |r89-wall |surface-r435: 라는 글이 든 함수\n' + sh.fragmentShader; }; const plain = key(m); chain(m, ['light', 'ink', 'gradeWall', 'surfWall']); const k = key(m); ok('원래 함수 글 속에 같은 낱말이 있어도 덧칠 이름을 빠뜨리지 않는다', ['|r451', '|r1055', '|r89-wall', '|surface-r435:wall'].every(t => k.endsWith(t) || k.lastIndexOf(t) > k.lastIndexOf('}')), k.slice(-120) + plain.length); }

  // ---- 무작위: 이름이 같으면 글도 같다 ----
  {
    let seed = 20261223; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, all = Object.keys(PATCH), K = new Map(), texts = new Set(); let bad = null, made = 0;
    for (let n = 0; n < 4000 && !bad; n++) {
      const kind = R() < .75 ? 'basic' : R() < .5 ? 'standard' : 'sprite', log = [kind]; let m = base(kind);
      for (let i = 0, steps = 1 + Math.floor(R() * 9); i < steps; i++) { if (R() < .25) { m = clone(m); log.push('복제'); } else { let p = all[Math.floor(R() * all.length)]; if (kind === 'sprite') p = R() < .5 ? 'light' : 'ink'; PATCH[p](m); log.push(p); } }
      const k = key(m), t = text(m).code; made++; texts.add(t); if (K.has(k)) { if (K.get(k).t !== t) bad = { log, before: K.get(k).log }; } else K.set(k, { t, log });
    }
    ok('무작위 4000가지에서 이름이 같으면 글도 늘 같다', !bad && made === 4000, bad);
    // 남는 차이는 엔진 이름 앞쪽의 '원본 재질의 맨 바깥 함수 글'뿐이다(게임에서는 늘 같아 겹치지 않음 — 실측 네 지역 0개).
    const fam = [/\|r451[bgs]?(?=\||$)/g, /\|r1055(?=\||$)/g, /\|r89-/g, /\|surface-r435:/g], tail = k => k.slice(k.lastIndexOf('}') + 1);
    let twice = null; for (const [k, v] of K) if (fam.some(f => (tail(k).match(f) || []).length > 1)) { twice = v.log; break; }
    ok('무작위에서 덧칠마다 이름이 한 번씩만 붙는다', !twice, twice);
    const tails = new Set([...K].map(([k, v]) => v.log[0] + tail(k))); ok('덧칠 이름의 가짓수가 셰이더 글의 가짓수와 같다', tails.size === texts.size, { tails: tails.size, texts: texts.size, names: K.size });
  }

  // ---- ②③ 만들기 직전에 마저 붙이고 한꺼번에 시작 ----
  {
    const props = new Map(), get = m => { if (!props.has(m)) props.set(m, {}); return props.get(m); }, log = [], timers = [], calls = [];
    const renderer = { properties: { get }, compile(list) { const mats = []; list.traverse(o => { for (const m of [].concat(o.material)) { get(m).currentProgram = {}; mats.push(m); } }); log.push(mats); } };
    const scene = { objs: [], traverseVisible(f) { f(this); this.objs.forEach(o => f(o)); }, onBeforeRender() {} }, three = { renderer, scene, camera: { layers: { mask: 4 } } };
    const ctx = { console, setInterval: f => timers.push(f), performance: { now: () => 0 }, WeakSet, WeakMap, Set, Map, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, __STORYWORLD_PHASE1__: { controller: { state: { three } } } }; ctx.window = ctx;
    ctx.__STORYWORLD_INK_WASH_R1055__ = { patchNow(r) { calls.push({ r, compiled: log.length }); } };
    vm.createContext(ctx); vm.runInContext(read('shader-batch-r1534.js'), ctx); timers.forEach(f => f());
    const obj = material => ({ isMesh: true, material, layers: { test: () => true } }), draw = camera => { scene.onBeforeRender(renderer, scene, camera, null); for (const o of scene.objs) for (const m of [].concat(o.material)) { const p = get(m); p.currentProgram = p.currentProgram || {}; p.__version = m.version; } };
    const patchIt = m => { m.version++; m.onBeforeCompile = () => {}; }, a = { version: 0 }, b = { version: 0 }, c = { version: 0 }; scene.objs = [obj(a), obj(b), obj(c)]; draw(three.camera);
    ok('세계 층을 그리기 직전에 수묵 덧칠을 먼저 마저 붙인다', calls.length === 1 && calls[0].r === three && calls[0].compiled === 0, calls.map(x => x.compiled));
    ok('새 재질 셋을 한꺼번에 시작한다', log.length === 1 && log[0].length === 3);
    draw({ layers: { mask: 2 } }); ok('세계 층이 아닌 카메라에서는 덧칠을 훑지 않는다', calls.length === 1);
    draw(three.camera); draw(three.camera); ok('바뀐 것이 없으면 다시 시작하지 않는다', log.length === 1, log.length);
    for (let i = 0; i < 5; i++) { a.version += 2; b.version += 2; c.version += 2; draw(three.camera); } ok('덧칠 없이 version 만 오르는 재질(양면 반투명은 그릴 때마다 오름)로는 시작하지 않는다', log.length === 1, log.length);
    patchIt(a); patchIt(b); draw(three.camera); ok('덧칠로 바뀐 재질 둘도 한꺼번에 시작한다', log.length === 2 && log[1].length === 2 && log[1].includes(a) && log[1].includes(b), log.length);
    draw(three.camera); ok('한 번 시작한 것은 되풀이하지 않는다', log.length === 2);
    patchIt(c); draw(three.camera); ok('하나만 바뀌면 원래 길에 맡긴다', log.length === 2);
    ctx.__STORYWORLD_INK_WASH_R1055__ = { patchNow() { throw Error('수묵 오류'); } }; let threw = false; try { draw(three.camera); } catch (_) { threw = true; } ok('덧칠이 실패해도 그리기는 이어진다', !threw && ctx.__STORYWORLD_SHADER_BATCH_R1534__.inspect().errors >= 1);
    ctx.__STORYWORLD_INK_WASH_R1055__ = undefined; threw = false; try { draw(three.camera); } catch (_) { threw = true; } ok('수묵 오버레이가 없어도 된다', !threw);
  }
  ok('수묵 오버레이가 patchNow 를 내어 준다', /patchNow/.test(cut(I + '\n})();', 'window.__STORYWORLD_INK_WASH_R1055__=', '});')));
  for (const f of ['local-light-r451.js', 'ink-wash-r1055.js', 'world-retro-r89.js', 'surface-r435.js', 'shader-batch-r1534.js']) ok(f + ' 실행본이 원본과 같다', fs.readFileSync(path.join(ROOT, 'runtime-text', f), 'utf8') === fs.readFileSync(path.join(ROOT, 'client-source', f), 'utf8'));
  ok('CI 가 이 검사를 돌린다', fs.readFileSync(path.join(REPO, '.github/workflows/pages.yml'), 'utf8').includes('r96/qa/r1700/r1713-shader-reuse-cpu-check.cjs'));
  console.log(count - failed + '/' + count + ' 통과'); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
