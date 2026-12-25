'use strict';
// R2086 — 밝기가 장면마다 바뀌는 그림(장치 R1674 의 은은한 빛, 맞은 순간의 번쩍임)을 엔진 색 보정 상자(spriteTintCache3)가 값마다 통째로 새로 굽던 것.
//  실측(12-24): dist00·u204·dist06 에서 장치가 화면에 있는 동안 장면마다 한 장꼴로 새 캔버스를 만들고(900장면에 179~277장), 32칸 상자에서 안 바뀌는 색까지 밀어내
//   같은 그림을 8번씩 다시 구웠다. 실제 PC(RTX 4060 Ti)에서는 그 새 캔버스마다 발자국을 재려고 그래픽 카드에서 도로 읽어 와 한 번에 약 4ms(최대 0.2초)였다.
//  고친 뒤: 한 그림의 색이 자꾸 바뀌면 굽지 않고 filter 를 그대로 넘긴다(그래픽 카드 셰이더가 밝기를 곱한다). 안 바뀌는 색은 예전처럼 한 번만 굽는다.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const FILE = process.env.INDEX || path.resolve(__dirname, '../../runtime-text/index.html'), src = fs.readFileSync(FILE, 'utf8');
let failed = 0, count = 0;
const ok = (name, pass, detail) => { count++; if (!pass) failed++; console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 300))); };
const a = src.indexOf('const spriteTintCache3=new Map()'), b = src.indexOf('/* StoryWorld 04: exact published-source maps', a); if (a < 0 || b < 0) throw Error('엔진에서 색 보정 상자를 못 찾음');

function world() {
  const made = [], drawn = [], rows = new Map();
  const canvas = () => { const c = { width: 0, height: 0, getContext: (_, o) => { c.o = o || {}; const g = { filter: 'none', drawImage(im) { c.from = im; c.filter = g.filter; } }; return g; } }; made.push(c); return c; };
  const ctx = { console, Map, Set, Object, document: { createElement: () => canvas() }, room: { id: 'dist00' }, readyImage: p => rows.get(p) || null, rows, drawn };
  vm.createContext(ctx); vm.runInContext('var drawImage=function(path,x,y,w,h,opt={}){const row=readyImage(path);drawn.push({path,im:row&&row.image,filter:opt.filter,alpha:opt.alpha,x,y,w,h});return !!row;};' + src.slice(a, b).replace(/\bconst (spriteTint)/g, 'var $1'), ctx);
  const add = (p, w = 256, h = 256) => { const im = { naturalWidth: w, naturalHeight: h, p }; rows.set(p, { ready: true, image: im }); return im; };
  return { ctx, made, drawn, add, draw: (p, filter, o = {}) => { ctx.P = p; ctx.O = { filter, ...o }; const r = vm.runInContext('drawImage(P,1,2,30,40,O)', ctx); return { r, last: drawn[drawn.length - 1] }; }, size: () => vm.runInContext('spriteTintCache3.size', ctx) };
}
const pulse = i => `brightness(${(1.16 + .06 * Math.sin(i / 60 * 2.4)).toFixed(3)})`;

{ // 안 바뀌는 색: 예전 그대로
  const w = world(), im = w.add('a.webp'); for (let i = 0; i < 300; i++) w.draw('a.webp', 'brightness(.92)');
  ok('안 바뀌는 색은 한 번만 굽는다', w.made.length === 1, w.made.length); ok('구운 그림으로 그리고 filter 는 끈다', w.drawn.every(d => d.im === w.made[0] && d.filter === 'none')); ok('구운 뒤 원래 그림을 되돌려 놓는다', w.ctx.rows.get('a.webp').image === im);
  ok('구운 그림에 색과 주소를 적어 둔다', w.made[0].__storyworldStaticTint?.path === 'a.webp' && w.made[0].__storyworldStaticTint?.filter === 'brightness(.92)');
}
{ // 두세 가지 색을 번갈아 쓰는 그림(그림자용 검은 색 + 어둡게)은 안 바뀌는 색이다
  const w = world(); w.add('tree.webp'); const F = ['brightness(0)', 'brightness(.92)', 'brightness(.5) saturate(.4)']; for (let i = 0; i < 600; i++) w.draw('tree.webp', F[i % 3]);
  ok('세 색을 번갈아 써도 색마다 한 번만 굽는다', w.made.length === 3, w.made.length); ok('세 색 모두 구운 그림으로 그린다', w.drawn.every(d => d.filter === 'none'));
}
{ // 장면마다 바뀌는 밝기
  const w = world(), im = w.add('node.webp'); let same = true; for (let i = 0; i < 900; i++) { const f = pulse(i), d = w.draw('node.webp', f).last; if (d.filter !== 'none' && (d.im !== im || d.filter !== f)) same = false; }
  ok('900장면 동안 밝기가 바뀌어도 새로 굽는 것은 많아야 4장', w.made.length <= 4, w.made.length); ok('굽지 않을 때는 원래 그림에 그 장면의 밝기를 그대로 넘긴다', same);
  ok('마지막 300장면은 모두 굽지 않고 그린다', w.drawn.slice(-300).every(d => d.im === im && /^brightness/.test(d.filter)));
  ok('구운 색을 다시 써도 값이 맞다', w.drawn.filter(d => d.filter === 'none').every(d => d.im.filter && d.im.from === im));
  const one = w.draw('node.webp', pulse(3), { alpha: .4 }); ok('다른 선택값(alpha)과 돌려주는 값은 그대로', one.last.alpha === .4 && one.r === true && one.last.x === 1 && one.last.h === 40);
}
{ // 바뀌는 그림이 안 바뀌는 색을 밀어내지 않는다
  const w = world(); w.add('node.webp'); const still = Array.from({ length: 10 }, (_, i) => 's' + i + '.webp'); still.forEach(p => w.add(p));
  for (let i = 0; i < 600; i++) { w.draw('node.webp', pulse(i)); for (const p of still) { w.draw(p, 'brightness(0)'); w.draw(p, 'brightness(.92)'); } }
  const again = w.made.filter(c => c.from?.p !== 'node.webp').length; ok('안 바뀌는 색 20가지는 한 번씩만 굽는다', again === 20, again); ok('상자는 32칸을 넘지 않는다', w.size() <= 32);
}
{ // 넘겨받은 '바뀌는 그림' 표시는 지역이 바뀌면 지운다. 다른 지역에서 같은 그림을 안 바뀌는 색으로 쓰면 다시 굽는다
  const w = world(); w.add('x.webp'); for (let i = 0; i < 200; i++) w.draw('x.webp', pulse(i)); const n = w.made.length; w.ctx.room = { id: 'u204' };
  for (let i = 0; i < 100; i++) w.draw('x.webp', 'brightness(.7)'); ok('지역이 바뀌면 안 바뀌는 색을 다시 한 번 굽는다', w.made.length === n + 1 && w.drawn.slice(-90).every(d => d.filter === 'none'), [n, w.made.length]);
}
{ // 지역마다 색이 하나씩 다른 그림을 여러 지역에서 써도 '바뀌는 그림'이 되지 않는다
  const w = world(); w.add('p.webp'); let bad = 0; for (let z = 0; z < 12; z++) { w.ctx.room = { id: 'z' + z }; for (let i = 0; i < 20; i++) if (w.draw('p.webp', `brightness(.${50 + z})`).last.filter !== 'none') bad++; } ok('열두 지역의 열두 색은 모두 구워 쓴다', bad === 0 && w.made.length === 12, [bad, w.made.length]);
}
{ // 표는 커지지 않는다: 바뀌는 그림이 아주 많아도, 방이 없어도 탈이 없다
  const w = world(); for (let k = 0; k < 400; k++) { w.add('m' + k + '.webp'); for (let i = 0; i < 8; i++) w.draw('m' + k + '.webp', pulse(i * 9)); } ok('그림 400가지가 바뀌어도 상자는 32칸 안', w.size() <= 32);
  w.ctx.room = null; w.add('n.webp'); let threw = null; try { w.draw('n.webp', 'brightness(.9)'); w.draw('n.webp', 'brightness(.9)'); } catch (e) { threw = String(e); } ok('방이 없는 화면에서도 그린다', threw === null, threw);
}
{ // 나머지 길
  const w = world(); w.add('q.webp'); w.draw('q.webp', 'none'); w.draw('q.webp', undefined); w.draw('q.webp', ''); ok('filter 가 없으면 굽지 않는다', w.made.length === 0 && w.drawn.length === 3);
  const r = w.draw('없는그림.webp', 'brightness(.9)'); ok('아직 안 온 그림은 굽지 않고 예전 길로', w.made.length === 0 && r.r === false && r.last.filter === 'brightness(.9)');
  w.rows; w.add('late.webp'); for (let i = 0; i < 4; i++) w.draw('late.webp', 'brightness(.8)'); ok('뒤늦게 온 그림도 한 번만 굽는다', w.made.length === 1);
}
// ---- 발자국: 색만 다른 사본은 원본으로 잰다 ----
{
  const { browser, read } = require('./fake-browser.cjs'), cut = (f, from, to) => { const t = read(f), i = t.indexOf(from), j = t.indexOf(to, i + 1); if (i < 0 || j < 0) throw Error(f + ' 에서 못 찾음: ' + from); return t.slice(i, j); };
  for (const file of ['play-r115.js', 'hit-center-r259.js']) {
    const b = browser(), im = b.image(100, 120, 'prop.webp'), tint = (filter, w = 100, h = 120, p = 'prop.webp') => { const c = b.ctx.document.createElement('canvas'); c.width = w; c.height = h; c.__storyworldStaticTint = { path: p, filter }; return c; };
    b.ctx.readyImage = p => p === 'prop.webp' ? { ready: true, image: im } : null; b.run(cut(file, '/*R1172{*/', '/*}R1172*/') + ';'); b.run('const stats={groundScans:0},fail=e=>{throw e;};' + cut('play-r113.js', 'const bottoms=new Map()', '// R1523'));
    const F = x => { b.ctx.C = x; b.log.native.length = 0; const v = b.run('scanBudget=6;footprintOf(C,[0,0,100,120])'); return { v, from: b.log.native.map(c => c[0]) }; };
    const one = F(tint('brightness(.92)')); ok(file + ': 어둡게 한 사본의 발자국은 원본 그림으로 잰다', one.from.length === 1 && one.from[0] === im && !!one.v, one.from.length);
    const more = ['brightness(0)', 'brightness(1.136)', 'saturate(.4) contrast(1.1)'].map(f => F(tint(f))); ok(file + ': 색이 달라도 한 번만 잰다', more.every(m => m.from.length === 0 && m.v === one.v)); ok(file + ': 원본도 같은 값을 쓴다', F(im).v === one.v && b.log.native.length === 0);
    const soft = tint('blur(4px)'), own = F(soft); ok(file + ': 모양이 바뀌는 색 보정(흐림)은 사본 그대로 잰다', own.from[0] === soft);
    const other = tint('brightness(.5)', 50, 60), o = F(other); ok(file + ': 크기가 다른 사본은 사본 그대로 잰다', o.from[0] === other); const gone = tint('brightness(.5)', 100, 120, '없음.webp'), g = F(gone); ok(file + ': 원본이 기억에 없으면 사본 그대로 잰다', g.from[0] === gone);
    const plain = b.ctx.document.createElement('canvas'); plain.width = 9; plain.height = 9; ok(file + ': 보통 캔버스는 예전 그대로', F(plain).from[0] === plain);
  }
  const b = browser(); b.run('const stats={groundScans:0},fail=e=>{throw e;};' + cut('play-r113.js', 'const bottoms=new Map()', '// R1523')); b.ctx.C = b.image(100, 120); ok('창구가 없는 옛 판에서도 발자국을 잰다', !!b.run('scanBudget=6;footprintOf(C,[0,0,100,120])'));
}
ok('CI 가 이 검사를 돌린다', /r96\/qa\/r1700\/r2086-moving-tint-cpu-check\.cjs|r2086-moving-tint/.test(fs.readFileSync(path.resolve(__dirname, '../../../.github/workflows/pages.yml'), 'utf8')));
console.log(`${count - failed}/${count} 통과`); if (failed) process.exit(1);
