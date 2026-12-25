/* R106: 그림 텍스처 이펙트 공용 함수.
 * 날개·후광·스킬 연출이 단순 도형(원·삼각형·네모)으로 그려지던 것을, 코드로 만든 회색 그림 텍스처
 * (assets/r106/fx/*.webp, scripts/r106-fx-sprites.py)를 영웅 고유색+보조색으로 물들여 그립니다.
 * - 회색 밝기 → 어두운 주색 → 주색 → 보조색 → 흰색 순서로 물들입니다(R102 영웅색과 같은 규칙).
 * - 물들인 그림은 바뀌지 않는 캔버스(__storyworldStaticTint)라 three 렌더러가 텍스처로 한 번만 올립니다.
 * - 그림이 아직 준비되지 않았으면 false를 돌려주고, 부르는 쪽은 예전 도형으로 그립니다.
 * - 보이는 것만 바뀌며 피해·판정·저장은 그대로입니다. */
(()=>{'use strict';
if(window.__STORYWORLD_FX_SPRITES_R106__)return;
const BASE='assets/r106/fx/';
// name: [w,h,[pivotX,pivotY],frames]; bolt frames are rows, flame frames are columns.
const META=Object.freeze({"runecross":[512,512,[0.5,0.5],1],"iai-cut":[512,67,[0.5,0.5],1],"iai-x":[304,297,[0.5,0.5],1],"iai-star":[290,320,[0.5,0.5],1],"iai-hash":[320,293,[0.5,0.5],1],"iai-burst":[320,249,[0.5,0.5],1],"iai-sheath":[320,96,[0.5,0.5],1],"wingback":[384,298,[0.5,0.4],1],"wingfront":[384,278,[0.5,0.4],1],"wingside":[384,300,[0.18,0.3],1],"wingback-f":[384,295,[0.5,0.4],1],"wingfront-f":[384,299,[0.5,0.4],1],"wingside-f":[384,305,[0.18,0.3],1],"glow":[128,128,[0.5,0.5],1],"orb":[64,64,[0.5,0.5],1],"flare":[256,256,[0.5,0.5],1],"ring":[256,256,[0.5,0.5],1],"halo":[256,96,[0.5,0.5],1],"slashline":[512,96,[0.5,0.5],1],"spark":[128,32,[1,0.5],1],"line":[64,32,[0.5,0.5],1],"wing":[512,512,[0.1277,0.4046],1],"feather":[48,144,[0.5,0.95],1],"petal":[64,48,[0.5,0.5],1],"shard":[96,192,[0.5,0.62],1],"pillar":[128,512,[0.5,0.99],1],"cross":[256,384,[0.5,0.3385],1],"bolt":[512,288,[0,0.5],4],"smoke":[256,256,[0.5,0.5],1],"crack":[256,256,[0.5,0.5],1],"pixel":[48,48,[0.5,0.5],1],"blade":[256,72,[0.5,0.5],1],"flame":[768,288,[0.5,0.97],4],"spike":[64,192,[0.5,0.99],1],"slash":[512,288,[0.5,1.0417],1],"slashwide":[512,288,[0.5,1.0417],1],"rune":[512,512,[0.5,0.5],1],"clock":[512,512,[0.5,0.5],1],"circuit":[512,512,[0.5,0.5],1]});
const ROWS=new Set(['bolt']);
const NAMES=Object.freeze(Object.keys(META));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const WHITE=[255,255,255];
const stats={builds:0,draws:0,misses:0,deferred:0,warmed:0,evicted:0,errors:0,budgetSkips:0,frameMax:0};let lastError=null;
/* R180: 한 화면(프레임)에 그리는 조각 수 상한. 큰 싸움에서 영웅 공격 무늬·피격 불꽃이 프레임당 300~430조각(조각마다 GPU 그리기 1번)까지
   쌓여 사몽 전투가 끊기던 것을 줄인다. 상한을 넘으면 옅은 조각(투명도 .55 미만)부터 건너뛰고, 1.7배를 넘으면 영웅 위에 덧그리는 것 말고는 건너뛴다.
   storyworld…r106.fxbudget 에 숫자(0=끔)를 넣어 바꿀 수 있다. */
let FB=150;try{const v=localStorage.getItem((window.__STORYWORLD_TEST_STORAGE_B1__?.prefix||'storyworld.hospital-three-pc.maze.v11:')+'r106.fxbudget');if(v!==null&&Number.isFinite(+v))FB=+v;}catch(_){}
let frameDraws=0,crowd=0,crowdAt=0,addArea=0;(function mark(t){try{if(frameDraws>stats.frameMax)stats.frameMax=frameDraws;frameDraws=0;addArea=0;/* R181: 적이 25마리를 넘는 큰 싸움에서는 상한을 ×.73 */if(!(t-crowdAt<500)){crowdAt=t||0;crowd=(typeof room!=='undefined'&&room?.enemies)?room.enemies.reduce((n,e)=>n+(e&&e.hp>0?1:0),0):0;}requestAnimationFrame(mark);}catch(_){try{requestAnimationFrame(mark);}catch(__){}}})(0);
function fail(e){stats.errors++;lastError=String(e?.message||e);}
const KEY=(window.__STORYWORLD_TEST_STORAGE_B1__?.prefix||'storyworld.hospital-three-pc.maze.v11:')+'r106.fxsprites';
let enabled=true;try{const v=localStorage.getItem(KEY);if(v==='0')enabled=false;}catch(_){}
function setEnabled(on){enabled=!!on;try{localStorage.setItem(KEY,enabled?'1':'0');}catch(_){}return enabled;}
const lowFx=()=>!!(typeof settings!=='undefined'&&settings?.lowFx);
const dens=()=>{let v=1;try{v=+window.__STORYWORLD_PERF7_R1043__?.scale?.();}catch(_){v=1;}return Number.isFinite(v)&&v>0?Math.min(2,v):1;};/* R1201: 성능 단계 효과 밀도(5단계·자동 = 1) */

// ---- palettes -----------------------------------------------------------------------
const luts=new Map();
function lut(F){const key=F.a.join()+'|'+F.b.join();let L=luts.get(key);if(L)return L;L=new Uint8ClampedArray(768);
 const stops=[[0,F.a.map(v=>v*.1)],[.3,F.a.map(v=>v*.5)],[.55,F.a],[.76,mix(F.a,F.b,.6)],[.9,F.b],[1,WHITE]];
 for(let i=0;i<256;i++){const l=i/255;let j=1;while(j<stops.length-1&&l>stops[j][0])j++;const[a0,c0]=stops[j-1],[a1,c1]=stops[j],c=mix(c0,c1,clamp((l-a0)/Math.max(1e-6,a1-a0),0,1));L[i*3]=c[0];L[i*3+1]=c[1];L[i*3+2]=c[2];}
 if(luts.size>48)luts.delete(luts.keys().next().value);luts.set(key,L);return L;}
const pals=new Map();
// One colour → that colour with a paler partner; [r,g,b] arrays or {a,b} pairs pass through.
function pal(a,b=null){if(a&&a.a&&a.b)return a;const A=(a||WHITE).map(v=>Math.round(v)),B=(b||mix(A,WHITE,.55)).map(v=>Math.round(v)),k=A.join()+'|'+B.join();let p=pals.get(k);if(!p){p=Object.freeze({a:Object.freeze(A),b:Object.freeze(B)});if(pals.size>96)pals.delete(pals.keys().next().value);pals.set(k,p);}return p;}
const parsed=new Map();
// 'rgba(r,g,b,a)' → {c:[r,g,b],a}; anything else → null
function parseColour(s){if(typeof s!=='string')return null;let v=parsed.get(s);if(v!==undefined)return v;const m=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(s);v=m?{c:[+m[1],+m[2],+m[3]],a:m[4]===undefined?1:+m[4]}:null;if(parsed.size>512)parsed.clear();parsed.set(s,v);return v;}

// ---- tinted copies ---------------------------------------------------------------------
const tints=new Map(),MAXT=220;let tintsPx=0;
const AHEAD=()=>window.__STORYWORLD_DECODE_AHEAD_R1714__,canRead=im=>{const A=AHEAD();return !A?.ready||A.ready(im);},readTo=(g,...a)=>{const A=AHEAD();if(A?.read)A.read(g,...a);else g.drawImage(...a);};/* R1718: 아직 안 풀린 그림은 뒤에서 풀릴 때까지 '아직 모름'으로 지나간다 */
const capR980=()=>{try{return window.__STORYWORLD_MOBILE_MEMORY_R980__?.px('r106-tint',Infinity)??Infinity;}catch(_){return Infinity;}};let budgetAt=null,budget=0;
// R107: painted wing views (ChatGPT sheet, keyed) live under assets/r107/fx.
const R107=new Set(["wingback", "wingfront", "wingside", "wingback-f", "wingfront-f", "wingside-f", "iai-cut", "iai-x", "iai-star", "iai-hash", "iai-burst", "iai-sheath"]);
function source(name){const path=(R107.has(name)?'assets/r107/fx/':BASE)+name+'.webp';if(typeof readyImage!=='function')return null;const row=readyImage(path);if(row?.image)return row.image;
 try{if(typeof imageCache!=='undefined'&&!imageCache.has(path)&&typeof addImage==='function')addImage(path,'R106 effect texture');}catch(e){fail(e);}return null;}
function build(name,F,im){const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!(w>0&&h>0))return null;
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d',{willReadFrequently:true});if(!g)return null;g.drawImage(im,0,0);
 const d=g.getImageData(0,0,w,h),px=d.data,L=lut(F);for(let i=0;i<px.length;i+=4){if(px[i+3]===0)continue;const j=px[i]*3;px[i]=L[j];px[i+1]=L[j+1];px[i+2]=L[j+2];}g.putImageData(d,0,0);
 cv.naturalWidth=w;cv.naturalHeight=h;try{Object.defineProperty(cv,'__storyworldStaticTint',{value:Object.freeze({path:'r106fx:'+name+':'+F.a.join('.')+':'+F.b.join('.'),immutable:true,r106:true})});}catch(_){}
 stats.builds++;return cv;}
function tinted(name,F,force=false){const k=name+'#'+F.a.join()+'|'+F.b.join();let c=tints.get(k);if(c){if(tints.size>MAXT/2||capR980()<Infinity){tints.delete(k);tints.set(k,c);}return c;}
 if(!META[name])return null;const im=source(name);if(!im)return null;
 if(!force&&!canRead(im)){stats.deferred++;return null;}const now=typeof time==='number'?time:0;if(budgetAt!==now){budgetAt=now;budget=lowFx()?1:3;}if(!force&&budget<=0){stats.deferred++;return null;}budget--;
 try{c=build(name,F,im);}catch(e){fail(e);c=null;}if(!c)return null;
 tints.set(k,c);tintsPx+=(c.width|0)*(c.height|0);const cap=capR980();/* R980: 모바일 픽셀 상한 */
 while(tints.size>MAXT||(tints.size>1&&tintsPx>cap)){const ok=tints.keys().next().value,oc=tints.get(ok);tintsPx-=(oc.width|0)*(oc.height|0);tints.delete(ok);stats.evicted++;}return c;}
const ready=(name,F)=>!!tints.get(name+'#'+F.a.join()+'|'+F.b.join());

// R106 (사용자 요청 "플레이어 모습이 이펙트에 너무 가리지 않도록"): 그림이 영웅 몸통 상자를 덮는 비율만큼
// 투명하게 그린다. 몸통을 다 덮는 큰 빛은 최대 62%까지 옅어지고, 작은 불꽃·몸 밖 그림은 그대로다.
const hero={t:-1,x0:0,x1:0,y0:0,y1:0,area:1};let veilOn=true;
function heroBox(){const t=typeof time==='number'?time:0;if(hero.t===t)return hero.area>1;hero.t=t;hero.area=1;
 try{if(typeof player==='undefined'||!player||player.visible===false||typeof project!=='function')return false;const q=project(player.x,player.y),H=typeof actorHeight==='function'?actorHeight():64;
  hero.x0=q.x-H*.3;hero.x1=q.x+H*.3;hero.y0=q.y-H*.95;hero.y1=q.y-H*.05;hero.area=(hero.x1-hero.x0)*(hero.y1-hero.y0);}catch(e){return false;}return hero.area>1;}
function heroVeil(x,y,w,h,piv,o){if(!veilOn||!heroBox())return 1;
 const sq=o.squash||1,aw=Math.abs(w),ah=Math.abs(h*sq),ext=o.angle?Math.max(aw,ah):0,bw=ext||aw,bh=ext||ah,
  cx=x+(o.angle?0:(.5-piv[0])*w),cy=y+(o.angle?0:(.5-piv[1])*h*sq),
  ix=Math.max(0,Math.min(cx+bw/2,hero.x1)-Math.max(cx-bw/2,hero.x0)),iy=Math.max(0,Math.min(cy+bh/2,hero.y1)-Math.max(cy-bh/2,hero.y0)),
  f=ix*iy/hero.area;if(!(f>.04))return 1;stats.veiled=(stats.veiled||0)+1;
 return 1-Math.min(.62,f*((o.blend||'lighter')==='lighter'?.7:.55));}
// ---- drawing ------------------------------------------------------------------------------
// Draws sprite `name` with its pivot at (x,y), size w×h px. o: angle (after squash), squash
// (y scale applied before the rotation, for ground-plane art), flip, alpha, blend, frame, pivot.
/* R1051(사용자 2026-11-15 "영웅들 날개 달리는거 … 없애고 그냥 위에 천사링만"): 영웅 날개 그림(wing·wingback·wingfront·wingside·접힌 -f)은 그리지 않는다. 후광(halo)·깃털은 그대로.
   그림이 받아져 있으면 '처리함'(true), 아니면 전처럼 false — 날개 그림은 이제 미리 받지도 않는다(warm 에서 뺌). */
const HERO_WINGS=false,isWing=n=>typeof n==='string'&&n.startsWith('wing');
const FILT=[];const UPRIGHT=new Set(['cross','runecross']);
function draw(name,F,x,y,w,h,o={}){if(!enabled||typeof ctx==='undefined'||!ctx)return false;
 if(!(Number.isFinite(x)&&Number.isFinite(y)&&Number.isFinite(w)&&Number.isFinite(h))||Math.abs(w)<.5||Math.abs(h)<.5)return true;
 const alpha=o.alpha??1;if(!(alpha>.004))return true;
 /* R269: 다른 오버레이가 특정 그림을 빼도록(미카엘라 스킬의 조잡한 'wing' 등) — 거르개가 false 면 그리지 않는다 */
 if(FILT.length)for(const f of FILT){try{if(f(name,o)===false){stats.filtered=(stats.filtered||0)+1;return true;}}catch(_){}}
 if(FB>0&&!o.overHero){const fb=Math.round((crowd>25?Math.round(FB*.73):FB)*dens());if(frameDraws>=fb&&(alpha<.55||frameDraws>=fb*1.7)){stats.budgetSkips++;return true;}}
 const m=META[name];if(!m)return false;
 if(!HERO_WINGS&&isWing(name)){let have=false;try{have=!!(typeof readyImage==='function'&&readyImage((R107.has(name)?'assets/r107/fx/':BASE)+name+'.webp')?.image);}catch(_){}if(have)stats.wingsOff=(stats.wingsOff||0)+1;return have;}
 const P=pal(F),c=tinted(name,P);if(!c){stats.misses++;return false;}
 const n=m[3],fr=n>1?((Math.floor(o.frame||0)%n)+n)%n:0,rows=ROWS.has(name),fw=rows?c.width:c.width/n,fh=rows?c.height/n:c.height,sx=rows?0:fr*fw,sy=rows?fr*fh:0,piv=o.pivot||m[2];
 const veil=o.overHero?1:heroVeil(x,y,w,h,piv,o);
 ctx.save();try{ctx.translate(x,y);if(o.squash&&o.squash!==1)ctx.scale(1,o.squash);if(o.angle){if(UPRIGHT.has(name)){/* R425: 십자가는 늘 정방향(위 짧고 아래 긴) — 사용자 2026-11-08 "절대로 역이 되면 안 됨". 평면 회전 대신 세로축 회전(가로 폭만 cos) */const k=Math.cos(o.angle);ctx.scale((k<0?-1:1)*Math.max(.18,Math.abs(k)),1);stats.upright=(stats.upright||0)+1;}else ctx.rotate(o.angle);}if(o.flip)ctx.scale(-1,1);
  /* R181: 큰 덧셈(lighter) 조각이 겹치면 흰색으로 타 버려 영웅이 안 보이던 것(환도·서하 고유기술 등) — 영웅 키 1.3배보다 큰 덧셈 조각만 넓이에 반비례해 옅게(최대 ×.35) */
  let tame=1;/* R1192: 보스 이펙트(운석·재해·장판)는 영웅 스킬 흰빛 막기용 옅게 빼기에서 뺀다(o.noTame, R1192 오버레이가 넣음) — 넓이 합에도 안 더한다 */if(!o.noTame&&(!o.blend||o.blend==='lighter')){const hh=(typeof actorHeight==='function'?actorHeight():60)*1.3,ar=Math.abs(w*h)/(hh*hh);if(ar>1){tame=Math.max(.35,1/ar);stats.tamedBig=(stats.tamedBig||0)+1;}
   /* 좁은 기둥 여러 개가 나란히 겹쳐 하얗게 되는 것(미카엘라 고유기술 빛기둥 등): 한 프레임 덧셈 넓이 합이 영웅 넓이의 3배를 넘으면 넘친 만큼 옅게 */
   if(ar>.12){addArea+=ar;if(addArea>3){tame*=Math.max(.35,3/addArea);stats.tamedSum=(stats.tamedSum||0)+1;}}}
  ctx.globalAlpha*=clamp(alpha*veil*tame,0,1);ctx.globalCompositeOperation=o.blend||'lighter';ctx.drawImage(c,sx,sy,fw,fh,-piv[0]*w,-piv[1]*h,w,h);}
 catch(e){fail(e);}finally{ctx.restore();}stats.draws++;frameDraws++;return true;}
// A sprite laid along a segment: its x axis from (x0,y0) to (x1,y1), `thick` px across.
// 'line' has its ends at 25%/75% of the width; other strips span the full width.
function along(name,F,x0,y0,x1,y1,thick,o={}){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);if(!(L>=.5))return true;const a=Math.atan2(dy,dx);
 if(name==='line')return draw(name,F,(x0+x1)/2,(y0+y1)/2,L*2,thick*2,{...o,angle:a,pivot:[.5,.5]});
 return draw(name,F,x0,y0,L,thick,{...o,angle:a,pivot:[0,.5]});}
// Glowing polyline built from 'line' segments.
function poly(F,pts,thick,o={}){if(!Array.isArray(pts)||pts.length<2)return true;if(!tinted('line',pal(F)))return false;for(let i=1;i<pts.length;i++)along('line',F,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],thick,o);return true;}

// ---- warm-up: tinted copies for a palette are made a few per frame ahead of use ---------------
const queue=[];
function warm(F,names=NAMES){const P=pal(F);for(const n of names)if(META[n]&&(HERO_WINGS||!isWing(n))&&!ready(n,P)&&!queue.some(q=>q[0]===n&&q[1]===P))queue.push([n,P]);}
function pump(){let n=lowFx()?1:2;while(queue.length&&n>0){const[name,P]=queue[0];if(ready(name,P)){queue.shift();continue;}const im=source(name);if(!im){queue.push(queue.shift());n--;continue;}
  if(tinted(name,P,true)){stats.warmed++;queue.shift();}else queue.push(queue.shift());n--;}}
if(typeof tick==='function'){const tickBase=tick;tick=function(dt){const r=tickBase.call(this,dt);try{if(enabled&&queue.length&&!(typeof loading!=='undefined'&&loading))pump();}catch(e){fail(e);}return r;};}

window.__STORYWORLD_FX_SPRITES_R106__=Object.freeze({heroWings:HERO_WINGS,addFilter:f=>{if(typeof f==='function'&&!FILT.includes(f))FILT.push(f);return FILT.length;},revision:'R106-fx-sprites-1',base:BASE,names:NAMES,meta:META,on:()=>enabled,setEnabled,pal,parseColour,draw,along,poly,warm,ready:(n,F)=>ready(n,pal(F)),setHeroVeil:on=>(veilOn=!!on),
 inspect:()=>({revision:'R106-fx-sprites-1',enabled,tints:tints.size,queue:queue.length,...stats,lastError,presentationOnly:true,gameplayChanged:false,savesTouched:false})});
})();
