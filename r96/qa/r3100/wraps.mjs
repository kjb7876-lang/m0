// R3100 놀이가 길어지며 같은 감싸기가 겹쳐 쌓이는지 센다. SCN=samong:sz115-P-2 AT=60,600,1350 node wraps.mjs
//  그리기·계산의 깊은 곳에서 부름 길을 떠서, 한 길에 두 번 넘게 나오는 같은 자리(파일:줄:칸)를 적는다. 60장면과 견줘 늘어난 것이 쌓이는 감싸기다.
import {open} from '../r1700/lib.mjs';
const E = process.env, AT = (E.AT || '60,600,1350').split(',').map(Number);
for (const scn of E.SCN.split(',')) { const S = await open(), {A} = S; if (!/^survival/.test(scn)) await S.boot(); await S.go(scn); await S.pilot(); let done = 0;
  for (const at of AT) { await A(async n => { await __vt.run(n, null, [], 1); }, at - done - 6); done = at;
    const r = await A(async () => { const best = new Map(); let heroes = 0; const see = () => { Error.stackTraceLimit = 2000; const s = new Error().stack.split('\n').slice(3); Error.stackTraceLimit = 10; const c = new Map(); for (const l of s) { const m = /([\w.-]+?)(?:\.js)?(?:\?[^:]*)?:(\d+):(\d+)\)?$/.exec(l); if (!m) continue; const k = (m[1] || 'index') + ':' + m[2] + ':' + m[3]; c.set(k, (c.get(k) || 0) + 1); } for (const [k, n] of c) if (n > 1 && n > (best.get(k) || 0)) best.set(k, n); };
      const undo = [], hook = (P, k, every) => { const o = P[k]; let i = 0; P[k] = function (...a) { if (++i % every === 0) see(); return o.apply(this, a); }; undo.push(() => { P[k] = o; }); };
      hook(StoryPhase1.DrawCommands.prototype, 'push', 3); hook(WebGL2RenderingContext.prototype, 'drawElements', 9); hook(Math, 'hypot', 41); hook(Math, 'random', 5); hook(Map.prototype, 'get', 301); hook(CanvasRenderingContext2D.prototype, 'fillText', 1);
      await __vt.run(6, null, [], 1); undo.forEach(f => f()); return [...best].sort((a, b) => b[1] - a[1]); });
    console.log('##', scn, at + '장면', '겹친 자리 ' + r.length + ':', r.filter(x => x[1] > 2).slice(0, 40).map(x => x.join('×')).join('  ')); }
  await S.b.close(); }
