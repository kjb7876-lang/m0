// R2406 영웅 확률 패시브의 붓 테두리 (사용자 2026-12-25 12:52Z "모든 스킬및 공격이펙트도 전수조사해서 고품질로")
//  라우렌(R946)·서하(R949)·미카엘라(R948)의 확률 패시브는 전용 시트가 있어도 바닥 고리, 하트 테두리, 톱니, 끌려온 돌, 지나간 자국은 코드로 그은 선과 단색 도형이었다.
//  · 그 자리를 qa/r2400/art/halos.py 가 그린 시트로 바꾼다(외부 그림 없음). 줄마다 한 가지, 8칸 = 온전함 → 찢겨 흩어짐.
//  · 자리·크기·나오는 때는 부르는 쪽이 정한 그대로. 여기서는 그림만 그린다. 판정·피해·소리와 무관.
//  시트를 못 받으면 false 를 돌려주고, 부르는 쪽이 예전 코드 그림을 그린다.
//  끄기: localStorage['storyworld.r2406.halo']='{"on":false}'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_HALO_R2406__)return;
const REV='R2406-hero-halo-1',KEY='storyworld.r2406.halo',W=256,H=152,N=8,CAP=.66,DIR='assets/r2406/',fin=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* k = 부르는 쪽 반지름 1 에 해당하는 칸 너비(고리는 칸 안에서 반지름 .84×.46 칸) */
const T=Object.freeze({lauren:['lauren',0,1/(.84*.46)],rock:['lauren',1,1],scar:['lauren',2,1],seoha:['seoha',0,1/(.84*.46)],gold:['seoha',1,1/(.84*.46)],rose:['michaela',0,1/(.85*.46)],heart:['michaela',1,.5/(.86*.46)],gem:['michaela',2,1],aim:['gunner',0,1/(.84*.92)],aim2:['gunner',1,1/(.84*.92)],ember:['hunter',0,1],scorch:['hunter',1,1/(.84*.46)],gear:['seoha-gears',0,5.4]});
const SOLID=new Set(['rock','gem']);/* 단단한 물건은 여기서 누르지 않는다: 투명도 규칙(R1369·R1475)이 뒤에서 한 번만 누른다 */
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'{}').on===false)on=false;}catch(_){}
const stats={drawn:0,missing:0},asked=new Map();
function image(f){const p=DIR+f+'.webp',r=typeof readyImage==='function'?readyImage(p):null;if(r?.image)return r.image;const t=Date.now();if(t-(asked.get(p)||0)>1500){asked.set(p,t);if(typeof ensureImages==='function')Promise.resolve(ensureImages([p])).catch(()=>{});}return null;}
/* 한 칸: 가운데 (x,y), 화면 너비 w */
function cell(kind,i,x,y,w,alpha,o){const t=on&&T[kind],im=t&&image(t[0]);if(!im){if(t)stats.missing++;return false;}if(!(w>0)||!(alpha>.01)||!fin(x+y+w))return true;
 const h=o?.tall||w*H/W;ctx.save();try{ctx.globalCompositeOperation='source-over';ctx.globalAlpha*=Math.min(SOLID.has(kind)?1:CAP,alpha);ctx.translate(x,y);if(o?.ang)ctx.rotate(o.ang);ctx.drawImage(im,(((Math.floor(i)%N)+N)%N)*W,t[1]*H,W,H,-w/2,-h/2,w,h);stats.drawn++;}finally{ctx.restore();}return true;}
/* 고리·하트 테두리: 남은 투명도 a(1 → 0)가 곧 찢긴 정도 */
const draw=(kind,x,y,R,a)=>cell(kind,fin(a)?clamp(Math.floor((1-a)*N),0,N-1):0,x,y,R*(T[kind]?.[2]||1),a);
/* 두 점을 잇는 자국 */
const streak=(kind,x0,y0,x1,y1,tall,a)=>{const L=Math.hypot(x1-x0,y1-y0);return L>1?cell(kind,clamp(Math.floor((1-a)*N),0,N-1),(x0+x1)/2,(y0+y1)/2,L,a,{tall,ang:Math.atan2(y1-y0,x1-x0)}):cell(kind,0,x0,y0,0,0);};
/* R2410 땅에 깔리는 표식: 몸 뒤에 그린다(투사체 + groundAligned = 몸 위 자동 옅게가 아니라 늘 몸 뒤) */
const GROUND=Object.freeze({id:'r2410:ground',kind:'projectile',groundAligned:true}),under=f=>typeof ctx.scope==='function'?ctx.scope(GROUND,f):f();
/* 기억사수 폭격 조준: k = 0(던진 순간) → 1(떨어짐), Wd = 맞는 범위의 화면 너비 */
const aim=(x,y,Wd,k)=>{if(!on||!image('gunner'))return false;const i=clamp(Math.floor(clamp(fin(k)?k:0,0,1)*16),0,15);return under(()=>cell(i<8?'aim':'aim2',i%8,x,y,Wd*T.aim[2],.62));};
/* 헌터 분대: 두 점을 잇는 불씨 금, 분신 발밑의 그을음(되풀이) */
const ember=(x0,y0,x1,y1,tall,a,t)=>{const L=Math.hypot(x1-x0,y1-y0);if(!on||!image('hunter'))return false;if(!(L>1)||!(tall>0))return true;const back=x1<x0;return under(()=>cell('ember',t*9,(x0+x1)/2,(y0+y1)/2,L,.62*a,{tall,ang:Math.atan2(back?y0-y1:y1-y0,back?x0-x1:x1-x0)}));};
const scorch=(x,y,R,a,t)=>on&&!!image('hunter')&&under(()=>cell('scorch',t*8,x,y,R*T.scorch[2],.6*a));
/* R2412 윤서하 '겹친 시간'의 톱니: 언 땅에 박혀 맞물려 도는 쇠 톱니 한 쌍. R = 큰 톱니 반지름, dir<0 이면 거꾸로 돈다 */
const gears=(x,y,R,t,a,dir)=>{if(!on||!image('seoha-gears'))return false;const k=fin(t)?t*10:0;return under(()=>cell('gear',dir<0?-k:k,x,y,R*T.gear[2],.64*(fin(a)?a:0)));};
/* R2408 피안화 기둥(16칸, 4×4): 앞 여덟 칸은 기둥, 뒤 여덟 칸은 흩어짐. (x,y) = 기둥 발, w = 칸 너비, down = 거꾸로 매달려 핀다 */
const LP='assets/r2408/rose-pillar.webp';
const lilyPath=()=>window.__STORYWORLD_GEMINI_FX_R3272__?.path(LP)||LP;/* R3272 새 시트는 열여섯 칸 모두 발이 기준점 */
function lilyImage(){const p=lilyPath();const r=typeof readyImage==='function'?readyImage(p):null;if(r?.image)return r.image;const t=Date.now();if(t-(asked.get(p)||0)>1500){asked.set(p,t);if(typeof ensureImages==='function')Promise.resolve(ensureImages([p])).catch(()=>{});}return null;}
function lily(i,x,y,w,alpha,down){const im=on&&lilyImage();if(!im)return false;if(!(w>0)||!(alpha>.01)||!fin(x+y+w))return true;const n=clamp(Math.floor(i),0,15),foot=n<8||lilyPath()!==LP,px=foot?.5:.4888,py=foot?.83:.5581,c=im.naturalWidth/4||256;
 ctx.save();try{ctx.globalCompositeOperation='source-over';ctx.globalAlpha*=Math.min(CAP,alpha);ctx.translate(x,y);if(down)ctx.scale(1,-1);ctx.drawImage(im,(n&3)*c,(n>>2)*c,c,c,-px*w,-py*w,w,w);stats.drawn++;}finally{ctx.restore();}return true;}
/* R2409: 고른 영웅의 시트를 첫 발동 전에 받아 둔다. 지역이 바뀌면 그림이 비워지므로 그때마다 한 번 */
const OWN=new Set(['lauren','seoha','michaela','hunter']);let warmed='';
if(typeof tick==='function'){const base=tick,w=function(...a){const r=base.apply(this,a);try{const h=typeof player==='object'&&player?player.hero:'';if(on&&OWN.has(h)){const k=h+':'+(typeof room==='object'&&room?room.id:'');if(k!==warmed){const a=image(h),b=h!=='seoha'||image('seoha-gears');if(a&&b)warmed=k;}}}catch(_){}return r;};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}tick=w;}
const ready=kind=>!!(on&&T[kind]&&image(T[kind][0]));
window.__STORYWORLD_HERO_HALO_R2406__=Object.freeze({revision:REV,draw,cell,streak,aim,ember,scorch,gears,want:h=>!!(on&&image(h)),lily,lilyReady:()=>!!(on&&lilyImage()),ready,stats:()=>({...stats,on}),set:v=>{on=v!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;}});
})();
