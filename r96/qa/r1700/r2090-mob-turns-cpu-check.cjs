'use strict';
// R2090 — 멀리서 싸우지 않는 몹은 한 장면씩 번갈아 새로 모은다(사용자 승인 2026-12-24 14:40Z, 큰 방법 '나').
//  쉬는 장면에는 바로 앞 장면의 명령을 몹이 화면에서 움직인 만큼 옮겨 싣는다. 자리는 장면마다 정확하고, 걷는 그림 칸만 한 장면 늦을 수 있다.
//  영웅 가까이·공격·맞음·죽음·등장·보스·중간보스는 예전처럼 장면마다 새로 모은다.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = process.env.R96 || path.resolve(__dirname, '../..'), read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const index = read('runtime-text/index.html'), phase = read('runtime-text/dist/phase1.js');
let failed = 0, count = 0; const ok = (n, p, d) => { count++; if (!p) failed++; console.log((p ? 'ok   ' : 'FAIL ') + n + (p || d === undefined ? '' : ' ' + JSON.stringify(d).slice(0, 300))); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw Error('못 찾음: ' + a.slice(0, 60)); return s.slice(i, j); };
const DC = vm.runInNewContext('const affinePoint=0;' + cut(phase, 'class DrawCommands {', '\n/* Real Three objects') + ';DrawCommands', { Map, Set, Math, Object, Error, Number, String, Array });
const drawLine = cut(index, 'draw=function(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=\'#080e16\'', '\n');
const has = index.includes('/* R2090-start */'), code = has ? cut(index, '/* R2090-start */', '/* R2090-end */') : 'window.__STORYWORLD_MOB_TURNS_R2090__={set(){},inspect:()=>({reused:0,drawn:0})};';
ok('장면 그리기가 몹을 번갈아 모으는 길로 부른다', has && /__STORYWORLD_MOB_TURNS_R2090__\?\.turn\(\)/.test(drawLine) && /mobTurn\(d\.a\)/.test(drawLine));

function world(o = {}) {
  const im = { naturalWidth: 256, naturalHeight: 256, src: 'mob.webp' }, W = { console, Math, WeakMap, Map, Array, Object, Number, String, RegExp, W: 1280, H: 720, dpr: 1, TILE: 40, zoom: 1, cam: { x: 0, y: 0 }, time: 0, booted: true, shake: 0, flash: 0, settings: {}, hazards: [], projectiles: [], effects: [], VFX: {},
    player: { x: 0, y: 0, hp: 1, samong: 0 }, room: { props: [], enemies: [] }, localStorage: { getItem: k => o.off && k === 'storyworld.r2090.mobTurns' ? 'off' : null, setItem() {} }, real: [], extra: null, mob3d: false };
  W.window = W; W.window.__STORYWORLD_MOB3D_MASTER_R1396__ = { on: () => W.mob3d };
  W.project = (x, y) => ({ x: (x - y - W.cam.x + W.cam.y) * W.TILE * W.zoom + W.W / 2, y: (x + y - W.cam.x - W.cam.y) * W.TILE * .5 * W.zoom + W.H * .52 });
  W.groundImage = W.drawExits = W.drawObjective = W.drawHero = W.drawProjectile = W.drawBurnDeath3 = W.drawHazard = W.drawProp = () => {}; W.drawEffect = () => {}; W.actorHeight = () => 60; W.texture = () => {};
  W.ctx = new DC({ canvas: {}, makeCanvas: () => ({ getContext: () => ({ setTransform() {}, drawImage() {} }) }) });
  W.drawEnemy = e => { W.real.push(e.id); const c = W.ctx, q = W.project(e.x, e.y); c.scope({ id: 'enemy:' + e.id, kind: 'enemy', x: e.x, y: e.y }, () => { c.save(); c.globalAlpha = .4; c.beginPath(); c.ellipse(q.x, q.y, 20, 8, 0, 0, Math.PI * 2); c.fill(); c.restore(); c.save(); if (e.clip) { c.beginPath(); c.rect(q.x - 30, q.y - 80, 60, 80); c.clip(); } c.filter = e.filter || 'none'; c.drawImage(im, 0, 0, 64, 64, q.x - 32, q.y - 60, 64, 64); if (W.extra) W.extra(c, e, q); c.restore(); }); const last = c.commands[c.commands.length - 1]; last.tagByOverlay = 'r999'; if (e.foot) { last.r1377Vis = 60; last.r1377Foot = [q.x, q.y + 2]; } };
  vm.createContext(W); vm.runInContext('var draw;' + code + drawLine, W);
  // 한 장면: recorder 를 비우고 그린다
  W.frame = () => { W.time += 1 / 60; W.real = []; W.ctx.reset(W.dpr); vm.runInContext('draw()', W); return { real: W.real.slice(), cmds: W.ctx.finish().filter(c => c.owner.kind === 'enemy') }; };
  W.truth = () => { const keep = W.real, c = W.ctx, C = new DC({ canvas: {}, makeCanvas: () => ({}) }); W.ctx = C; C.setTransform(W.dpr, 0, 0, W.dpr, 0, 0); C.fillStyle = '#080e16';/* draw 가 바탕을 칠하고 남기는 색 */ for (const e of W.room.enemies.slice().sort((a, b) => a.x + a.y - b.x - b.y)) W.drawEnemy(e); W.ctx = c; W.real = keep; return C.finish(); };
  W.API = W.__STORYWORLD_MOB_TURNS_R2090__; return W;
}
const mob = (id, x, y, o = {}) => ({ id, x, y, hp: 10, maxHp: 10, name: '시험 몹', direction: 'left', moving: true, state: 'move', boss: false, midboss: false, attack: null, rangedWindup: 0, hitTimer: 0, flash: 0, spawnState: 'active', path: 'm', ...o });
const flat = c => JSON.stringify([c.kind, c.key, c.owner.kind, c.sourcePath, c.sourceRect, c.rule, c.tagByOverlay, c.style], (k, v) => typeof v === 'number' ? +v.toFixed(6) : v);
const nums = c => [...(c.points || []).flat(), ...(c.r1377Foot || []), ...(c.paths || []).flatMap(p => p.points.flat()), ...(c.clips || []).flatMap(k => k.paths.flatMap(p => p.points.flat())), c.owner.x, c.owner.y];
const sameAs = (a, b) => a.length === b.length && a.every((c, i) => { const p = nums(c), q = nums(b[i]); return flat(c) === flat(b[i]) && p.length === q.length && p.every((v, k) => Math.abs(v - q[k]) < 1e-6); });

{ // ① 번갈아, 짝을 나눠서
  const w = world(); for (let i = 0; i < 10; i++) w.room.enemies.push(mob('m' + i, 8 + i * .7, 6 - i * .3, { clip: i % 2 === 0, filter: i % 3 ? 'none' : 'brightness(1.2)' })); const R = [], per = {}; let twice = 0, bad = 0, badAt = null; let last = new Set(w.room.enemies.map(e => e.id));
  for (let f = 0; f < 41; f++) { w.cam.x += .03; w.cam.y -= .011; if (f % 5 === 0) w.shake = 3; else w.shake = 0; w.dpr = 1; for (const e of w.room.enemies) { e.x += .021; e.y += .007; } const r = w.frame(); if (f) R.push(r.real.length); for (const e of w.room.enemies) { if (!r.real.includes(e.id) && !last.has(e.id)) twice++; per[e.id] = (per[e.id] || 0) + (r.real.includes(e.id) ? 1 : 0); } last = new Set(r.real);
    if (!w.shake && !sameAs(r.cmds, w.truth())) { bad++; badAt ??= [f, r.cmds.length, r.cmds[0] && flat(r.cmds[0])]; } }
  ok('열 마리 가운데 한 장면에 다섯 마리만 새로 모은다(첫 장면 뒤)', R.every(n => n === 5), R.slice(0, 12));
  ok('같은 몹이 두 장면 잇달아 쉬지 않는다', twice === 0, twice); ok('모든 몹이 고르게 새로 모인다', Object.values(per).every(n => n >= 20 && n <= 22), per);
  ok('카메라와 몹이 움직여도 옮겨 실은 명령이 새로 모은 것과 같다(자리·자르기·색·이름표·차례 번호)', bad === 0, badAt);
  const r = w.frame(), keys = r.cmds.map(c => c.key); ok('명령 이름이 겹치지 않고 차례가 이어진다', new Set(keys).size === keys.length && r.cmds.every((c, i) => !i || c.order > r.cmds[i - 1].order), keys.slice(0, 4)); }

{ // ② 뒤에서 명령을 고쳐 쓰는 덧씌우기(테두리·투명도)가 다음 장면으로 새지 않는다
  const w = world(); w.room.enemies = [mob('a', 9, 5), mob('b', 10, 5)]; let leak = 0; for (let f = 0; f < 12; f++) { const r = w.frame(); if (!sameAs(r.cmds, w.truth())) leak++; for (const c of r.cmds) { c.style.globalAlpha *= .5; c.sourcePath = '바뀜'; if (c.points) for (const p of c.points) p[0] += 50; if (c.paths) for (const p of c.paths) for (const q of p.points) q[1] -= 9; c.owner.kind = 'enemy'; c.owner.x = 999; if (c.sourceRect) c.sourceRect[0] = 7; } }
  ok('고쳐 쓴 값이 옮겨 싣는 명령에 섞이지 않는다', leak === 0 && w.API.inspect().reused > 0, [leak, w.API.inspect()]); }

{ // ②-2 R1377 이 명령에 적어 두는 발 자리(화면 자리 한 점)도 몸과 함께 옮긴다. 모르는 묶음 값이 붙은 명령은 싣지 않는다
  const w = world(); w.room.enemies = [mob('a', 9, 5, { foot: true }), mob('b', 10, 5, { foot: true })]; let bad = 0; for (let f = 0; f < 12; f++) { w.cam.x += .04; for (const e of w.room.enemies) e.x += .03; const r = w.frame(); if (!sameAs(r.cmds, w.truth())) bad++; }
  ok('발 자리를 적어 둔 몹도 번갈아 모으고 발 자리가 몸을 따라간다', bad === 0 && w.API.inspect().reused >= 11, [bad, w.API.inspect()]);
  const q = world(); q.extra = c => { c.commands[c.commands.length - 1].unknownBox = [1, 2]; }; q.room.enemies = [mob('a', 9, 5), mob('b', 10, 6)]; let miss = 0; for (let i = 0; i < 8; i++) miss += 2 - q.frame().real.length; ok('모르는 묶음 값이 붙은 몹은 장면마다 새로 모은다', has && miss === 0, miss); }

{ // ③ 장면마다 새로 모아야 하는 것들
  const always = { '영웅 가까이': { x: 2, y: 1 }, '공격': { attack: { elapsed: .1 } }, '원거리 준비': { rangedWindup: .3 }, '맞는 중': { hitTimer: .1 }, '번쩍임': { flash: .1 }, '보스': { boss: true }, '중간보스': { midboss: true }, '이름만 중간보스': { name: '중간보스 · 시험' }, '페르소나': { persona: {} }, '죽는 중': { hp: 0 }, '등장 중': { spawnState: 'arriving' } };
  for (const [n, o] of Object.entries(always)) { const w = world(); w.room.enemies = [mob('a', 9, 5, o), mob('b', 10, 6, o)]; let miss = 0; for (let f = 0; f < 10; f++) miss += 2 - w.frame().real.length; ok(n + ' 몹은 장면마다 새로 모은다', has && miss === 0, miss); }
  const change = { '체력이 줄면': e => { e.hp -= 1; }, '방향이 바뀌면': e => { e.direction = e.direction === 'left' ? 'right' : 'left'; }, '걷다 서면': e => { e.moving = !e.moving; }, '상태가 바뀌면': e => { e.state = e.state === 'idle' ? 'move' : 'idle'; }, '그림이 바뀌면': e => { e.path += 'x'; }, '블링크로 멀리 옮기면': e => { e.x += 3; } };
  for (const [n, f] of Object.entries(change)) { const w = world(); w.room.enemies = [mob('a', 9, 5), mob('b', 10, 6)]; w.frame(); w.frame(); let miss = 0; for (let i = 0; i < 10; i++) { for (const e of w.room.enemies) f(e); if (n.startsWith('블링크')) for (const e of w.room.enemies) if (i % 2) e.x -= 6; miss += 2 - w.frame().real.length; } ok(n + ' 그 장면에 새로 모은다', has && miss === 0, miss); }
  { const w = world(); w.room.enemies = [mob('a', 9, 5), mob('b', 10, 6)]; w.frame(); let miss = 0; for (let i = 0; i < 8; i++) { w.zoom += .01; miss += 2 - w.frame().real.length; } ok('확대·축소하는 동안은 새로 모은다', has && miss === 0, miss); }
  { const w = world(); w.mob3d = true; w.room.enemies = [mob('a', 9, 5), mob('b', 10, 6)]; let n = 0, bad = 0; for (let i = 0; i < 8; i++) { const r = w.frame(); n += r.real.length; if (!sameAs(r.cmds, w.truth())) bad++; } ok('3D 몹을 켜도 번갈아 모으고 명령은 같다(R2097, 사용자 2026-12-26 결정)', has && bad === 0 && (n === 9 || n === 8), [n, bad]); }
  { const w = world({ off: true }); w.room.enemies = [mob('a', 9, 5), mob('b', 10, 6)]; let miss = 0; for (let i = 0; i < 8; i++) miss += 2 - w.frame().real.length; ok('저장된 설정이 off 면 예전 그대로', has && miss === 0, miss); w.API.set(true); let n = 0; for (let i = 0; i < 8; i++) n += w.frame().real.length; ok('다시 켜면 번갈아 모은다', n === 9 || n === 8, n); } }

{ // ④ 옮겨 실을 수 없는 그림: 장면마다 다시 칠하는 캔버스, 글자, 그러데이션
  const kinds = { '다시 칠하는 캔버스': (c, e, q) => c.drawImage({ width: 8, height: 8, getContext() { } }, q.x, q.y, 8, 8), '글자': (c, e, q) => c.fillText('이름', q.x, q.y), '그러데이션': (c, e, q) => { c.fillStyle = c.createLinearGradient(q.x, q.y, q.x + 9, q.y); c.fillRect(q.x, q.y, 9, 9); } };
  for (const [n, f] of Object.entries(kinds)) { const w = world(); w.extra = f; w.room.enemies = [mob('a', 9, 5), mob('b', 10, 6)]; let miss = 0, err = ''; try { for (let i = 0; i < 8; i++) miss += 2 - w.frame().real.length; } catch (e) { err = String(e); } ok(n + ' 이 섞인 몹은 장면마다 새로 모은다', has && !err && miss === 0, [miss, err]); } }

{ // ⑤ 화면 밖에서 쉬다 돌아온 몹·명령이 없는 몹·2D 캔버스
  const w = world(); const a = mob('a', 9, 5), b = mob('b', 10, 6); w.room.enemies = [a, b]; for (let i = 0; i < 4; i++) w.frame(); w.room.enemies = [b]; for (let i = 0; i < 5; i++) w.frame(); w.room.enemies = [a, b]; const r = w.frame(); ok('빠졌다 돌아온 몹은 첫 장면에 새로 모은다', r.real.includes('a'), r.real);
  const q = world(); q.room.enemies = [mob('a', 9, 5), mob('b', 10, 6)]; const base = q.ctx; q.ctx = Object.assign(Object.create(base), { commands: undefined }); q.real = []; for (const e of q.room.enemies) vm.runInContext(has ? 'drawMobTurnR2090' : 'drawEnemy', Object.assign(q, { drawEnemy: x => q.real.push(x.id) }))(e); ok('기록기가 아닌 캔버스에는 늘 그대로 그린다', q.real.length === 2, q.real); }
console.log((failed ? 'FAIL ' : 'PASS ') + (count - failed) + '/' + count); process.exit(failed ? 1 : 0);
