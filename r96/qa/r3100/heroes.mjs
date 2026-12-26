// R3100 영웅 그리기 한 번에 드는 시간(부른 것까지)과 한 장면에 부르는 횟수. 싸움이 판마다 달라도 한 번 값은 견줄 수 있다. SW_URL=… SCN=… AT=60,1400 N=150 node heroes.mjs
import {open} from '../r1700/lib.mjs';
const E = process.env, AT = (E.AT || '60,1400').split(',').map(Number), N = +(E.N || 150), scn = E.SCN, S = await open(), {A} = S; if (!/^survival/.test(scn)) await S.boot(); await S.go(scn); await S.pilot(); let done = 0;
for (const at of AT) { await A(async n => { await __vt.run(n, null, [], 1); }, at - done); done = at + N;
  const r = await A(async N => { const C = {top: [], n: 0, all: 0, cmd: 0}, now = __vt.R.pn, base = drawHero; let depth = 0; const me = function (...a) { C.n++; if (depth) return base.apply(this, a); depth++; const s = now(), k = ctx.commands?.length || 0; try { return base.apply(this, a); } finally { depth--; C.top.push(now() - s); C.cmd += (ctx.commands?.length || 0) - k; } };
    for (const k of [...Object.keys(base), ...Object.getOwnPropertySymbols(base)]) try { me[k] = base[k]; } catch (_) {} drawHero = me; const L = []; await __vt.run(N, null, L, 1); if (drawHero === me) drawHero = base; const s = C.top.slice().sort((a, b) => a - b), sum = s.reduce((a, b) => a + b, 0);
    return {frame: L.reduce((a, e) => a + e[0] + e[1] + e[2], 0) / N, perFrame: sum / N, calls: C.n / N, each: sum / C.n, mid: s[s.length >> 1], cmd: C.cmd / N, hero: player.hero}; }, N);
  console.log('영웅', scn, at + '장면 뒤', '한 장면', r.frame.toFixed(1), 'ms 가운데 영웅', r.perFrame.toFixed(2), 'ms, 부름', r.calls.toFixed(1), '번, 한 번', r.each.toFixed(3), 'ms, 가운데 값', r.mid.toFixed(3), 'ms, 낸 명령', r.cmd.toFixed(0)); }
await S.b.close();
