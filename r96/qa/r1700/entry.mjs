// R1700 지역에 들어갈 때를 진짜 시계로 잰다(헤드리스): 누른 때부터 가림막(R1138)이 걷힐 때까지, 그리고 걷힌 뒤 AFTER ms 동안 눈에 보이는 멈춤.
//  쓰기: SW_URL=http://127.0.0.1:4410/m0/ SCN=story:dist06 node entry.mjs     환경: AFTER=6000 PROF=파일.cpuprofile
//  소프트웨어로 그리므로 절대값은 실제 기기와 다르다. 같은 기계에서 두 판을 번갈아 세 번 이상 재서 견준다.
import fs from 'node:fs';import {open} from './lib.mjs';
const E = process.env, after = +(E.AFTER || 6000), zone = (E.SCN || 'story:dist06').split(':')[1], wait = ms => new Promise(k => setTimeout(k, ms));
const S = await open(), {A, cdp} = S;
try {
  await S.boot(); await S.pilot();
  await A(() => { // 가상 시계를 끄고 진짜 시계로 돌린다
    __vt.leave(); const M = window.__entry = {tasks: [], curtain: [], gaps: [], start: 0, ready: 0}, now = () => __vt.R.pn();
    new PerformanceObserver(l => { for (const e of l.getEntries()) M.tasks.push([e.startTime, e.duration]); }).observe({entryTypes: ['longtask']});
    let up = false; new MutationObserver(() => { const on = !!document.getElementById('r1138Curtain'); if (on !== up) M.curtain.push([up = on, now()]); }).observe(document.documentElement, {childList: true, subtree: true});
    let last = now(); const beat = () => { const n = now(); M.gaps.push([last, n - last]); last = n; __vt.R.raf(beat); }; __vt.R.raf(beat);
  });
  await wait(2500);
  if (E.PROF) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {interval: 500}); await cdp.send('Profiler.start'); }
  await A(z => { const M = __entry; M.tasks.length = M.gaps.length = M.curtain.length = 0; M.start = __vt.R.pn(); enterRegion(z, null, {layer: 'STORY', restore: true}).then(ok => { M.ready = __vt.R.pn(); M.ok = ok; }); }, zone);
  let lift = 0; for (const t0 = Date.now(); Date.now() - t0 < 25000;) { await wait(250);
    const s = await A(() => ({curtain: __entry.curtain, ready: __entry.ready, now: __vt.R.pn()})), end = s.curtain.at(-1);
    const seen = end ? end[0] ? 0 : end[1] : s.ready; if (s.ready && seen && s.now - Math.max(seen, s.ready) > after) { lift = seen; break; } }
  if (E.PROF) fs.writeFileSync(E.PROF, JSON.stringify((await cdp.send('Profiler.stop')).profile));
  const r = await A(() => ({...__entry, zone})), inView = ([t, d]) => t + d > lift && t < lift + after;
  if (!lift || !r.ok || r.zone !== zone) throw Error('들어가지 못함 ' + JSON.stringify({zone: r.zone, ok: r.ok, lift}));
  const gaps = r.gaps.filter(inView).map(g => g[1]).sort((a, b) => a - b), tasks = r.tasks.filter(inView).map(t => Math.round(t[1])).sort((a, b) => b - a);
  console.log(JSON.stringify({scn: 'story:' + zone, curtainMs: Math.round(lift - r.start), readyMs: Math.round(r.ready - r.start), after: {ms: after, frames: gaps.length, p50: Math.round(gaps[gaps.length >> 1]), p95: Math.round(gaps[Math.floor(gaps.length * .95)]), longest: tasks.slice(0, 5)}}));
} catch (e) { console.log('실패', e.stack); process.exitCode = 1; } finally { await S.b.close(); }
