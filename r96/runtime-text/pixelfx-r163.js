// R163 — pixelfx(patch-gg/pixelfx, MIT) 이펙트 시트 재생기(사용자 2026-10-31 "불·폭발·…·아이템 획득·화면 전환 등 20가지 … 이것도 개선 활용").
//  scripts/r163-pixelfx-sheets.py 가 pixelfx 의 render.mjs --sheet 로 뽑아 assets/r163/pixelfx/<이름>.webp + index.json(출처 커밋·효과 id·팔레트·
//  칸 크기·기준점·sha256)으로 둔 시트를, 지정한 바닥 자리(기준점 = 효과의 바닥 중심)에 15장/초로 한 번(또는 반복) 재생한다.
//  쓰는 곳(각 파일에서 window.__STORYWORLD_PIXELFX_R163__.play 를 부른다):
//   · 사몽 보스 촉수 패턴 → 핏빛 촉수(tendrils-blood), 운석 패턴 → 운석 낙하·폭발(meteor), 분신 돌진 끝 → 핏빛 어둠 폭발(samong-play-r162)
//   · B 광장 중간보스 등장 → 핏빛 손(hands-blood)(samong-r103) · 단서조각 줍기 → 반짝 모임(collect-burst)
//   · 기본공격 5연타 폭발 → 치명타(crit-hit)(combat-r160) · 정화의 코어 → 청록 빛구슬(core-orb-teal, 반복), 코어 피격 → 번쩍(hit-flash)
//  그림이 아직 안 받아졌으면 조용히 건너뛰고(각 호출 쪽의 원래 그림이 남는다), 판정·피해·저장은 건드리지 않는다. storyworld.r163.pixelfx {on:false} 로 끈다.
(()=>{'use strict';
if(window.__STORYWORLD_PIXELFX_R163__)return;
const REV='R163-pixelfx-1',KEY='storyworld.r163.pixelfx',DIR='assets/r163/pixelfx/',MAX=64;
let prefs={on:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const stats={plays:0,drawn:0,skipped:0,errors:0,loaded:0};let lastError=null,meta=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const T=()=>typeof time==='number'?time:0;
const H=()=>typeof actorHeight==='function'?actorHeight():60;
fetch(DIR+'index.json').then(r=>r.ok?r.json():null).then(j=>{meta=j?.effects||null;}).catch(fail);
const asked=new Map();
function image(name){const p=DIR+(meta?.[name]?.file||name+'.webp');try{const row=typeof readyImage==='function'?readyImage(p):null;if(row?.image){if(!asked.get(p+':ok')){asked.set(p+':ok',1);stats.loaded++;}return row.image;}const t=Date.now();if(t-(asked.get(p)||0)>1500){asked.set(p,t);if(typeof ensureImages==='function')Promise.resolve(ensureImages([p])).catch(()=>{});}}catch(e){fail(e);}return null;}
function warm(names){for(const n of names)image(n);}
const list=[],SENT={type:'r163-pixelfx',x:0,y:0,age:0,life:Infinity,r163Sentinel:true};
// R175: tint {a,b} — 회색으로 뽑은 시트를 그 몹의 고유색(a)·보조색/발광색(b)으로 물들인다(R106 스프라이트와 같은 밝기 → 어두운 주색 → 주색 → 보조색 → 흰색).
//  물들인 시트는 바뀌지 않는 캔버스(__storyworldStaticTint)라 three 렌더러가 한 번만 올린다. 색은 16 단위로 묶어 캐시(최대 40장).
const tinted=new Map();
// R980: 모바일은 픽셀 상한(__STORYWORLD_MOBILE_MEMORY_R980__.px)까지만 둔다 — 쓰면 맨 뒤로(LRU), 넘치면 오래된 것부터 버린다. 데스크톱은 40장 그대로.
let tintedPx=0;const sheetPx=c=>c&&typeof c.getContext==='function'?(c.width|0)*(c.height|0):0;
/* R1177c: 캐시 열쇠에 그 칸의 시트 파일도 넣는다 — 덧씌우기(R976·R1177)가 같은 이름 칸을 칠한 시트로 바꿔 끼운 뒤에도 본편에서 만든 물들인 도트 시트를 다시 내던 문제 */
/* R1558: tint.veil(0~1) — 어두운 색으로 물들이면 결이 뭉개져 새까만 덩어리가 되므로, 원본의 밝은 결일수록 그만큼 비치게 한다(테두리는 그대로). 없으면 예전과 같다 */
function tintedSheet(name,im,t){const V=t.veil>0?Math.min(1,t.veil):0;const q=c=>(c||[0,0,0]).map(v=>Math.max(0,Math.min(255,Math.round(v/16)*16))),A=q(t.a),B=q(t.b),key=name+'|'+(meta?.[name]?.file||'')+'|'+A+'|'+B+(V?'|v'+V:'');let c=tinted.get(key);if(c){tinted.delete(key);tinted.set(key,c);return c;}
 try{const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,w,h),px=d.data,D=A.map(v=>v*.35);
  for(let i=0;i<px.length;i+=4){if(!px[i+3])continue;const l=(px[i]*.3+px[i+1]*.59+px[i+2]*.11)/255;let r,gg,b;
   if(l<.5){const k=l/.5;r=D[0]+(A[0]-D[0])*k;gg=D[1]+(A[1]-D[1])*k;b=D[2]+(A[2]-D[2])*k;}else if(l<.85){const k=(l-.5)/.35;r=A[0]+(B[0]-A[0])*k;gg=A[1]+(B[1]-A[1])*k;b=A[2]+(B[2]-A[2])*k;}else{const k=(l-.85)/.15;r=B[0]+(255-B[0])*k*.6;gg=B[1]+(255-B[1])*k*.6;b=B[2]+(255-B[2])*k*.6;}
   px[i]=r;px[i+1]=gg;px[i+2]=b;if(V)px[i+3]*=1-V*Math.max(0,Math.min(1,(l-.17)/.28));}
  g.putImageData(d,0,0);c.__storyworldStaticTint=true;}catch(e){fail(e);c=im;}// 못 물들이면(오염된 캔버스 등) 원본을 캐시해 매 프레임 다시 시도하지 않는다
 tinted.set(key,c);tintedPx+=sheetPx(c);let cap=Infinity;try{cap=window.__STORYWORLD_MOBILE_MEMORY_R980__?.px('r163-tint',Infinity)??Infinity;}catch(_){}
 while(tinted.size>40||(tinted.size>1&&tintedPx>cap)){const k=tinted.keys().next().value;tintedPx-=sheetPx(tinted.get(k));tinted.delete(k);stats.tintEvicted=(stats.tintEvicted||0)+1;}stats.tinted=(stats.tinted||0)+1;return c;}
// play(이름, 바닥 x, y, {h: 화면에서의 키(px, 기본 영웅 키 배수 k), k, delay(초), rate(재생 속도), alpha, flip, loop, key(같은 key 는 하나만), z(띄움 px), until(이 시각에 지움), fade(until 전 이 초 동안 옅어짐, R440)})
// R440: 반복(loop) 시트를 until 없이 부르면 지역을 나갈 때까지 바닥에 남는다(피의 육망성 소환 균열 문 = 사용자 '빨간 원 계속 남음'). 반복 시트에는 until 을 꼭 준다.
function play(name,x,y,o={}){{const R=window.__STORYWORLD_SAMONG_PIXEL_ART_R1177__;if(R&&typeof R.route==='function'){try{const r=R.route(name,x,y,o);if(r&&typeof r.name==='string'){name=r.name;o=r.o||o;}}catch(_){}}}/* R1177c: 사몽 에피소드 칸 길 바꾸기(기억 조각 탑 무너짐·Dots 칸은 Dots 색 그대로) */
 if(!prefs.on||!meta?.[name]||!Number.isFinite(x+y))return null;image(name);
 if(o.key){const old=list.find(e=>e.key===o.key);if(old){old.x=x;old.y=y;if(o.until)old.until=o.until;return old;}}
 if(list.length>=MAX)list.shift();const e={name,x,y,t0:T()+(o.delay||0),rate:o.rate||1,k:o.k||1,h:o.h||0,alpha:o.alpha??1,flip:!!o.flip,loop:o.loop??!!meta[name].loop,key:o.key||null,z:o.z||0,until:o.until||0,fade:o.fade||0,tint:o.tint||null,painter:o.painter||null/* R2414: 재생은 여기 남기고 그림은 그 이름의 층이 그린다 */,r720Hero:window.__STORYWORLD_ACTING_ALLY_R720__||undefined};list.push(e);stats.plays++;arm();return e;}
// R177: 화면 자리에 진행도(0~1)로 한 칸을 바로 그린다 — 이미 진행도를 가진 기존 연출(영웅 스킬 무늬)을 프레임 애니메이션으로 바꿀 때. 그림이 아직 없으면 false.
function frameAt(name,u,x,y,o={}){const m=meta?.[name];if(!m||!prefs.on||typeof ctx==='undefined'||!ctx)return false;const raw=image(name);if(!raw)return false;
 const n=m.frames,fr=Math.max(0,Math.min(n-1,Math.floor(u*n)));const im=o.tint?tintedSheet(name,raw,o.tint):raw;const[fw,fh]=m.frame,[px,py]=m.pivot,s=(o.h||H()*1.9)/fh,sx=(fr%m.columns)*fw,sy=Math.floor(fr/m.columns)*fh;
 ctx.save();try{ctx.globalAlpha*=o.alpha??1;ctx.translate(x,y);ctx.scale(o.flip?-s:s,s);ctx.drawImage(im,sx,sy,fw,fh,-px,-py,fw,fh);stats.frameAt=(stats.frameAt||0)+1;}catch(err){fail(err);return false;}finally{ctx.restore();}return true;}
function stop(key){for(let i=list.length-1;i>=0;i--)if(list[i].key===key)list.splice(i,1);}
function arm(){try{if(typeof effects!=='undefined'&&Array.isArray(effects)&&!effects.includes(SENT)){SENT.age=0;effects.push(SENT);}}catch(_){}}
function drawAll(){if(typeof ctx==='undefined'||!ctx||typeof project!=='function')return;const t=T();
 for(const e of list){const m=meta?.[e.name];if(!m||e.painter)continue;const age=(t-e.t0)*e.rate;if(age<0)continue;const n=m.frames;let fr=Math.floor(age*m.fps);if(e.loop)fr%=n;else if(fr>=n)continue;
  const raw=image(e.name);if(!raw){stats.skipped++;continue;}const im=e.tint?tintedSheet(e.name,raw,e.tint):raw;const[fw,fh]=m.frame,[px,py]=m.pivot,want=e.h||H()*e.k*1.9,s=want/fh,q=project(e.x,e.y),sx=(fr%m.columns)*fw,sy=Math.floor(fr/m.columns)*fh;
  ctx.save();try{const run=()=>{ctx.globalAlpha*=e.alpha*(e.fade>0&&e.until?Math.max(0,Math.min(1,(e.until-t)/e.fade)):1);ctx.translate(q.x,q.y-e.z);ctx.scale(e.flip?-s:s,s);ctx.drawImage(im,sx,sy,fw,fh,-px,-py,fw,fh);};
   if(typeof ctx.scope==='function')ctx.scope({id:'r163:'+e.name+':'+e.t0,kind:'effect',x:e.x,y:e.y,r163:true,r720Hero:e.r720Hero},run);else run();stats.drawn++;}catch(err){fail(err);}finally{ctx.restore();}}}
try{
 if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(e,...a){if(e&&e.type==='r163-pixelfx'){try{drawAll();}catch(err){fail(err);}return;}return base.apply(this,[e,...a]);};}
 if(typeof tick==='function'){const base=tick;tick=function(...a){const r=base.apply(this,a);try{const t=T();for(let i=list.length-1;i>=0;i--){const e=list[i],m=meta?.[e.name];if(!m){list.splice(i,1);continue;}
    if(e.until&&t>e.until){list.splice(i,1);continue;}if(!e.loop&&(t-e.t0)*e.rate*m.fps>=m.frames)list.splice(i,1);}
   if(list.length)arm();else if(typeof effects!=='undefined'){const i=effects.indexOf(SENT);if(i>=0)effects.splice(i,1);}}catch(e){fail(e);}return r;};}
 if(typeof enterRegion==='function'){const base=enterRegion;enterRegion=async function(...a){const r=await base.apply(this,a);list.length=0;return r;};}
}catch(e){fail(e);}
function set(p){prefs={...prefs,...p};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}}
window.__STORYWORLD_PIXELFX_R163__=Object.freeze({revision:REV,dir:DIR,set,play,frameAt,stop,/* R3297: 지금 재생 중인 것을 적어 두고(mark), 나중에 그 뒤에 생긴 것만 지운다(dropSince) */mark:()=>new Set(list),dropSince:m=>{for(let i=list.length-1;i>=0;i--)if(!m.has(list[i]))list.splice(i,1);if(!list.length&&typeof effects!=='undefined'){const i=effects.indexOf(SENT);if(i>=0)effects.splice(i,1);}},warm,ready:()=>!!meta,has:n=>!!meta?.[n],meta:()=>meta,
 inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},active:list.map(e=>e.name),ready:!!meta,lastError})});
})();
