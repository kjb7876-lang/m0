'use strict';
// R1718 — 그림의 점을 되읽는 코드(이펙트 겹침·조형물 발자국·몸 상자…)가 아직 안 풀린 <img> 를 주 스레드에서 통째로 풀던 것.
//  실제 PC(RTX 4060 Ti, 공개판 b61892c1, 12-24): 지역에 들어간 뒤 11초 동안 되읽기가 0.8~1.5초, 한 번에 최대 46ms.
//  고친 뒤: 뒤에서 푼 결과가 올 때까지 '아직 모름'(예산이 떨어진 때와 같은 길)으로 지나가고, 오면 그것으로 읽는다.
//  여기서는 규칙만 본다. 값이 정말 같은지는 r1718-browser.mjs 가 크롬에서 진짜 그림으로 견준다.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { browser, read, settle, ROOT } = require('./fake-browser.cjs'), REPO = path.resolve(ROOT, '..');
let failed = 0, count = 0;
const ok = (name, pass, detail) => { count++; if (!pass) failed++; console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 400))); };
const attempt = (name, f) => { try { return f(); } catch (e) { ok(name + ' (실행 중 오류)', false, String(e.stack).slice(0, 300)); } };

/* 파일 안의 한 토막만 꺼내 돌린다 */
const cut = (file, from, to) => { const s = read(file), i = s.indexOf(from), j = s.indexOf(to, i + 1); if (i < 0 || j < 0) throw Error(file + ' 에서 못 찾음: ' + from.slice(0, 40)); return s.slice(i, j); };

(async () => {
  // ---- ① 창구: 지금 읽어도 되나 ----
  {
    const b = browser(), api = b.ahead(); ok('창구가 있다(ready·read)', typeof api.ready === 'function' && typeof api.read === 'function');
    if (typeof api.ready !== 'function') { api.__proto__; }
    const R = im => typeof api.ready === 'function' ? api.ready(im) : undefined;
    const im = b.image(); ok('큰 그림은 처음에는 기다리게 한다', R(im) === false); ok('묻는 것만으로는 주 스레드에서 풀지 않는다', b.log.native.length === 0);
    ok('기다리는 동안 몇 번을 물어도 기다리게 한다', R(im) === false && R(im) === false); await b.frames(); ok('뒤에서 풀리면 읽어도 된다', R(im) === true); ok('한 번만 풀고 하나만 들고 있다', b.log.open === 1, b.log.open);
    const g = b.ctx.document.createElement('canvas').getContext('2d', { willReadFrequently: true }); api.read?.(g, im, 0, 0, 256, 166, 0, 0, 16, 16); ok('읽을 때 <img> 를 건드리지 않는다', b.log.native.length > 0 && b.log.native.every(c => c[0] !== im), b.log.native.length);
    b.log.native.length = 0; api.read?.(g, im, 10.5, 3.25, 100.5, 77.75, 0, 0, 20, 28); ok('자리가 정수가 아니어도 <img> 를 건드리지 않는다', b.log.native.length > 0 && b.log.native.every(c => c[0] !== im));
    ok('작은 그림은 바로 읽는다', R(b.image(160, 160)) === true); ok('경계: 기준 화소부터 기다린다', R(b.image(256, 128)) === false && R(b.image(255, 128)) === true);
    ok('캔버스·빈 값은 바로 읽는다', R({ width: 900, height: 900, getContext() {} }) === true && R(null) === true && R(undefined) === true);
    ok('아직 안 온 그림은 기다릴 것이 없다', R(b.image(0, 0)) === true);
  }
  for (const [name, o] of [['크롬이 아니면', { chromium: false }], ['createImageBitmap 이 없으면', { bitmap: false }], ['꺼 두면', { store: { 'storyworld.r1714.decodeAhead': 'off' } }]]) { const b = browser(o), api = b.ahead(); ok(name + ' 예전처럼 바로 읽는다', api.ready?.(b.image()) === true); }
  for (const [name, o] of [['파일을 못 받으면', { fetchOk: false }], ['푼 크기가 다르면', { size: [3, 3] }]]) { const b = browser(o), api = b.ahead(), im = b.image(), first = api.ready?.(im); await b.frames(); ok(name + ' 그 뒤로는 바로 읽는다', first === false && api.ready(im) === true); ok(name + ' 비트맵을 흘리지 않는다', b.log.open === 0); }
  { const b = browser(), api = b.ahead(), im = b.image(); b.ctx.createImageBitmap = () => new Promise(() => {}); const first = api.ready?.(im); await b.frames(4); const mid = api.ready?.(im); b.clock.t += 5000; ok('끝내 안 풀려도 영영 기다리지 않는다', first === false && mid === false && api.ready(im) === true); }
  { // 오래 안 쓰여 놓은 뒤 다시 물으면 다시 풀어 준다
    const b = browser(), api = b.ahead(), im = b.image(); api.ready?.(im); await b.frames(); const one = api.ready?.(im); b.clock.t += 60000; b.log.timers.forEach(f => f()); ok('오래되면 놓는다', one === true && b.log.open === 0, b.log.open);
    const again = api.ready?.(im); await b.frames(); ok('다시 필요하면 다시 푼다', again === false && api.ready(im) === true && b.log.open === 1);
  }
  { // 지역을 넘어가는 중에 물은 것도 들어간 뒤 풀린다
    const b = browser(), api = b.ahead(), im = b.image(); b.ctx.loading = true; b.log.timers.forEach(f => f()); const a = api.ready?.(im); await b.frames(); b.ctx.loading = false; b.log.timers.forEach(f => f()); await b.frames(); ok('불러오는 중에 물은 그림도 풀린다', a === false && api.ready(im) === true);
  }

  // ---- ② 부르는 쪽: 안 풀렸으면 '아직 모름', 풀렸으면 예전과 같은 자리를 읽는다. 창구가 없으면 예전 그대로 ----
  const RECT = [0, 0, 256, 256];
  const callers = {
    '이펙트 겹침(R1676)': b => { b.run('var budget=99;' + 'const M=16,stats={maps:0},fail=e=>{throw e;};' + cut('body-read-r1676.js', 'const maps=new WeakMap()', '/* 화면 점').replace(',budget=0', '')); return im => { b.ctx.C = { image: im, sourceRect: RECT }; return b.run('alphaMap(C)'); }; },
    '흰빛 겹침(R1556)': b => { b.run('var budget=99,ownCv=null;const N=8,SUB=4,stats={maps:0,errors:0};let lastError=null,cv=null;const maps=new WeakMap();' + cut('fx-whiteout-r1556.js', '/* 칸의 열쇠', '/* 다시 쓰는 자리')); return im => { b.ctx.C = { image: im, sourceRect: RECT }; return b.run('whiteOf(C)'); }; },
    '조형물 발자국(R113)': b => { b.run('const stats={groundScans:0},fail=e=>{throw e;};' + cut('play-r113.js', 'const bottoms=new Map()', '// R1523')); return im => { b.ctx.C = im; return b.run('scanBudget=6;footprintOf(C,[0,0,256,256])'); }; },
    '몸 상자(R115)': b => { b.run(cut('play-r115.js', ' const SAFE=', ' return Object.freeze({box,')); return im => { b.ctx.C = im; return b.run('box(C,0,0,256,256,()=>true)'); }; },
    '시트 키(R425)': b => { b.run('const stats={sheets:0},fail=e=>{throw e;};' + cut('combat-flow-r425.js', 'const SHEET=new WeakMap()', 'const sheetFrac').replace('budget=4', 'budget=99')); return im => { b.ctx.C = im; return b.run('sheetInfo(C,[0,0,256,256])'); }; },
    '발밑 먹선(R1195)': b => { b.run('const stats={analysed:0},fail=e=>{throw e;},classify=()=>({}),MAX=1;' + cut('mob-feet-ink-r1195.js', 'const cache=new Map();let budget=0', '// ---- 그리기').replace('budget=0', 'budget=99')); return im => { b.ctx.C = { image: im, sourceRect: RECT, sourcePath: im.src }; return b.run('verdict(C)'); }; },
    '이펙트 물들이기(R106)': b => { b.run('const stats={builds:0,deferred:0,evicted:0},META={a:1},lut=()=>new Uint8Array(768),lowFx=()=>false,fail=e=>{throw e;},BASE="x/",addImage=()=>{},readyImage=()=>({image:C});' + cut('fx-sprites-r106.js', 'const tints=new Map(),MAXT', '// ---- drawing')); return im => { b.ctx.C = im; b.ctx.time++; const c = b.run('tinted("a",{a:[1,2,3],b:[4,5,6]})'); return c && { w: c.width, h: c.height }; }; },
    '이펙트 대표 색(R1095)': b => { b.run('const stats={sampled:0,deferred:0},fin=Number.isFinite,LUM=(r,g,b)=>(r+g+b)/765,hsv=()=>({h:10,c:.5});' + cut('fx-ink-r1095.js', 'let probe=null,probeCtx=null', '// ---- 예외 등록').replace('infoFromKey(path)', 'null')); return im => { b.ctx.C = { image: im }; const v = b.run('budget=6;infoOf(C,"p.webp")'); return v === undefined ? null : v; }; },
    '영웅 몸 가운데(R93)': b => { b.run('const stats={measured:0,measureFailed:0};' + cut('visual-r93.js', ' const centres=new Map()', ' // During a frame ctx')); return im => { b.ctx.C = im; const v = b.run('centre(C,0,0,256,256)'); return v === null ? null : { v }; }; },
    '몹 발 높이(R332)': b => { b.run('const stats={sheets:0},MAXFIX=24;' + cut('mob-foot-r332.js', 'const sheets=new WeakMap()', 'const eligible=')); return im => { b.ctx.C = im; const s = b.run('shiftFor(C,0,0,256,256)'); return b.run('sheets.has(C)') ? { s } : s === 0 ? null : s; }; },
    '방향 그림 상자(R1377)': b => { b.run('const srcOf=c=>c.image.src;' + cut('mob-dir-art-r1377.js', 'const ABOX=new Map()', 'const med=')); return im => { b.ctx.C = { image: im, sourceRect: RECT }; return b.run('abox(C)'); }; },
  };
  for (const [name, make] of Object.entries(callers)) {
    const plain = browser(), P = attempt(name, () => make(plain)); if (!P) continue; const im0 = plain.image(1024, 1024, 'p.webp'), v0 = attempt(name, () => P(im0));
    ok(name + ': 창구가 없으면 예전처럼 바로 읽는다', !!v0 && plain.log.native.some(c => c[0] === im0), v0);
    const b = browser(), api = b.ahead(), F = attempt(name, () => make(b)); if (!F) continue; const im = b.image(1024, 1024, 'p.webp');
    const first = F(im); ok(name + ': 안 풀린 그림은 아직 모름', first === null, first); ok(name + ': 그때 주 스레드에서 풀지 않는다', b.log.decodes === 0, b.log.decodes);
    await b.frames(); const v = F(im); ok(name + ': 풀리면 예전과 같은 꼴의 값을 준다', !!v && JSON.stringify(v) === JSON.stringify(v0), [v, v0]); ok(name + ': 풀린 뒤에도 <img> 를 풀지 않는다', b.log.decodes === 0 && b.log.native.every(c => c[0] !== im), b.log.decodes);
    const n = b.log.native.length; F(im); ok(name + ': 한 번 잰 것은 기억한다', b.log.native.length === n);
  }
  { // 예산: 기다리는 그림이 한 장면의 재기 예산을 잡아먹지 않는다
    const b = browser(); b.ahead(); b.run('const stats={groundScans:0},fail=e=>{throw e;};' + cut('play-r113.js', 'const bottoms=new Map()', '// R1523')); b.ctx.A = b.image(1024, 1024, 'a.webp'); b.ctx.B = b.image(100, 100, 'b.webp');
    ok('기다리는 그림은 예산을 쓰지 않는다', b.run('scanBudget=1;footprintOf(A,[0,0,1024,1024]);footprintOf(B,[0,0,100,100])') !== null);
  }
  { // 몹 테두리 굽기(R409): 이미 그래픽 카드에 있는 그림만 한두 장면 미룬다. 없는 그림을 원본대로 그리면 통째로 올리느라 더 오래 선다(R1710)
    const go = (b, up) => { b.run('const cache=new Map(),stats={bakeSkipped:0,bakeDeferred:0},MAX_PX=1e6,BAKE_BUDGET_MS=3,bakeFrame={n:0,ms:0,at:0},bakeGray="",processingFrame=true,imgId=i=>i.src,heroLook=()=>null,enemyLook=()=>null,bladeCut=()=>false,uploaded=()=>' + up + ',pen=document.createElement("canvas").getContext("2d",{willReadFrequently:true});function bake0(src,sx,sy,sw,sh){pen.drawImage(src,sx,sy,sw,sh,0,0,sw,sh);pen.getImageData(0,0,sw,sh);return {made:1};}' + cut('combat-read-r409.js', 'function bake(src,', '// R492 렉')); return im => { b.ctx.C = im; b.run('bakeFrame.n=0;bakeFrame.ms=0'); return b.run('bake(C,0,0,256,256,2,"enemy")'); }; };
    const b = browser(); b.ahead(); const f = go(b, true), im = b.image(), first = f(im), d0 = b.log.decodes, spent = b.run('bakeFrame.n'); await b.frames(); const v = f(im);
    ok('몹 테두리(R409): 올라가 있는 그림은 풀릴 때까지 미룬다', first === null && d0 === 0, [first, d0]); ok('몹 테두리: 미룬 것은 굽기 예산을 쓰지 않는다', spent === 0, spent); ok('몹 테두리: 풀리면 <img> 를 풀지 않고 굽는다', !!v && b.log.decodes === 0, [v, b.log.decodes]);
    const c = browser(); c.ahead(); ok('몹 테두리: 그래픽 카드에 없는 그림은 바로 굽는다', !!go(c, false)(c.image())); const d = browser(); ok('몹 테두리: 창구가 없으면 바로 굽는다', !!go(d, true)(d.image()));
  }
  { // 미룰 수 없는 두 곳은 풀어 둔 것이 있을 때만 그것으로 읽는다(없으면 예전 그대로 바로 읽는다)
    const spots = { '쓰러진 몹 칸 비율(R462)': b => { b.run('const stats={},fail=e=>{throw e;},image=()=>C;' + cut('mob-death-r462.js', 'const fracMemo=new Map()', 'function dotsH(')); return im => { b.ctx.C = im; return b.run('fracMemo.clear();frameFrac("p.webp",{assetFrame:{sourceRect:[0,0,256,256],visibleHeight:200}})'); }; },
      '투사체 크기(R911)': b => { b.run('const CFG={pixelAlpha:40};' + cut('projectile-size-r911.js', 'const opaqueCache=new WeakMap()', 'function natural(')); return im => { b.ctx.C = im; return b.run('opaqueCache.delete(C);opaqueRect(C,0,0,256,256)'); }; } };
    for (const [name, make] of Object.entries(spots)) { const b = browser(), api = b.ahead(), f = attempt(name, () => make(b)), im = b.image(1024, 1024, 'p.webp'); if (!f) continue; const v0 = f(im), d0 = b.log.decodes; api.ready?.(im); await b.frames(); b.log.native.length = b.log.decodes = 0; const v = f(im);
      ok(name + ': 안 풀렸으면 예전처럼 바로 잰다', !!v0 && d0 === 1, [v0, d0]); ok(name + ': 풀어 둔 것이 있으면 그것으로 잰다', JSON.stringify(v) === JSON.stringify(v0) && b.log.decodes === 0 && b.log.native.every(c => c[0] !== im), b.log.decodes); }
  }
  { // 몸 가운데를 아직 모르면 앞 장면의 몸 자리를 그대로 쓴다(가운데로 튀지 않게)
    ok('영웅 몸 가운데(R93): 모르면 몸 자리를 바꾸지 않는다', /const f=centre\([^)]*\);if\(f!=null\)\{const p=/.test(read('visual-r93.js'))); }
  { // 조형물 알파판(R412): 안 풀렸으면 null(8초까지 기다리는 원래 길)
    const src = cut('props-tidy-r412.js', 'function readMask(', '// 그 조형물을 게임 그리기 함수');
    const go = b => { b.run('const MW=20,MH=28,stats={maskReadbacks:0,maskProfile:"native"},masks=new WeakMap(),maskSmoothing="low",mg=document.createElement("canvas").getContext("2d",{willReadFrequently:true});' + src); return im => { b.ctx.C = im; return b.run('mask(C,0,0,1024,1024)'); }; };
    const p = browser(), v0 = go(p)(p.image()), b = browser(); b.ahead(); const f = go(b), im = b.image(), first = f(im); await b.frames(); const v = f(im);
    ok('조형물 알파판(R412): 안 풀렸으면 기다리고 풀리면 같은 값', !!v0 && first === null && JSON.stringify(v) === JSON.stringify(v0) && b.log.decodes === 0, [first, b.log.decodes]);
  }

  // ---- ③ 되읽을 캔버스는 처음부터 되읽기용으로 만든다(그래픽 카드에서 되가져오느라 1~24ms) ----
  { const s = read('combat-read-r409.js'), f = s.slice(s.indexOf('function bakeFast('), s.indexOf('function bake0(')), h = s.slice(s.indexOf('function bake0('), s.indexOf('// 화면 네 귀퉁이를'));
    ok('테두리 그림(R409)은 되읽기용 캔버스에 굽는다', /out=makeCanvas\(W,H\),g=out\.getContext\('2d',\{willReadFrequently:true\}\)/.test(f)); ok('옛 굽기 길도 같다', /out=makeCanvas\(W,H\),g=out\.getContext\('2d',\{willReadFrequently:true\}\)/.test(h)); }
  { const b = browser(); b.run('const tints=new Map(),stats={tints:0};' + cut('combat-r114.js', 'function tintAtlas(', 'function tintCommands(')); b.ctx.C = b.image(512, 512); b.run('tintAtlas(C,"assets/a.png",{gp:[1,2,3],gs:[4,5,6]})'); ok('물들인 이펙트(R114)는 되읽기용 캔버스에 만든다', b.canvases.at(-1).g?.o.willReadFrequently === true); }

  // ---- ④ 배포본과 같다 ----
  for (const f of ['decode-ahead-r1714.js', 'body-read-r1676.js', 'fx-whiteout-r1556.js', 'play-r113.js', 'play-r115.js', 'combat-flow-r425.js', 'mob-feet-ink-r1195.js', 'mob-dir-art-r1377.js', 'props-tidy-r412.js', 'combat-read-r409.js', 'combat-r114.js', 'hit-center-r259.js', 'fx-sprites-r106.js', 'fx-ink-r1095.js', 'visual-r93.js', 'mob-foot-r332.js', 'mob-death-r462.js', 'projectile-size-r911.js']) ok('배포본이 같다: ' + f, read(f) === fs.readFileSync(path.join(ROOT, 'runtime-text', f), 'utf8'));
  ok('CI 에서 돈다', fs.readFileSync(path.join(REPO, '.github/workflows/pages.yml'), 'utf8').includes('node r96/qa/r1700/r1718-pixel-read-cpu-check.cjs'));
  console.log((count - failed) + '/' + count + ' 통과'); process.exit(failed ? 1 : 0);
})();
