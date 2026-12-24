'use strict';
// R2089 — 서로 맨 바깥 자리를 되찾으려고 끝없이 다시 감싸던 덧씌우기 세 쌍.
//  실측(12-24, 헤드리스 u204·dist06): 놀이 5초에는 여덟 겹이던 감싸기가 45초에는 60겹(R1065↔R1464)·41겹(R1337↔R1342)·32겹(R1192↔R1369)까지 자라고, 몹·이펙트 하나를 그릴 때마다 모두 다시 탔다.
//  고침: 짝이 바로 위에 있는 것은 '내가 밀려난 것'으로 보지 않는다. 마지막에 자리 잡던 순서(R1464·R1337·R1369 가 바깥)는 그대로다.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = process.env.R96 || path.resolve(__dirname, '../..'), read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let failed = 0, count = 0; const ok = (n, p, d) => { count++; if (!p) failed++; console.log((p ? 'ok   ' : 'FAIL ') + n + (p || d === undefined ? '' : ' ' + JSON.stringify(d).slice(0, 300))); };
const FILES = ['mob-attack-dots-r1065', 'boss-fx-vis-r1192', 'samong-boss-own-r1464', 'boss72-motion-r1342', 'boss-2d-consistency-r1337', 'fx-alpha-rules-r1369'];// index.html 에 실리는 차례
{ const html = read('runtime-text/index.html'), at = FILES.map(f => html.indexOf('<script src="./' + f + '.js"></script>'));
  ok('실리는 차례가 이 검사와 같다', at.every((x, i) => x > 0 && (!i || x > at[i - 1])), at); }

function world() {
  let now = 0, seq = 0; const timers = new Map();
  const add = (fn, ms, rep) => { timers.set(++seq, { fn, due: now + Math.max(1, ms || 0), every: rep ? Math.max(1, ms) : 0, n: seq }); return seq; };
  const image = { naturalWidth: 1024, naturalHeight: 1024, width: 1024, height: 1024 };
  const W = { console, Math, Date, JSON, Object, Array, Map, Set, WeakMap, WeakSet, Number, String, Boolean, RegExp, Error, Promise, Symbol, Float32Array, Float64Array, Uint8Array, Uint8ClampedArray,
    setTimeout: (f, ms) => add(f, ms, false), setInterval: (f, ms) => add(f, ms, true), clearTimeout: i => timers.delete(i), clearInterval: i => timers.delete(i), requestAnimationFrame: () => 0,
    localStorage: { getItem: () => null, setItem() {} }, location: { search: '' }, performance: { now: () => now }, fetch: () => new Promise(() => {}), document: { readyState: 'complete', createElement: () => ({ getContext: () => null }), addEventListener() {} }, Image: class { set src(v) { } },
    addEventListener() {}, navigator: {}, time: 0, zone: 'dist00', layer: 'STORY', room: { enemies: [] }, player: { x: 0, y: 0, hp: 1 }, enemies: [], effects: [], hazards: [], readyImage: () => ({ image }), ensureImages: () => Promise.resolve(), project: (x, y) => ({ x: x * 40, y: y * 20 }) };
  W.window = W; W.globalThis = W; W.ctx = { commands: [], scope(o, f) { f(); } };
  vm.createContext(W);
  // 엔진 자리: 맨 안쪽에서 호출 줄을 찍는다
  W.__probe = null; W.__stack = () => { const L = Error.stackTraceLimit; };
  vm.runInContext(`Error.stackTraceLimit=Infinity;
   function drawEnemy(e){if(window.__probe)window.__probe('drawEnemy',new Error().stack);ctx.commands.push({kind:'image',owner:{kind:'enemy',id:e.id},sourcePath:'assets/x.webp',points:[[0,0],[10,0],[10,10],[0,10]],style:{globalAlpha:1,filter:'none'}});return 'enemy';}
   function drawEffect(e){if(window.__probe)window.__probe('drawEffect',new Error().stack);ctx.commands.push({kind:'image',owner:{kind:'effect',id:e.owner||'fx'},sourcePath:'assets/fx.webp',points:[[0,0],[10,0],[10,10],[0,10]],style:{globalAlpha:.5,filter:'none'}});return 'effect';}
   function drawHazard(h){}
   function tick(){}
   window.__STORYWORLD_STORY_COMBAT_R54__=Object.freeze({frameFor(e,f){if(window.__probe)window.__probe('frameFor',new Error().stack);return f;}});`, W, { filename: 'engine.js' });
  let ticking = false; const run = ms => { const end = now + ms; if (ticking) add(function beat() { if (now + 50 <= end) add(beat, 50); vm.runInContext('tick()', W); }, 1);/* 놀이 중에는 장면마다 tick 이 돈다 — R1464 는 거기서도 제자리를 살핀다 */ for (;;) { let b = null; for (const [id, t] of timers) if (t.due <= end && (!b || t.due < b.t.due || t.due === b.t.due && t.n < b.t.n)) b = { id, t }; if (!b) break; now = b.t.due; W.time = now / 1000; if (b.t.every) b.t.due = now + b.t.every; else timers.delete(b.id); b.t.fn(); } now = end; W.time = now / 1000; };
  const load = f => vm.runInContext(read('client-source/' + f + '.js'), W, { filename: f + '.js' });
  FILES.forEach((f, i) => { load(f); run(3); }); ticking = true;
  const frame = { path: 'assets/x.webp', assetFrame: { sourceRect: [0, 0, 10, 10], pivot: [5, 9], visibleHeight: 9 } }, mob = { id: 7, name: '시험 몹', hp: 10, x: 0, y: 0 };
  const call = { drawEnemy: () => vm.runInContext('drawEnemy', W)(mob), drawEffect: (fx = { type: 'hit', age: .1, life: 1 }) => vm.runInContext('drawEffect', W)(fx), frameFor: () => W.__STORYWORLD_STORY_COMBAT_R54__.frameFor(mob, frame) };
  // 겹 수(파일마다)와 바깥에서 안쪽으로의 차례
  const chain = k => { let st = ''; W.__probe = (n, s) => { if (n === k) st = s; }; W.ctx.commands.length = 0; call[k](); W.__probe = null; const L = st.split('\n').slice(1).map(l => (/([\w-]+)\.js:\d+:\d+/.exec(l) || [])[1]).filter(f => f && f !== 'engine'), n = {}; let outer = []; const cut = L.slice(0, L.lastIndexOf(L.filter(f => FILES.includes(f) || f.startsWith('late')).pop()) + 1);
    for (const f of cut) if (FILES.includes(f) || f.startsWith('late')) { n[f] = (n[f] || 0) + 1; } for (const f of cut.slice().reverse()) if ((FILES.includes(f) || f.startsWith('late')) && !outer.includes(f)) outer.push(f); return { n, outer, max: Math.max(0, ...Object.values(n)) }; };
  // 나중에 실리는 다른 덧씌우기(표식 없는 것·안쪽 표식을 옮겨 적는 것)
  let lateN = 0; const late = (k, copy) => vm.runInContext(k === 'frameFor' ? `{const S=window.__STORYWORLD_STORY_COMBAT_R54__,b=S.frameFor;const w=function(e,f){return b.call(this,e,f);};${copy ? 'Object.assign(w,b);' : ''}window.__STORYWORLD_STORY_COMBAT_R54__=Object.freeze({...S,frameFor:w});}` : `{const b=${k};const w=function(...a){return b.apply(this,a);};${copy ? 'Object.assign(w,b);' : ''}${k}=w;}`, W, { filename: 'late' + (++lateN) + '.js' });
  return { W, run, chain, late, call, now: () => now };
}
const PAIR = { frameFor: ['samong-boss-own-r1464', 'mob-attack-dots-r1065'], drawEnemy: ['boss-2d-consistency-r1337', 'boss72-motion-r1342'], drawEffect: ['fx-alpha-rules-r1369', 'boss-fx-vis-r1192'] };

{ const w = world(); w.run(3000);
  for (const k in PAIR) { const c = w.chain(k); ok(k + ': 두 덧씌우기가 모두 걸려 있다', PAIR[k].every(f => c.n[f] >= 1), c); }
  const early = Object.fromEntries(Object.keys(PAIR).map(k => [k, w.chain(k)]));
  // ① 자라지 않는다
  w.run(87000);
  for (const k in PAIR) { const c = w.chain(k); ok(k + ': 놀이 90초 뒤에도 같은 덧씌우기가 네 겹을 넘지 않는다', PAIR[k].every(f => (c.n[f] || 0) <= 4), c.n); ok(k + ': 3초 때와 90초 때의 겹 수가 같다', PAIR[k].every(f => c.n[f] === early[k].n[f]), [early[k].n, c.n]); }
  // ② 마지막에 자리 잡던 순서 그대로
  for (const k in PAIR) { const c = w.chain(k); ok(k + ': 맨 바깥은 ' + PAIR[k][0] + ', 바로 안쪽은 ' + PAIR[k][1], c.outer[0] === PAIR[k][0] && c.outer[1] === PAIR[k][1], c.outer); }
}
// ③ 바깥 자리가 번갈아 바뀌지 않는다(순간마다 다른 쪽이 마지막 말을 하면 그림이 깜빡일 수 있다)
{ const w = world(); w.run(2000); const seen = {}; for (const k in PAIR) seen[k] = new Set(); for (let i = 0; i < 280; i++) { w.run(100); for (const k in PAIR) seen[k].add(w.chain(k).outer[0]); }
  for (const k in PAIR) ok(k + ': 2초부터 30초까지 맨 바깥이 한 번도 안 바뀐다', seen[k].size === 1, [...seen[k]]); }
// ④ 정말로 밀려나면 되찾는다
for (const copy of [false, true]) { const w = world(); w.run(3000); const tag = copy ? '(안쪽 표식을 옮겨 적는 덧씌우기)' : '(표식 없는 덧씌우기)';
  for (let n = 1; n <= 12; n++) { for (const k in PAIR) w.late(k, copy); w.run(1500);
    if (n === 1 || n === 12) for (const k in PAIR) { const c = w.chain(k); const skip = copy && k === 'drawEffect';/* R1369 는 원래도 제 표식이 옮겨 적힌 것은 제가 있는 것으로 본다 */ if (!skip) ok(k + ': ' + n + '번째로 밀려나도 1.5초 안에 바깥을 되찾는다 ' + tag, c.outer[0] === PAIR[k][0] && (c.outer[1] === PAIR[k][1] || k === 'drawEffect' && w.now() > 15000/* R1192 는 처음부터 실린 뒤 15초 동안만 되찾는다 */), c.outer.slice(0, 4)); } }
  for (const k in PAIR) { const c = w.chain(k); ok(k + ': 열두 번 밀려난 뒤 겹 수는 밀려난 수를 크게 넘지 않는다 ' + tag, PAIR[k].every(f => (c.n[f] || 0) <= 12 * 2 + 4), c.n); } }
// ⑤ 하던 일은 그대로, 한 번만
{ const w = world(); w.run(60000); const C = w.W.ctx.commands;
  C.length = 0; w.call.drawEffect({ type: 'hit', age: .1, life: 1 }); ok('이펙트 명령에 종류·나이 표가 붙는다(R1369)', C.length === 1 && C[0].r1369fx?.type === 'hit' && C[0].r1369fx.age === .1, C[0]);
  C.length = 0; w.call.drawEffect({ type: 'r163-pixelfx', age: 0, life: 1, owner: 'r163:mob-memory:1' }); ok('먹 번짐 타격의 밝기는 한 번만 올린다(R1192)', C.length === 1 && C[0].r1192ink === true && (C[0].style.filter.match(/brightness/g) || []).length === 1, C[0]);
  C.length = 0; ok('몹 그리기는 안쪽 값을 그대로 돌려준다', w.call.drawEnemy() === 'enemy' && C.length === 1); const f = w.call.frameFor(); ok('해당 없는 몹의 칸은 받은 그대로', f && f.path === 'assets/x.webp', f); }
console.log((failed ? 'FAIL ' : 'PASS ') + (count - failed) + '/' + count); process.exit(failed ? 1 : 0);
