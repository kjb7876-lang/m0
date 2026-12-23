'use strict';
// R1711 지도 만드는 계산과 탑 보스 명단.
//  무한생존을 시작하면 탑 보스 명단을 만들려고 지역 방 56개를 쉬는 틈마다 하나씩 만든다(R1502). 헤드리스에서 처음 200장면 동안 약 3.8초가 여기에 들었고,
//  다음에 접속하면 처음부터 다시 만들었다.
//  ① 명단은 배포본이 같으면 늘 같다 → 만든 줄을 배포 시각(document.lastModified)과 함께 저장해 두고 다시 쓴다.
//  ② 바닥이 한 덩어리인지 보는 계산(R830·R838)이 칸마다 글자 열쇠를 네 번 만들었다 → 숫자 격자로 센다(답은 같다).
//  ③ Math.hypot 감싸기(R571·R663)가 두 겹이라 부를 때마다 세 함수를 거쳤다 → 맨 안쪽이 인수 두 개는 바로 센다(값은 비트까지 같다).
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const root = path.join(__dirname, '../..'), dir = process.env.SRC_DIR || path.join(root, 'client-source');
const read = name => fs.readFileSync(path.join(dir, name), 'utf8');
let passed = 0, failed = 0;
const check = (name, run) => { try { run(); passed++; console.log('PASS', name); } catch (e) { failed++; console.log('FAIL', name, '—', String(e.message).split('\n')[0].slice(0, 200)); } };
const plain = v => JSON.parse(JSON.stringify(v));

// ---- ① 탑 보스 명단 -----------------------------------------------------------------------------
const KEY = 'storyworld.r1711.rows', DEPLOY = '12/23/2026 10:33:33';
function tower({store = {}, stamp = DEPLOY, count = 12, broken = [], full = false} = {}) {
  const calls = [], idle = [], raf = [], intervals = [], win = {}; win.window = win;
  const boss = {3: '발록', 7: '뿌리의 문지기'}, regions = [{id: 'hub', safe: true, index: 0}];
  for (let i = 1; i <= count; i++) regions.push({id: 'z' + i, index: i, layer: 'STORY'});
  class ThreeRenderer { render() { return 'base'; } }
  ThreeRenderer.prototype.render.__r1410 = ThreeRenderer.prototype.render.__r1312 = true;
  win.StoryPhase1 = {ThreeRenderer};
  win.__STORYWORLD_MOB3D_MASTER_R1396__ = {table: () => ({'r1338:balrog': '3d', 'r1322c:root': '3d'}), towerTable: () => ({})};
  win.__STORYWORLD_BALROG3D_R1338__ = {names: {balrog: '발록'}}; win.__STORYWORLD_BOSS3D_R1322C__ = {names: {root: '뿌리의 문지기'}};
  const makeRoom = id => { calls.push(id); const i = +id.slice(1); if (broken.includes(i)) throw Error('아직 못 만듦'); return {id, enemies: [{name: '잡몹', profile: {}}].concat(boss[i] ? [{name: boss[i], profile: {}, boss: true, nativeId: 'n' + i}] : [])}; };
  const context = {window: win, navigator: {webdriver: false}, location: {search: ''}, console, performance: {now: () => 0},
    localStorage: {getItem: k => k in store ? store[k] : null, setItem(k, v) { if (full) throw Error('QuotaExceededError'); store[k] = String(v); }, removeItem(k) { delete store[k]; }},
    requestAnimationFrame: f => raf.push(f), requestIdleCallback: f => idle.push(f), cancelIdleCallback() {}, setInterval: f => intervals.push(f), clearInterval() {}, setTimeout: () => 0, clearTimeout() {},
    document: {lastModified: stamp, getElementById: () => null, createElement: () => ({style: {}, getContext: () => null, appendChild() {}, setAttribute() {}}), addEventListener() {}, baseURI: 'http://x/', head: null, documentElement: null, body: {appendChild() {}}},
    regions, regionById: Object.fromEntries(regions.map(r => [r.id, r])), makeRoom, enterRegion() {}, getRoom() {}, tick() {}, started: false, room: null, loading: false, toast() {}};
  vm.runInNewContext(read('tower-3d-r1431.js'), context);
  const api = win.__STORYWORLD_TOWER_R1431__, round = () => { const f = raf.shift(); if (f) f(); for (const g of intervals) g(); for (const g of idle.splice(0)) g({didTimeout: false, timeRemaining: () => 50}); };
  return {api, calls, store, round, settle(max = 80) { let n = 0; while (!api.inspect().roster.ready && n++ < max) round(); return api.inspect().roster; }, list: () => plain(api.qaRoster())};
}
const first = tower(); const firstReady = first.settle().ready, want = first.list();
check('첫 접속: 지역마다 한 번씩 만들어 명단을 채운다', () => { assert.ok(firstReady); assert.equal(first.calls.length, 12); assert.deepEqual(want.map(r => r.name), ['발록', '뿌리의 문지기']); });
check('같은 배포본에 다시 접속: 지역 방을 하나도 만들지 않고 명단이 같다', () => { const t = tower({store: {...first.store}}); assert.ok(t.settle().ready); assert.deepEqual(t.list(), want); assert.equal(t.calls.length, 0); assert.equal(t.api.inspect().roster.syncRows, 0); });
check('도중에 나갔다 오면 남은 지역만 만든다', () => { const a = tower(); for (let i = 0; i < 6; i++) a.round(); const done = a.calls.length; assert.ok(done > 2 && done < 12, '만든 수 ' + done); const b = tower({store: {...a.store}}); b.settle(); assert.equal(b.calls.length, 12 - done); assert.deepEqual(b.list(), want); });
check('새로 배포되면 옛 명단을 버리고 다시 만든다', () => { const t = tower({store: {...first.store}, stamp: '12/24/2026 01:00:00'}); t.settle(); assert.equal(t.calls.length, 12); assert.deepEqual(t.list(), want); });
check('배포 시각을 모르면 저장하지도 쓰지도 않는다', () => { for (const stamp of ['', null]) { const t = tower({stamp}); t.settle(); assert.equal(KEY in t.store, false); const u = tower({stamp, store: {...first.store}}); u.settle(); assert.equal(u.calls.length, 12); } });
check('저장된 값이 깨졌거나 꼴이 다르면 무시한다', () => { assert.ok(first.store[KEY], '저장된 명단이 있어야 한다'); const good = JSON.parse(first.store[KEY]);
  for (const bad of ['{', 'null', '[]', '"x"', JSON.stringify({...good, rows: null}), JSON.stringify({...good, rows: {z1: 5, z2: [null], z3: [{name: 7}]}})]) { const t = tower({store: {[KEY]: bad}}); assert.ok(t.settle().ready, bad.slice(0, 30)); assert.equal(t.calls.length, 12, bad.slice(0, 30)); assert.deepEqual(t.list(), want); } });
check('만들다 실패한 지역은 저장하지 않아 다음 접속에서 다시 만든다', () => { const a = tower({broken: [3]}); a.settle(); assert.equal(a.list().length, 1); const b = tower({store: {...a.store}}); b.settle(); assert.deepEqual(b.calls, ['z3']); assert.deepEqual(b.list(), want); });
check('저장 공간이 꽉 차도 명단은 그대로 만든다', () => { const t = tower({full: true}); assert.ok(t.settle().ready); assert.deepEqual(t.list(), want); });
check('지역 목록에 없는 저장 줄은 쓰지 않는다', () => { const saved = JSON.parse(first.store[KEY]); saved.rows.z99 = [{name: '발록', boss: true, mid: false, nativeId: 'x'}]; const t = tower({store: {[KEY]: JSON.stringify(saved)}}); t.settle(); assert.deepEqual(t.list(), want); });

// ---- ② 바닥이 한 덩어리인가 ----------------------------------------------------------------------
// 기준: 고치기 전 계산을 그대로 옮긴 것
const K = (x, y) => x + ':' + y;
function reference(S) { const it = S.values().next(); if (it.done) return true; const seen = new Set([it.value]), q = [it.value.split(':').map(Number)]; for (let h = 0; h < q.length; h++) { const [x, y] = q[h]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = K(x + dx, y + dy); if (S.has(k) && !seen.has(k)) { seen.add(k); q.push([x + dx, y + dy]); } } } return seen.size === S.size; }
function connectedOf(file) { const src = read(file), start = src.indexOf('function connected(S)'), end = src.indexOf('\n', start); assert.ok(start > 0, file); let text = src.slice(start, end); for (let e = end; ; e = src.indexOf('\n', e + 1)) { try { new vm.Script('(' + src.slice(start, e) + ')'); text = src.slice(start, e); break; } catch (error) { if (e < 0) throw error; } } return vm.runInNewContext('const K=(x,y)=>x+":"+y;(' + text + ')', {}); }
class Counted extends Set { has(k) { Counted.n++; return super.has(k); } } Counted.n = 0;
let seed = 1711; const rnd = () => (seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 0x9e3779b9 | 0, (seed >>> 0) / 4294967296);
const floor = (w, h, keep, ox = 0, oy = 0) => { const S = new Counted(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rnd() < keep) S.add(K(x + ox, y + oy)); return S; };
for (const file of ['walls-solid-r830.js', 'passages-r838.js']) {
  const connected = connectedOf(file);
  check(file + ': 빈 바닥·한 칸·떨어진 두 칸·대각선으로만 닿은 두 칸', () => { for (const [cells, answer] of [[[], true], [['5:7'], true], [['1:1', '3:1'], false], [['1:1', '2:2'], false], [['1:1', '2:1', '2:2'], true], [['-1:0', '0:0'], true]]) { assert.equal(reference(new Set(cells)), answer); assert.equal(connected(new Set(cells)), answer, cells.join()); } });
  check(file + ': 줄 끝과 다음 줄 처음은 이어진 것이 아니다', () => { for (const cells of [['1:0', '2:0', '0:1'], ['4:0', '0:1'], ['0:0', '1:0', '0:1', '2:1']]) { assert.equal(reference(new Set(cells)), false); assert.equal(connected(new Set(cells)), false, cells.join()); } });
  check(file + ': 무작위 바닥 600장의 답이 옛 계산과 같다', () => { let yes = 0; for (let i = 0; i < 600; i++) { const S = floor(3 + rnd() * 22 | 0, 3 + rnd() * 22 | 0, .55 + rnd() * .45, i % 3 ? 0 : -9, i % 5 ? 0 : 40), a = reference(S); yes += a; assert.equal(connected(S), a, i + '번'); } assert.ok(yes > 100 && yes < 500, '이어진 바닥 ' + yes); });
  check(file + ': 바닥 모음을 바꾸지 않고, 칸마다 글자 열쇠로 네 번씩 묻지 않는다', () => { const S = floor(68, 70, 1), before = [...S].join(); Counted.n = 0; assert.equal(connected(S), true); assert.ok(Counted.n <= S.size, S.size + '칸에 ' + Counted.n + '번 물음'); assert.equal([...S].join(), before); });
}

// ---- ③ Math.hypot 감싸기 -------------------------------------------------------------------------
function hypots(files) {
  const context = vm.createContext({console}); vm.runInContext('var nativeCalls=0;{const N=Math.hypot;globalThis.exact=N;}', context);
  for (const file of files) { const src = read(file), start = src.indexOf('let depth=0,susp=0'), end = src.indexOf('\n', src.indexOf("Object.defineProperty(Math,'hypot'", start)); assert.ok(start > 0 && end > start, file);
    vm.runInContext('(()=>{const INV=1/1.77,stats={scopes:0,scoped:0},active=()=>true,fail=e=>{throw e;};\n' + src.slice(start, end) + "\nglobalThis['" + file + "']={on(){depth=1;" + (file.startsWith('samong') ? 'scaleOn=true;' : 'scale=1.5;') + '},off(){depth=0;' + (file.startsWith('samong') ? 'scaleOn=false;' : 'scale=1;') + '},hold(v){susp=v;}};})()', context); }
  return {context, hypot: vm.runInContext('Math.hypot', context), exact: vm.runInContext('exact', context)};
}
const BOTH = ['samong-surge-r571.js', 'skill-growth-r663.js'], SPECIAL = [0, -0, 1, -1, 3, 4, .1, 1e-320, 5e-324, 1e-200, 1e200, 1.7e308, Infinity, -Infinity, NaN];
check('두 겹으로 감싸도 값이 원래와 비트까지 같다(무작위 20만 쌍 + 0·아주 작은 값·아주 큰 값·무한·NaN)', () => { const {hypot, exact} = hypots(BOTH); for (const a of SPECIAL) for (const b of SPECIAL) assert.ok(Object.is(hypot(a, b), exact(a, b)), a + ',' + b); for (let i = 0; i < 200000; i++) { const a = (rnd() - .5) * 10 ** (rnd() * 8 - 4), b = (rnd() - .5) * 10 ** (rnd() * 8 - 4); if (!Object.is(hypot(a, b), exact(a, b))) assert.fail(a + ',' + b); } });
check('인수가 없거나 하나·셋이거나 숫자가 아니어도 원래와 같다', () => { const {hypot, exact} = hypots(BOTH); for (const args of [[], [-5], [1, 2, 2], ['3', '4'], [null, 4], [undefined, 1], [[3], 4], [true, false], [3, 4, undefined]]) assert.ok(Object.is(hypot(...args), exact(...args)), JSON.stringify(args)); assert.throws(() => hypot(1n, 2)); });
check('사몽·스킬 성장 사거리 배율은 하나만 켜도, 둘 다 켜도 그대로 걸린다', () => { const {context: c, hypot} = hypots(BOTH), A = c[BOTH[0]], B = c[BOTH[1]]; assert.equal(hypot(3, 4), 5); A.on(); assert.equal(hypot(3, 4), 5 * (1 / 1.77)); assert.equal(hypot(1, 2, 2), 3 * (1 / 1.77)); B.on(); assert.equal(hypot(3, 4), 5 * (1 / 1.77) / 1.5); A.off(); assert.equal(hypot(3, 4), 5 / 1.5); B.hold(1); assert.equal(hypot(3, 4), 5); });
check('먼저 불리는 쪽이 바뀌어도 배율이 빠지지 않는다', () => { const {context: c, hypot} = hypots([...BOTH].reverse()); c[BOTH[0]].on(); assert.equal(hypot(3, 4), 5 * (1 / 1.77)); c[BOTH[1]].on(); assert.equal(hypot(3, 4), 5 * (1 / 1.77) / 1.5); });
check('게임에서 맨 안쪽인 R663 은 보통 숫자 둘을 원래 Math.hypot 없이 바로 센다', () => {
  const html = fs.readFileSync(path.join(root, 'runtime-text/index.html'), 'utf8'); assert.ok(html.indexOf(BOTH[1]) > 0 && html.indexOf(BOTH[1]) < html.indexOf(BOTH[0]), 'R663 이 R571 보다 먼저 실린다');
  const src = read(BOTH[1]); const start = src.indexOf('let depth=0,susp=0'), end = src.indexOf('\n', src.indexOf("Object.defineProperty(Math,'hypot'", start)); let calls = 0;
  const context = vm.createContext({console, tap: () => { calls++; }}); vm.runInContext('{const N=Math.hypot;Math.hypot=new Proxy(N,{apply(f,t,a){tap();return Reflect.apply(f,t,a);}});}(()=>{const INV=1/1.77,stats={scoped:0},fail=e=>{throw e;};\n' + src.slice(start, end) + '\n})()', context);
  const h = vm.runInContext('Math.hypot', context); assert.equal(h(3, 4), 5); assert.equal(calls, 0, '원래 함수를 ' + calls + '번 부름'); assert.equal(h(1, 2, 2), 3); assert.equal(calls, 1); });

// ---- 연결 ---------------------------------------------------------------------------------------
check('빌드용 사본이 원본과 같고 CI 에서 돈다', () => { for (const f of ['tower-3d-r1431.js', 'walls-solid-r830.js', 'passages-r838.js', ...BOTH]) assert.equal(fs.readFileSync(path.join(root, 'runtime-text', f), 'utf8'), fs.readFileSync(path.join(root, 'client-source', f), 'utf8'), f); assert.ok(fs.readFileSync(path.join(root, '../.github/workflows/pages.yml'), 'utf8').includes('node r96/qa/r1700/r1711-region-build-cpu-check.cjs')); });

console.log(`R1711 지도 계산·탑 명단 CPU 검사: ${passed} 통과, ${failed} 실패`);
process.exitCode = failed ? 1 : 0;
