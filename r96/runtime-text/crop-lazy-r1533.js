// R1533 — 지역에 들어갈 때 멈춤 줄이기: 그림 테두리 상자(본편 imageCrop)를 불러올 때가 아니라 쓸 때 잰다.
//  실측(2026-12-22, 사용자 PC RTX 4060 Ti): 지역 하나에 들어갈 때 그림 139~213장을 한꺼번에 재며(큰 그림을 줄여 그리느라 장당 약 13ms) 1.2~2.6초를 썼다.
//  그런데 그 상자를 실제로 읽은 그림은 874장 중 19장이었다(나머지는 시트 칸을 직접 쓴다).
//  · 불러올 때는 빈 상자를 주고, x·y·w·h 를 처음 읽는 순간 전과 같은 함수(R154 기억 포함)로 한 번 잰다 → 상자 값은 전과 같다.
//  · 다 투명하거나 재지 못한 그림은 전에 null 이었고, 쓰는 쪽은 모두 그림 전체 크기로 대신했다 → 같은 값(전체 크기)을 준다.
//  · 재기 전에 그림이 놓였으면(메모리 정리) 재지 않고 전체 크기를 준다. 그림·판정·저장은 그대로. storyworld.r1533.cropLazy = 'off' 로 끈다.
(()=>{'use strict';
if(window.__STORYWORLD_CROP_LAZY_R1533__)return;
let on=true;try{on=localStorage.getItem('storyworld.r1533.cropLazy')!=='off';}catch(_){}
let base=null;const stats={made:0,measured:0,full:0};
function lazyBox(self,im){const w=im.naturalWidth,h=im.naturalHeight;let v=null;
 const get=()=>{if(v)return v;const now=im.naturalWidth===w&&im.naturalHeight===h?base.call(self,im):null;if(now)stats.measured++;else stats.full++;return v=now||{x:0,y:0,w,h};};
 const box={};for(const k of ['x','y','w','h'])Object.defineProperty(box,k,{enumerable:true,configurable:true,get:()=>get()[k],set(n){get()[k]=n;}});stats.made++;return box;}
// R154(기억)보다 바깥에 걸려야 하므로, R154 가 아직 없으면 모든 스크립트를 읽은 뒤(DOMContentLoaded)에 건다. 그 전에 온 그림은 전처럼 바로 잰다.
function install(){if(base||typeof imageCrop!=='function')return;base=imageCrop;
imageCrop=function(im,...rest){if(!on||rest.length||!(im?.naturalWidth>0&&im.naturalHeight>0))return base.call(this,im,...rest);return lazyBox(this,im);};}
if(window.__STORYWORLD_PERF_R154__||typeof document==='undefined'||document.readyState!=='loading')install();else document.addEventListener('DOMContentLoaded',install,{once:true});
// ---- R3714: 싸움에서 처음 쓰는 순간에 재느라 멈칫하던 그림은 그 전에 잰다 ----
//  사몽 각성 이펙트 넷(켜는 장면에 함께 처음 나온다)과 지금 방에 산 적의 몸 그림(쓰러질 때 처음 쓴다, 큰 그림은 한 장 27ms).
//  큰 그림은 뒤에서 다 풀린 뒤에만(R1714) 한 번에 한 장씩 잰다. 값은 쓸 때 재는 것과 같다.
const AWAKEN=['barrier-sigil','cross-seal','burst-impact'].map(k=>'assets/vfx/generated/v300/'+k+'.webp').concat('assets/vfx/ultimate-crown.webp'),warmed=new WeakSet(),WARM_MS=200;
function warmOne(path){const row=path?readyImage(path):null,im=row?.image,box=row?.crop;if(!im||!box||warmed.has(box))return false;
 const A=window.__STORYWORLD_DECODE_AHEAD_R1714__;if(A?.ready&&!A.ready(im))return false;warmed.add(box);void box.x;stats.warmed=(stats.warmed||0)+1;return true;}
function warm(){try{if(!on||typeof readyImage!=='function'||typeof started!=='undefined'&&!started||typeof loading!=='undefined'&&loading)return;
 for(const p of AWAKEN)if(warmOne(p))return;
 const E=typeof room!=='undefined'&&room&&Array.isArray(room.enemies)?room.enemies:[];for(const e of E)if(e&&e.hp>0&&(warmOne(e.rc146BodySprite)||warmOne(e.path)))return;}catch(_){stats.warmFailed=(stats.warmFailed||0)+1;}}
if(on&&typeof setInterval==='function')setInterval(warm,WARM_MS);
window.__STORYWORLD_CROP_LAZY_R1533__=Object.freeze({revision:'R1533-crop-lazy-1',inspect:()=>({on,installed:!!base,stats:{...stats}}),get base(){return base;},set(v){on=!!v;}});
})();
