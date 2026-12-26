// R3100 CPU 표본(.cpuprofile)을 짧은 표로: node profsum.mjs <파일> [줄 수] [장면 수]
//  '자기'는 그 함수 안에서 쓴 시간, '포함'은 부른 것까지 더한 시간(되부름은 한 번만). ms 는 한 장면 몫.
import fs from 'node:fs';
const [f, top = 30, frames = 180] = process.argv.slice(2), P = JSON.parse(fs.readFileSync(f, 'utf8'));
const byId = new Map(P.nodes.map(n => [n.id, n])), up = new Map(); for (const n of P.nodes) for (const c of n.children || []) up.set(c, n.id);
const self = new Map(); P.samples.forEach((s, i) => self.set(s, (self.get(s) || 0) + (P.timeDeltas[i] || 0)));
const name = n => { const c = n.callFrame, u = c.url.split('?')[0].split('/').pop() || (c.url ? 'index' : ''); return (c.functionName || '(이름 없음)') + (u || c.lineNumber >= 0 && c.url ? ' ' + (u || 'index') + ':' + (c.lineNumber + 1) + ':' + (c.columnNumber + 1) : ''); };
const S = new Map(), I = new Map(), F = new Map(), Fi = new Map(); let all = 0, idle = 0;
for (const [id, t] of self) { const n = byId.get(id), k = name(n); if (/^\((idle|program|root)\)/.test(k)) { idle += t; if (!/program/.test(k)) continue; } all += t;
  S.set(k, (S.get(k) || 0) + t); const file = n.callFrame.url.split('?')[0].split('/').pop() || (n.callFrame.url ? 'index' : '(브라우저)'); F.set(file, (F.get(file) || 0) + t);
  const seen = new Set(), sf = new Set(); for (let x = id; x != null; x = up.get(x)) { const m = byId.get(x), k2 = name(m); if (!seen.has(k2)) { seen.add(k2); I.set(k2, (I.get(k2) || 0) + t); } } }
const ms = t => (t / 1000 / frames).toFixed(3).padStart(8), rows = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, t]) => ms(t) + ' ' + k).join('\n');
console.log('합', ms(all), 'ms/장면\n-- 자기\n' + rows(S, +top) + '\n-- 포함\n' + rows(I, +top * 2) + '\n-- 파일(자기)\n' + rows(F, 20));
