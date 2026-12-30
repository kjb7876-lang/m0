/* R2130 역동 전투 연출 — 몹이 몰릴 때는 쓸어버리고, 이야기에서는 한 놈과 맞선다.
 * 사용자 2026-12-24 14:27Z "핵앤슬래시는 무한생존 몬스터 많을때나 사몽에피소드 몹많이나올때만 … 스토리모드이런곳에서는 순수 몹과의 일기토와 디테일에도 집중하는 혼합장르로",
 *                  14:29Z "그냥 전투연출만 역동성있고 액션감있으면 될듯".
 *  찍어 보니(qa/r2130/film.mjs): 서른 마리가 한꺼번에 쓰러져도 제자리에서 스르르 사라지고, 베는 획이 보이지 않고, 한 놈과 싸울 때 카메라가 멀었다.
 *  ① 날아가기: 영웅이 쓰러뜨린 일반 몹은 때린 쪽으로 1~3.4칸 날아가 떨어진 뒤 재가 된다(R462 의 죽음 그림을 그대로 쓰고 자리만 옮긴다). 40도까지만 젖혀져 종이처럼 눕지 않는다. 벽은 뚫지 않는다.
 *  ② 쓸어버림: 무한생존·꿈 층에서 여섯 넘게 몰렸을 때만. 넷 넘게 한꺼번에 베면 먹 초승달(환도), .35초 안에 셋·여섯·열둘을 쓰러뜨리면 당김·느린 화면이 세 단계로 세진다. 연격 수를 붓글씨로 센다(7·77·777 은 금빛).
 *     같은 순간 여섯이 넘는 적중 섬광은 걷는다(흰 소용돌이가 몹 떼를 덮던 것, 그리는 양도 준다).
 *  ③ 일기토: 이야기에서는 맞선 적이 적을수록 카메라가 다가간다(한둘 1.25배, 셋 넘으면 1.15배). 보스전 카메라는 R1564b·R1671 몫이라 건드리지 않는다.
 *     튕기거나, 블링크로 흘리거나, 적이 헛치면 그 적에게 '빈틈'이 생기고, 그때 벤 첫 한 번이 되받아 베기로 보인다(긴 먹 획·당김·젖혀짐). 둘레의 마지막 한 놈을 쓰러뜨리면 결정타.
 *  피해·판정·재사용 시간·적의 자리는 바꾸지 않는다(그림·카메라·흐르는 빠르기만). 느린 화면은 모아 둔 몫(1초에 .04초씩, 많아야 .24초) 안에서만 쓴다.
 *  혼자 할 때만. 움직임 줄이기에서는 느린 화면·당김·날아가기·젖혀짐을 쉰다. 렉: 초승달 3·획 4·나는 몸 16(저사양 6)까지.
 *  끄기: 설정 '역동 전투 연출', localStorage['storyworld.r2130.action']='{"on":false}'(부분: fly·sweep·duel·slow·chain). 점검: window.__STORYWORLD_ACTION_R2130__.inspect()
 */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_ACTION_R2130__)return;
const REV='R2130-action-4',KEY='storyworld.r2130.action',DEF=Object.freeze({on:true,fly:true,sweep:true,duel:true,slow:true,chain:true});
const RULE=Object.freeze({many:6,few:3,window:.35,near:8,flyMax:16,flyLow:6,hush:6,chainGap:2.5,refill:.04,store:.24,parry:.9,miss:.6,close:1.25,mid:1.15});
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
let prefs={...DEF};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');for(const k in DEF)if(typeof s?.[k]==='boolean')prefs[k]=s[k];}catch(_){}
const zero=()=>({flights:0,sweeps:0,crescents:0,counters:0,finishers:0,openings:0,slows:0,hushed:0,errors:0});let stats=zero(),lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};

// ── 순수 계산 ──
const tier=n=>!(fin(n)&&n>=3)?0:n>=12?3:n>=6?2:1;
const crowded=(was,n)=>was?n>RULE.few:n>=RULE.many;
const reach=(t,heavy)=>clamp(1.15+.5*clamp(+t||0,0,3)+(heavy?.7:0),1,3.4);
// 처음에 확 튀고 끝에서 느려진다. 떠오르는 높이는 가운데가 1. 젖혀짐은 떨어지며 풀린다
const flightAt=u=>{u=clamp(+u||0,0,1);return{go:1-(1-u)*(1-u),lift:4*u*(1-u),tilt:.68*Math.sin(Math.PI*Math.pow(u,.6))};};
const punchAt=(age,amp,rise=.05,fall=.34)=>{if(!(age>0)||age>=rise+fall)return 0;return amp*ease(age<rise?age/rise:1-(age-rise)/fall);};
const milestone=n=>n===7||n===77||n===777;
// 획의 짙기: 적중 불투명도 설정(R1475, 기본 .666)을 넘지 않는다
/* 초승달도 획과 같은 짙기: 손으로 그린 초승달은 은빛 날이 예전 흰 띠보다 좁다 */const inkAlpha=(k,level)=>Math.min(.666,fin(level)&&level>0?level:.666)*.95;
const pure=Object.freeze({inkAlpha,tier,crowded,reach,flightAt,punchAt,milestone,RULE});

// ── 게임 읽기 ──
const T=()=>G(()=>fin(time)?time:0,0),P=()=>G(()=>player,null),on=k=>prefs.on&&prefs[k];
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),null);return !m||m==='off';};
const calm=()=>G(()=>settings.reducedMotion,false)===true,low=()=>G(()=>!!settings.lowFx,false)||G(()=>!!window.__STORYWORLD_MOBILE_PERF_R298__.inspect().mobile,false);
const survival=()=>G(()=>!!window.__STORYWORLD_SURVIVAL_R600__.here(),false),dream=()=>G(()=>layer,'')==='DREAM',cinema=()=>G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
const isBody=p=>!!(p&&(p.r720Ally||p.r952Ally||p.r949Ally||p.r949Summon||p.r1157Summon||p.bodyOf));
const major=e=>!!(e&&(e.boss||e.midboss||e.miniBoss||e.samongBoss||e.sinBoss||e.r104Boss||e.persona));
const fixed=e=>!!(e&&(e.r170Tower||e.r446Pillar||e.r251Circle||e.towerR193||e.r193Tower||e.prop||e.object||e.terrainWall));
const alive=e=>!!e&&e.hp>0&&!e.deadRecorded&&(!e.spawnState||e.spawnState==='active')&&fin(e.x)&&fin(e.y);
const mine=o=>!G(()=>window.__STORYWORLD_ACTING_ALLY_R720__,null)&&!isBody(P())&&!(o&&(o.friendly===false||o.r1157Summon||o.r720Ally));
// 맞상대 우선: 무너진 적(빈틈)이 먼저, 그다음 앞장선 적
const favor=e=>{if(opening(e)>0)return 8;const v=G(()=>window.__STORYWORLD_DUEL_R1685__.state(e),null);return v==='open'?8:v==='lead'?3:0;};

// ── 상태 ──
let crowd=false,crowdAt=-9,foes=0,rival=null,duelK=1,lean={x:0,y:0},clk=0,punch={at:-9,amp:0},slow={left:0,scale:1,store:RULE.store},home=null,side=0,lastT=null,lastTier=0,sweepAt=-9,holdAt=-9,crescentAt=-9,edgeAt=-9,edgeAmp=0;
let kills=[],hits=[],fresh=[];const vis=[],open=new Map(),swings=new Map(),hops=new Map(),flying=new Set(),chain={n:0,at:-9,pop:-9};
function wipe(){kills=[];hits=[];fresh=[];vis.length=0;open.clear();swings.clear();hops.clear();flying.clear();chain.n=0;crowd=false;crowdAt=-9;foes=0;rival=null;slow.left=0;punch.amp=0;lastTier=0;sweepAt=crescentAt=edgeAt=holdAt=-9;}
function kick(amp){if(calm()||!(amp>0))return;if(clk-punch.at<.3&&punch.amp>=amp)return;punch={at:clk,amp};}
const clutch=()=>Math.max(0,+G(()=>window.__STORYWORLD_CLUTCH_R1564B__.inspect().slow,0)||0);
// 모아 둔 몫 안에서만. 튕김의 느린 화면(R1564b)이 도는 동안에는 겹치지 않고 그 뒤에 이어진다(둘을 더해 .28초까지)
function slowdown(sec,scale){sec=Math.min(sec,slow.store,.28-clutch());if(!on('slow')||calm()||slow.left>0||sec<.05)return false;slow.store-=sec;slow.left=sec;slow.scale=scale;stats.slows++;return true;}

// ── ① 날아가기 ──
function launch(e,o){if(!on('fly')||calm()||major(e)||fixed(e)||!fin(e.x)||!fin(e.y))return;for(const f of flying)if(f.age>=f.r2130Fly.t||!effects.includes(f))flying.delete(f);/* 공중에 뜬 몸만 센다 */if(flying.size>=(low()?RULE.flyLow:RULE.flyMax))return;
 let q=null;for(let i=effects.length-1;i>=0;i--){const f=effects[i];if(f?.type==='enemyBurnDeath'&&f.sourceId===e.id&&!f.r2130Fly){q=f;break;}}if(!q)return false;
 let {dx,dy}=o;const d=Math.hypot(dx,dy);if(!(d>1e-6)){const a=(++side)*2.4;dx=Math.cos(a);dy=Math.sin(a);}else{dx/=d;dy/=d;}
 const far=reach(o.tier,o.heavy)*(.85+.3*((Math.abs(Math.sin((+e.x||0)*12.9+(+e.y||0)*78.2))*43758.5)%1));let gone=0;for(let s=.2;s<=far+1e-9;s+=.2){if(G(()=>blocked(e.x+dx*s,e.y+dy*s,.28,room),true))break;gone=s;}
 const sx=dx-dy;q.r2130Fly={x:e.x,y:e.y,t:.26+.055*gone+(o.heavy?.05:0),h:crowd?(.35+.22*gone)*(o.heavy?1.2:1):.22+.07*gone/* 일기토는 획을 따라 낮고 곧게 */,turn:sx<0?-1:1,ghost:flying.size<5&&!low()};q.x=e.x+dx*gone;q.y=e.y+dy*gone;q.life=Math.max(+q.life||0,1.25)+q.r2130Fly.t;flying.add(q);stats.flights++;return true;}
function drawFly(base,self,args){const q=args[0],f=q?.r2130Fly;if(!f||!prefs.on)return base.apply(self,args);const age=q.age,u=age/f.t;
 if(!(u<1)){q.age=age-f.t+.07;try{return base.apply(self,args);}finally{q.age=age;}}
 const a=project(q.x,q.y),b=project(f.x,f.y),h=G(()=>actorHeight(),60),one=(v,al)=>{const w=flightAt(v),x=(b.x-a.x)*(1-w.go),y=(b.y-a.y)*(1-w.go)-h*f.h*w.lift;ctx.save();try{ctx.globalAlpha*=al;ctx.translate(a.x+x,a.y+y-h*.45);ctx.rotate(w.tilt*f.turn);ctx.translate(-a.x,-a.y+h*.45);base.apply(self,args);}finally{ctx.restore();}};
 q.age=Math.min(age,.055);try{if(f.ghost&&u>.08&&u<.85){one(Math.max(0,u-.2),.16);one(Math.max(0,u-.1),.3);}one(u,1);}finally{q.age=age;}}

// ── 맞은 순간(R1553 처럼 실제로 피해가 들어간 때만) ──
function onHit(e,o,before,n0){const p=P(),t=T(),dead=!(e.hp>0)&&e.deadRecorded,dx=e.x-p.x,dy=e.y-p.y;hits.push({t,e,x:e.x,y:e.y,dead});
 let k=0;for(let i=hits.length-1;i>=0&&t-hits[i].t<=.1;i--)k++;if(crowd&&k>RULE.hush)hush(n0);
 const gap=open.get(e)>t;if(gap&&on('duel')){open.delete(e);counter(e,dx,dy,dead);}
 if(!dead){if(gap||crowd&&p.skillAnim>0)hop(e,gap?1:.6);return;}
 const f={e,dx,dy,heavy:gap||!!(p.skillAnim>0||p.ultimateAnim>0),t};kills.push(t);open.delete(e);hops.delete(e);fresh.push(f);if(!crowd&&on('duel')&&!survival()&&!dream()&&!major(e)&&!fixed(e))finish(f);
 if(crowd&&on('chain')){chain.n=t-chain.at<=RULE.chainGap?chain.n+1:1;chain.at=t;if(milestone(chain.n)){chain.pop=clk;chain.gold=clk;}else if(clk-(chain.pop??-9)>.12)chain.pop=clk;}}
function hush(n0){for(let i=effects.length-1;i>=n0;i--){const y=effects[i]?.type;if(y==='burst'||y==='e568HeroImpact'||y==='pxfSprite'||y==='slash'){effects.splice(i,1);stats.hushed++;}}}
function hop(e,k){if(calm()||major(e)||fixed(e))return;hops.set(e,{at:T(),k,turn:(e.x-P().x)-(e.y-P().y)<0?-1:1});}

// ── ② 쓸어버림 ──
function count(){const p=P(),t=T();let n=0;foes=0;for(const e of room.enemies){if(!alive(e)||fixed(e))continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<=RULE.near)n++;if(d<=6)foes++;}
 const place=survival()||dream();if(place&&crowded(crowd,n)){crowd=true;crowdAt=t;}else if(!place||t-crowdAt>1)crowd=false;return n;}
const hwando=()=>{const p=P();return p?.hero==='hwando'&&!G(()=>window.__STORYWORLD_EGO_SOVEREIGN_R1046__.formActive()===true,false);};
function crescent(list,force){const p=P(),t=T();if(!hwando()||!force&&t-crescentAt<.3)return;let x=0,y=0,r=0;for(const h of list){x+=h.x-p.x;y+=h.y-p.y;r=Math.max(r,Math.hypot(h.x-p.x,h.y-p.y));}
 crescentAt=t;side^=1;const wide=Math.hypot(x,y)/Math.max(1,list.length)<.7,a=wide?side*Math.PI+.4:Math.atan2(y,x);r=clamp(r+1.1,2.6,6);
 add({k:'arc',x:p.x,y:p.y,a,r,flip:!!side,t0:t,life:.42});if(force&&wide)add({k:'arc',x:p.x,y:p.y,a:a+2.5,r:r*.8,flip:!side,t0:t+.09,life:.42});stats.crescents++;}
function add(v){vis.push(v);for(const [k,m] of [['arc',3],['cut',4]])while(vis.filter(q=>q.k===k).length>m)vis.splice(vis.findIndex(q=>q.k===k),1);}
function sweep(){const t=T();while(kills.length&&t-kills[0]>RULE.window)kills.shift();while(hits.length&&t-hits[0].t>.1)hits.shift();
 const n=kills.length,g=tier(n),again=t-sweepAt<.5;if(crowd&&on('sweep')){
  const cut=new Set(hits.map(h=>h.e)).size;if(g>0&&(!again||g>lastTier)){if(!again)stats.sweeps++;sweepAt=t;lastTier=g;kick([0,.03,.065,.1][g]);if(g>1)slowdown(g>2?.14:.08,.3);if(g>1||cut>=4)crescent(hits.length?hits:fresh.map(f=>f.e),g>2);}
  else if(cut>=4)crescent(hits,false);}
 for(const f of fresh)if(launch(f.e,{...f,tier:crowd?Math.max(1,g):0})===false&&t-f.t<.1)f.keep=true;fresh=fresh.filter(f=>f.keep&&!(f.keep=false));}

// ── ③ 일기토 ──
function gap(e,sec){if(!e||typeof e!=='object'||!on('duel')||!alive(e)||fixed(e))return;open.set(e,Math.max(open.get(e)||0,T()+sec));stats.openings++;}
function opening(e){if(!e||typeof e!=='object'||!prefs.on)return 0;const u=open.get(e);return u>T()&&e.hp>0?u-T():0;}
const sourceOf=s=>!s?null:s.hp!==undefined&&s!==P()?s:(G(()=>room.enemies,[])||[]).find(q=>q.id!==undefined&&(q.id===s.owner||q.id===s.enemyId||q.id===s.sourceId))||null;
function counter(e,dx,dy,dead){const d=Math.hypot(dx,dy)||1;stats.counters++;cutLine(e,dx/d,dy/d,4.4);kick(.09);if(!dead)slowdown(.1,.3);const J=window.__STORYWORLD_HIT_JUICE_R1560__;G(()=>J.onHit(e,{heavy:true,killed:false,own:true,dx:dx/d,dy:dy/d}));}
// 먹 획은 환도의 칼자국이다. 영웅 앞 .6칸에서 시작해 적을 지나 적이 날아가는 쪽으로 곧게 뻗는다
function cutLine(e,ux,uy,len){if(!hwando())return null;const p=P(),x=p.x+ux*.6,y=p.y+uy*.6,v={k:'cut',x,y,ux,uy,len:Math.max(len,Math.hypot(e.x-x,e.y-y)+2.4),flip:!!(side^=1),t0:T(),life:.55};add(v);return v;}
function finish(f){const p=P(),d=Math.hypot(f.dx,f.dy)||1;for(const q of room.enemies)if(q!==f.e&&alive(q)&&!fixed(q)&&Math.hypot(q.x-p.x,q.y-p.y)<9)return;
 stats.finishers++;f.heavy=true;const v=vis.find(q=>q.k==='cut'&&T()-q.t0<.1)||cutLine(f.e,f.dx/d,f.dy/d,4.4);if(v){v.len=Math.max(v.len,5.6);v.life=.7;}holdAt=clk;/* 떨어질 때까지 카메라가 머문다 */kick(.12);if(slowdown(.22,.22)){edgeAt=clk;edgeAmp=.7;}}
function watch(){const p=P(),t=T();rival=null;if(crowd||survival()||dream()||!on('duel')){swings.clear();return;}let best=5;
 for(const e of room.enemies){if(!alive(e)||fixed(e))continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d>7){swings.delete(e);continue;}if(major(e)){rival=null;best=-Infinity;}
  const q=d-favor(e);if(q<best&&d<5){best=q;rival=e;}
  const a=e.attack,s=swings.get(e);if(a){if(s?.a!==a)swings.set(e,{a,hit:false,go:false});else if(a.committed===true)s.go=true;}else if(s){swings.delete(e);if(s.go&&!s.hit&&d<4)gap(e,RULE.miss);}}
 for(const [e,u] of open)if(u<=t||!(e.hp>0))open.delete(e);}
// 카메라: 실제 zoom 을 바꿔 누른 자리·길 찾기가 그대로 맞는다(R1671 과 같은 방식)
let raw=null,shown=null;const zoomK=()=>duelK*(1+punchAt(clk-punch.at,punch.amp));
function camera(base,self,args){const dt=clamp(+args[0]||0,0,.1);clk+=dt;if(raw!==null&&zoom===shown)zoom=raw;raw=null;const p=P();
 const free=prefs.on&&!calm()&&solo()&&!isBody(p)&&!cinema()&&G(()=>started&&!modal&&!loading,false),e=free&&rival&&alive(rival)?rival:null,want=free&&clk-holdAt<.8?RULE.close+.05:e?(foes<=2?RULE.close:foes<=8?RULE.mid:1.08):1;
 duelK=free?duelK+(want-duelK)*(1-Math.exp(-dt/(want>duelK?.32:.6))):1;if(Math.abs(duelK-want)<.002)duelK=want;
 const g=1-Math.exp(-dt/.4),wx=e?clamp((e.x-p.x)*.28,-1.1,1.1):0,wy=e?clamp((e.y-p.y)*.28,-1.1,1.1):0;lean.x+=(wx-lean.x)*g;lean.y+=(wy-lean.y)*g;if(!e&&Math.hypot(lean.x,lean.y)<.01||!free)lean.x=lean.y=0;
 let r;if(p&&(lean.x||lean.y)){const x=p.x,y=p.y;p.x=x+lean.x;p.y=y+lean.y;try{r=base.apply(self,args);}finally{p.x=x;p.y=y;}}else r=base.apply(self,args);
 const k=free?zoomK():1;if(k!==1&&fin(k)&&fin(zoom)&&zoom>0){raw=zoom;zoom=shown=raw*k;}overlay();return r;}

// ── 그림 ──
const ARC=Object.freeze({path:'assets/r2130/ink-crescent.webp',c:512,cols:4,frames:12,span:187}),CUT=Object.freeze({path:'assets/r2130/ink-slash.webp',w:768,h:192,cols:2,frames:12,len:690});
const asked=new Map();
function image(p){const im=G(()=>readyImage(p)?.image,null);if(im)return im;const t=Date.now();if(t-(asked.get(p)||0)>1500){asked.set(p,t);G(()=>{Promise.resolve(ensureImages([p])).catch(()=>{});});}return null;}
function drawAll(){for(const v of vis){const paint=()=>drawInk(v);if(typeof ctx.scope==='function')ctx.scope({id:'r2130:ink:'+v.k,kind:'ground',x:v.x,y:v.y,groundAligned:true,presentationOnly:true,alive:false,sourcePath:(v.k==='arc'?ARC:CUT).path},paint);else paint();}}
function drawInk(v){const t=T(),u=TILE*zoom,h=G(()=>actorHeight(),60),k=(t-v.t0)/v.life;if(!(k>=0)||k>=1)return;const g=project(v.x,v.y),al=inkAlpha(v.k,G(()=>+window.__STORYWORLD_HIT_TRANSLUCENT_R1271__.level(),NaN));ctx.save();try{ctx.globalCompositeOperation='source-over';
  if(v.k==='arc'){const im=image(ARC.path);if(!im)return;const f=Math.min(ARC.frames-1,Math.floor(2+k*(ARC.frames-2))),q=project(v.x+Math.cos(v.a),v.y+Math.sin(v.a)),a=Math.atan2((q.y-g.y)/.62,q.x-g.x),s=u*v.r*1.18/ARC.span*(.92+.12*ease(k*2));
   ctx.globalAlpha*=al;ctx.translate(g.x,g.y-h*.2);ctx.scale(s,s*.62);ctx.rotate(a);if(v.flip)ctx.scale(1,-1);ctx.drawImage(im,f%ARC.cols*ARC.c,Math.floor(f/ARC.cols)*ARC.c,ARC.c,ARC.c,-ARC.c/2,-ARC.c/2,ARC.c,ARC.c);}
  else{const im=image(CUT.path);if(!im)return;const f=Math.min(CUT.frames-1,Math.floor(2+k*(CUT.frames-2)))/* 첫 순간부터 획이 적에게 닿아 있게 셋째 칸부터 */,q=project(v.x+v.ux*v.len,v.y+v.uy*v.len),a=Math.atan2(q.y-g.y,q.x-g.x),s=Math.hypot(q.x-g.x,q.y-g.y)/CUT.len,wide=u*v.len/CUT.len*1.15;/* 손으로 그린 획은 예전 임시 획보다 가늘게 그려져 있어 두께를 맞춘다 */
   ctx.globalAlpha*=al;ctx.translate((g.x+q.x)/2,(g.y+q.y)/2-h*.52);ctx.rotate(a);ctx.scale(s,wide*(v.flip?-1:1));ctx.drawImage(im,f%CUT.cols*CUT.w,Math.floor(f/CUT.cols)*CUT.h,CUT.w,CUT.h,-CUT.w/2,-CUT.h/2,CUT.w,CUT.h);}
 }catch(e){fail(e);}finally{ctx.restore();}}
function drawHop(base,self,args){const e=args[0],s=hops.get(e);if(!s)return base.apply(self,args);const u=(T()-s.at)/.24;if(!(u>=0&&u<1)||!(e.hp>0)){hops.delete(e);return base.apply(self,args);}
 const q=project(e.x,e.y),h=G(()=>actorHeight(),60),w=Math.sin(Math.PI*Math.pow(u,.7));ctx.save();try{ctx.translate(q.x,q.y-h*.16*s.k*w);ctx.rotate(.3*s.k*w*s.turn);ctx.translate(-q.x,-q.y);return base.apply(self,args);}finally{ctx.restore();}}
// 화면 겹: 결정타의 가장자리 먹빛, 연격 수
let veil=null,tally=null,veilOn='0',text='';
function overlay(){if(typeof document==='undefined')return;const stage=G(()=>document.getElementById('stage'),null);if(!stage?.appendChild)return;const v=punchAt(clk-edgeAt,edgeAmp,.05,.42).toFixed(2);
 if(v!==veilOn){if(!veil){veil=document.createElement('div');veil.id='r2130Veil';Object.assign(veil.style,{position:'absolute',inset:'0',pointerEvents:'none',zIndex:'3',background:'radial-gradient(ellipse 46% 52% at 50% 50%,transparent 38%,rgba(8,8,11,.92) 100%)'});stage.appendChild(veil);}veil.style.opacity=veilOn=v;}
 const n=on('chain')&&chain.n>=7&&T()-chain.at<=RULE.chainGap?chain.n:0;if(!n&&!text)return;if(!tally){style();tally=document.createElement('div');tally.id='r2130Chain';tally.setAttribute('aria-hidden','true');stage.appendChild(tally);}
 const gold=!!n&&clk-(chain.gold??-9)<1.2,s=n?n+(gold?'g':''):'';if(s!==text){text=s;if(n)tally.innerHTML='<b>'+n+'</b><i>연격</i>';tally.className=n?gold?'on gold':'on':'';}
 if(n){const k=1+punchAt(clk-chain.pop,gold?.5:.22,.03,.2),f=clamp((RULE.chainGap-(T()-chain.at))/.6,0,1);tally.style.transform='scale('+k.toFixed(3)+')';tally.style.opacity=(.92*f).toFixed(2);}}
function style(){if(document.getElementById('r2130Css'))return;const s=document.createElement('style');s.id='r2130Css';s.textContent="@font-face{font-family:'SWBrush';src:url('assets/r1770/brush.woff2') format('woff2');font-display:swap}#r2130Chain{position:absolute;right:max(4%,132px);top:24%;z-index:4;pointer-events:none;opacity:0;transform-origin:100% 50%;font-family:'SWBrush','Nanum Brush Script',serif;color:#f1ece0;text-shadow:0 0 3px #0b0b0e,0 2px 0 #0b0b0e,2px 0 0 #0b0b0e,-2px 0 0 #0b0b0e,0 0 14px #0b0b0ecc;line-height:.9;white-space:nowrap}#r2130Chain:not(.on){opacity:0!important}#r2130Chain b{font-size:clamp(38px,7.4vh,76px);font-weight:400}#r2130Chain i{font-style:normal;font-size:clamp(17px,3vh,30px);margin-left:.25em}#r2130Chain.gold{color:#FFC648}@media (max-height:500px){#r2130Chain{right:4%}}";document.head.appendChild(s);}

// ── 엔진에 잇기 ──
const ready=()=>prefs.on&&!!P()&&!!G(()=>room,null)&&solo();
const keep=(w,b)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;};
let installed=false;
function install(){if(installed||typeof hitEnemy!=='function'||typeof tick!=='function'||typeof cameraTick!=='function')return installed;installed=true;
 const hb=hitEnemy;hitEnemy=keep(function(e,v,o,...a){const before=e?.hp,was=!!e?.deadRecorded,n0=G(()=>effects.length,0),r=hb.call(this,e,v,o,...a);try{if(r&&!was&&fin(before)&&before>0&&e.hp<before&&ready()&&mine(o))onHit(e,o,before,n0);}catch(x){fail(x);}return r;},hb);
 const ub=hurt;hurt=keep(function(d,s,...a){const why=String(P()?.invReason||''),r=ub.call(this,d,s,...a);try{if(ready()&&!isBody(P())){const e=sourceOf(s);if(e){const w=swings.get(e);if(w)w.hit=true;if(r==='parried'||r==='invulnerable'&&why==='블링크 회피')gap(e,RULE.parry);}}}catch(x){fail(x);}return r;},ub);
 const tb=tick;tick=keep(function(dt,...a){let d=dt;const go=ready();if(go&&dt>0){slow.store=Math.min(RULE.store,slow.store+RULE.refill*dt);if(slow.left>0&&clutch()<=0){const use=Math.min(dt,slow.left);slow.left=slow.left-use<1e-6?0:slow.left-use;d=dt-use*(1-slow.scale);}}else slow.left=0;
  const r=tb.call(this,d,...a);try{if(go)after();}catch(x){fail(x);}return r;},tb);
 const cb=cameraTick;cameraTick=keep(function(...a){try{return camera(cb,this,a);}catch(x){fail(x);raw=null;return undefined;}},cb);
 // 바닥 바로 위, 몸들 아래에 깐다: 몸을 가리지 않고(R1369·R1676 의 가림 상한), 쓸린 자리가 비면서 획이 드러난다
 const eb=groundImage;groundImage=keep(function(...a){const r=eb.apply(this,a);if(vis.length&&prefs.on)try{drawAll();}catch(x){fail(x);}return r;},eb);
 if(typeof drawBurnDeath3==='function'){const b=drawBurnDeath3;drawBurnDeath3=keep(function(...a){return drawFly(b,this,a);},b);}
 if(typeof drawEnemy==='function'){const b=drawEnemy;drawEnemy=keep(function(...a){return hops.size?drawHop(b,this,a):b.apply(this,a);},b);}
 if(typeof showSettings==='function'){const b=showSettings;showSettings=keep(function(...a){const r=b.apply(this,a);try{const grid=document.querySelector('#panel .settings')||document.querySelector('.settings');if(grid&&!document.getElementById('r2130Set')){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.id='r2130Set';c.checked=prefs.on;c.onchange=()=>set({on:c.checked});l.appendChild(c);l.appendChild(document.createTextNode(' 역동 전투 연출(쓸어버림 · 일기토)'));grid.appendChild(l);}}catch(x){fail(x);}return r;},b);}
 return true;}
function after(){const t=T();if(home!==room||lastT!=null&&t<lastT-1){home=room;wipe();}lastT=t;
 if(!room.enemies?.length&&!fresh.length&&!vis.length&&!chain.n){crowd=false;rival=null;foes=0;return;}
 sweep();count();watch();if(crowd&&hwando())image(ARC.path);if(rival&&hwando())image(CUT.path);/* 쓸 때가 되면 미리 부른다(지역을 옮기면 엔진이 비운다) */if(chain.n&&t-chain.at>RULE.chainGap)chain.n=0;for(let i=vis.length-1;i>=0;i--)if(t-vis[i].t0>=vis[i].life)vis.splice(i,1);for(const [e,s] of hops)if(t-s.at>.3||!(e.hp>0))hops.delete(e);}
function set(v={}){if(typeof v==='boolean')v={on:v};for(const k in DEF)if(typeof v[k]==='boolean')prefs[k]=v[k];try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}if(!prefs.on)wipe();return{...prefs};}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_ACTION_R2130__=Object.freeze({revision:REV,pure,install,set,opening,crowd:()=>crowd,rival:()=>rival,
 marks:()=>vis.map(v=>v.k==='cut'?{k:v.k,x0:v.x,y0:v.y,x1:v.x+v.ux*v.len,y1:v.y+v.uy*v.len}:{k:v.k,x0:v.x,y0:v.y,r:v.r,a:v.a}),
 qaChain(n){chain.n=n;chain.at=T();chain.pop=chain.gold=clk;},
 qaReset(){wipe();stats=zero();duelK=1;lean={x:0,y:0};slow.store=RULE.store;if(G(()=>room,null)&&P()){home=room;lastT=T();count();watch();}},
 inspect:()=>({revision:REV,prefs:{...prefs},installed,crowd,foes,rival:rival?.id??null,zoom:zoomK(),slow:slow.left,store:slow.store,crescents:vis.filter(v=>v.k==='arc').length,strokes:vis.filter(v=>v.k==='cut').length,flying:flying.size,openings:open.size,chain:chain.n,lastTier,stats:{...stats},lastError})});
})();
