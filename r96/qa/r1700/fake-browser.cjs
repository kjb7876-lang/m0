'use strict';
// R1718·R1719 검사가 같이 쓰는 가짜 브라우저. 누가 무엇을 캔버스에 그렸는지, 무엇을 그래픽 카드에 올렸는지, 비트맵이 닫혔는지만 센다.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.resolve(__dirname, '../..');
const read = p => fs.readFileSync(path.join(ROOT, 'client-source', p), 'utf8');
const settle = async () => { for (let i = 0; i < 12; i++) await new Promise(r => setImmediate(r)); };
function browser({ chromium = true, bitmap = true, fetchOk = true, store = {}, size } = {}) {
  const log = { decodes: 0, native: [], timers: [], waits: [], raf: [], open: 0, gpu: [] }, clock = { t: 0 };
  class Img { constructor(p, w, h) { this.src = this.currentSrc = 'https://x/' + p; this.naturalWidth = w; this.naturalHeight = h; this.complete = true; } }
  class Bmp { constructor(w, h) { this.width = w; this.height = h; log.open++; } close() { if (!this.closed) log.open--; this.closed = true; } }
  class Ctx {
    constructor(c, o) { this.canvas = c; this.o = { willReadFrequently: !!o?.willReadFrequently }; this.filter = 'none'; this.imageSmoothingEnabled = true; this.imageSmoothingQuality = 'low'; this.calls = []; }
    getContextAttributes() { return this.o; } getTransform() { return { isIdentity: true }; } setTransform() {} save() {} restore() {} clearRect() {} fillRect() {} putImageData() {}
    createImageData(w, h) { return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; }
    getImageData(x, y, w, h) { if (this.dirty) { log.decodes++; this.dirty = false; } return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4).fill(200) }; }
  }
  Ctx.prototype.drawImage = function (im, ...a) { if (im.closed) throw Error('닫힌 비트맵을 그림'); this.calls.push([im, ...a]); log.native.push([im, ...a]); if (im instanceof Img) this.dirty = true; };
  const canvases = [], canvas = () => { const c = { width: 0, height: 0, getContext(_, o) { return c.g ||= new Ctx(c, o); } }; canvases.push(c); return c; };
  const S = { textures: new Map(), r89Idle: new Map(), texture(im) { const t = { source: { data: im }, flipY: true, premultiplyAlpha: false, image: im }; S.textures.set(im, t); return t; }, release(im) { const t = S.textures.get(im); S.textures.delete(im); if (t) S.r89Idle.set(im, t); } };
  const ctx = { console, performance: { now: () => clock.t }, navigator: chromium ? { userAgentData: {} } : {}, location: { protocol: 'https:' }, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } },
    CanvasRenderingContext2D: Ctx, HTMLImageElement: Img, document: { getElementById: () => null, createElement: () => canvas() }, setInterval: f => { log.timers.push(f); }, requestAnimationFrame: f => { log.raf.push(f); }, setTimeout: (f, ms) => { log.waits.push([clock.t + (ms || 0), f]); return log.waits.length; }, clearTimeout() {},
    fetch: async () => { await null; return { ok: fetchOk, status: 404, blob: async () => ({}) }; }, __STORYWORLD_PHASE1__: { controller: { state: { three: { commands: S, renderer: { initTexture: t => { log.gpu.push([t.image, t.source.data instanceof Img ? 'img' : 'bitmap']); } } } } } },
    imageCache: new Map(), settings: { lowFx: false }, player: { hero: 'hwando', x: 0, y: 0 }, room: { id: 'u201', enemies: [] }, started: true, loading: false, time: 0 };
  let last = null; if (bitmap) ctx.createImageBitmap = async () => { await null; const [w, h] = size || [last.naturalWidth, last.naturalHeight]; return new Bmp(w, h); };
  ctx.window = ctx; vm.createContext(ctx);
  const image = (w = 1024, h = 1024, p = 'a.webp') => last = new Img(p, w, h);
  const frames = async (n = 12, ms = 16) => { for (let i = 0; i < n; i++) { await settle(); clock.t += ms; for (const f of log.raf.splice(0)) f(); for (const w of log.waits.splice(0)) if (w[0] <= clock.t) w[1](); else log.waits.push(w); } };
  return { ctx, log, clock, canvases, image, frames, Img, S, run: s => vm.runInContext(s, ctx), ahead: () => { vm.runInContext(read('decode-ahead-r1714.js'), ctx); return ctx.__STORYWORLD_DECODE_AHEAD_R1714__; } };
}
module.exports = { browser, read, settle, ROOT };
