// R3100 CPU 표본(.cpuprofile)을 짧은 표로: node profsum.mjs <파일> [장면 수] [나무에 보일 가장 작은 ms]
//  1) 감싸기 사슬(자식 하나가 거의 전부인 마디)을 접은 부름 나무  2) 자기 시간  3) 가장 긴 장면들이 보통 장면보다 더 쓴 곳
import fs from 'node:fs';
const [f, frames = 180, min = .5] = process.argv.slice(2), P = JSON.parse(fs.readFileSync(f, 'utf8'));
const N = new Map(P.nodes.map(n => [n.id, {...n, self: 0, kids: []}])); for (const n of P.nodes) for (const c of n.children || []) { N.get(c).up = N.get(n.id); }
const name = n => { const c = n.callFrame, u = c.url.split('?')[0].split('/').pop(); return (c.functionName || '()') + (c.url ? ' ' + (u || 'index') + ':' + (c.lineNumber + 1) + ':' + (c.columnNumber + 1) : ''); };
for (const n of N.values()) n.name = name(n);
const who = n => /:\d+$/.test(n.name) ? n.name : n.name + ' < ' + (n.up ? n.up.name : '');
const inStep = n => { if (n.st == null) n.st = n.callFrame.functionName === 'V.step' ? 1 : n.up ? inStep(n.up) : 0; return n.st; };
// 장면마다 나누기: V.step 안의 표본이 이어진 토막이 한 장면
const fr = []; let cur = null; P.samples.forEach((id, i) => { const n = N.get(id), t = P.timeDeltas[i + 1] || 0; if (/^\((garbage collector|program)\)$/.test(n.name) ? cur : inStep(n)) { if (!cur) { cur = {t: 0, s: new Map()}; fr.push(cur); } cur.t += t; cur.s.set(n, (cur.s.get(n) || 0) + t); n.self += t; } else cur = null; });
const L = fr.filter(x => x.t > 3000), k = 1 / 1000 / (L.length || 1);
// 같은 자리(이름 길)끼리 합친 나무
const root = {name: 'root', t: 0, self: 0, kids: new Map()};
const place = n => { if (n.pl) return n.pl; const u = n.up ? place(n.up) : root; let p = u.kids.get(n.name); if (!p) u.kids.set(n.name, p = {name: n.name, t: 0, self: 0, kids: new Map(), up: u}); return n.pl = p; };
for (const n of N.values()) if (n.self) { let p = place(n); p.self += n.self; for (; p; p = p.up) p.t += n.self; }
const out = ['장면 ' + L.length + '개, 평균 ' + (L.reduce((a, x) => a + x.t, 0) * k).toFixed(1) + 'ms, 긴 차례 ' + L.map(x => x.t / 1000).sort((a, b) => b - a).slice(0, 8).map(x => x.toFixed(0)).join(' ')];
const walk = (p, d) => { let c = p, hop = 0; for (;;) { const big = [...c.kids.values()].sort((a, b) => b.t - a.t)[0]; if (big && big.t > c.t * .95) { c = big; hop++; } else break; }
  out.push((c.t * k).toFixed(2).padStart(7) + ' ' + '.'.repeat(d) + c.name + (hop > 1 ? ' [' + hop + '겹]' : '') + (c.self * k > .1 ? ' 자기' + (c.self * k).toFixed(2) : ''));
  for (const x of [...c.kids.values()].sort((a, b) => b.t - a.t)) if (x.t * k >= +min) walk(x, d + 1); };
walk(root, 0);
const S = new Map(); for (const n of N.values()) if (n.self) S.set(who(n), (S.get(who(n)) || 0) + n.self);
out.push('-- 자기'); for (const [a, t] of [...S].sort((a, b) => b[1] - a[1]).slice(0, 50)) out.push((t * k).toFixed(3).padStart(8) + ' ' + a);
// 튀는 장면
const avg = new Map(); for (const x of L) for (const [n, t] of x.s) for (let p = n, seen = new Set(); p; p = p.up) if (!seen.has(p.name)) { seen.add(p.name); avg.set(p.name, (avg.get(p.name) || 0) + t / L.length); }
for (const x of L.slice().sort((a, b) => b.t - a.t).slice(0, 5)) { const m = new Map(), sm = new Map(); for (const [n, t] of x.s) { sm.set(who(n), (sm.get(who(n)) || 0) + t); for (let p = n, seen = new Set(); p; p = p.up) if (!seen.has(p.name)) { seen.add(p.name); m.set(p.name, (m.get(p.name) || 0) + t); } }
  const ex = [...m].map(([a, t]) => [a, t - (avg.get(a) || 0)]).sort((a, b) => b[1] - a[1]), keep = []; for (const e of ex) { if (e[1] < 2500 || keep.length > 14) break; const l = keep.at(-1); if (l && l[1] - e[1] < l[1] * .04) keep[keep.length - 1] = e; else keep.push(e); }
  out.push('-- 긴 장면 ' + (x.t / 1000).toFixed(0) + 'ms 더 쓴 곳(포함): ' + keep.map(([a, t]) => (t / 1000).toFixed(0) + ' ' + a).join(' | ')); out.push('   자기: ' + [...sm].sort((a, b) => b[1] - a[1]).slice(0, 7).map(([a, t]) => (t / 1000).toFixed(1) + ' ' + a).join(' | ')); }
console.log(out.join('\n'));
