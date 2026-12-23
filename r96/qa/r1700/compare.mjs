// R1700 두 측정을 견준다: node compare.mjs <앞 기록> <뒤 기록>    기록은 bench.mjs 의 OUT(.jsonl) 또는 baseline.json 의 판 이름(before·after)
//  같은 장면을 여러 번 쟀으면 가운데 값을 쓴다. 시간은 기계마다 다르므로 같은 기계에서 잰 것끼리만, 횟수(그리기·새 메시·올리기)는 기계가 달라도 견줄 수 있다.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), [a, b] = process.argv.slice(2); if (!a || !b) throw Error('쓰기: node compare.mjs <앞> <뒤>');
const slim = r => ({scn: r.scn, mean: r.js.mean, p50: r.js.p50, p90: r.js.p90, p99: r.js.p99, max: r.js.max, entryMax: r.entry.max, draws: r.per.draw || 0, newMeshes: r.scene.created || 0, texUploadKpx: Math.round((r.per.texPx || 0) / 1e3), allocKB: r.allocKB, enemies: r.enemies});
const load = f => { const list = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => slim(JSON.parse(l))) : JSON.parse(fs.readFileSync(path.join(here, 'baseline.json'), 'utf8'))[f]?.scenes; if (!list) throw Error('기록 없음 ' + f);
  const by = new Map(); for (const r of list) by.set(r.scn, [...by.get(r.scn) || [], r]); const mid = l => l.sort((x, y) => x - y)[l.length >> 1];
  return new Map([...by].map(([k, l]) => [k, Object.fromEntries(Object.keys(l[0]).map(f => [f, f === 'scn' ? k : mid(l.map(r => r[f]))]))])); };
const A = load(a), B = load(b), pct = (x, y) => x ? (y / x * 100 - 100 >= 0 ? '+' : '') + (y / x * 100 - 100).toFixed(0) + '%' : '-';
for (const [k, x] of A) { const y = B.get(k); if (!y) { console.log(k.padEnd(18), '뒤 기록에 없음'); continue; }
  const cell = (n, f) => `${n} ${x[f]}→${y[f]} (${pct(x[f], y[f])})`; console.log(k.padEnd(18), cell('평균', 'mean'), '|', cell('p90', 'p90'), '|', cell('가장 긴 장면', 'max'), '|', cell('들어갈 때', 'entryMax'), '|', cell('그리기', 'draws'), '|', cell('새 메시', 'newMeshes'), '| 몹', x.enemies + '→' + y.enemies, y.mean > x.mean * 1.1 ? ' ← 10% 넘게 느려짐' : ''); }
