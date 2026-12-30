// R2403 보스 재해 그림 (사용자 2026-12-25 12:52Z "모든 스킬및 공격이펙트도 전수조사해서 고품질로", 15:11Z "이토준지피안도다크판타지풍")
//  전수 촬영(qa/r2400/disaster-film.mjs)에서 가장 약했던 자연 재해 여덟(홍수·눈보라·회오리·독안개·폭탄·불길·도깨비불·큰 폭발)은 번진 점과 고리 여러 장이 겹친 그림이었다.
//  · 재해마다 시트 한 장으로 바꾼다. 불·연기·독안개는 기체의 흐름을 실제로 계산해 구웠고(qa/r2400/art/fluid.py·simfx.py), 파도·회오리·소용돌이는 곡면을 찍었다(wavefx.py). 외부 그림 없음, 임시본.
//  R2404 테마 재해 여덟(오물·역병·혼란·환각·공포·시간·과부하·낙인)도 같은 자리에서: 더듬는 팔, 눈 뜨는 고름집, 비명 지르는 심장, 공중에 멈춘 파편(qa/r2400/art/themes.py).
//  · 큰 그림은 모두 몸 뒤 땅에 깔린다(owner.groundAligned, R2062). 영웅·보스·몹의 몸은 가리지 않는다. 작게 떠다니는 것(도깨비불·폭탄·약통)만 앞에 온다.
//  · disaster-r330 이 그리기 앞에서 draw 를 부른다. false 면 예전 그림. 피해·판정·예고·위치·시간은 그대로다.
//  끄기: localStorage['storyworld.r2403.disasterArt']='{"on":false}'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_DISASTER_ART_R2403__)return;
const REV='R2404-disaster-art-3',KEY='storyworld.r2403.disasterArt',DIR='assets/r2403/',UNIT=.46;/* 시트에서 반지름 1 = 칸 너비 × UNIT */
// 칸 너비·높이·기준점(땅)·칸 수. 칸 크기는 qa/r2400/art/disasters.py 의 SPEC 과 같아야 한다
const D=(w,h,ax,ay,n,o={})=>Object.freeze({w,h,ax,ay,n,cols:w<384?6:4,size:1,...o});
const table=Object.freeze({wave:D(320,256,.5,.8,16,{size:1.3}),puddle:D(320,176,.5,.5,8,{fps:7}),tornado:D(256,384,.5,.88,12,{fps:15,size:1.25}),snowcloud:D(384,352,.5,.2,8,{fps:9}),icicle:D(192,352,.5,.86,16,{size:1.5}),frost:D(256,176,.5,.6,3),fog:D(384,264,.5,.6,12,{fps:8,size:1.32}),canister:D(96,96,.5,.5,8,{fps:16}),
 bomb:D(96,112,.5,.62,8),blast:D(320,304,.5,.74,16,{size:1.2}),blaze:D(224,256,.5,.78,12,{fps:14,size:1.15}),wisp:D(96,128,.5,.7,8,{fps:12}),wisphit:D(224,224,.5,.74,12,{size:1.5}),nuke:D(384,448,.5,.84,24),rad:D(384,240,.5,.62,8,{fps:7}),
 geyser:D(256,384,.5,.86,24,{size:1.2}),sludge:D(288,168,.5,.52,8,{fps:6,size:1.05}),pustule:D(256,256,.5,.76,16,{size:1.68}),plague:D(320,200,.5,.6,8,{fps:8,size:1.1}),vein:D(448,56,0,.5,8),vertigo:D(256,320,.5,.78,16,{size:1.2}),eye:D(256,192,.5,.5,16),eyefake:D(256,192,.5,.5,16),gaze:D(192,352,.5,.88,10,{size:1.25}),heart:D(160,192,.5,.44,8),heartburst:D(256,272,.5,.76,12,{size:1.25}),
 stasis:D(384,336,.5,.7,8,{fps:4}),echo:D(224,352,.5,.84,16,{size:1.3}),cable:D(448,48,0,.5,4,{fps:8}),arc:D(128,80,0,.5,8,{fps:24}),stake:D(64,128,.5,.88,4),brand:D(224,240,.5,.46,12,{fps:9}),brandhit:D(256,272,.5,.74,14,{size:1.2}),chain:D(448,56,0,.5,8)});
const USES={tornado:['tornado'],snowcloud:['snowcloud'],icicle:['icicle'],frost:['frost'],fog:['fog'],canister:['canister'],bomb:['bomb','blast'],wave:['wave'],blaze:['blaze'],puddle:['puddle'],mark:['wisphit'],wisp:['wisp'],nuke:['nuke'],rad:['rad'],geyser:['geyser','sludge'],pustule:['pustule','plague','vein'],vertigo:['vertigo'],phantom:['eye','eyefake','gaze'],pulse:['heart','heartburst'],stasis:['stasis'],echo:['echo'],arcline:['cable','arc','stake'],brand:['brand','brandhit'],brandlet:['chain','brand','brandhit']};
const WARM={tornado:['tornado'],ice:['snowcloud','icicle','frost'],poison:['canister','fog'],bomb:['bomb','blast','blaze'],flood:['wave','puddle'],wisp:['wisp','wisphit'],nuke:['nuke','rad'],meteor:['blaze'],magma:['blaze'],erupt:['blaze'],lava:['blaze'],radiation:['rad'],filth:USES.geyser,plague:USES.pustule,confuse:USES.vertigo,mirage:USES.phantom,dread:USES.pulse,timeslip:['stasis','echo'],overload:USES.arcline,brand:USES.brandlet};WARM.blizzard=WARM.ice;WARM.volcano=WARM.magma;
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={drawn:0,fallback:0,errors:0},asked=new Map(),fin=Number.isFinite;let lastError=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),path=k=>{const p=DIR+k+'.webp';return window.__STORYWORLD_GEMINI_FX_R3272__?.path(p)||p;}/* R3272 새로 그린 시트 */;
function image(k){const p=path(k),r=typeof readyImage==='function'?readyImage(p):null;if(r?.image)return r.image;const t=Date.now();if(t-(asked.get(p)||0)>1500){asked.set(p,t);if(typeof ensureImages==='function')Promise.resolve(ensureImages([p])).catch(()=>{});}return null;}
const needs=k=>USES[k]||[],warm=k=>{if(on)for(const s of WARM[k]||[])image(s);};
const BACK=Object.freeze({id:'r2403:disaster',kind:'projectile'/* 투명도는 아래 표가 정한다 */,groundAligned:true}),FRONT=Object.freeze({id:'r2403:disaster-small',kind:'projectile'});
/* 뿌리의 문지기 대표 전투(R2460)는 3D 뿌리가 방을 채운다: 그동안은 예고와 닿는 순간만 온전히 보이고 뒷그림은 옅게 */
const STAY=new Set(['tornado','fog','blaze']);let calm=1;const calmOf=(f,el)=>{let v=false;try{v=window.__STORYWORLD_FIRST_BOSS_R2460__?.owns?.()===true||window.__STORYWORLD_BOSS_LIGHT_R3770__?.busy?.()===true/* R3864: 무대 빛이 켜진 보스전에서도 */;}catch(_){}return !v?1:STAY.has(f.k)?.75:f.warn!=null&&el<f.warn+.15?1:.55;};
/* 시트 한 칸: 땅 기준점 (x,y), 반지름 r 화면 점 */
function cell(k,i,x,y,r,alpha,o={}){const T=table[k],im=image(k);if(!im)return false;i=clamp(Math.floor(i),0,T.n-1);if(!(alpha>.01)||!(r>0)||!fin(x+y+r))return true;const w=r/UNIT*T.size,h=Math.max(w*T.h/T.w,o.tall||0),run=()=>{ctx.save();try{ctx.translate(x,y);if(o.ang)ctx.rotate(o.ang);if(o.flip)ctx.scale(-1,1);ctx.globalAlpha=alpha*calm;ctx.globalCompositeOperation='source-over';const z=im.naturalWidth/(T.cols*T.w)||1;/* 촘촘한 시트(R3272)는 칸도 그만큼 크다 */ctx.drawImage(im,i%T.cols*T.w*z,Math.floor(i/T.cols)*T.h*z,T.w*z,T.h*z,-w*T.ax,-h*T.ay,w,h);stats.drawn++;}finally{ctx.restore();}};
 if(typeof ctx.scope==='function')ctx.scope(o.front?FRONT:BACK,run);else run();return true;}
/* 가로 띠(핏줄·사슬·전선·번개): a 에서 b 까지 걸친다 */
const bar=(k,i,a,b,alpha,tall)=>{const L=Math.hypot(b.x-a.x,b.y-a.y);return !(L>1)||cell(k,i,a.x,a.y,L*UNIT,alpha,{tall,ang:Math.atan2(b.y-a.y,b.x-a.x)});};/* tall: 짧은 구간에서도 실처럼 가늘어지지 않는 가장 낮은 높이 */
/* 머리 위 그림이 올라갈 수 있는 가장 높은 자리(R1476: 휴대폰은 보스 체력판 아래) */
const topY=()=>{const v=typeof innerHeight==='number'&&innerHeight>0?innerHeight:720;return v<480?v*.2:v*.07;};
const loop=(k,t)=>{const T=table[k];return Math.floor(Math.max(0,t)*T.fps)%T.n;},life=(f,el,a,b)=>clamp(Math.min(el/a,(f.life-el)/b),0,1);
/* 한 번짜리: 예고 동안 0~hit-1 칸, 맞는 순간부터 hit~끝 칸을 dur 초에 */
const shot=(k,f,el,hit,dur)=>{const n=table[k].n,v=el-f.warn;return v<0?Math.min(hit-1,el/f.warn*hit):v<dur?hit+v/dur*(n-hit):-1;};
const once=(k,f,el,hit,dur,q,w,o)=>{const i=shot(k,f,el,hit,dur);return i<0||cell(k,i,q.x,q.y,w,.7,o);};
const HOLD={puddle:[.3,.8,.55],snowcloud:[.4,.6,.5],frost:[.25,.6,.55],fog:[.8,.8,.5],rad:[.6,1,.5],blaze:[.25,.6,.66],tornado:[.6,.6,.68]};
const DRAW={
 bomb(f,el,q,w,t,h){const v=el-f.warn;if(v>=0)return v>.95||cell('blast',v/.95*16,q.x,q.y,w,.7);const u=clamp(el/.45,0,1),a=project(f.sx,f.sy);return cell('bomb',el/f.warn*8,a.x+(q.x-a.x)*u,a.y+(q.y-a.y)*u-Math.sin(u*Math.PI)*h*1.8-h*.12,h*.27,1*.7,{front:true});},
 canister(f,el,q,w,t,h){if(el>=f.life)return true;const v=el/f.life,b=project(f.tx,f.ty);return cell('canister',loop('canister',el),q.x+(b.x-q.x)*v,q.y+(b.y-q.y)*v-Math.sin(v*Math.PI)*h*1.6,h*.24,.7,{front:true});},
 wave:(f,el,q,w)=>once('wave',f,el,7,.95,q,w,{flip:f.ux-f.uy<0}),icicle:(f,el,q,w)=>once('icicle',f,el,8,.8,q,w),
 mark:(f,el,q,w)=>el>=f.warn&&once('wisphit',f,el,0,.7,q,w),nuke:(f,el,q,w)=>el>=f.warn&&once('nuke',f,el,0,2.3,q,w),
 wisp(f,el,q,w,t,h){const e=f.e;if(!e)return true;const g=project(e.x,e.y),sl=t-f.launch,R=h*1.1,A=f.i*Math.PI*2/f.n;let x,y,a=clamp(el/.3,0,1);if(sl<0||f.tx==null){const b=t*2.4+A;x=g.x+Math.cos(b)*R;y=g.y-h*1.4+Math.sin(b)*R*.45;}else{if(sl>.9)return true;const v=Math.min(1,sl/.7),b=project(f.tx,f.ty),x0=g.x+Math.cos(A)*R,y0=g.y-h*1.4;x=x0+(b.x-x0)*v;y=y0+(b.y-h*.3-y0)*v-Math.sin(v*Math.PI)*h*.8;a=clamp((.9-sl)/.2,0,1);}
  return cell('wisp',loop('wisp',t+f.i*.21),x,y+h*.2,h*.3,.7*a,{front:true});},
 frost:(f,el,q,w)=>cell('frost',Math.floor(Math.abs(f.seed||0)*7)%3,q.x,q.y,w,HOLD.frost[2]*life(f,el,HOLD.frost[0],HOLD.frost[1])),
 snowcloud:(f,el,q,w,t,h)=>cell('snowcloud',loop('snowcloud',el),q.x,q.y-h*3.1,w,HOLD.snowcloud[2]*life(f,el,HOLD.snowcloud[0],HOLD.snowcloud[1]))};
Object.assign(DRAW,{
 geyser(f,el,q,w){const v=el-f.warn,a=clamp((f.life-el)/.8,0,1);if(v>.62)cell('sludge',loop('sludge',el+f.seed),q.x,q.y,w,.6*a*clamp((v-.62)/.2,0,1));return v>=.85||once('geyser',f,el,8,.85,q,w);},
 pustule(f,el,q,w,t,h){const v=el-f.warn;if(v<0&&f.fx0!=null&&fin(f.fx0+f.fy0)){const u=clamp(el/f.warn*1.5,0,1);bar('vein',u*8-.01,project(f.fx0,f.fy0),q,.7,h*.2);}if(v>.35)cell('plague',loop('plague',el+f.seed),q.x,q.y,w,.55*clamp((f.life-el)/.7,0,1)*clamp((v-.35)/.2,0,1));return v>=.6||once('pustule',f,el,8,.6,q,w);},
 vertigo:(f,el,q,w)=>once('vertigo',f,el,10,.62,q,w*(.88+.24*((f.seed*3.7)%1)),{flip:f.dir<0}),
 /* 진짜 눈만 내리꽂는다. 환각에 걸리면 가짜도 진짜로 보인다(예전 뜻 그대로) */
 phantom(f,el,q,w,t,h,o){const real=!f.fake||o?.see===true||!!f.ghost,sd=(f.seed*7.31)%1,ew=w*(real?1.35:1.05)*(.85+.3*sd),y=Math.max(topY()+ew*.7,q.y-h*(1.6+.3*sd)),u=el/f.warn,v=el-f.warn,k=real?'eye':'eyefake',x=q.x+(real||v>=0?0:Math.sin(t*31+f.seed)*h*.03);
  if(v<0)return cell(k,u<.78?u/.78*6:6+(u-.78)/.22*4,x,y,ew,.7*clamp(el/.2,0,1));if(!f.fake&&v<.7)cell('gaze',v/.7*10,q.x,q.y,w,.7);return v>.6||cell(k,10+v/.6*6,x,y,ew,.7);},
 pulse(f,el,q,w,t,h){const B=f.big?1.5:1,v=el-f.warn;if(v>=0)return once('heartburst',f,el,0,.8,q,w);const r=h*.42*B*(.8+.2*el/f.warn);return cell('heart',(el*2)%1*8,q.x,Math.max(topY()+r*1.2,q.y-h*(1.9+.2*B)),r,.7*clamp(el/.15,0,1));},
 stasis:(f,el,q,w)=>cell('stasis',loop('stasis',el),q.x,q.y,w,.6*life(f,el,f.warn,.6)),echo:(f,el,q,w)=>once('echo',f,el,10,.7,q,w),
 arcline(f,el,q,w,t,h){const P=(f.pts||[]).map(p=>project(p.x,p.y)).filter(p=>fin(p.x+p.y)),n=P.length,v=el-f.warn;if(v>=1.2)return true;const sw=clamp(el/f.warn/.55,0,1)*n,a=.7*(v<.5?1:1-(v-.5)/.7),up=p=>({x:p.x,y:p.y-h*.37});/* R2409: 말뚝 그림(높이 .83h, 발 .88)의 머리 자리. 예전 .66 은 머리보다 한참 위였다 */
  for(let i=0;i<n;i++){const k=clamp((sw-i)*1.5,0,1);if(k>0)cell('stake',(v>=0&&v<.5?2:0)+(Math.floor(t*12)+i)%2,P[i].x,P[i].y+h*.5*(1-k)*.3,h*.19,a*k);}
  for(let i=1;i<n;i++){const k=clamp(sw-i,0,1);if(k<=0)continue;const A=up(P[i-1]),B=up(P[i]);if(v>=0&&v<.5)bar('arc',(Math.floor(v*24)+i*3)%table.arc.n,A,B,.7*(1-v/.5*.4),h*.95);else bar('cable',loop('cable',el+i*.2),A,{x:A.x+(B.x-A.x)*k,y:A.y+(B.y-A.y)*k},a,h*.11);}return true;},
 brand(f,el,q,w,t,h){const lk=f.lock-f.t0,r=h*.72,y0=Math.max(topY()+r,q.y-h*2.05),v=el-f.warn;if(v>=0)return burst(f,v,q,w,f.life-f.warn);if(el<lk)return cell('brand',loop('brand',el)%8,q.x,y0,r,.7*clamp(el/.2,0,1));const u=(el-lk)/(f.warn-lk),k=clamp((u-.25)/.75,0,1);return cell('brand',8+Math.min(3,u*4),q.x,y0+(q.y-h*.3-y0)*k*k,r*(1+.15*k),.7);},
 brandlet(f,el,q,w,t,h){const v=el-f.warn;if(v>=0)return burst(f,v,q,w,1.2);const u=el/f.warn,r=h*.48,y0=Math.max(topY()+r,q.y-h*1.6);if(fin(f.fx0+f.fy0))bar('chain',clamp(u*2,0,1)*8-.01,project(f.fx0,f.fy0),q,.7,h*.16);return cell('brand',u>.5?8+(u-.5)*8:loop('brand',el)%8,q.x,y0+(q.y-h*.3-y0)*u*u,r,.7*clamp(el/.12,0,1));}});
/* 낙인이 찍힌 자리: .9초에 걸쳐 타오르고 마지막 칸(식은 자국)이 남았다가 사라진다 */
function burst(f,v,q,w,end){return v>=end||cell('brandhit',Math.min(11,v/.9*12),q.x,q.y,w,.7*clamp((end-v)/Math.min(.6,end*.5),0,1));}
for(const k of ['tornado','fog','blaze','puddle','rad'])DRAW[k]=(f,el,q,w)=>cell(k,loop(k,el+(f.seed||0)),q.x,q.y,w,HOLD[k][2]*life(f,el,HOLD[k][0],HOLD[k][1]));
/* f = 재해 조각, el = 지난 시간, q = 화면 자리, w = 위험 반지름(화면 점), h = 영웅 키(화면 점). true 면 예전 그림을 그리지 않는다 */
function draw(f,el,q,w,t,h,o){if(!on||!f)return false;const go=DRAW[f.k];if(!go||!needs(f.k).every(image)){if(go)stats.fallback++;return false;}if(!fin(el)||!q||!fin(q.x+q.y))return true;if(f.life!=null&&el>f.life&&f.k!=='wisp')return true;try{calm=calmOf(f,el);return go(f,el,q,w,t,h,o)!==false;}catch(e){stats.errors++;lastError=String(e?.stack||e).slice(0,240);return false;}}
window.__STORYWORLD_DISASTER_ART_R2403__=Object.freeze({revision:REV,table,needs,warm,draw,set:v=>{on=v!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},inspect:()=>({revision:REV,on,stats:{...stats},lastError,GPU:false})});
})();
