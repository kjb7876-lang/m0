// R1478 QA 전용(게임에 실리지 않음): 게임 페이지 안에서 몹·보스의 걸음과 그려진 자세를 1/60초마다 적는다.
//  · tick 을 감싸 게임 시간이 흐른 틱마다 표본을 적고, 정해 둔 순간에는 게임 시간을 붙잡아(hold) 바깥에서 화면을 찍게 한다.
//  · drawEnemy 를 감싸 그 적이 마지막으로 그려진 몸 그림(시트·칸·좌우·높이)을 적는다(그리기 명령 목록이 있을 때만).
//  · 표본 칸: [번호, 시각, x, y, 좌우(-1=안 그려짐), 그림키, 상태비트, 방향주인, 그림높이, 발 x 어긋남, 발 y 어긋남, 그림 수]
(()=>{if(window.__R1478QA)return;
const Q=window.__R1478QA={hold:false,done:true,err:null,reason:'',label:'',clip:null,n:0,limit:0,rows:[],hero:[],keys:[],keyIdx:new Map(),own:[],tracked:[],strips:{},calls:0,startedAt:0};
const FX=/r251\/atlas|pixelfx|\/fx[\/-]|effect|vfx|\bring\b|circle|sigil|shadow|aura|blood|flame|r572|r571|dissol|burn|smoke|ink-bleed|r106fx/i;
const de=drawEnemy;drawEnemy=function(e,...a){const c=ctx,st0=Array.isArray(c?.commands)?c.commands.length:-1;const r=de.call(this,e,...a);
 try{if(st0>=0&&e.__trk){let best=null,ba=0,n=0;for(let i=st0;i<c.commands.length;i++){const k=c.commands[i];if(!k||k.kind!=='image'||!Array.isArray(k.points)||k.points.length<4)continue;const s=String(k.sourcePath||k.image?.src||'');if(FX.test(s))continue;n++;const P=k.points,ar=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1]));if(ar>ba){ba=ar;best=k;}}
  if(best){const P=best.points;e.__b={k:best,f:P[1][0]<P[0][0]?1:0,src:String(best.sourcePath||best.image?.src||'').replace(/^.*\/site\//,'').replace(/^https?:\/\/[^/]+\//,''),sr:(best.sourceRect||[]).map(Math.round).join(','),t:time,cx:(P[0][0]+P[1][0])/2,fy:Math.max(P[2][1],P[3][1]),h:Math.abs(P[3][1]-P[0][1]),w:Math.abs(P[1][0]-P[0][0]),n};}}}catch(_){}
 return r;};
function sample(){const F=window.__STORYWORLD_ENEMY_FACE_R444__,A=window.__STORYWORLD_AGGRO_CHASE_R390__;Q.hero.push(+time.toFixed(4),+player.x.toFixed(3),+player.y.toFixed(3));
 for(const e of Q.tracked){const b=e.__b&&time-e.__b.t<.2?e.__b:null;if(b&&b.k&&Array.isArray(b.k.points)){const P2=b.k.points;b.f=P2[1][0]<P2[0][0]?1:0;}/* R1226 처럼 바깥에서 그린 뒤 고친 좌우까지 읽는다(local-census 와 같게) */let ki=-1,oi=-1,ox=0,oy=0;if(b){const k=b.src+'#'+b.sr;ki=Q.keyIdx.get(k);if(ki===undefined){ki=Q.keys.length;Q.keys.push(k);Q.keyIdx.set(k,ki);}
   let ow='';try{ow=F?.state?.(e)?.owner||'';}catch(_){}oi=Q.own.indexOf(ow);if(oi<0){oi=Q.own.length;Q.own.push(ow);}
   try{const q=project(e.x,e.y);ox=b.cx-q.x;oy=b.fy-q.y;}catch(_){}}
  const a=e.attack,fake=!!(a&&a.storyWorldPose5);let eng=false;try{eng=!!A?.engaged?.(e);}catch(_){}
  const fl=(a&&!fake?1:0)|(e.rangedWindup>0?2:0)|(e.hitTimer>0?4:0)|(e.rest>0?8:0)|(e.moving?16:0)|(e.hp>0&&e.spawnState==='active'?32:0)|(e.r61Action&&time<(+e.r61Action.endAt||-1)?64:0)|(eng?128:0)|(e.cd>0?256:0)|(e.stuck>.4?512:0)|(e.nav&&e.nav.length?1024:0);
  Q.rows.push(e.__trk,+time.toFixed(4),+e.x.toFixed(4),+e.y.toFixed(4),b?b.f:-1,ki,fl,oi,b?+b.h.toFixed(1):0,+ox.toFixed(1),+oy.toFixed(1),b?b.n:0);}}
const keep=()=>{try{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);}catch(_){}try{player.hp=player.maxHp;player.invincible=1e9;for(const e of room.enemies)if(e.hp>0&&e.hp<5e6)e.hp=1e7;}catch(_){}};
// 화면 자르기 상자(페이지 화소): 보스가 마지막으로 그려진 자리 둘레
function clipOf(e,grow=1){try{const cv=document.getElementById('game'),r=cv.getBoundingClientRect(),sx=r.width/W,sy=r.height/H;const b=e.__b&&time-e.__b.t<.5?e.__b:null,q=project(e.x,e.y);
  const side=Math.max(140,Math.min(Math.min(r.width,r.height)-4,(b?Math.max(b.h,b.w)*1.55:210)*grow)),cx=(b?b.cx:q.x)*sx+r.left,fy=(b?b.fy:q.y)*sy+r.top;
  const x=Math.max(r.left,Math.min(r.right-side,cx-side/2)),y=Math.max(r.top,Math.min(r.bottom-side,fy-side*.82));return {x:Math.round(x),y:Math.round(y),width:Math.round(side),height:Math.round(side)};}catch(_){return null;}}
// 보스 연속 장면: 원거리 준비·R61 시전 동작·근접 공격이 시작될 때와 걷기 시작할 때 각각 한 번, K틱 간격으로 M장
const STRIP={ranged:{k:6,m:12},cast:{k:6,m:12},melee:{k:4,m:12},walk:{k:5,m:10}};
function bossWatch(){const e=Q.tracked[0];if(!e)return;const s=Q.bs;const rw=e.rangedWindup>0,at=!!(e.attack&&!e.attack.storyWorldPose5),ca=!!(e.r61Action&&time<(+e.r61Action.endAt||-1));
 if(s.cur){if(--s.left<=0){s.idx++;if(s.idx>=STRIP[s.cur].m){Q.strips[s.cur]=1;s.cur=null;}else{s.left=STRIP[s.cur].k;holdNow('strip:'+s.cur,lab(e));}}}
 else{let kind=null;if(rw&&!s.rw&&!Q.strips.ranged)kind='ranged';else if(ca&&!s.ca&&!rw&&!Q.strips.cast)kind='cast';else if(at&&!s.at&&!rw&&!ca&&!Q.strips.melee)kind='melee';else if(!Q.strips.walk){s.mv=e.moving&&!rw&&!at&&!ca?s.mv+1:0;if(s.mv>=4)kind='walk';}
  if(kind){s.cur=kind;s.idx=0;s.left=STRIP[kind].k;s.t0=time;Q.clip=clipOf(e,kind==='walk'?1.5:1.15);holdNow('strip:'+kind,lab(e));}}
 s.rw=rw;s.at=at;s.ca=ca;}
const lab=e=>{const a=e.attack;return '+'+(time-Q.bs.t0).toFixed(2)+'s'+(e.rangedWindup>0?' 준비 '+(+e.rangedWindup).toFixed(2):'')+(e.r61Action&&time<(+e.r61Action.endAt||-1)?' 시전':'')+(a&&!a.storyWorldPose5?' 공격 '+(+a.elapsed||0).toFixed(2):'')+(e.moving?' 걷기':'');};
function holdNow(reason,label){Q.hold=true;Q.reason=reason;Q.label=label||'';}
const tk=tick;tick=function(dt){if(Q.done)return tk.apply(this,arguments);if((Q.calls++%30)===0)keep();if(Q.hold)return;const t0=time;const r=tk.apply(this,arguments);
 try{if(time>t0){sample();Q.n++;if(Q.kind==='boss')bossWatch();if(!Q.hold&&Q.n>=Q.limit){Q.clip=null;holdNow('end','');}}
  if(!Q.hold&&!Q.done&&Date.now()-Q.startedAt>Q.maxMs){if(Q.n>=Q.minTicks){Q.short=true;Q.clip=null;holdNow('end','');}else{Q.err='too slow: '+Q.n+' of '+Q.limit+' ticks';Q.done=true;Q.hold=false;}}}catch(err){Q.err=String(err&&err.stack||err).slice(0,400);Q.done=true;Q.hold=false;}
 return r;};
Q.release=()=>{if(Q.reason==='end'){Q.done=true;auto=false;}Q.hold=false;return Q.done;};
Q.rng=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};};
// 표적 목록: 집 자리로 묶은 무리(활성·비보스, 종류 많은 것부터)와 걸어 다니는 보스·중간보스
Q.plan=()=>{const E=room.enemies.filter(e=>e.hp>0);const act=E.filter(e=>e.spawnState==='active'&&!e.boss&&!e.midboss&&Number.isFinite(e.homeX));const used=new Set(),cl=[];
 for(const s of act){if(used.has(s))continue;const g=act.filter(e=>!used.has(e)&&Math.hypot(e.homeX-s.homeX,e.homeY-s.homeY)<5);if(g.length<3)continue;g.forEach(e=>used.add(e));cl.push({ids:g.map(e=>e.id),kinds:[...new Set(g.map(e=>e.ai))].length,n:g.length});}
 cl.sort((a,b)=>b.kinds-a.kinds||b.n-a.n);return {clusters:cl.slice(0,6),bosses:E.filter(e=>(e.boss||e.midboss)&&e.speed>0).map(e=>({id:e.id,name:e.name,boss:!!e.boss}))};};
// 장면 준비: 주인공을 표적 무리에서 4.5~6.5칸 떨어진 빈 자리에 세우고(가만히 서 있음), 표적과 둘레 13칸 안 적을 적기 시작
Q.setup=(tg,seed)=>{const R=Q.rng(seed);const T=room.enemies.filter(e=>tg.ids.includes(e.id));if(!T.length)return {err:'no target'};
 guide=false;auto=false;command=null;route=[];joystickVector.x=0;joystickVector.y=0;try{settings.autoSkill=false;}catch(_){}player.invincible=1e9;player.maxHp=9e8;player.hp=9e8;
 room.engaged=true;for(const e of T){if(e.spawnState!=='active'){e.spawnState='active';e.hidden=false;}}
 let cx=0,cy=0;for(const e of T){cx+=e.x;cy+=e.y;}cx/=T.length;cy/=T.length;
 let best=null;for(let t=0;t<4000&&!best;t++){const a=R()*6.283,rr=4.5+R()*2,x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;if(blocked(x,y,.32,room))continue;let p=[];try{p=findPath({x,y},{x:cx,y:cy},room)||[];}catch(_){}if(!p.length&&!clearLine({x,y},{x:cx,y:cy},room))continue;best={x,y};}
 if(!best)return {err:'no spot'};player.x=best.x;player.y=best.y;try{cam.x=player.x;cam.y=player.y;}catch(_){}
 const near=room.enemies.filter(e=>e.hp>0&&e.spawnState==='active'&&!T.includes(e)&&Math.hypot(e.x-player.x,e.y-player.y)<13);
 const all=[...T,...near];let k=1;for(const e of room.enemies){delete e.__trk;delete e.__b;if(e.hp>0){e.hp=1e7;e.maxHp=1e7;}}for(const e of all)e.__trk=k++;
 for(const e of T){try{hitEnemy(e,1);}catch(_){}}
 Q.rows=[];Q.hero=[];Q.keys=[];Q.keyIdx=new Map();Q.own=[];Q.tracked=all;Q.strips={};Q.hits=0;
 try{if(!window.__r1478Hurt&&typeof hurt==='function'){window.__r1478Hurt=1;const h0=hurt;hurt=function(){try{const q=window.__R1478QA;if(q&&!q.done)q.hits=(q.hits||0)+1;}catch(_){}return h0.apply(this,arguments);};}}catch(_){}/* 영웅이 맞은 횟수(무적이어도 판정은 들어온다) */
 return {hero:best,enemies:all.map(e=>({k:e.__trk,id:e.id,name:e.name,ai:e.ai,boss:!!e.boss,mid:!!e.midboss,speed:e.speed,range:e.combatProfile?.attackShape?.range,target:T.includes(e)}))};};
Q.start=(kind,ticks,maxMs,minTicks)=>{Q.kind=kind;Q.limit=ticks;Q.minTicks=minTicks>0?minTicks:ticks;Q.short=false;Q.n=0;Q.calls=0;Q.err=null;Q.reason='';Q.label='';Q.clip=null;Q.bs={cur:null,idx:0,left:0,rw:false,at:false,ca:false,mv:0,t0:time};auto=kind==='bossAuto';Q.startedAt=Date.now();Q.maxMs=maxMs||600000;Q.hold=false;Q.done=false;};
Q.state=()=>({hold:Q.hold,done:Q.done,err:Q.err,reason:Q.reason,label:Q.label,clip:Q.clip,n:Q.n,short:Q.short,t:+time.toFixed(3)});
Q.collect=()=>{const g=n=>{try{const i=window[n]?.inspect?.();return i?{rev:i.revision,stats:i.stats,err:i.lastError||null}:null;}catch(e){return {err:String(e)};}};
 return {keys:Q.keys,own:Q.own,rows:Q.rows,hero:Q.hero,hits:Q.hits||0,strips:Object.keys(Q.strips),ticks:Q.n,short:Q.short,booted,fps:typeof fps==='number'?fps:null,cmd:Q.keys.length>0,errors:(typeof errors!=='undefined'&&Array.isArray(errors)?errors.slice(-2).map(x=>String(x&&x.message||x).slice(0,160)):[]),
  insp:{r425:g('__STORYWORLD_COMBAT_FLOW_R425__'),r620:g('__STORYWORLD_BOSS_MOTION_R620__')}};};
// 그림 합치기(증거용): 찍은 화면 위에 적이 걸은 길을 덧그리거나, 연속 장면을 한 줄로 붙인다.
const load=b64=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('image'));im.src='data:image/png;base64,'+b64;});
const COL=['#ff5e5e','#ffd24a','#5ee0ff','#8dff6a','#ff8ae8','#ffa64a','#b79bff','#ffffff','#4affc3','#ff4ab0','#c8ff4a','#4a9bff'];
Q.trails=async(b64,title)=>{const im=await load(b64),S=2,c=document.createElement('canvas');c.width=im.width*S;c.height=im.height*S;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,c.width,c.height);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,c.width,c.height);
 const cv=document.getElementById('game'),r=cv.getBoundingClientRect(),sx=r.width/W*S,sy=r.height/H*S,ox=r.left*S,oy=r.top*S;const by=new Map();for(let i=0;i<Q.rows.length;i+=12){let a=by.get(Q.rows[i]);if(!a)by.set(Q.rows[i],a=[]);a.push(Q.rows[i+2],Q.rows[i+3]);}
 /* 한 틱에 0.2칸 넘게 뛴 곳은 걸음이 아니라 순간 이동(공격 직전 X자 자리 잡기 등, 예전부터 있던 연출) → 흰 점선으로 따로 그린다 */
 g.lineJoin='round';g.lineCap='round';let n=0;for(const [k,a] of by){const col=COL[n++%COL.length],P=[];for(let i=0;i<a.length;i+=2){const q=project(a[i],a[i+1]);P.push([q.x*sx+ox,q.y*sy+oy,i>0&&Math.hypot(a[i]-a[i-2],a[i+1]-a[i-1])>.2]);}
  g.strokeStyle=col;g.lineWidth=2;g.setLineDash([]);g.beginPath();for(let i=0;i<P.length;i++){if(!i||P[i][2])g.moveTo(P[i][0],P[i][1]);else g.lineTo(P[i][0],P[i][1]);}g.stroke();
  g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;g.setLineDash([3,5]);for(let i=1;i<P.length;i++){if(!P[i][2])continue;g.beginPath();g.moveTo(P[i-1][0],P[i-1][1]);g.lineTo(P[i][0],P[i][1]);g.stroke();}g.setLineDash([]);
  const q0=project(a[0],a[1]),q1=project(a[a.length-2],a[a.length-1]);g.fillStyle=col;g.beginPath();g.arc(q1.x*sx+ox,q1.y*sy+oy,5,0,7);g.fill();g.strokeStyle='#000';g.lineWidth=1;g.beginPath();g.arc(q0.x*sx+ox,q0.y*sy+oy,4,0,7);g.stroke();}
 const qh=project(player.x,player.y);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(qh.x*sx+ox,qh.y*sy+oy,9,0,7);g.stroke();
 g.font='bold 22px sans-serif';g.fillStyle='#000';g.fillRect(0,0,c.width,32);g.fillStyle='#fff';g.fillText(title,8,24);return c.toDataURL('image/jpeg',.82).split(',')[1];};
Q.strip=async(frames,title)=>{const ims=[];for(const f of frames)ims.push(await load(f.b64));if(!ims.length)return null;const cell=Math.max(...ims.map(i=>Math.max(i.width,i.height))),cols=Math.min(6,ims.length),rowsN=Math.ceil(ims.length/cols),lh=18,c=document.createElement('canvas');c.width=cols*(cell+4)+4;c.height=28+rowsN*(cell+lh+4);const g=c.getContext('2d');g.fillStyle='#15181d';g.fillRect(0,0,c.width,c.height);g.fillStyle='#fff';g.font='bold 16px sans-serif';g.fillText(title,6,20);g.font='12px sans-serif';
 ims.forEach((im,i)=>{const x=4+(i%cols)*(cell+4),y=28+Math.floor(i/cols)*(cell+lh+4);g.drawImage(im,x,y);g.fillStyle='#cfd6df';g.fillText(String(frames[i].label||'').slice(0,26),x+2,y+cell+13);});return c.toDataURL('image/jpeg',.9).split(',')[1];};
})();
