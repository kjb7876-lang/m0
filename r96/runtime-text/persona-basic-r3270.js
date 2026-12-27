// R3270 페르소나 기본 공격 초승달 (사용자 2026-12-27 "페르소나영웅 기본공격 이펙트및 적중이펙트 조금더 간지나고 깔끔하게해줘 지금은 반월에 뭔까 고챙이같은거 튀어나와서 번잡스러움")
//  원인: '꼬챙이'는 무기가 아니라 R2402 적중 시트(hit-persona.webp)에 그려 넣은 붉은 실 여섯 가닥과 흰 가면 조각이었다. 휘두르는 쪽에는 또렷한 그림이 없었다.
//  고침: ① 적중 시트를 날 하나짜리 핏빛 초승달로 다시 구움(같은 파일, qa/r3270/art.py)
//        ② 기본 공격이 나갈 때마다 손끝에서 초승달 한 장이 겨눈 쪽으로 미끄러져 나간다. 한 번은 위에서, 한 번은 아래에서 긋고 세 번째는 크게.
//        ③ 그 자리에 겹치던 라우렌 휘두름(slash·은빛 베기 띠)과 라우렌 적중 균열(R411)·보라 중력 고리(R561 앞쪽)는 이 형상에서만 그리지 않는다.
//  피해·사거리·박자·소리는 그대로. 페르소나 형상의 조종 영웅 본체만(배치 영웅·라우렌 본인·다른 영웅은 그대로). 그림을 못 받으면 예전 그대로.
//  끄기: localStorage['storyworld.r3270.personaBasic']='off'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_PERSONA_BASIC_R3270__)return;
const REV='R3270-persona-basic-1',KEY='storyworld.r3270.personaBasic',SRC='assets/r3270/swing-persona.webp',CELL=256,COLS=5,FRAMES=10,STEP=1/30,MAX=2,TIP=1.8;/* TIP: 칸 반쪽을 1 로 볼 때 영웅 자리(칸 왼쪽 끝)에서 다 나간 날끝까지 */
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const stats={swings:0,drawn:0,muted:0,cleaned:0,errors:0};let lastError=null,live=[],home=null,combo=null,flip=1,warm='',last=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);},fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const form=()=>on&&G(()=>window.__STORYWORLD_PERSONA_HERO_R1113__.formActive(),false)===true&&!window.__STORYWORLD_ACTING_ALLY_R720__&&player.r720Ally!==true;
const image=()=>{const r=typeof readyImage==='function'?readyImage(SRC):null;if(r?.image)return r.image;if(typeof addImage==='function')addImage(SRC,'fx');return G(()=>readyImage(SRC)?.image,null)||null;};
const fx={type:'r3270Swing',r720Shared:true,x:0,y:0,age:9,life:1,alpha:1},muted=new WeakSet(),OWNER=Object.freeze({id:'r3270:swing',kind:'projectile',sourcePath:SRC,groundAligned:false});
const atHero=f=>Math.abs(f.x-player.x)<1.2&&Math.abs(f.y-player.y)<1.2,isOld=f=>f&&(f.type==='slash'||f.type==='pxfSprite'&&/slash/.test(String(f.asset||'')))&&fin(f.x+f.y)&&atHero(f);
/* 겨눈 쪽: 엔진이 이번 공격에 낸 휘두름의 각 → 겨눈 적·가까운 적 → 지난번 방향 */
function aim(){for(let i=effects.length-1;i>=0;i--){const f=effects[i];if(f&&f.type==='slash'&&fin(f.angle)&&!(f.age>.05)&&atHero(f))return f.angle;}
 const L=G(()=>liveEnemies(),[]),e=L.find(v=>v.id===G(()=>target,null))||L.reduce((a,b)=>!a||Math.hypot(b.x-player.x,b.y-player.y)<Math.hypot(a.x-player.x,a.y-player.y)?b:a,null);
 return e?Math.atan2(e.y-player.y,e.x-player.x):last?last.angle:0;}
function swing(){if(!image())return false;const a=aim(),big=player.combo%3===0;flip=-flip;if(live.length>=MAX)live.shift();last={angle:a,big,flip};live.push({at:time,x:player.x,y:player.y,angle:a,flip,big});stats.swings++;fx.x=player.x;fx.y=player.y;return true;}
function step(){const p=player,me=form(),c=p.combo;if(home!==room){home=room;live=[];}
 if(me){const k=G(()=>room.id,'')+'';if(warm!==k){warm=k;image();}}/* 지역이 바뀌면 그림이 비워지므로 첫 공격 전에 부른다 */
 if(me&&combo!==null&&c>combo&&swing())for(const f of effects)if(isOld(f)&&!(f.age>.05))muted.add(f);
 combo=me&&fin(c)?c:null;if(!me)live=[];live=live.filter(s=>time>=s.at&&time-s.at<FRAMES*STEP);
 fx.age=live.length?0:9;if(live.length&&!effects.includes(fx))effects.push(fx);}
const alphaAt=age=>age<=.1?.666:Math.max(.42,.666-(age-.1)*1.2);
function paint(){const g=ctx,im=image();if(!g||!im||home!==room)return;const ah=actorHeight(),range=G(()=>HEROES[player.hero].range,3.15)||3.15;
 for(const s of live){const age=time-s.at,f=clamp(Math.floor(age/STEP+1e-6),0,FRAMES-1),q=project(s.x,s.y),t=project(s.x+Math.cos(s.angle)*range,s.y+Math.sin(s.angle)*range),dx=t.x-q.x,dy=t.y-q.y,n=Math.hypot(dx,dy)||1,rot=Math.atan2(dy,dx)+s.flip*.1,h=clamp(n/TIP,ah*1.4,ah*1.8)*(s.big?1.22:1);
  const run=()=>{g.save();try{g.globalCompositeOperation='source-over';g.globalAlpha=alphaAt(age);g.translate(q.x+dx/n*h,q.y-ah*.5+dy/n*h);g.rotate(rot);if(s.flip<0)g.scale(1,-1);g.drawImage(im,f%COLS*CELL,Math.floor(f/COLS)*CELL,CELL,CELL,-h,-h,h*2,h*2);}finally{g.restore();}};
  if(typeof g.scope==='function')g.scope(OWNER,run);else run();stats.drawn++;}}
/* 이 형상에 남던 라우렌 흔적 둘: 적중 균열(R411), 세 번째 공격에 깔리는 중력 우물의 앞 고리(R561, 뒤쪽만 언주로 바뀌고 앞은 보라로 남아 있었다) */
function clean(L,from){let n=from;for(let i=from;i<L.length;i++){const c=L[i];if(!/^(?:r411:hero-hit:hit-teleport|r561:well:[^:]+:front)/.test(String(c?.owner?.id||'')))L[n++]=c;}stats.cleaned+=L.length-n;L.length=n;}
const like=(b,w)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;};let installed=false;
function install(){if(installed||typeof tick!=='function'||typeof drawEffect!=='function')return installed;installed=true;
 const tb=tick;tick=like(tb,function(...a){const r=tb.apply(this,a);try{step();}catch(e){fail(e);}return r;});
 const eb=drawEffect;drawEffect=like(eb,function(f,...a){if(f===fx){try{if(live.length)paint();}catch(e){fail(e);}return;}
  if(f&&muted.has(f)&&form()){stats.muted++;return;}
  const L=(f?.type==='r411-sheet-fx'||f?.type==='r561-gravity')&&form()&&image()?G(()=>ctx.commands,null):null,n=Array.isArray(L)?L.length:0;try{return eb.call(this,f,...a);}finally{if(L&&L.length>n)try{clean(L,n);}catch(e){fail(e);}}});return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_PERSONA_BASIC_R3270__=Object.freeze({revision:REV,set:v=>{on=v!==false;if(!on)live=[];try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}return on;},inspect:()=>({revision:REV,on,installed,warm,live:live.length,last,stats:{...stats},lastError,GPU:false})});
})();
