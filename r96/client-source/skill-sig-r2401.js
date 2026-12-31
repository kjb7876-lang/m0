// R2401 영웅 기술 그림 (사용자 2026-12-25 12:52Z "모든 스킬및 공격이펙트도 전수조사해서 고품질로")
//  전수 촬영(qa/r2400/fx-film.mjs)에서 라우렌·네온·서하·기억사수·헌터·미카엘라·환도의 기술 스물한 자리는 옛 그림 여러 장이 .04~.33 으로 겹쳐
//  희끗한 얼룩만 보이거나(네온 W, 서하 W, 라우렌 W·E) 거의 안 보였다.
//  · 기술마다 시트 한 장(qa/r2400/art/skills.py 가 그린 프레임 그림, 외부 그림 없음)을 몸 뒤 땅에 깐다(owner.groundAligned, R2062). 영웅·보스·몹의 몸은 가리지 않는다.
//  · 신호는 엔진이 이미 내는 것만 듣는다: W·E·R 은 fx('storySourceSkill') 의 release·flight, Q 는 special() 이 실제로 재사용 대기를 건 순간, 기억사수 R 은 폭격이 떨어지는 순간, 미카엘라 W·E(R247)는 창을 쏘고 기둥이 꽂히는 순간.
//  · 그림이 나온 동안 그 자리의 옛 시전 층(아래 OLD)은 그리지 않는다. 동행·상태·독 웅덩이·장판·타격 그림은 그대로다.
//  피해·판정·재사용 대기·소리는 그대로. EGO·페르소나·슬레이어·배치 영웅은 제 그림을 쓰므로 건드리지 않는다. 시트를 못 받으면 예전 그대로다.
//  끄기: localStorage['storyworld.r2401.skillSig']='{"on":false}'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SKILL_SIG_R2401__)return;
const REV='R2401-skill-sig-1',KEY='storyworld.r2401.skillSig',POOL=16,DIR='assets/r2401/',ALPHA=.64;
// w·h·cols·n = 칸, ax·ay = 기준점(땅), step = 한 칸(초), px = 확대 1 일 때 화면 너비, base = 원래 범위(성장으로 커지면 그만큼), follow = 영웅을 따라간다
const D=(w,h,ax,ay,n,step,px,o={})=>Object.freeze({w,h,ax,ay,n,step,px,cols:w<400?6:4,base:0,follow:false,...o});
const TABLE=Object.freeze({
 'lauren-q':D(320,224,.5,.6,24,.0704,300),'lauren-w':D(160,224,.5,.5,14,.055,122,{lift:.5}),'lauren-r':D(224,352,.5,.82,16,.05,150),
 'neon-q':D(320,208,.5,.62,12,.05,336),'neon-w':D(320,208,.5,.66,24,.085,290,{base:3}),'neon-r':D(224,352,.5,.84,14,.05,245,{base:2.2}),
 'seoha-q':D(448,112,0,.5,12,.045,0,{reach:12,lift:.4}),'seoha-w':D(288,184,.5,.62,16,.06,236,{follow:true}),'seoha-r':D(448,256,.5,.58,20,.095,570),
 'gunner-r':D(320,288,.5,.74,18,.06,430),'hunter-r':D(288,224,.5,.64,16,.05,270),'michaela-q':D(320,208,.5,.6,16,.055,320),'michaela-w':D(448,112,0,.5,12,.05,0,{lift:.4,tall:96}),'michaela-e':D(224,352,.5,.82,14,.05,128),'hwando-q':D(320,208,.5,.62,14,.05,310,{follow:true}),
 ...Object.fromEntries(['lauren','neon','seoha','hunter','michaela','hwando'].map(h=>['dash-'+h,D(352,120,0,.5,12,.045,0,{lift:.3})]))});
const path=k=>{const p=DIR+k+'.webp';return window.__STORYWORLD_GEMINI_FX_R3272__?.path(p)||p;}/* R3272 새로 그린 시트 */,OF=h=>Object.keys(TABLE).filter(k=>k.startsWith(h+'-')||k==='dash-'+h);
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={spawned:0,drawn:0,cleaned:0,fallback:0,errors:0};let lastError=null,home=null,warmed='',installed=false;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const pool=Array.from({length:POOL},(_,i)=>({on:false,k:'',at:0,x:0,y:0,tx:0,ty:0,s:1,mir:false,who:null,cast:'',owner:Object.freeze({id:'r2401:sig:'+i,kind:'projectile'/* 몸 위 자동 옅게(R1369)는 몸 앞 그림의 규칙. 이 그림은 늘 몸 뒤다 */,groundAligned:true})}));
const fxs={type:'r2401Sig',r720Shared:true,x:0,y:0,age:0,life:1,alpha:1};
const image=k=>{const s=path(k),r=typeof readyImage==='function'?readyImage(s):null;if(r?.image)return r.image;if(typeof addImage==='function')addImage(s,'fx');return G(()=>readyImage(s)?.image,null)||null;};
// 조종 영웅의 제 모습일 때만(배치 영웅·EGO·페르소나 제외)
const hero=()=>window.__STORYWORLD_ACTING_ALLY_R720__||G(()=>window.__STORYWORLD_PERSONA_HERO_R1113__.formActive(),false)===true||G(()=>window.__STORYWORLD_EGO_SOVEREIGN_R1046__.active(),false)===true?'':G(()=>player.hero,'');
const over=(p,t=time)=>home!==room||t<p.at||t-p.at>=TABLE[p.k].n*TABLE[p.k].step;
function spawn(k,x,y,o={}){try{const T=TABLE[k];if(!on||!installed||!T||!fin(x)||!fin(y))return false;if(!image(k)){stats.fallback++;return false;}
 if(home!==room){for(const p of pool)p.on=false;home=room;}
 if(o.cap&&pool.filter(p=>p.on&&!over(p)&&p.k===k&&p.cast===o.cast).length>=o.cap)return true;
 const p=pool.find(q=>!q.on||over(q));if(!p)return true;
 Object.assign(p,{on:true,k,at:time,x,y,tx:fin(o.tx)?o.tx:x,ty:fin(o.ty)?o.ty:y,s:fin(o.s)?o.s:1,mir:o.mir===true,who:player,cast:o.cast||''});stats.spawned++;fxs.x=x;fxs.y=y;fxs.age=0;if(!effects.includes(fxs))effects.push(fxs);return true;}catch(e){fail(e);return false;}}
const grow=(k,size)=>TABLE[k].base&&fin(size)?clamp(size/TABLE[k].base,1,1.6):1;
let wait=null;const blast=()=>G(()=>{const A=window.__STORYWORLD_HUNTER_ARROWS_R535__;return A&&A.on()?A.inspect().lastBlast:undefined;},undefined);
function heard(x,y,o){const h=hero();if(!h||o.sourceHero!==h||o.r139SamongUlt)return;const cast=String(o.castId??''),slot=o.sourceSlot;
 if(o.stage==='flight'){if(TABLE['dash-'+h]&&fin(o.tx)&&fin(o.ty)&&Math.hypot(o.tx-x,o.ty-y)>.3)spawn('dash-'+h,x,y,{tx:o.tx,ty:o.ty,s:o.size<.9?.7:1,cast});return;}
 if(o.stage!=='release')return;const k=h+'-'+slot;if(!TABLE[k])return;
 if(k==='lauren-w'){if(Math.hypot(x-player.x,y-player.y)>.05){const v=stats.spawned;spawn(k,x,y,{cast,cap:6,s:.9+(v*.382%1)*.2,mir:v%2===1});}return;}/* 자기 자리의 신호는 몫이 없다. 표식이 붙은 적마다 하나, 좌우·크기를 조금씩 달리 */
 if(k==='neon-r'){if(!(o.life>.5))spawn(k,x,y,{cast,cap:1,s:grow(k,o.size)});return;}/* 앞의 .65초는 표식, 뒤가 벼락 */
 if(k==='lauren-r'&&fin(o.tx)&&fin(o.ty)){spawn(k,o.tx,o.ty,{cast});return;}
 if(k==='hunter-r'){const b=blast();if(b!==undefined){wait={t:time,from:b?.at??-1e9,cast};return;}}/* 가시살이 날아가 터진 자리에 깐다(피해가 들어가는 곳, R535) */
 spawn(k,x,y,{cast,cap:k==='lauren-r'?3:1,s:grow(k,o.size)});}
// 제 창구로 치는 기술(기억사수 R561 폭격, 미카엘라 R247 광시·성광주)이 부른다. 참이면 새 그림이 나온 것
function strike(x,y,k='gunner-r',o={}){const h=hero();return !!h&&k.startsWith(h+'-')&&!!TABLE[k]&&spawn(k,x,y,{...o,s:clamp(fin(o.s)?o.s:1,.5,1.6)});}
function step(){const h=hero(),id=h+':'+G(()=>room.id,'');if(h&&on&&warmed!==id){warmed=id;for(const k of OF(h))image(k);}/* 첫 시전 전에 부른다(지역이 바뀌면 그림이 비워진다) */
 if(wait){const b=blast();if(time<wait.t||time-wait.t>1.4||b===undefined||h!=='hunter')wait=null;else if(b&&b.at>wait.from&&b.at>=wait.t-.01){spawn('hunter-r',b.x,b.y,{cast:wait.cast,cap:1});wait=null;}}
 let live=0;for(const p of pool){if(!p.on)continue;if(over(p)){p.on=false;p.who=null;continue;}live++;if(TABLE[p.k].follow&&p.who){p.x=p.who.x;p.y=p.who.y;}}
 fxs.age=live?0:9;if(live&&!effects.includes(fxs))effects.push(fxs);}
function place(p){const T=TABLE[p.k],u=TILE/34*zoom,q=project(p.x,p.y),lift=(T.lift||0)*G(()=>actorHeight(),66*zoom);if(T.px){const w=T.px*u*p.s;return {q,a:0,flip:1,w,h:w*T.h/T.w,lift};}
 const e=project(p.tx,p.ty),L=Math.max(1,Math.hypot(e.x-q.x,e.y-q.y)),a=Math.atan2(e.y-q.y,e.x-q.x);return {q,a,flip:Math.cos(a)<0?-1:1,w:L,h:clamp(L*T.h/T.w*1.15,48*u,T.tall?T.tall*u:T.reach?104*u:74*u)*p.s,lift};}
/* R4035: 서하 R 의 얼음 기둥은 입체가 세운다. 맡으면 이 시트는 기둥이 솟기 전 칸(0·1, 언 바닥)만 깐다. 못 맡으면(끔·탑 완전 3D) 스무 칸 그대로 */
const ease=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);},iced=(p,b,age)=>p.k==='seoha-r'&&G(()=>window.__STORYWORLD_SOLID_FX_R4035__.ice(p.x,p.y,b.w*.36,age,Math.floor(p.at*7+p.x*3+p.y*5)&63),false)===true;
function paint(){const g=ctx;if(!g||home!==room)return;for(const p of pool){if(!p.on||over(p))continue;const im=image(p.k),T=TABLE[p.k];if(!im)continue;const b=place(p),age=time-p.at,solid=iced(p,b,age),f=clamp(Math.floor(age/T.step+1e-6),0,solid?1:T.n-1),dim=solid?1-ease(1.5,1.88,age):1;if(solid){const k=1+.15*ease(.095,.3,age);b.w*=k;b.h*=k;}
 const run=()=>{g.save();try{g.globalCompositeOperation='source-over';g.globalAlpha=ALPHA*dim;g.translate(b.q.x,b.q.y);if(b.lift)g.translate(0,-b.lift);if(b.a)g.rotate(b.a);if(b.flip<0)g.scale(1,-1);if(p.mir)g.scale(-1,1);const z=im.naturalWidth/(T.cols*T.w)||1;/* 촘촘한 시트(R3272)는 칸도 그만큼 크다 */g.drawImage(im,f%T.cols*T.w*z,Math.floor(f/T.cols)*T.h*z,T.w*z,T.h*z,-T.ax*b.w,-T.ay*b.h,b.w,b.h);}finally{g.restore();}};
 if(typeof g.scope==='function')g.scope(p.owner,run);else run();stats.drawn++;}}
// ── 겹친 옛 시전 층 ── 새 그림이 깔린 자리에 그려진 것만 뺀다
const OLD=new Set(['sigil','storySourceSkill','pxfSprite','r102-air','r106-d2s','r108-eden','r163-pixelfx','r292-skill-fx','r101-air','r561-gravity','r437-neon-chain']),KEEP=/passive|pool|fog|companion|spirit|pxf-state|status|enemy|boss|hit|r240\d|spear-tip/i;
const ONLY={'r564-chrono':[['seoha-r'],/:(stop|shatter)\b/],'r561-fx':[['gunner-r'],null,110],'r535-hunter':[['hunter-r'],/:blast:/]};/* 얼음 껍데기·총탄은 남긴다 */
/* 엔진 'sigil' 가운데 기술의 폭발은 blast()(수명 .55)뿐이다. 적의 겨눔·돌진 예고, 보스 시계, 점멸 도착, 막기, 회복, 고른 적 표시는 남긴다 */
const needed=f=>f.type==='sigil'&&(f.life!==.55||/mark/i.test(f.asset||''));
function box(c){let P=c.points;if(!Array.isArray(P)&&Array.isArray(c.paths))P=c.paths.flatMap(p=>p?.points||[]);if(!Array.isArray(P)||!P.length)return null;let a=Infinity,b=Infinity,u=-Infinity,v=-Infinity;for(const p of P){if(!p||!fin(p[0])||!fin(p[1]))continue;a=Math.min(a,p[0]);u=Math.max(u,p[0]);b=Math.min(b,p[1]);v=Math.max(v,p[1]);}return u>=a?[(a+u)/2,(b+v)/2,Math.max(u-a,v-b)]:null;}
/* 큰 그림 한 장이 가로 띠로 나뉘어 올 때가 있다(R106): 이어진 띠는 한 장으로 재야 띠 몇 줄만 남지 않는다 */
function bands(cmds,from){const M=new Map();for(let i=from,run=null;i<cmds.length;i++){const c=cmds[i],P=c?.kind==='image'&&c.image&&Array.isArray(c.points)&&c.points.length===4?c.points:null;if(!P||P.some(q=>!q||!fin(q[0])||!fin(q[1]))){run=null;continue;}
  const x0=Math.min(P[0][0],P[2][0]),x1=Math.max(P[0][0],P[2][0]),y0=Math.min(P[0][1],P[2][1]),y1=Math.max(P[0][1],P[2][1]);if(run&&run.im===c.image&&run.id===c.owner?.id&&Math.abs(run.x0-x0)<.5&&Math.abs(run.x1-x1)<.5&&Math.abs(run.y1-y0)<.5){run.y1=y1;run.n++;M.set(c,run);}else{run={im:c.image,id:c.owner?.id,x0,x1,y0,y1,n:1};M.set(c,run);}}return M;}
const whole=(c,M)=>{const w=M.get(c);return w&&w.n>1?[(w.x0+w.x1)/2,(w.y0+w.y1)/2,Math.max(w.x1-w.x0,w.y1-w.y0)]:box(c);};
function clean(cmds,from,type){const only=ONLY[type];if(!on||!Array.isArray(cmds)||!(only||OLD.has(type)))return 0;try{
 const L=pool.filter(p=>p.on&&!over(p)&&(!only||only[0].includes(p.k)));if(!L.length)return 0;
 const sc=G(()=>{const w=window.__STORYWORLD_PHASE1__.controller.state.three.commands.projection.width/W;return fin(w)&&w>0?w:1;},1),AH=G(()=>actorHeight(),66)*sc;
 const B=L.map(p=>{const b=place(p),T=TABLE[p.k],m=T.px?[b.q.x,b.q.y]:[b.q.x+Math.cos(b.a)*b.w/2,b.q.y+Math.sin(b.a)*b.w/2];return [m[0]*sc,m[1]*sc,Math.max(AH,(T.px?b.w/2:Math.abs(Math.cos(b.a))*b.w/2+b.h/2)*sc),Math.max(AH*1.3,(T.px?b.w/4:Math.abs(Math.sin(b.a))*b.w/2+b.h/2)*sc)];});
 const M=bands(cmds,from);let n=from;for(let i=from;i<cmds.length;i++){const c=cmds[i],id=String(c?.owner?.id||'');let drop=false;if(c&&c.kind!=='text'&&!(c.owner?.kind&&c.owner.kind!=='effect')&&(only?(!only[1]||only[1].test(id)):!KEEP.test(id))){const b=whole(c,M);if(b&&(!only?.[2]||b[2]>only[2]*sc))for(const m of B)if(Math.abs(b[0]-m[0])<m[2]&&Math.abs(b[1]-m[1])<m[3]){drop=true;break;}}if(!drop)cmds[n++]=c;}
 const cut=cmds.length-n;if(cut){cmds.length=n;stats.cleaned+=cut;}return cut;}catch(e){fail(e);return 0;}}
function install(){if(installed||typeof tick!=='function'||typeof drawEffect!=='function'||typeof fx!=='function')return installed;installed=true;const wrap=(b,w)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;};
 const fb=fx;fx=wrap(fb,function(type,x,y,opt){const r=fb.apply(this,arguments);if(on&&type==='storySourceSkill'&&opt?.storyWER)try{heard(x,y,opt);}catch(e){fail(e);}return r;});
 if(typeof special==='function'){const sb=special;special=wrap(sb,function(...a){let c=null;try{const h=hero(),k=h+'-q';if(on&&TABLE[k]&&!(player.specialCD>0)){const e=typeof nearestEnemy==='function'?nearestEnemy(12):null,an=e?Math.atan2(e.y-player.y,e.x-player.x):G(()=>storyAim22(),0)||0;c={h,k,x:player.x,y:player.y,e:e&&{x:e.x,y:e.y},an};}}catch(e){fail(e);}
  const r=sb.apply(this,a);try{if(c&&player.specialCD>0&&hero()===c.h){if(c.k==='lauren-q'){const p=c.e||{x:c.x+Math.cos(c.an)*3.4,y:c.y+Math.sin(c.an)*3.4};spawn(c.k,p.x,p.y);}else{const n=TABLE[c.k].reach;spawn(c.k,c.x,c.y,n?{tx:c.x+Math.cos(c.an)*n,ty:c.y+Math.sin(c.an)*n}:{});}}}catch(e){fail(e);}return r;});}
 const tb=tick;tick=wrap(tb,function(...a){const r=tb.apply(this,a);try{step();}catch(e){fail(e);}return r;});
 const eb=drawEffect;drawEffect=wrap(eb,function(f,...a){if(f===fxs){try{if(on)paint();}catch(e){fail(e);}return;}const L=fxs.age===0&&f&&(OLD.has(f.type)||ONLY[f.type])&&!needed(f)?G(()=>ctx.commands,null):null,n=L?L.length:0;try{return eb.call(this,f,...a);}finally{if(L&&L.length>n)clean(L,n,f.type);}});
 return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_SKILL_SIG_R2401__=Object.freeze({revision:REV,TABLE,strike,clean,set:v=>{on=v!==false;if(!on)for(const p of pool)p.on=false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},inspect:()=>({revision:REV,on,installed,live:pool.filter(p=>p.on).length,keys:pool.filter(p=>p.on).map(p=>p.k),stats:{...stats},lastError,GPU:false})});
})();
