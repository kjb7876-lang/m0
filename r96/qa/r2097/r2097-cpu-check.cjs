'use strict';
// R2097 — 3D 몹이 켜져 있어도 먼 몹은 번갈아 모은다(R2920 부터 기본 화면이 3D). 3D 몸은 명령의 주인·자리·투명도·차례만 읽으므로(R1410 consume), 옮겨 실은 명령이 새로 모은 것과 같으면 3D 몸도 같다.
//  시험용 세상(world)은 R2090 검사의 것을 그대로 빌려 쓴다. 브라우저 견주기는 qa/r1700/r2090-browser.mjs 를 MOB3D=on 으로.
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module');
const from = path.join(__dirname, '../r1700/r2090-mob-turns-cpu-check.cjs'), src = fs.readFileSync(from, 'utf8'), end = src.indexOf('{ // ① 번갈아'); if (end < 0) throw Error('R2090 검사의 앞부분을 못 찾음');
const m = new Module(from); m.filename = from; m.paths = Module._nodeModulePaths(path.dirname(from)); m._compile(src.slice(0, end) + '\nmodule.exports={world,mob,sameAs,has};', from); const { world, mob, sameAs, has } = m.exports;
let failed = 0, count = 0; const ok = (n, p, d) => { count++; if (!p) failed++; console.log((p ? 'ok   ' : 'FAIL ') + n + (p || d === undefined ? '' : ' ' + JSON.stringify(d).slice(0, 300))); };
const pair = o => [mob('a', 9, 5, o), mob('b', 10, 6, o)];
{ const w = world(); w.mob3d = true; for (let i = 0; i < 10; i++) w.room.enemies.push(mob('m' + i, 8 + i * .7, 6 - i * .3)); const R = []; let bad = 0;
  for (let f = 0; f < 41; f++) { w.cam.x += .03; for (const e of w.room.enemies) { e.x += .021; e.y += .007; } const r = w.frame(); if (f) R.push(r.real.length); if (!sameAs(r.cmds, w.truth())) bad++; }
  ok('3D 몹이 켜져 있어도 열 마리 가운데 한 장면에 다섯 마리만 새로 모은다', R.every(n => n === 5), R.slice(0, 12));
  ok('3D 몸이 읽는 명령(주인 자리·투명도·차례)이 새로 모은 것과 같다', has && bad === 0, bad); }
for (const [n, o] of Object.entries({ '영웅 가까이': { x: 2, y: 1 }, '공격': { attack: { elapsed: .1 } }, '맞는 중': { hitTimer: .1 }, '쓰러진': { hp: 0 }, '등장 중인': { spawnState: 'spawning' }, '보스': { boss: true }, '중간보스': { midboss: true } })) {
  const w = world(); w.mob3d = true; w.room.enemies = pair(o); let miss = 0; for (let f = 0; f < 10; f++) miss += 2 - w.frame().real.length; ok('3D: ' + n + ' 몹은 장면마다 새로 모은다', has && miss === 0, miss); }
{ const w = world(); w.room.enemies = pair(); let bad = 0; for (let f = 0; f < 20; f++) { if (f % 5 === 0) w.mob3d = !w.mob3d; if (!sameAs(w.frame().cmds, w.truth())) bad++; } ok('싸우다가 2D·3D 를 바꿔도 명령이 같다', bad === 0, bad); }
{ const w = world({ off: true }); w.mob3d = true; w.room.enemies = pair(); let miss = 0; for (let i = 0; i < 8; i++) miss += 2 - w.frame().real.length; ok('저장된 설정이 off 면 3D 에서도 예전 그대로', miss === 0, miss); }
console.log((failed ? 'FAIL ' : 'PASS ') + (count - failed) + '/' + count); process.exit(failed ? 1 : 0);
