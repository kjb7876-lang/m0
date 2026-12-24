// R1718 값 견주기: 뒤에서 푼 결과로 잰 모양이 <img> 를 바로 줄여 잰 것과 같은가. 게임을 돌리며 실제로 되읽는 칸마다 둘을 함께 재서 견준다(크롬, 그래픽 카드 없음).
//  쓰기: SW_URL=http://127.0.0.1:4411/m0/ SCN=story:dist00,story:u204 N=400 node r1718-browser.mjs     나머지 환경은 lib.mjs
import fs from 'node:fs'; import { open } from './lib.mjs';
const E = process.env, S = await open(), { A } = S, all = {};
try {
  await S.boot();
  await A(() => {
    const api = window.__STORYWORLD_DECODE_AHEAD_R1714__, fr = document.createElement('iframe'); fr.style.display = 'none'; document.body.appendChild(fr); const native = fr.contentWindow.CanvasRenderingContext2D.prototype.drawImage;
    const R = window.__cmp = {}; const cv = document.createElement('canvas');
    const caller = () => { const L = (new Error().stack || '').split('\n'); for (const l of L.slice(2)) { const m = /([\w-]+-r\d+\w*)\.js/.exec(l); if (m && !/decode-ahead/.test(m[1])) return m[1]; } return '?'; };
    const span = (d, w, h, t) => { let a = -1, b = -1, l = w, r = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > t) { if (a < 0) a = y; b = y; if (x < l) l = x; if (x > r) r = x; } return [a, b, l, r]; };
    window.__STORYWORLD_DECODE_AHEAD_R1714__ = { ...api, read(g, im, ...a) {
      const s0 = api.inspect().near; api.read(g, im, ...a); if (!(im instanceof HTMLImageElement)) return; const near = api.inspect().near > s0, w = g.canvas.width, h = g.canvas.height; cv.width = w; cv.height = h; const q = cv.getContext('2d', { willReadFrequently: true }); q.clearRect(0, 0, w, h); native.call(q, im, ...a);
      const x = g.getImageData(0, 0, w, h).data, y = q.getImageData(0, 0, w, h).data, k = caller(), t = R[k] ||= { 칸: 0, 근사: 0, 똑같음: 0, 알파최대: 0, 알파평균: 0, 상자다름: 0, 상자최대: 0, 문턱뒤집힘: 0, 점: 0, 예: [] };
      let max = 0, sum = 0, flip = 0; for (let i = 3; i < x.length; i += 4) { const d = Math.abs(x[i] - y[i]); if (d > max) max = d; sum += d; for (const v of [24, 40, 80, 90]) if (x[i] > v !== y[i] > v) { flip++; break; } }
      t.칸++; if (near) t.근사++; let same = max === 0; if (same) for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) { same = false; break; } if (same) t.똑같음++; t.알파최대 = Math.max(t.알파최대, max); t.알파평균 += sum; t.점 += x.length / 4; t.문턱뒤집힘 += flip;
      const p = span(x, w, h, 40), n = span(y, w, h, 40), e = Math.max(...p.map((v, i) => Math.abs(v - n[i]))); if (e) { t.상자다름++; t.상자최대 = Math.max(t.상자최대, e / Math.max(w, h)); if (t.예.length < 4) t.예.push([im.src.split('/').pop(), a.slice(-8).map(v => +v.toFixed(1)).join(), e]); } } };
  });
  for (const z of (E.SCN || 'story:dist00').split(',')) {
    await S.go(z); await S.pilot(); await A(async n => { await __vt.run(n, null, [], 1); }, +(E.N || 400));
    const r = await A(() => ({ R: __cmp, s: window.__STORYWORLD_DECODE_AHEAD_R1714__.inspect() })); console.log(z, JSON.stringify({ asks: r.s.asks, gaveUp: r.s.gaveUp, near: r.s.near, reduced: r.s.reduced, served: r.s.served, errors: r.s.errors, 오류: r.s.lastError })); Object.assign(all, r.R);
  }
  for (const [k, t] of Object.entries(all)) console.log(k.padEnd(28), JSON.stringify({ ...t, 알파평균: +(t.알파평균 / t.점).toFixed(3), 문턱뒤집힘: +(t.문턱뒤집힘 / t.점 * 100).toFixed(3) + '%', 상자최대: +t.상자최대.toFixed(3), 점: undefined }));
  console.log('페이지 오류', JSON.stringify((await S.errs()).slice(0, 3))); if (E.OUT) fs.writeFileSync(E.OUT, JSON.stringify(all, null, 1));
} catch (e) { console.log('실패', e.message.slice(0, 400)); process.exitCode = 1; } finally { await S.b.close(); }
