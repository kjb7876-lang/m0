'use strict';
// R2096 — 기술을 처음 쓰는 순간의 멈칫(클라우드에서 한 장면 100~230ms): 새로 들어온 기술 그림이 R1714 의 '미리 풀 목록'에 빠져 있었다.
//  목록에 있는지, 목록의 그림이 정말 있는 파일인지, 같은 그림을 두 번 적지 않았는지, 영웅끼리 섞이지 않았는지를 본다.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.resolve(__dirname, '../..'), read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let failed = 0, count = 0;
const ok = (name, pass, detail) => { count++; if (!pass) failed++; console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 600))); };
const ctx = { console, setInterval() {}, performance: { now: () => 0 }, localStorage: { getItem: () => null } }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(process.env.SRC ? fs.readFileSync(process.env.SRC, 'utf8') : read('client-source/decode-ahead-r1714.js'), ctx);
const FX = ctx.__STORYWORLD_DECODE_AHEAD_R1714__.FX, A = 'assets/';
// 처음 쓰는 순간 주 스레드에서 풀리던 그림(재는 도구 qa/r2096/late.mjs, dist00, 네 기술씩)
const LATE = {
  hwando: ['r2400/hit-hwando', 'r590/hwando-r-finale-draw', 'r590/hwando-iai-ring'],
  hunter: ['r2400/hit-hunter'],
  slayer: ['r2400/hit-slayer', 'r1814/slayer-bloodwave-a', 'r1814/slayer-bloodwave-b', 'r1814/slayer-bloodwave-c', 'r1814/slayer-r-whirl', 'r1814/slayer-w-ignite-back', 'r1814/slayer-w-ignite-front', 'r1814/slayer-w-pool',
    'r587/slayer-hit', 'r585/slayer-burst-small', 'r585/slayer-r-aura-back', 'r585/slayer-r-aura-front', 'r947/slayer-cast-ring', 'r947/slayer-lattice-beam', 'r947/slayer-lattice-end'],
  gunner: ['r2400/hit-gunner', 'r561/gunner-w-tracer', 'r561/gunner-e-rifle'],
  seoha: ['r2400/hit-seoha', 'vfx/generated/v300/cross-seal', 'r564/dots/seoha-clock', 'r564/dots/seoha-timestop-shatter', 'r564/dots/seoha-haste-dial', 'r302/fx/seoha/e', 'r302/fx/seoha/w', 'r1153/seoha-clockwork'],
  neon: ['r2400/hit-neon', 'r302/fx/neon/w'], michaela: ['r2400/hit-michaela'], lauren: ['r2400/hit-lauren', 'r946/lauren-aura', 'r946/lauren-boom'],
  all: ['r190/blood/blood-death', 'vfx/ultimate-crown', 'r438/fx/hero-healing', 'r438/fx/hero-barrier', 'r2130/ink-slash'],
};
for (const [h, list] of Object.entries(LATE)) { const has = new Set([...FX.all, ...FX[h]]), miss = list.filter(p => !has.has(A + p + '.webp')); ok(h + ': 처음 쓰는 기술 그림을 미리 푼다', !miss.length, miss); }
const heroes = Object.keys(FX).filter(k => k !== 'all'); ok('여덟 영웅이 다 있다', heroes.length === 8, heroes);
// 없는 파일을 적으면 지역에 들어갈 때마다 헛되이 부른다
const exists = p => [path.join(ROOT, 'runtime-assets', p), path.join(ROOT, p), path.join(ROOT, 'runtime-text', p)].some(f => fs.existsSync(f)), known = (() => { const s = ['runtime-inputs.json', 'runtime-manifest.json'].map(f => read(f)).join(); return p => s.includes(p); })();
const ghost = Object.values(FX).flat().filter(p => !exists(p) && !known(p)); ok('목록의 그림이 모두 있는 파일이다', !ghost.length, ghost);
for (const h of ['all', ...heroes]) { const seen = new Set(), twice = FX[h].filter(p => seen.has(p) || !seen.add(p)); ok(h + ': 같은 그림을 두 번 적지 않았다', !twice.length, twice); }
// 다른 영웅의 그림을 부르면 메모리만 쓴다
for (const h of heroes) { const other = FX[h].filter(p => heroes.some(o => o !== h && new RegExp('(^|[/_-])' + o + '([./_-]|$)').test(p))); ok(h + ': 다른 영웅의 그림이 섞이지 않았다', !other.length, other); }
console.log((count - failed) + '/' + count + ' 통과'); process.exit(failed ? 1 : 0);
