'use strict';
// R2088 — 장면마다 되풀이되던 자잘한 계산 네 가지. 결과는 그대로, 일만 줄어야 한다.
//  실제 PC 기록(12-24, RTX 4060 Ti, 한 장면 ms): 바닥 타일 다시 모으기 1.1~1.2, 자리 막힘 검사 0.3~0.5, 글로 함수 만들기 0.2, 그림 주소 다듬기 0.3~0.4.
//  ① 바닥: 타일마다 여덟 점을 다시 옮기고 자르기·색·그림 감싸기 여섯 겹을 다시 탔다 → 카메라가 움직인 만큼만 밀어 다시 싣는다.
//  ② 막힘 검사: 조형물마다 거리를 셌다(장면당 약 9천 번) → 가로나 세로만으로 이미 먼 것은 건너뛴다.
//  ③ 전역 읽기 G('room'): 부를 때마다 글을 함수로 새로 만들었다 → 이름마다 한 번.
//  ④ 그림 주소 다듬기: 같은 글을 장면마다 수백 번 다듬었다 → 글마다 한 번.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = process.env.R96 || path.resolve(__dirname, '../..'), read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const index = read('runtime-text/index.html'), phase = read('runtime-text/dist/phase1.js');
let failed = 0, count = 0; const ok = (n, p, d) => { count++; if (!p) failed++; console.log((p ? 'ok   ' : 'FAIL ') + n + (p || d === undefined ? '' : ' ' + JSON.stringify(d).slice(0, 300))); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw Error('못 찾음: ' + a.slice(0, 60)); return s.slice(i, j); };
let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

// ---- ① 바닥 ----
const DC = vm.runInNewContext('const affinePoint=0;' + cut(phase, 'class DrawCommands {', '\n/* Real Three objects') + ';DrawCommands', { Map, Set, Math, Object, Error, Number, String, Array });
function floor() {
  const calls = { project: 0, image: 0 };
  const C = { console, Math, WeakMap, Map, Array, Object, Number, Float64Array, window: {}, zone: 'dist00', layer: 'STORY', player: { samong: 0 }, W: 1280, H: 720, TILE: 40, zoom: 1, cam: { x: 10, y: 10 }, api: { DrawCommands: DC }, calls };
  C.project = (x, y) => { calls.project++; return { x: (x - y - C.cam.x + C.cam.y) * C.TILE * C.zoom + C.W / 2, y: (x + y - C.cam.x - C.cam.y) * C.TILE * .5 * C.zoom + C.H * .52 }; };
  class Rec extends DC { drawImage(im, ...a) { calls.image++; if (C.swap) im = C.swap; if (C.dim) this.filter += ' brightness(.5)'; return super.drawImage(im, ...a); } }
  C.ctx = new Rec({ canvas: {}, makeCanvas: () => ({}) }); vm.createContext(C);
  vm.runInContext(cut(index, ' function texturedQuad(points,row,rect', ' const propBase=drawProp;drawProp=function(w){if(!w?.terrainWall)') + (index.includes('function floorRunR2088') ? '' : 'function floorRunR2088(list,row,art,brightness){for(const f of list)texturedFloor(f,row,art,0,brightness);}') + ';this.run=floorRunR2088;this.quad=texturedFloor;', C);
  const tiles = []; for (let x = 0; x < 12; x++) for (let y = 0; y < 12; y++) { const X = x * 4.5, Y = y * 4.5, full = [[X, Y], [X + 4.5, Y], [X + 4.5, Y + 4.5], [X, Y + 4.5]], w = x === 11 ? 2.2 : 4.5; tiles.push({ points: x === 5 && y === 5 ? [[X, Y], [X + 4.5, Y], [X + 2, Y + 4.5]] : [[X, Y], [X + w, Y], [X + w, Y + 4.5], [X, Y + 4.5]], drawPoints: full, mirrorX: x % 2 === 1, mirrorY: y % 2 === 1 }); }
  const im = { naturalWidth: 1024, naturalHeight: 1024, src: 'floor.webp' };
  C.frame = (reuse, o = {}) => { const c = C.ctx; c.reset(o.dpr || 1); if (o.dpr) c.setTransform(o.dpr, 0, 0, o.dpr, 0, 0); if (o.shake) c.translate(o.shake, -o.shake); if (o.alpha) c.globalAlpha = o.alpha; if (o.clip) { c.beginPath(); c.rect(3, 4, 900, 600); c.clip(); } if (o.stroke) c.strokeStyle = o.stroke;
    const list = o.list || tiles, row = o.row || { image: im }, art = { floorRect: [8, 8, 500, 500] }; c.scope({ id: 'ground', kind: 'ground' }, () => { if (reuse) C.run(list, row, art, o.brightness ?? .82); else for (const f of list) C.quad(f, row, art, 0, o.brightness ?? .82); c.push('fill', { paths: [], rule: 'nonzero' }); }); return c.commands; };
  return { C, tiles, im, calls };
}
const near = (a, b) => { if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-6; if (a && b && typeof a === 'object' && typeof b === 'object') { if (a.src || b.src) return a === b; const k = Object.keys(a), l = Object.keys(b); return k.length === l.length && k.every(x => near(a[x], b[x])); } return a === b; };
{
  ok('엔진 바닥이 floorRunR2088 로 그린다(배경·바닥 두 곳)', (index.match(/floorRunR2088\(materialSurface\(layout\)\.(backdrop|tiles),/g) || []).length === 2);
  const { C, calls, tiles } = floor(); let bad = null, n = 0;
  const step = (name, o = {}) => { const a = C.frame(false, o), b = C.frame(true, o); n++; if (!near(a, b) && !bad) bad = { name, a: a.length, b: b.length, i: a.findIndex((x, i) => !near(x, b[i])) }; return a.length; };
  let drawn = 0; for (let i = 0; i < 400; i++) { C.cam.x += (rnd() - .3) * .4; C.cam.y += (rnd() - .35) * .4; drawn += step('걷기 ' + i); } ok('카메라가 400걸음 움직이는 동안 실린 명령이 모두 같다', !bad, bad); ok('  바닥이 실제로 그려졌다', drawn > 400 * 20, drawn);
  calls.project = calls.image = 0; for (let i = 0; i < 100; i++) { C.cam.x += .01; C.frame(false); } const oldP = calls.project, oldI = calls.image; calls.project = calls.image = 0; for (let i = 0; i < 100; i++) { C.cam.x += .01; C.frame(true); }
  ok('점 옮기기가 10분의 1 아래로 준다', calls.project < oldP / 10, { old: oldP, now: calls.project }); ok('그림 감싸기를 타는 횟수가 5분의 1 아래로 준다', calls.image < oldI / 5, { old: oldI, now: calls.image });
  bad = null; for (let i = 0; i < 60; i++) { C.zoom = 1 + .3 * Math.sin(i / 9); step('확대 ' + i); } C.zoom = 1; for (let i = 0; i < 4; i++) step('확대 끝 ' + i); ok('확대 값이 움직여도 같다', !bad, bad);
  bad = null; for (const o of [{ dpr: 2 }, { shake: 7 }, { shake: 3 }, { alpha: .4 }, { clip: 1 }, { stroke: '#abc' }, { brightness: 1 }, { alpha: 0 }]) for (let i = 0; i < 4; i++) { C.cam.x += .05; step(JSON.stringify(o), o); } ok('화면 배율·흔들림·투명도·바깥 자르기·밝기가 바뀌어도 같다', !bad, bad);
  bad = null; for (const [k, v] of [['layer', 'DREAM'], ['layer', 'STORY'], ['W', 900], ['H', 500], ['TILE', 32]]) { C[k] = v; for (let i = 0; i < 4; i++) { C.cam.y += .05; step(k + ' ' + v); } } ok('꿈 층·창 크기·칸 크기가 바뀌어도 같다', !bad, bad);
  bad = null; for (const s of [1, 0, 2, 0]) { C.player.samong = s; for (let i = 0; i < 4; i++) step('각성 ' + s); } ok('사몽 각성이 켜지고 꺼져도 같다', !bad, bad);
  bad = null; const gray = { naturalWidth: 1024, naturalHeight: 1024, src: 'gray.webp' }; for (const s of [gray, null, gray, null]) { C.swap = s; for (let i = 0; i < 3; i++) step('그림 바꿔치기 ' + !!s); } for (const d of [1, 0, 1, 0]) { C.dim = d; for (let i = 0; i < 3; i++) step('색 덧입히기 ' + d); } ok('다른 덧씌우기가 바닥 그림이나 색을 도중에 바꿔도 그 장면부터 따른다', !bad, bad);
  bad = null; const other = { naturalWidth: 512, naturalHeight: 512, src: 'b.webp' }; for (let i = 0; i < 6; i++) step('다른 바닥', { row: { image: i % 2 ? other : floor.im || other }, list: i % 3 ? tiles : tiles.slice(3, 40) }); ok('바닥 그림과 타일 목록이 바뀌어도 같다', !bad, bad);
  const a = C.frame(true), keep = JSON.stringify(a.map(c => [c.points, c.clips])); for (const c of a) { if (c.points) c.points[0][0] += 99; if (c.sourceRect) c.sourceRect[0] += 9; for (const k of c.clips) for (const p of k.paths) p.points[0][1] -= 50; } ok('그린 뒤 명령을 고쳐 써도 다음 장면에 번지지 않는다', JSON.stringify(C.frame(true).map(c => [c.points, c.clips])) === keep);
  C.frame(true, { list: [] }); ok('빈 바닥은 아무것도 안 그린다', C.frame(true, { list: [] }).length === 1);
  C.ctx.__r298Active = true; calls.image = 0; const m0 = C.frame(false).length, i0 = calls.image; calls.image = 0; C.frame(true); C.frame(true); ok('휴대폰 화면 밖 거르기(R298)가 켜져 있으면 예전 길로 그린다', calls.image === i0 * 2 && m0 > 1, { i0, now: calls.image });
}
// ---- ② 막힘 검사 ----
{
  const lines = index.split('\n').filter(l => /^function blocked\(x,y,radius=\.27,r=room\)/.test(l) || l.startsWith(' const baseBlocked=blocked;blocked=function(x,y,radius=.27,r=room)')); ok('막힘 검사 두 곳을 찾음', lines.length === 2, lines.length);
  const helper = index.match(/function propHitR2088\([^\n]*?\n/)?.[0] || ''; let hyp = 0; const M = Object.create(Math); M.hypot = (a, b) => { hyp++; return Math.hypot(a, b); };
  const naive = (P, x, y, r) => P.some(a => a.solid && Math.hypot(a.x - x, a.y - y) < a.radius + r);
  const W = { Math: M, Number, room: null, N: 40, api: { explorationBlocked: () => false } }; vm.createContext(W); vm.runInContext(helper + lines[0] + '\n' + 'this.b0=blocked;' + lines[1] + ';this.b1=blocked;', W);
  let bad = null, asked = 0; for (let k = 0; k < 40; k++) { const P = Array.from({ length: 60 }, () => ({ solid: rnd() < .8, x: rnd() * 38 + 1, y: rnd() * 38 + 1, radius: rnd() < .05 ? undefined : rnd() < .05 ? 0 : rnd() * .9 })), room = { props: P, exploration: k % 2 ? { expanded: true } : null };
    for (let i = 0; i < 200; i++) { const p = P[i % 60], e = i % 4, x = e === 0 ? p.x + (p.radius || 0) + .27 : rnd() * 34 + 3, y = e === 0 ? p.y : e === 1 ? p.y + rnd() : rnd() * 34 + 3; if (x < 2 || y < 2 || x > 38 || y > 38) continue; asked++; const want = naive(P, x, y, .27), got = vm.runInContext('(r,x,y)=>b1(x,y,.27,r)', W)(room, x, y); if (want !== got && !bad) bad = { want, got, x, y }; } }
  ok('막힘 답이 옛 셈과 모두 같다(맞닿은 자리·반지름 0·반지름 없음 포함)', !bad && asked > 5000, { bad, asked }); ok('거리 셈이 물음 하나에 평균 2번 아래로 준다', hyp < asked * 2, { hyp, asked });
}
// ---- ③ 전역 읽기 ----
for (const f of ['dys-ranged-r1210.js', 'mob-motion-r286.js']) {
  const s = read('client-source/' + f), i = s.search(/^(const G\w*=new Map\(\);)?const G=n=>/m); if (i < 0) { ok(f + ' G 를 찾음', false); continue; } const code = s.slice(i, s.indexOf('\n', i)); let made = 0;
  const X = { Map }; vm.createContext(X); X.Function = new Proxy(vm.runInContext('Function', X), { apply(t, th, a) { made++; return Reflect.apply(t, th, a); } }); vm.runInContext('var room={id:1};let time=1;' + code + ';this.G=G;', X); const G = X.G;
  const first = G('room').id; vm.runInContext('room={id:2};time=5;', X); ok(f + ' 바뀐 전역 값을 바로 읽는다', first === 1 && G('room').id === 2 && G('time') === 5);
  ok(f + ' 없는 이름은 undefined, 나중에 생기면 읽는다', G('later') === undefined && (vm.runInContext('var later=7', X), G('later') === 7)); ok(f + ' 틀린 이름도 던지지 않는다', G('a b') === undefined && G('a b') === undefined); ok(f + ' 던지는 전역도 undefined', (vm.runInContext("Object.defineProperty(this,'boom',{get(){throw Error('x')},configurable:true})", X), G('boom') === undefined));
  made = 0; for (let k = 0; k < 500; k++) { G('room'); G('time'); G('zone'); } ok(f + ' 이름마다 한 번만 함수로 만든다', made <= 3, made);
}
// ---- ④ 그림 주소 다듬기 ----
{
  const cases = ['./assets/r380/a.webp?v=3', 'assets/r1/b.png', 'https://x.y/m0/assets/r5/assets/c.webp#q', '', null, undefined, 0, 5, './x/./y.webp', 'x?y?z', { toString: () => 'assets/obj.webp' }, './', 'assets/'];
  const TAIL = read('client-source/dys-ranged-r1210.js').match(/^const TAIL=(\/.*\/\w*);/m)?.[1], names = ['뿌리 추적자', ' 뿌리 추적자 2 ', '교단원 · 짙은 형상', '교단원 A', null, undefined, 0, 7, '', '이름 (2) (3)', { toString: () => '몹 3' }];
  const set = [['mob-attack-dots-r1065.js', p => String(p || '').split('?')[0].replace(/^.*?assets\//, '').replace(/^\.\//, ''), cases, ''], ['dys-ranged-r1210.js', TAIL && (n => { const T = (0, eval)(TAIL); let s = String(n ?? '').trim(); for (let i = 0; i < 4 && T.test(s); i++) s = s.replace(T, '').trim(); return s; }), [...names, ...cases], 'const TAIL=' + TAIL + ';']];
  for (const [f, was, words, pre] of set) {
    const m = read('client-source/' + f).match(/^(?:const NORM_R2088=new Map\(\);)?const norm=.*$/m); if (!m || !was) { ok(f + ' norm 을 찾음', false); continue; }
    const X = { Map, made: 0 }; vm.createContext(X); vm.runInContext('const S0=String;' + pre + m[0].replace(/\bString\(/g, '(made++,S0)(') + ';this.norm=norm;', X);
    let bad = null; for (let r = 0; r < 3; r++) for (const c of words) if (X.norm(c) !== was(c) && !bad) bad = [String(c), X.norm(c), was(c)]; ok(f + ' 다듬은 글이 옛것과 같다', !bad, bad);
    X.norm('assets/r9/z 3'); X.made = 0; for (let k = 0; k < 400; k++) X.norm('assets/r9/z 3'); ok(f + ' 같은 글은 다시 다듬지 않는다', X.made === 0, X.made);
    for (let k = 0; k < 9000; k++) X.norm('assets/blob-' + k + 'x'); const size = vm.runInContext('typeof NORM_R2088!=="undefined"?NORM_R2088.size:0', X); ok(f + ' 기억하는 글 수에 끝이 있다', size > 0 && size <= 4096, size);
  }
  const at = index.indexOf('function normPath5(value)'), body = at < 0 ? '' : index.slice(at, index.indexOf('\n', index.indexOf('}', at))), helper = index.match(/const normMemoR2088=[^\n]*/)?.[0] || '';
  const X = { Map }; vm.createContext(X); vm.runInContext("const cleanPath=p=>String(p||'').replace(/^\\.\\//,'');" + helper + '\n' + body + ';this.f=normPath5;', X);
  const was = v => String(String(v || '').replace(/^\.\//, '') || '').replace(/^\.\//, ''); let bad = null; for (let r = 0; r < 3; r++) for (const c of [...cases, '././a.webp', './././a']) if (X.f(c) !== was(c) && !bad) bad = [String(c), X.f(c), was(c)]; ok('엔진 normPath5 의 답이 옛것과 같다', !bad, bad);
  ok('  기억은 처음 쓰기 전에 맨 바깥에 만들어 둔다(안쪽에 두면 게임이 시작하다 멈춤)', index.indexOf('\nconst normMemoR2088=') > 0 && index.indexOf('\nconst normMemoR2088=') < index.indexOf('normPath5('));
  ok('  같은 글은 기억에서 꺼내고, 기억에 끝이 있다', !!helper && vm.runInContext("for(let k=0;k<9000;k++)normPath5('./p'+k);normMemoR2088.size>0&&normMemoR2088.size<=4096", X));
}
// ---- 묶음 ----
for (const f of ['dys-ranged-r1210.js', 'mob-motion-r286.js', 'mob-attack-dots-r1065.js']) ok(f + ' runtime-text 사본이 같다', read('client-source/' + f) === read('runtime-text/' + f));
ok('CI 가 이 검사를 돌린다', fs.readFileSync(path.join(ROOT, '../.github/workflows/pages.yml'), 'utf8').includes('r96/qa/r1700/r2088-small-costs-cpu-check.cjs'));
console.log(`${count - failed}/${count} 통과`); process.exit(failed ? 1 : 0);
