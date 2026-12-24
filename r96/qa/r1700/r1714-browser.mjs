// R1714 미리 푼 그림이 원래 <img> 로 그리고 올린 것과 바이트까지 같은지 크롬에서 본다(진짜 게임 화면 안에서, 목록의 그림 모두 + 지금 지역 몹 시트).
//  쓰기: SW_URL=http://127.0.0.1:4411/m0/ [SCN=story:ep1b04] [PART=0/2] node r1714-browser.mjs     PART 는 그림을 나누어 돌릴 때(둘로 나누면 한 번에 2~3분)
import {open} from './lib.mjs';
const zone = (process.env.SCN || 'story:ep1b04').split(':')[1], S = await open(), {A} = S, wait = ms => new Promise(k => setTimeout(k, ms));
let bad = 0; const ok = (name, pass, detail) => { if (!pass) bad++; console.log((pass ? 'ok   ' : 'FAIL ') + name + (detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 900))); };
try {
  const requests = []; S.page?.on?.('request', r => requests.push(r.url()));
  await S.boot(); await S.pilot(); await A(() => __vt.leave());
  await A(z => { window.__in = 0; enterRegion(z, null, {layer: 'STORY', restore: true}).then(v => { __in = v ? 1 : -1; }); }, zone);
  for (let i = 0; i < 120 && !await A(() => __in && !loading && !document.getElementById('r1138Curtain')); i++) await wait(250);
  for (let i = 0; i < 40; i++) { await wait(250); const s = await A(() => __STORYWORLD_DECODE_AHEAD_R1714__.inspect()); if (s.uploaded + s.skipped > 20 && !s.queue && !s.busy) break; }
  const live = await A(() => __STORYWORLD_DECODE_AHEAD_R1714__.inspect()); ok('지역에 들어가면 스스로 미리 푼다', live.usable && live.uploaded > 20 && !live.failed && !live.errors, live);
  await A(() => { started = false; window.requestAnimationFrame = f => f.name === 'flush' ? setTimeout(f, 0) : 0; }); // 게임 셈과 그리기를 멈춰 견주기만 돌린다
  const r = await A(async ([part, of]) => {
    const D = __STORYWORLD_DECODE_AHEAD_R1714__, T = __STORYWORLD_PHASE1__.controller.state.three, C = T.commands, gl = T.renderer.getContext(), out = {n: 0, draws: 0, same: 0, diff: [], tex: 0, texDiff: [], texSkip: 0, served: 0, reduced: 0, odd: 0, notReady: []};
    const mobs = [...new Set(room.enemies.map(e => __STORYWORLD_MOB_DIR_ART_R1377__.entryOf(e)?.sheets).filter(Boolean))].flatMap(s => Object.values(s).map(v => v?.path).filter(Boolean));
    const paths = [...new Set([...Object.values(D.FX).flat(), ...mobs])], load = p => new Promise((k, j) => { const im = new Image(); im.onload = () => k(im); im.onerror = () => j(Error('못 읽음 ' + p)); im.src = p; });
    const read = (im, W, H, args, wrf) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', {willReadFrequently: wrf}); g.drawImage(im, ...args); return g.getImageData(0, 0, W, H).data; };
    const texture = im => { const t = C.texture(im, false); T.renderer.initTexture(t); const id = T.renderer.properties.get(t).__webglTexture, w = im.naturalWidth, h = im.naturalHeight, fb = gl.createFramebuffer(), prev = gl.getParameter(gl.FRAMEBUFFER_BINDING), px = new Uint8Array(w * h * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, id, 0); const full = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; if (full) gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, prev); gl.deleteFramebuffer(fb); C.release(im); T.renderer.resetState?.(); return full ? px : null; };
    const words = x => new Uint32Array(x.buffer, x.byteOffset, x.byteLength >> 2), alike = (a, b) => { const p = words(a), q = words(b); for (let i = 0; i < p.length; i++) if (p[i] !== q[i]) return false; return true; };
    const differ = (a, b) => { if (alike(a, b)) return null; let n = 0, m = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d) { n++; if (d > m) m = d; } } return n ? [n, m] : null; };
    for (const p of paths.filter((_, i) => i % of === part)) {
      const a = await load(p), b = await load(p), key = 'r1714-test/' + p, w = a.naturalWidth, h = a.naturalHeight; imageCache.set(key, {ready: true, image: a}); const n0 = D.inspect(); D.want([key]);
      for (let i = 0; i < 200; i++) { const s = D.inspect(); if (s.uploaded + s.skipped + s.failed > n0.uploaded + n0.skipped + n0.failed && !s.busy && !s.queue) break; await new Promise(k => setTimeout(k, 10)); }
      imageCache.delete(key); out.n++; const s0 = D.inspect(); if (s0.uploaded === n0.uploaded) out.notReady.push(p);
      const cw = Math.floor(w / 4), ch = Math.floor(h / 2);
      for (const [name, W, H, args, wrf] of [['통째', w, h, [0, 0], true], ['통째(GPU 캔버스)', w, h, [0, 0], false], ['칸', cw, ch, [cw, ch, cw, ch, 0, 0, cw, ch], true], ['칸을 옮겨', cw + 9, ch + 7, [cw * 2, 0, cw, ch, 5, 3, cw, ch], true], ['16칸', 16, 16, [0, 0, 16, 16], true], ['32칸', 32, 32, [0, 0, 32, 32], true], ['높이 64', Math.max(1, Math.round(w * 64 / h)), 64, [0, 0, Math.max(1, Math.round(w * 64 / h)), 64], true], ['칸을 24로', 24, 24, [cw, 0, cw, ch, 0, 0, 24, 24], true], ['칸을 32로', 32, 32, [cw, ch, cw, ch, 0, 0, 32, 32], true], ['칸을 64로', 70, 66, [cw * 2, 0, cw, ch, 3, 2, 64, 64], true], ['여덟째 칸을 16으로', 16, 16, [w / 8 * 5, h / 4, w / 8, h / 4, 0, 0, 16, 16], true], ['조금 줄여', Math.ceil(w * .7), Math.ceil(h * .7), [0, 0, Math.ceil(w * .7), Math.ceil(h * .7)], true], ['폭 384', 384, Math.round(h * 384 / w), [0, 0, 384, Math.round(h * 384 / w)], true]]) {
        const d = differ(read(a, W, H, args, wrf), read(b, W, H, args, wrf)); out.draws++; if (d) out.diff.push([p.slice(7), w + 'x' + h, name, ...d]); else out.same++; }
      const s1 = D.inspect(); out.served += s1.served - s0.served; out.reduced += s1.reduced - s0.reduced; out.odd += s1.passed - s0.passed;
      const x = texture(a), y = texture(b); if (!x || !y) out.texSkip++; else { out.tex++; const d = differ(x, y); if (d) out.texDiff.push([p.slice(7), ...d]); }
    } out.end = D.inspect(); return out; }, (process.env.PART || '0/1').split('/').map(Number));
  ok('캔버스에 그린 결과가 바이트까지 같다', !r.diff.length && r.draws === r.n * 13, {그림: r.n, 그리기: r.draws, 같음: r.same, 다름: r.diff.length, 예: r.diff.slice(0, 8)});
  ok('푼 결과가 실제로 쓰였다', r.served > r.n * 3 && r.reduced > r.n, {그대로: r.served, 줄여서: r.reduced, 원래그림으로: r.odd});
  ok('GPU 텍스처가 바이트까지 같다', !r.texDiff.length && r.tex > r.n * .9, {텍스처: r.tex, 못읽음: r.texSkip, 다름: r.texDiff.slice(0, 6)}); ok('모두 미리 올라간다', r.notReady.length === 0, r.notReady.slice(0, 6));
  ok('오류가 없다', r.end.errors === 0 && r.end.failed === 0, r.end);
} catch (e) { bad++; console.log('실패', e.stack); } finally { await S.b.close(); }
console.log(bad ? bad + '개 실패' : '모두 통과'); process.exit(bad ? 1 : 0);
