// R1714 곧 쓸 그림을 뒤에서 미리 풀어 두기 — 싸움 첫머리의 0.1~0.3초 멈춤 줄이기.
//  (사용자 2026-12-23 "+렉완벽개선")
//  원인(진짜 시계, 다섯 지역 30초씩): 지역마다 그림 80~110장이 싸우는 도중 처음 쓰이고, 그때마다 압축을 주 스레드에서 푼다.
//   크롬은 <img> 를 쓰는 곳마다 따로 푼다 → 한 장을 GPU 에 올릴 때 한 번, 윤곽·대표색을 재는 캔버스가 읽을 때 또 한 번(장당 10~45ms, 지역당 1.1~1.5초).
//  고침: 곧 쓸 그림을 createImageBitmap 으로 다른 스레드에서 두 가지 꼴(GPU 용·캔버스용)로 풀어 두고,
//   ① GPU 용(위아래 뒤집고 알파를 곱하지 않은 것)으로 텍스처를 미리 올린다(올리는 값 21~46ms → 1~6ms). 올린 뒤에는 놓아서 기존 대기 캐시(R89·R1397)의 시간·용량 상한을 그대로 따른다.
//   ② 캔버스용은 한동안 들고 있다가, 같은 그림을 캔버스에 그리는 호출에 푼 결과를 대신 준다. 픽셀이 똑같은 경우에만 바꾸고(아래 plan), 아니면 원래 그림으로 그린다.
//  무엇을 미리 푸나: 어느 지역에서나 쓰는 공통 이펙트(FX.all) + 지금 영웅의 이펙트(FX[영웅]) + 가까운 몹의 시트(R1377 표). 
//   이펙트는 대개 처음 쓰는 순간에야 불러와서 풀 틈이 없으므로, 목록의 그림은 지역에 들어가면 엔진 길(addImage)로 조금씩 먼저 불러 둔다.
//  지역을 옮길 때: 엔진이 그림 기억을 비우면(releaseImageMemory) 같은 이펙트를 지역마다 새 객체로 다시 받아 처음부터 다시 풀고 다시 쟀다.
//   넉넉한 PC(R1397 roomy)에서는 목록의 이펙트를 기억에서 빼지 않고(R1229 의 묶어 두기와 같은 방법), 불러오는 화면이 떠 있는 동안 풀어 두었다가 새 지역이 시작되면 바로 올린다.
//   ③ (R1718) 그림의 점을 되읽는 코드가 먼저 물어보는 창구 ready(그림)·read(캔버스, 그림, …). 아직 안 풀렸으면 뒤에서 풀게 하고 '아직 모름'으로 지나가게 한다.
//     실제 PC(RTX 4060 Ti)에서 지역에 들어간 뒤 11초 동안 되읽기가 0.8~1.5초(한 번에 최대 46ms)였고, 거의 다 같은 시트를 칸마다 다시 푸는 값이었다.
//  <img> 를 따로따로 푸는 것은 크롬 계열의 일이라 거기서만 켠다. 그림·판정·저장은 바꾸지 않는다. 끄기: localStorage['storyworld.r1714.decodeAhead']='off'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_DECODE_AHEAD_R1714__)return;
const REV='R1714-decode-ahead-1',KEY='storyworld.r1714.decodeAhead';
const CFG=Object.freeze({tickMs:200,parallel:8,parallelLow:3,copyBytes:160*1048576,copyBytesRoomy:288*1048576,usedIdleMs:3000,copyBytesLow:48*1048576,copyMs:45000,frameMs:3,frameShare:.08,coveredMs:14,mobRange:18,mobKinds:8,mobKindsLow:4,readyMax:10,askPerTick:4,askPerTickLow:2,directPx:32768,patienceMs:1500,holdMs:300,holdMax:32,holdMin:4,holdBytes:128*1048576,wasteMax:2});
// 비용이 큰 것부터. 값은 qa/r1700/r1714-uses.md 의 실측에서 옮겼다.
// R2096: 새 기술 그림을 넣으면 여기에도 넣을 것. 빠지면 그 기술을 처음 쓰는 장면이 0.1~0.2초 멈칫한다(재는 도구 qa/r2096/late.mjs).
const FX=Object.freeze(Object.fromEntries(Object.entries({
 all:['r1561/impact-shards.webp','r1286/ego-cloud-loop.webp','r1561/hit-splash.webp','r1027/barrier.webp','r108/eden/dome.webp','r163/pixelfx/pvfx-resonant-break.webp',
  'r1286/ego-cloud-on.webp','r108/eden/smoke.webp','r74/monsters.png','r100/sig-hit-pale.webp','auras-r62/ego-halo.webp','r1177/void-implosion-blood.webp',
  'r1359/death-ash-medium-16.webp','r190/blood/blood-splash.webp','vfx/generated/v300/target-mark.webp','r106/fx/circuit.webp','r1177/mob-stone-dots-12.webp',
  'r106/fx/clock.webp','r106/fx/rune.webp','r1041/fx-m1-michaela-halo.webp','r106/fx/bolt.webp','r106/fx/slashwide.webp','r976/ash-flakes.webp',
  /* R2096 */ 'r190/blood/blood-death.webp','vfx/ultimate-crown.webp','r438/fx/hero-healing.webp','r438/fx/hero-barrier.webp','r2130/ink-slash.webp',
  /* R2413 */ 'r2402/mob-blade.webp','r2402/mob-blunt.webp','r2402/mob-claw.webp','r2402/mob-shade.webp',
  /* R2581 */ 'r2581/foot-ink.webp',/* R2586 */ 'r2586/blood-ink.webp',
  /* R2990 */ 'r2990/chest.webp','r2990/purge.webp','r2990/bloom.webp','r2990/gift.webp'],
 hwando:['r108/eden/hit.webp','r590/hwando-q-wind-blade.webp','r108/eden/slash.webp','r302/fx/hwando/special.webp','r590/hwando-e-delayed-flash.webp',
  'r590/hwando-a-draw-cut.webp','hero-authored-v314rc5/hwando-action-atlas.png','r302/fx/hwando/e.webp','r100/sig-gather-pale.webp','r1063/r439/hwando/attack-e.webp',
  'r1041/fx-h6-hwando-iai.webp','r100/sig-hit-gold.webp','r302/fx/hwando/basic.webp','r590/hwando-sigil-front.webp','r945/hwando-ink-sweep.webp','r100/sig-aura-pale.webp',
  'r99/fx/contact-fire.webp','r100/sig-slash-pale.webp','r100/sig-slash-gold.webp','r302/fx/hwando/w.webp','r1063/r283/hwando/r271/walk-w.webp','r1027/slash-hwando.webp',
  'r590/hwando-sigil-back.webp','r106/fx/runecross.webp','r1257/r1063/r283/hwando/r271/walk-n.webp','vfx/generated/v300/burst-impact.webp','r91/walk/walk-hwando-ne.png',
  'vfx/blink-afterimage.webp','r107/fx/iai-burst.webp','r912/pj09a-fly.webp','vfx/v31315/spirit-orb.webp','r107/fx/iai-hash.webp','r91/walk/walk-hwando-nw.png',
  'r91/walk/walk-hwando-w.png','r107/fx/iai-star.webp','r107/fx/iai-x.webp','vfx/generated/v300/projectile-core.webp','vfx/heroes/hwando-a.webp','r1210/laser-charge8.webp',
  'r349/hwando-arc-r49.webp','r349/hwando-a-r49.webp','r91/walk/walk-hwando-sw.png','r92/floor/floor_dream_B_04.png',
  /* R2096 */ 'r2400/hit-hwando.webp','r590/hwando-r-finale-draw.webp','r590/hwando-iai-ring.webp',
  /* R2413 */ 'r2401/hwando-q.webp','r2401/dash-hwando.webp'],
 hunter:[/* R2583 */ 'r2583/ember-petal.webp','r108/eden/hit.webp','r108/eden/fire.webp','r535/dots/hunter-volley.webp','r535/dots/hunter-burn.webp','r535/dots/hunter-q-storm-trail.webp',
  'r535/dots/hunter-z-ember-thorn.webp','r535/dots/hunter-z-split-pop.webp','r535/dots/hunter-gate.webp','r912/pj02-fly.webp','r100/sig-gather-orange.webp',
  'r100/sig-aura-orange.webp','r163/pixelfx/pvfx-mass-release.webp','r100/sig-slash-orange.webp','r912/pj02-hit.webp','r130/hunter/g-s.webp','r100/sig-hit-orange.webp',
  'r1306-2d/r425/hunter/attack-l.webp','r143/attack/hunter/attack-n.webp','r143/attack/hunter/attack-e.webp','r143/attack/hunter/attack-ne.webp',
  'r1306-2d/r425/hunter/attack-r.webp','r130/hunter/idle-n.webp','r130/hunter/idle-w.webp','r130/hunter/idle-e.webp','vfx/heroes/hunter-r.webp',
  /* R2096 */ 'r2400/hit-hunter.webp',
  /* R2413 */ 'r2401/hunter-r.webp','r2401/dash-hunter.webp','r2406/hunter.webp'],
 slayer:['r100/sig-hit-gold.webp','r99/fx/contact-fire.webp','r585/slayer-q-tornado-back.webp','r587/slayer-e-floor.webp','r100/sig-aura-red.webp',
  'r585/slayer-q-tornado-front.webp','r100/sig-gather-red.webp','r587/slayer-q-thorn-back.webp','r100/sig-hit-red.webp','r587/slayer-q-thorn-front.webp',
  'r1153/sigil-slayer.webp','r585/slayer-d-guard.webp','vfx/blink-afterimage.webp','r585/slayer-ego-enter.webp','r130/slayer/actions-consistent-slayer-skill-left.webp',
  'r100/sig-slash-red.webp','r1027/slash-slayer.webp','r130/slayer/walk-ne.webp','vfx/generated/v315/slayer-blood-rend-cyclone.webp','r106/fx/pillar.webp',
  'r130/slayer/actions-consistent-slayer-skill-right.webp','r143/attack/slayer/attack-n.webp','r130/slayer/actions-consistent-slayer-dash-back.webp',
  'r130/slayer/walk-n.webp','r130/slayer/actions-consistent-slayer-skill-back.webp','r130/slayer/actions-consistent-slayer-guard-left.webp',
  'r143/attack/slayer/attack-ne.webp','r130/slayer/walk-e.webp','r143/attack/slayer/attack-e.webp','r143/attack/slayer/attack-se.webp',
  'r130/slayer/actions-v3126-slayer-move-left.webp','r130/slayer/actions-consistent-slayer-attack-right.webp','r130/slayer/actions-consistent-slayer-attack-left.webp',
  'r130/slayer/actions-consistent-slayer-dash-right.webp','r130/slayer/actions-consistent-slayer-dash-left.webp','r389/slayer/attack-e.webp','r351/slayer/attack-w.webp',
  /* R2096 */ 'r1814/slayer-bloodwave-a.webp','r1814/slayer-bloodwave-b.webp','r1814/slayer-bloodwave-c.webp','r1814/slayer-r-whirl.webp','r585/slayer-r-aura-back.webp','r585/slayer-r-aura-front.webp','r587/slayer-hit.webp','r2400/hit-slayer.webp','r1814/slayer-w-ignite-back.webp','r1814/slayer-w-ignite-front.webp','r1814/slayer-w-pool.webp','r585/slayer-burst-small.webp','r947/slayer-lattice-beam.webp','r947/slayer-cast-ring.webp','r947/slayer-lattice-end.webp',
  /* R2413 */ 'r2406/slayer-sword-rim.webp'],
 gunner:['r561/gunner-q-beam-dots.webp','r561/gunner-q-impact.webp','r561/gunner-q-muzzle.webp','r561/gunner-q-dots-tip.webp','r411/fx/hit-explosion.webp',
  'r1153/sigil-gunner.webp','r100/sig-gather-blue.webp','r100/sig-aura-blue.webp','r561/gunner-q-dots-flash.webp','r912/pj04-fly.webp','r1101c/gunner/attack-ne9.webp',
  'r128/gunner/walk-e.webp','r1101b/gunner/attack-se8.webp','r912/pj04-hit.webp','r128/gunner/walk-ne.webp','r1101b/gunner/attack-ne8.webp','r1101b/gunner/idle-ne6.webp',
  'r128/gunner/walk-n.webp','r143/attack/gunner/attack-n.webp','r143/attack/gunner/attack-e.webp','r1111/gunner/idle-n6.webp','sw0015/gunner/walk-ne.webp',
  'r1045c/gunner/attack-e4.webp','r1045/gunner/attack-n3.webp',
  /* R2096 */ 'r2400/hit-gunner.webp','r561/gunner-w-tracer.webp','r561/gunner-e-rifle.webp',
  /* R2413 */ 'r2401/gunner-r.webp','r2406/gunner.webp'],
 seoha:['r564/dots/seoha-rift-back.webp','r564/dots/seoha-rift-front.webp','r411/fx/hit-ice-spikes.webp','r108/eden/ice.webp','r100/sig-hit-cyan.webp','r100/sig-aura-cyan.webp',
  'r564/dots/seoha-sigil-back.webp','r912/pj01-fly.webp','r302/fx/seoha/basic.webp','r100/sig-gather-cyan.webp','r912/pj06-fly.webp','r912/pj05-fly.webp',
  'r564/dots/seoha-sigil-front.webp','r100/sig-slash-cyan.webp','vfx/generated/v315/seoha-severed-time.webp','r912/pj05-hit.webp','r130/seoha/g-s.webp',
  'r912/pj06-hit.webp','r130/seoha/walk-ne.webp','r143/attack/seoha/attack-e.webp','r143/attack/seoha/attack-n.webp','r143/attack/seoha/attack-ne.webp','r524/range-n.webp',
  'r523/table-w.webp','r130/seoha/idle-e.webp','r130/seoha/idle-n.webp',
  /* R2096 */ 'r2400/hit-seoha.webp','r564/dots/seoha-clock.webp','r564/dots/seoha-timestop-shatter.webp','r564/dots/seoha-haste-dial.webp','r302/fx/seoha/e.webp','r302/fx/seoha/w.webp','vfx/generated/v300/cross-seal.webp','r1153/seoha-clockwork.webp',
  /* R2413 */ 'r2401/seoha-r.webp','r2401/seoha-w.webp','r2401/seoha-q.webp','r2401/dash-seoha.webp','r2406/seoha.webp','r2406/seoha-gears.webp'],
 neon:['r1153/status-overlay.webp','r100/sig-hit-gold.webp','r99/fx/contact-fire.webp','r951/neon-hazard-sign.webp','r302/fx/neon/special.webp','r562/dots/neon-toxic-pool.webp',
  'vfx/generated/v300/burst-impact.webp','r951/neon-lance-impact.webp','vfx/blink-afterimage.webp','r562/dots/neon-bubble-ring-back.webp','r100/sig-gather-teal.webp',
  'r562/dots/neon-bubble-ring-front.webp','r100/sig-hit-teal.webp','r562/dots/neon-sigil-front.webp','r100/sig-aura-teal.webp',
  'r130/neon/g-s.webp','r100/sig-slash-teal.webp','r302/fx/neon/basic.webp','r1027/slash-neon.webp','r106/fx/ring.webp','r130/neon/walk-ne.webp',
  'r163/pixelfx/pvfx-electric-impact.webp','r130/neon/walk-e.webp','r130/neon/walk-n.webp','r143/attack/neon/attack-s.webp','r1238/neon/attack-e.webp',
  'r130/neon/actions-v3126-neon-move-right.webp','r130/neon/idle-w.webp','r108/eden/lightning.webp',
  /* R2096 */ 'r2400/hit-neon.webp','r302/fx/neon/w.webp',
  /* R2413 */ 'r2401/neon-w.webp','r2401/neon-r.webp','r2401/neon-q.webp','r2401/dash-neon.webp','r2405/veil-dark.webp','r2405/veil-tox.webp'],
 michaela:['r1041/fx-m7-michaela-sky-pillar.webp','r563/dots/michaela-pillar.webp','r1041/fx-m3-michaela-ego-loop.webp','r108/eden/holy.webp',
  'r1041/fx-m4-michaela-hit.webp','r1048/fx/ego_feathers.webp','r948/heart-hit6.webp','r1041/fx-m3-michaela-ego-on.webp','r100/sig-gather-magenta.webp',
  'r1235/fx-mk04-michaela-glow.webp','r1235/fx-mk03-michaela-ribbon.webp','r948/mh10a-enter8.webp','r563/dots/michaela-sigil-front.webp',
  'r948/heart-fly8.webp','r106/fx/pillar.webp','vfx/generated/v315/michaela-seraph-cleansing.webp','r1235/fx-mk02-michaela-mark.webp','r100/sig-slash-magenta.webp',
  'r143/skill/michaela/skill-e.webp','r143/attack/michaela/attack-n.webp','r164/michaela/run-e.webp','r164/michaela/run-n.webp','r143/attack/michaela/attack-ne.webp',
  'vfx/generated/v300/healing-sigil.webp','r143/attack/michaela/attack-e.webp','r378/orgel-1.webp','r284/michaela/run-ne-v5.webp','r106/fx/shard.webp',
  'r130/michaela/idle-n.webp','r378/orgel-2.webp','r130/michaela/idle-w.webp','r378/orgel-0.webp',
  /* R2096 */ 'r2400/hit-michaela.webp',
  /* R2413 */ 'r2401/michaela-e.webp','r2401/michaela-q.webp','r2401/michaela-w.webp','r2401/dash-michaela.webp','r2406/michaela.webp','r2408/rose-pillar.webp'],
 lauren:['r108/eden/fire.webp','r1556/r561/lauren/lauren-collapse.webp','r561/lauren/lauren-gravity-well-back.webp','r561/lauren/lauren-crush-vortex.webp',
  'r1153/sigil-lauren.webp','r100/sig-aura-gold.webp','r561/lauren/lauren-gravity-well-front.webp','r946/lauren-red.webp','r100/sig-aura-violet.webp',
  'r100/sig-gather-violet.webp','r946/lauren-repulse.webp','r143/skill/lauren/skill-s.webp','r100/sig-slash-violet.webp','r100/sig-hit-violet.webp',
  'r143/ultimate/lauren/ultimate-s.webp','r107/fx/iai-x.webp','r130/lauren/walk-n.webp','r130/lauren/walk-ne.webp','r143/attack/lauren/attack-n.webp',
  'r130/lauren/walk-e.webp','r163/pixelfx/pvfx-warm-explosion.webp','r143/skill/lauren/skill-e.webp','vfx/generated/v31307/hero-impacts/lauren-stigma-puncture.webp',
  'vfx/generated/v315/lauren-true-name-judgment.webp','r130/lauren/actions-v3126-lauren-move-left.webp','r1306-2d/r437/attack/lauren/attack-e.webp',
  'r130/lauren/idle-w.webp',
  /* R2096 */ 'r2400/hit-lauren.webp','r946/lauren-aura.webp','r946/lauren-boom.webp',
  /* R2413 */ 'r2401/lauren-q.webp','r2401/lauren-r.webp','r2401/lauren-w.webp','r2401/dash-lauren.webp','r2406/lauren.webp']
}).map(([k,v])=>[k,Object.freeze(v.map(p=>'assets/'+p))])));
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const able=()=>typeof createImageBitmap==='function'&&typeof fetch==='function'&&typeof CanvasRenderingContext2D!=='undefined'&&!!G(()=>navigator.userAgentData,null)&&G(()=>location.protocol,'file:')!=='file:';
let on=G(()=>localStorage.getItem(KEY),null)!=='off';
const stats={asked:0,kept:0,queued:0,decoded:0,failed:0,uploaded:0,skipped:0,served:0,reduced:0,near:0,asks:0,gaveUp:0,held:0,heldLate:0,passed:0,errors:0,peakBytes:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const now=()=>performance.now(),three=()=>G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);
const low=()=>G(()=>!!settings.lowFx,false)||G(()=>!!window.__STORYWORLD_MOBILE_R63__.isMobile(),false);
const roomy=()=>!low()&&G(()=>window.__STORYWORLD_DRAW_CACHE_R1397__.roomy(),false);
/* 휴대폰에서 R980 이 절반 사본으로 바꿔 그리는 큰 그림은 풀어 두어도 쓰이지 않는다 */
let halfMin=Infinity;const seeHalf=()=>{const h=low()?G(()=>window.__STORYWORLD_MOBILE_MEMORY_R980__.inspect(),null):null;halfMin=h?.live?h.halfMinPx:Infinity;};
const isImg=im=>typeof HTMLImageElement!=='undefined'&&im instanceof HTMLImageElement&&im.naturalWidth>0&&im.naturalHeight>0;

// ---- 캔버스용으로 푼 결과(그림마다 하나) ----
const copies=new Map();let copyBytes=0;/* img → {bm,w,h,at,bytes,levels} */
const waste=new WeakMap();/* 한 번도 안 쓰인 채 버린 횟수 — 캔버스가 읽지 않는 그림은 두 번까지만 들어 본다 */
function drop(im){const c=copies.get(im);if(!c)return;copies.delete(im);waste.set(im,c.used?0:(waste.get(im)||0)+1);copyBytes-=c.bytes;c.levels.clear();G(()=>c.bm.close());}
function keep(im,bm){const w=im.naturalWidth,h=im.naturalHeight,bytes=w*h*4,cap=low()?CFG.copyBytesLow:roomy()?CFG.copyBytesRoomy:CFG.copyBytes,t=now();
 /* 자리가 모자라면 다 쓰고 쉬는 것부터, 그래도 모자라면 가장 오래된 것부터 놓는다(Map 은 넣은 차례) */
 for(const spent of [true,false])for(const [k,c] of copies){if(copyBytes+bytes<=cap)break;if(!spent||c.used&&t-c.at>CFG.usedIdleMs)drop(k);}
 if(copyBytes+bytes>cap)return null;const c={bm,w,h,at:now(),bytes,levels:new Map(),used:false};copies.set(im,c);copyBytes+=bytes;stats.peakBytes=Math.max(stats.peakBytes,copyBytes);return c;}
function expire(){const t=now();for(const [im,c] of copies)if(t-c.at>CFG.copyMs)drop(im);}

// ---- ② 캔버스에 그리는 호출 ----
const drawBase=G(()=>CanvasRenderingContext2D.prototype.drawImage,null);
const int=Number.isInteger;
/* 크롬이 <img> 를 줄여 그리는 방법: 목표보다 작아지지 않는 가장 깊은 절반 단계(1/2^L)를 만들고 거기서 보통 보간으로 그린다.
   가로·세로가 2^L 로 나누어떨어지면 그 단계를 똑같이 만들 수 있다. 나누어떨어지지 않으면 반올림이 달라 픽셀이 달라지므로 바꾸지 않는다. */
/* 한 칸만 잘라 줄일 때 크롬은 그 칸을 떼어 내 그린다(옆 칸이 섞이지 않음). 떼어 낸 칸으로 같은 결과가 나오는 것은 목표가 2의 거듭제곱이고
   칸 자리가 단정밀도에서 딱 떨어질 때다(qa/r1700/r1714-uses.md: 이 조건에서 1,294번 모두 같음, 벗어나면 1,157번 중 77번 다름). 나머지는 원래 그림으로 그린다. */
const pow2=n=>(n&(n-1))===0,exact=(d,s,o)=>int(d*o/s)&&Math.fround(Math.fround(d/s)*o)===d*o/s;
function plan(ctx,c,a){let sx=0,sy=0,sw=c.w,sh=c.h,dx,dy,dw,dh;
 if(a.length===2)[dx,dy]=a,dw=sw,dh=sh;else if(a.length===4)[dx,dy,dw,dh]=a;else if(a.length===8)[sx,sy,sw,sh,dx,dy,dw,dh]=a;else return null;
 if(!(sw>0&&sh>0&&dw>0&&dh>0&&sx>=0&&sy>=0&&sx+sw<=c.w&&sy+sh<=c.h)||!int(dx)||!int(dy)||!int(dw)||!int(dh))return null;
 const m=ctx.getTransform();if(!m.isIdentity||(ctx.filter&&ctx.filter!=='none'))return null;
 if(sw===dw&&sh===dh)return int(sx)&&int(sy)?{L:0,sx,sy,sw,sh,dx,dy,dw,dh}:null;
 if(ctx.imageSmoothingEnabled===false||ctx.imageSmoothingQuality!=='low'||!ctx.getContextAttributes?.()?.willReadFrequently)return null;
 const r=Math.min(sw/dw,sh/dh);if(!(r>=1))return null;const L=Math.floor(Math.log2(r)),q=2**L;
 if(c.w%q||c.h%q)return null;const p={L,sx:sx/q,sy:sy/q,sw:sw/q,sh:sh/q,dx,dy,dw,dh};if(sw===c.w&&sh===c.h)return p;
 p.cell=pow2(dw)&&pow2(dh)&&int(p.sx)&&int(p.sy)&&int(p.sw)&&int(p.sh)&&exact(dw,p.sw,p.sx)&&exact(dh,p.sh,p.sy);return p.cell?p:null;}
/* 절반 단계 그림(0단계는 푼 결과 그대로) */
function level(c,L){if(!L)return c.bm;let v=c.levels.get(L);if(v)return v;v=document.createElement('canvas');v.width=c.w/2**L;v.height=c.h/2**L;const g=v.getContext('2d',{willReadFrequently:true});
 g.imageSmoothingQuality='medium';drawBase.call(g,c.bm,0,0,c.w,c.h,0,0,v.width,v.height);c.levels.set(L,v);return v;}
let cellCanvas=null;
function cellOf(src,p){const v=cellCanvas||=document.createElement('canvas');v.width=p.sw;v.height=p.sh;drawBase.call(v.getContext('2d',{willReadFrequently:true}),src,-p.sx,-p.sy);return v;}
/* 나누어떨어지지 않는 칸(R1718): 크롬이 <img> 를 줄이는 순서를 그대로 따라 한다. ① 칸을 정수 자리로 떼어 낸다 ② 목표보다 작아지지 않는 가장 깊은 단계(ceil(w/2^L))를 고른다
   ③ 그 앞 단계까지 반씩 줄인다(짝수 변은 두 점, 홀수 변은 1:2:1 세 점) ④ 거기서 ②의 크기로, 다시 목표 크기로 보통 보간한다.
   반씩 줄일 때의 반올림 때문에 점마다 몇 단계(255 가운데) 다를 수 있어 화면에 나가는 그림이 아니라 모양을 재는 코드(read)에서만 쓴다(qa/r1700/r1718-uses.md) */
const steps=[null,null,null];
const sized=(i,w,h)=>{const v=steps[i]||=document.createElement('canvas');v.width=w;v.height=h;return v;},pen=v=>v.getContext('2d',{willReadFrequently:true});
function shrink(s,i,w,h,W,H){const v=sized(i,W,H),g=pen(v);g.globalCompositeOperation='copy';drawBase.call(g,s,0,0,w,h,0,0,W,H);return v;}
function halve(s,i,w,h){const W=Math.max(1,w>>1),H=Math.max(1,h>>1),X=w>1&&w&1,Y=h>1&&h&1;if(!X&&!Y)return shrink(s,i,w,h,W,H);
 const v=sized(i,W,H),g=pen(v),sw=Math.min(w,2*W),sh=Math.min(h,2*H);g.globalCompositeOperation='lighter';g.globalAlpha=X&&Y?.25:.5;for(let y=0;y<=(Y?1:0);y++)for(let x=0;x<=(X?1:0);x++)drawBase.call(g,s,x,y,sw,sh,0,0,W,H);return v;}
function drawNear(ctx,c,a){const [sx,sy,sw,sh,dx,dy,dw,dh]=a.length===8?a:a.length===4?[0,0,c.w,c.h,...a]:[0,0,c.w,c.h,a[0],a[1],c.w,c.h];if(!(sw>0&&sh>0&&dw>0&&dh>0))return false;
 const x0=Math.max(0,Math.floor(sx)),y0=Math.max(0,Math.floor(sy)),w=Math.min(c.w,Math.ceil(sx+sw))-x0,h=Math.min(c.h,Math.ceil(sy+sh))-y0;if(!(w>0&&h>0))return false;
 let L=0;while(L<14&&Math.ceil(w/2**(L+1))>=dw&&Math.ceil(h/2**(L+1))>=dh)L++;
 let s=sized(0,w,h),W=w,H=h;drawBase.call(pen(s),c.bm,-x0,-y0);
 for(let i=1;i<L;i++){s=halve(s,1+i%2,W,H);W=Math.max(1,W>>1);H=Math.max(1,H>>1);}
 if(L){const cw=Math.ceil(w/2**L),ch=Math.ceil(h/2**L);s=shrink(s,1+L%2,W,H,cw,ch);W=cw;H=ch;}
 const kx=W/w,ky=H/h;drawBase.call(ctx,s,(sx-x0)*kx,(sy-y0)*ky,sw*kx,sh*ky,dx,dy,dw,dh);c.used=true;c.at=now();stats.near++;return true;}
function drawCopy(ctx,c,p){const src=level(c,p.L);c.used=true;c.at=now();
 if(p.cell)drawBase.call(ctx,cellOf(src,p),0,0,p.sw,p.sh,p.dx,p.dy,p.dw,p.dh);else drawBase.call(ctx,src,p.sx,p.sy,p.sw,p.sh,p.dx,p.dy,p.dw,p.dh);
 if(p.sw===p.dw&&p.sh===p.dh&&!p.L)stats.served++;else stats.reduced++;}
function patchCanvas(){const P=CanvasRenderingContext2D.prototype;if(P.drawImage.__r1714)return;const base=P.drawImage;
 const w=function(im,...a){const c=copies.size?copies.get(im):null;
  if(c){let p=null;try{p=plan(this,c,a);}catch(e){fail(e);}if(p)try{drawCopy(this,c,p);return;}catch(e){fail(e);drop(im);}else stats.passed++;}
  return base.apply(this,arguments);};
 w.__r1714=true;P.drawImage=w;}

// ---- ③ 되읽는 코드가 묻는 창구 ----
/* 아직 안 풀린 그림 → 처음 물은 때. 오래 걸리거나(patienceMs) 못 풀면 기다리지 않고 예전처럼 바로 읽는다 */
const asking=new Map();
function mayRead(im){if(!on||!usable||!isImg(im)||im.naturalWidth*im.naturalHeight<CFG.directPx||copies.has(im)||bad.has(im))return true;
 const t=now(),at=asking.get(im);if(at!==undefined){if(t-at<=CFG.patienceMs)return false;if(!waiting.has(im))asking.delete(im);stats.gaveUp++;return true;}
 asking.set(im,t);stats.asks++;if(!waiting.has(im)){waiting.add(im);queue.unshift(im);}else{const i=queue.indexOf(im);if(i>0){queue.splice(i,1);queue.unshift(im);}}
 next();return false;}
function readTo(ctx,im,...a){const c=copies.get(im);
 if(c)try{const p=plan(ctx,c,a);if(p){drawCopy(ctx,c,p);return;}if(drawNear(ctx,c,a))return;}catch(e){fail(e);drop(im);}
 ctx.drawImage(im,...a);}

// ---- ④ 싸우다 처음 부른 그림(R1719) ----
/* 엔진 addImage 가 '다 왔다'고 하기 전에 묻는다. 뒤에서 풀어 그래픽 카드에 올린 뒤(많아야 holdMs) 끝나는 약속을 주고, 기다릴 것이 없으면 null.
   지역을 불러오는 동안에는 기다리지 않는다(가림막 뒤에서 올리는 길이 따로 있고, 기다리면 들어가는 시간만 길어진다).
   화면을 그리다가 찾았는데 없던 그림만, 한꺼번에 holdMax 장까지만 기다린다. 미리 불러오는 그림(지역마다 수백 장)까지 기다리게 하면
   정작 지금 필요한 그림이 뒤로 밀려 영웅과 몹이 늦게 나타난다. 푸는 일이 느린 기기에서는 시간만 넘기고 그림만 늦어지므로,
   넘길 때마다 기다리는 장수(slots)를 줄이고 제때 끝나면 다시 늘린다 */
const holding=new Map();let slots=CFG.holdMax;
function free(im){const f=holding.get(im);if(f){holding.delete(im);f();}}
const freeAll=()=>{for(const im of [...holding.keys()])free(im);};
let drawing=0;const missed=new Set(),keyOf=p=>G(()=>cleanPath(p),p);
function watchScreen(){const D=G(()=>draw,null),R=G(()=>readyImage,null);if(typeof D!=='function'||typeof R!=='function')return;
 draw=Object.assign(function(...a){drawing++;try{return D.apply(this,a);}finally{drawing--;}},D);
 readyImage=Object.assign(function(p){const row=R.apply(this,arguments);if(!row&&drawing&&p)missed.add(keyOf(p));return row;},R);}
function prepare(im,path){if(!missed.delete(keyOf(path))||holding.size>=slots)return null;
 const S=three()?.commands;if(!on||!usable||!S||!G(()=>started,false)||entering()||covered()||!isImg(im)||bad.has(im))return null;
 const px=im.naturalWidth*im.naturalHeight;if(px<CFG.directPx||px>=halfMin||live(S,im))return null;
 return new Promise(go=>{holding.set(im,go);stats.held++;setTimeout(()=>{if(!holding.has(im))return;
   const i=ready.findIndex(it=>it[0]===im);if(i>=0){land(ready.splice(i,1)[0]);return;}/* 다 풀렸고 올릴 차례만 기다리던 그림 */
   stats.heldLate++;slots=Math.max(CFG.holdMin,slots-2);free(im);},CFG.holdMs);
  if(!waiting.has(im)){waiting.add(im);let i=0;while(i<queue.length&&holding.has(queue[i]))i++;queue.splice(i,0,im);}next();});}

// ---- ① GPU 에 미리 올리기 ----
const live=(S,im)=>S.textures?.has?.(im)||!!S.r89Idle?.has?.(im);
function upload(r,im,bm){const S=r?.commands;if(!S?.texture||!S.release||!r.renderer?.initTexture||live(S,im))return false;
 const tex=S.texture(im,false);
 try{const src=tex?.source;/* 모바일 절반 사본(R980)처럼 다른 그림으로 바꿔 준 텍스처는 건드리지 않는다 */
  if(!src||src.data!==im||tex.flipY!==true||tex.premultiplyAlpha)return false;
  src.data=bm;try{r.renderer.initTexture(tex);}finally{src.data=im;}return true;}
 finally{S.release(im);}}

// ---- 줄 ----
let queue=[],busy=0,gen=0,visit=0;const waiting=new Set(),bad=new WeakSet(),done=new WeakMap(),ready=[];
const rowOf=p=>{const r=G(()=>imageCache.get(p),null);return r?.ready&&isImg(r.image)?r.image:null;};
const entering=()=>G(()=>loading,false),covered=()=>G(()=>!!document.getElementById('r1138Curtain'),false);
/* 지역을 옮기면 엔진이 장면 텍스처를 모두 비운다 → 불러오는 동안에는 지금 살아 있는 텍스처도 곧 없어질 것으로 본다 */
const needTexture=(S,im)=>!!S&&(entering()||!live(S,im)),needCopy=im=>!copies.has(im)&&(waste.get(im)||0)<CFG.wasteMax;
/* 경로가 아니라 그림 객체로 본다: 저사양·휴대폰에서는 지역마다 새 객체가 된다 */
function want(paths){const S=three()?.commands;if(!S)return 0;let n=0;const fresh=[];
 for(const p of paths){const im=rowOf(p);if(!im||done.get(im)===visit||bad.has(im)||waiting.has(im)||im.naturalWidth*im.naturalHeight>=halfMin)continue;done.set(im,visit);
  if(!needTexture(S,im)&&!needCopy(im))continue;waiting.add(im);fresh.push(im);n++;}
 queue=[...fresh,...queue];/* 방금 가까워진 몹이 남은 이펙트보다 먼저 */stats.queued+=n;if(n)next();return n;}
/* 올리기를 기다리는 양의 상한. 불러오는 동안에는 올리지 않고 모아 두므로 바이트로 센다 */
const full=()=>entering()?ready.reduce((n,[im])=>n+im.naturalWidth*im.naturalHeight*8,0)>=CFG.holdBytes:ready.length>=CFG.readyMax;
function next(){const max=low()?CFG.parallelLow:CFG.parallel;while(on&&busy<max&&queue.length&&!full())decode(queue.shift());}
const flipped={imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'};/* WebGL 은 ImageBitmap 을 올릴 때 뒤집어 주지 않고, 우리 텍스처는 알파를 곱하지 않은 값을 받는다 */
async function decode(im){busy++;const g=gen,S=three()?.commands;let made=[];
 try{const jobs=[needTexture(S,im)&&flipped,(asking.has(im)||!entering()&&needCopy(im)&&!(holding.has(im)&&low()))&&{}];/* 불러오는 동안에는 텍스처부터. 캔버스용은 들어간 뒤 다음 차례에(되읽으려고 기다리는 그림은 바로) */
  if(jobs.some(Boolean)){const res=await fetch(im.currentSrc||im.src,{cache:'force-cache'});if(!res.ok)throw Error('HTTP '+res.status);const blob=await res.blob();
   const all=await Promise.allSettled(jobs.map(o=>o?createImageBitmap(blob,o):null));made=all.map(a=>a.value||null);
   const broken=all.find(a=>a.status==='rejected');if(broken)throw broken.reason;
   if(made.some(b=>b&&(b.width!==im.naturalWidth||b.height!==im.naturalHeight)))throw Error('크기가 다름');stats.decoded++;}
  if(g===gen&&on)ready.push([im,...made]);else{waiting.delete(im);shut(made);free(im);}}
 catch(e){shut(made);waiting.delete(im);asking.delete(im);bad.add(im);free(im);stats.failed++;lastError=String(e?.message||e).slice(0,160);}
 busy--;if(ready.length)pump();next();}
const shut=list=>{for(const b of list)G(()=>b?.close());};
let pumping=false,pumped=0;
function pump(){if(pumping)return;pumping=true;pumped=now();requestAnimationFrame(flush);}
/* 푼 그림 한 장을 올리고 들고 있는다 */
function land([im,tx,bm]){waiting.delete(im);
 try{if(tx&&upload(three(),im,tx))stats.uploaded++;else stats.skipped++;}catch(e){fail(e);}
 shut([tx]);if(bm&&!keep(im,bm))shut([bm]);if(copies.has(im))asking.delete(im);else if(asking.has(im)&&!bm&&!bad.has(im)){waiting.add(im);queue.unshift(im);}/* 텍스처만 풀던 사이에 물은 그림은 한 번 더 */
 if(holding.has(im)){slots=Math.min(CFG.holdMax,slots+1);free(im);}}
/* 한 장면에 쓰는 시간: 빠른 기기는 3ms, 장면이 느린 기기는 그 장면의 8%(많아야 14ms). 가림막 뒤에서는 14ms */
function flush(){pumping=false;if(entering()){freeAll();if(ready.length)pump();return;}const t=now(),max=covered()?CFG.coveredMs:Math.min(CFG.coveredMs,Math.max(CFG.frameMs,(t-pumped)*CFG.frameShare));
 do{const held=holding.size?ready.findIndex(it=>holding.has(it[0])):-1,it=ready.splice(Math.max(0,held),1)[0];if(!it)break;land(it);}while(now()-t<max);
 if(ready.length)pump();next();}
function reset(){gen++;queue=[];waiting.clear();asking.clear();freeAll();for(const [,...made] of ready.splice(0))shut(made);for(const im of [...copies.keys()])drop(im);}

// ---- 무엇을 미리 푸나 ----
const ORDER=['walk_side','walk_down','walk_up','atk_side','atk_down','atk_up','idle_side','hit_side'];
let spot='',kinds=new Set(),effects=[],wanted=[];
function mobPaths(){const L=G(()=>room.enemies,null),E=window.__STORYWORLD_MOB_DIR_ART_R1377__,max=low()?CFG.mobKindsLow:CFG.mobKinds;if(!Array.isArray(L)||!E?.entryOf||kinds.size>=max)return[];
 const near=[];for(const e of L){if(!e||!(e.hp>0))continue;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d<=CFG.mobRange)near.push([d,e]);}
 near.sort((a,b)=>a[0]-b[0]);const out=[];
 for(const [,e] of near){if(kinds.size>=max)break;const S=E.entryOf(e)?.sheets;if(!S||kinds.has(S))continue;kinds.add(S);for(const k of ORDER)if(S[k]?.path)out.push(S[k].path);}
 return out;}
/* 목록의 이펙트를 차례로 한 번씩 부른다. 이미 불러온 것은 세지 않는다 */
let asked=0;
function ask(){let left=low()?CFG.askPerTickLow:CFG.askPerTick;for(;asked<effects.length&&left>0;asked++){const p=effects[asked];if(G(()=>imageCache.has(p),true)||typeof addImage!=='function')continue;left--;stats.asked++;G(()=>addImage(p,'R1714 미리 풀기')?.promise?.catch?.(()=>{}));}}
/* 넉넉한 PC 에서는 목록의 이펙트를 지역이 바뀌어도 그림 기억에 남긴다 */
let pinned=false;
function pin(){const base=G(()=>releaseImageMemory,null);if(pinned||typeof base!=='function')return;pinned=true;
 const w=function(...a){const saved=[];if(on&&roomy())for(const p of effects){const r=G(()=>imageCache.get(p),null);if(r?.ready)saved.push([p,r]);}
  const out=base.apply(this,a);for(const [p,r] of saved)if(!imageCache.has(p)){imageCache.set(p,r);stats.kept++;}return out;};
 releaseImageMemory=Object.assign(w,base);}
/* 영웅의 목록 + R1397 이 그 영웅으로 배운 목록 */
const effectsOf=hero=>[...new Set([...FX.all,...(Object.hasOwn(FX,hero)?FX[hero]:[]),...G(()=>window.__STORYWORLD_DRAW_CACHE_R1397__.warmList(),[])])].map(p=>G(()=>window.__STORYWORLD_GEMINI_FX_R3272__.path(p),p));/* R3272 새로 그린 시트로 바뀐 것은 새 자리에서 */
let wasEntering=false;
function tick(){try{expire();if(!on||!G(()=>started,false))return;pin();
  if(entering()){freeAll();if(!wasEntering&&roomy()){visit++;want(effects);}wasEntering=true;return;}
  wasEntering=false;const hero=G(()=>player.hero,''),at=hero+'|'+G(()=>room.id,'');
  if(at!==spot){spot=at;visit++;asked=0;missed.clear();seeHalf();for(const im of queue.splice(0)){waiting.delete(im);free(im);}kinds=new Set();effects=effectsOf(hero);wanted=[...effects];}
  ask();const near=mobPaths();wanted=[...near,...wanted];want(wanted);/* 아직 안 불러온 그림은 다음 번에 다시 본다 */}catch(e){fail(e);}}
function set(v){on=!!v;G(()=>on?localStorage.removeItem(KEY):localStorage.setItem(KEY,'off'));if(!on)reset();else spot='';return on;}
const usable=able();if(usable){patchCanvas();watchScreen();setInterval(tick,CFG.tickMs);}
window.__STORYWORLD_DECODE_AHEAD_R1714__=Object.freeze({revision:REV,CFG,FX,want,tick,set,plan,ready:mayRead,read:readTo,prepare,active:()=>usable&&on,
 inspect:()=>({revision:REV,on,usable,...stats,queue:queue.length,busy,slots,copies:copies.size,copyBytes,lastError,gameplayChanged:false})});
})();
