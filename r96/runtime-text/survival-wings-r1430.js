// R1430 — 무한 생존 '본진 방어전' 첫 묶음(사용자 2026-12-07 05:52Z "페이블로 구현시작 버그랑 렉없게", 기획서 plans/survival-4wing-boss-plan.md v3).
//  사용자 결정(12-07): 뿔레전쟁식 구조(본진 지키기 + 둥지 부수기 + 사냥터, 랜덤 합성 없음) · 나가 있는 동안 본진은 수치 간이 계산 · 맘몬 2종은 서윤 다음·분노의 귀 앞.
//  · 본진: 지금 생존 경기장(정화 코어·배치 영웅) 그대로. 몹은 네 방향 '출현 둥지'에서 나와 코어로 행진한다(영웅이 4칸 안이면 영웅을 쫓음 — R600 코어 걸음 그대로).
//    둥지를 지키는 형상을 쓰러뜨리면 그 방향은 3물결 동안 멈추고 정화 결정을 받는다. 대각선 네 귀퉁이 사냥터의 무리는 90초마다 다시 생긴다.
//  · 물결: 몰려옴 → 남은 적 → 쉬는 20초. 7물결마다 정예·중간보스 물결이고, 끝나면 바탕 지역이 다음 장으로 바뀐다(지금 지역 순서 그대로). 큰 보스는 본진에 나오지 않는다.
//  · 동 포탈 '이야기의 문': 7물결을 버티면 열리고 2물결 동안 열려 있다. 걸어 들어가면 그 보스의 지역 테마로 만든 작은 방에서 조종 영웅 혼자 보스 한 명과 싸운다(일기토).
//    그동안 본진은 1초마다 수식으로 굴린다(막기 비율 상한 0.95). '돌아가기'를 누르면 보스는 체력을 유지한 채 기다린다. 쓰러지면 판이 끝나지 않고 본진으로 돌아온다.
//  · 보스 명단은 스토리 지역 명단에서 boss 로 표시된 29명(서사 순서). 맘몬 지도 파일은 건드리지 않고 그 지역 보스만 불러온다.
//  · 혼자 하기 전용(멀티는 예전 방식 그대로). 새 키 없음. 일반 몹 바닥 예고 없음. 새 WebGL 문맥·캔버스를 만들지 않는다.
//  켜기: 난이도 창의 '본진 방어전' 칸(localStorage storyworld.r1430.wings {"on":true}). 기본 끔 — 끄면 이 파일은 아무것도 바꾸지 않는다.
//  북 포탈(무한의 탑 R1431)용 고리: registerWing('N',{title,ready,enter}).
(()=>{'use strict';
if(window.__STORYWORLD_SURVIVAL_WINGS_R1430__)return;
const REV='R1430-wings-1',KEY='storyworld.r1430.wings';
const C=Object.freeze({WAVES_PER_REGION:7,PORTAL_EVERY:7,PORTAL_OPEN:2,NEST_DOWN:3,REST:20,FIGHT_MAX:90,HUNT_RESPAWN:90,NEST_R:22,NEST_SHIFT:3.5,HUNT_R:15,PORTAL_R:26,ENTER_R:1.5,BLOCK_MAX:.95,HOLD:8,SIM_RATE:2,DUEL_W:26,DUEL_H:20,RETURN_WARN:.4,LOSE_HP:.4,WIN_WAIT:2.2,NEST_REWARD:12,NEST_DPS_CAP:.12,HUNT_REWARD:8,BOSS_REWARD:40});
const NEST_IMG='assets/r1177/rift-blood.webp',PORTAL_IMG='assets/r1430/portal-gold.webp',SHEET=Object.freeze({w:256,h:256,n:7,py:215,fps:10});
const SIDES=Object.freeze(['E','S','W','N']),SIDE_NAME=Object.freeze({E:'동쪽',S:'남쪽',W:'서쪽',N:'북쪽'});
// 동 · 이야기의 문 — 스토리 지역 명단에서 boss 인 29명(서사 순서, 2026-12-07 main cb9cd99f 실행 중 명단에서 뽑음. 이름은 안내용이고 실제 보스는 그 지역 명단을 그대로 부른다).
const EAST=Object.freeze([['dist00','뿌리의 문지기'],['dist06','발록 · 지옥의 문지기'],['ep1a08','병원 심부의 집도의'],['ep1a11','루시퍼 · 가면 벗은 초천사'],['ep1b02','나태에 잠식된 남자'],['ep1b03','호텔 부매니저 · 레비아탄'],['ep1b04','최고급 호텔의 총주방장 · 탐식의 귀 베엘제붑'],['ep1b05','붉은 하이힐의 서윤'],['ep1b06','회장에게 고용된 총지배인 · 맘몬'],['ep1b06b','소년이 된 총지배인 · 맘몬'],['ep1b07','불을 지른 청소부 · 분노의 귀'],['ep1b08','백색 정장의 호텔 그룹 회장'],['ep1b09','사이보그 회장 · 생체 부트로더'],['u203','컨트롤러 · 기억의 문'],['last305','고블린 추장'],['last301','타락천사 기사'],['last303','불면귀'],['kair05','대수문장 01'],['kair06','대수문장 02'],['kair07','대수문장 04'],['kair09','망각 묘지기 · 삭제된 선택'],['kair10','대수문장 06'],['kair02','아르벨리아를 묶은 변조 명령'],['kair03','세이렌 모르'],['hando03','EGO 강탈 악몽왕'],['murder03','파란불'],['cult02','네트워크 합창체'],['cult03','이단의목사 한리안'],['cult04','교만의 사이보그 교주']].map(r=>Object.freeze({id:r[0],name:r[1]})));
const stats={runs:0,waves:0,regions:0,nestsDown:0,nestsUp:0,hunts:0,huntClears:0,duels:0,wins:0,leaves:0,losses:0,simSteps:0,returns:0,forced:0,backFail:0,draws:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,400);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fin=(v,d)=>Number.isFinite(+v)?+v:d;

// ── 켜고 끄기 ──
let prefs={on:false};try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');prefs.on=!!(s&&s.on===true);}catch(_){prefs.on=false;}
const enabled=()=>prefs.on===true;
function setEnabled(v){prefs.on=v===true;try{localStorage.setItem(KEY,JSON.stringify({on:prefs.on}));}catch(_){}return prefs.on;}

// ── 순수 함수(QA 가 CPU 에서 부른다) ──
// R600 arena 와 같은 규칙(지도 크기 그대로의 직사각형, 테두리 한 칸은 벽).
function arenaOf(bounds){const b=Array.isArray(bounds)&&bounds.length===4&&bounds.every(Number.isFinite)?bounds:[0,0,60,60];
 const x0=Math.floor(b[0])+1,y0=Math.floor(b[1])+1,x1=Math.max(x0+8,Math.ceil(b[2])-1),y1=Math.max(y0+8,Math.ceil(b[3])-1);return {x0,y0,x1,y1,w:x1-x0,h:y1-y0,cx:(x0+x1)/2,cy:(y0+y1)/2};}
// 코어에서 want 칸 떨어진 고리. 작은 지도에서는 벽 안쪽으로 당긴다(최소 3.2칸).
const ringR=(A,want)=>Math.max(3.2,Math.min(want,Math.min(A.w,A.h)/2-1.2));
function sidePos(A,side,r,shift=0){const s=Math.min(shift,Math.min(A.w,A.h)/2-1.2);
 if(side==='E')return {side,x:A.cx+r,y:A.cy+s};if(side==='S')return {side,x:A.cx-s,y:A.cy+r};if(side==='W')return {side,x:A.cx-r,y:A.cy-s};return {side:'N',x:A.cx+s,y:A.cy-r};}
// 출현 둥지 넷(동·남·서·북). 포탈 자리(변의 정가운데)와 겹치지 않게 변을 따라 조금 비켜 둔다.
function nestSpots(A){const r=ringR(A,C.NEST_R);return SIDES.map(s=>sidePos(A,s,r,C.NEST_SHIFT));}
// 사냥터 넷(대각선 네 귀퉁이).
function huntSpots(A){const d=ringR(A,C.HUNT_R)/Math.SQRT2+.01;return [[1,1],[-1,1],[-1,-1],[1,-1]].map(([sx,sy])=>({x:A.cx+sx*d,y:A.cy+sy*d}));}
function portalSpot(A,side){return sidePos(A,SIDES.includes(side)?side:'E',ringR(A,C.PORTAL_R),0);}
// 물결 크기: 물결 번호로 늘다가 상한(PC 60·저사양 36), 난이도 몹 수 배율을 곱한다.
function waveSize(n,diffCap,low){const k=Math.max(1,Math.floor(fin(n,1))),top=low?36:60;return Math.round(clamp((8+1.5*k)*clamp(fin(diffCap,1),.5,2),6,top));}
const waveKind=n=>{const k=Math.floor(fin(n,0));return k>0&&k%C.WAVES_PER_REGION===0?'mid':'normal';};
const waveNew=size=>({n:1,phase:'spawn',left:Math.max(0,Math.floor(fin(size,0))),rest:0,done:0,fight:0});
function waveClean(w){const n=Math.max(1,Math.floor(fin(w&&w.n,1))),phase=w&&(w.phase==='spawn'||w.phase==='fight'||w.phase==='rest')?w.phase:'spawn';
 return {n,phase,left:Math.max(0,fin(w&&w.left,0)),rest:Math.max(0,fin(w&&w.rest,C.REST)),done:clamp(Math.floor(fin(w&&w.done,n-1)),0,n),fight:Math.max(0,fin(w&&w.fight,0))};}
// 물결 한 걸음. ev: 'start'(다음 물결 시작 — 부르는 쪽이 left 를 채운다) · 'done'(물결 끝) · null. region: 이 물결로 7물결이 차서 바탕 지역을 넘길 차례.
function waveStep(w0,dt0,alive0){const w=waveClean(w0),dt=clamp(fin(dt0,0),0,60),alive=Math.max(0,fin(alive0,0));let ev=null,region=false;
 if(w.phase==='spawn'){if(w.left<=0){w.phase='fight';w.fight=0;}}
 else if(w.phase==='fight'){w.fight+=dt;if(alive<=0||w.fight>=C.FIGHT_MAX){w.done=w.n;w.phase='rest';w.rest=C.REST;w.fight=0;ev='done';region=w.done%C.WAVES_PER_REGION===0;}}
 else{w.rest-=dt;if(w.rest<=0){w.rest=0;w.n++;w.phase='spawn';w.left=0;ev='start';}}
 return {w,ev,region};}
// 동 포탈: 버틴 물결(done)이 7의 배수가 되면 열려 2물결 동안. 그 창(key)에서 이겼으면 닫힌다. 명단을 다 깨면 열리지 않는다.
function portalInfo(done,wonKey,idx,total){const d=Math.max(0,Math.floor(fin(done,0))),key=Math.floor(d/C.PORTAL_EVERY),i=Math.floor(fin(idx,-1));
 return {open:key>=1&&d-key*C.PORTAL_EVERY<C.PORTAL_OPEN&&key!==wonKey&&i>=0&&i<fin(total,0),key,closesAt:key*C.PORTAL_EVERY+C.PORTAL_OPEN};}
const eastAt=i=>Number.isInteger(i)&&i>=0&&i<EAST.length?EAST[i]:null;
// 둥지
const nestsNew=()=>SIDES.map(side=>({side,downUntil:0}));
const nestUp=(n,done)=>!(fin(done,0)<fin(n&&n.downUntil,0));
function nestBreak(n,done){n.downUntil=Math.max(0,Math.floor(fin(done,0)))+C.NEST_DOWN;return n.downUntil;}
const activeSides=(ns,done)=>(ns||[]).filter(n=>nestUp(n,done)).map(n=>n.side);
const nestHp=(base,done)=>Math.max(1,Math.round(Math.max(1,fin(base,1))*(4+.5*clamp(fin(done,0),0,40))));
// 본진 간이 계산(나가 있는 동안 1초마다). 막기 비율 = 배치 영웅·코어 화력 × 도착까지 시간 ÷ 물결 체력 합, 상한 0.95.
function blockRatio(dps,mobs,mobHp){if(!(mobs>0))return C.BLOCK_MAX;const hp=mobHp>0?+mobHp:1;return clamp(fin(Math.max(0,fin(dps,0))*C.HOLD/(mobs*hp),0),0,C.BLOCK_MAX);}
function baseSim(st,dt0,p0){const p=p0||{},dt=clamp(fin(dt0,0),0,5),dps=Math.max(0,fin(p.dps,0)),mobHp=Math.max(1,fin(p.mobHp,1)),mobDmg=Math.max(0,fin(p.mobDmg,8)),coreMax=fin(p.coreMax,0)>0?+p.coreMax:900,regen=Math.max(0,fin(p.regen,0)),heal=Math.max(0,fin(p.heal,0)),cap=fin(p.cap,0)>0?+p.cap:40;
 const size=typeof p.size==='function'?p.size:k=>waveSize(k,1,false);
 let core=clamp(fin(st&&st.core,coreMax),0,coreMax),mobs=clamp(fin(st&&st.mobs,0),0,cap),w=st&&st.w?waveClean(st.w):waveNew(size(1));
 if(st&&(st.over===true||Number.isFinite(+st.core)&&+st.core<=0))return {core:0,mobs,w,over:true};/* 부서진 코어는 재생·처치 회복으로 되살아나지 않는다 */
 if(w.phase==='spawn'&&w.left>0){const a=Math.max(0,Math.min(w.left,C.SIM_RATE*dt,cap-mobs));w.left-=a;mobs+=a;if(w.left<1e-6)w.left=0;}
 const kills=Math.min(mobs,dps*dt/mobHp),incoming=mobs*(1-blockRatio(dps,mobs,mobHp))*mobDmg*1.1*dt;mobs=Math.max(0,mobs-kills);
 core=clamp(core+regen*dt+kills*heal-incoming,0,coreMax);
 const hold=w.phase==='rest'&&w.done>0&&w.done%C.WAVES_PER_REGION===0;/* 지역 경계: 나가 있는 동안 바탕 지역은 바뀌지 않는다 */
 if(!hold){const r=waveStep(w,dt,mobs<.5?0:mobs);w=r.w;if(r.ev==='start')w.left=Math.max(0,Math.floor(fin(size(w.n),0)));}
 return {core,mobs,w,over:core<=0};}
const returnMobs=(m,cap)=>clamp(Math.round(fin(m,0)),0,Math.max(0,Math.floor(fin(cap,0))));
// 일기토 방: 그 지역 지도 한가운데의 작은 직사각형(R600 arena 에 넘길 bounds).
function duelBox(bounds){const A=arenaOf(bounds),w=Math.min(C.DUEL_W,A.w),h=Math.min(C.DUEL_H,A.h),x0=clamp(Math.floor(A.cx-w/2),A.x0,A.x1-w),y0=clamp(Math.floor(A.cy-h/2),A.y0,A.y1-h);return [x0-1,y0-1,x0+w+1,y0+h+1];}

// ── 다른 구역 고리(남·서·북은 다음 묶음, 북은 무한의 탑 R1431) ──
const wings={};
function registerWing(side,h){if(side!=='S'&&side!=='W'&&side!=='N')return false;if(!h||typeof h.title!=='string'||typeof h.ready!=='function'||typeof h.enter!=='function')return false;wings[side]={title:h.title,ready:h.ready,enter:h.enter};return true;}

// ── 실행 ──
const SV=()=>G(()=>window.__STORYWORLD_SURVIVAL_R600__,null),B=()=>G(()=>SV().wings,null),RP=()=>G(()=>SV().pure,null),HD=()=>G(()=>window.__STORYWORLD_HERO_DEFENSE_R720__,null);
const now=()=>G(()=>time,0);
const diffCap=S=>G(()=>RP().diffOf(S.diff).cap,1);
let X=null;
function ensureRun(){const b=B(),S=b&&b.S();if(!S||!b.on())return null;
 if(!X||X.S!==S){X={S,w:waveNew(waveSize(1,diffCap(S),b.low())),nests:nestsNew().map(n=>({...n,e:null,x:0,y:0})),hunts:[],portal:null,room:null,idx:0,wonKey:-1,keep:{},duel:null,sim:null,simP:null,simAcc:0,back:null,busy:false,retryAt:0,regionAt:NaN,spawnAt:0,side:0,mobDmg:8,wasOpen:false,upkeepAt:0,uiAt:0,suspended:false,midFor:0};stats.runs++;uiHide();}
 return X;}
const arena=()=>G(()=>room.survivalR600.arena,null),centre=()=>G(()=>room.survivalR600.centre,null),rosterNow=()=>G(()=>room.survivalR600.roster,null);
const free=q=>!G(()=>blocked(q.x,q.y,.45,room),false);
function near(pos,r,A){for(let t=0;t<12;t++){const a=Math.random()*Math.PI*2,d=Math.random()*r,q={x:clamp(pos.x+Math.cos(a)*d,A.x0+.8,A.x1-.8),y:clamp(pos.y+Math.sin(a)*d,A.y0+.8,A.y1-.8)};if(free(q))return q;}return {x:clamp(pos.x,A.x0+.8,A.x1-.8),y:clamp(pos.y,A.y0+.8,A.y1-.8)};}
const prop=(kind,side,q,label)=>({id:'r1430:'+kind+':'+side,r1430:kind,r1430Side:side,x:q.x,y:q.y,solid:false,visible:true,autoTargetEligible6:false,label,height:70});
const give=n=>{try{HD()?.give?.(n);}catch(e){fail(e);}};
const say=(t,s)=>{try{toast(t,s||2.6);}catch(_){}};
const snd=k=>{try{if(typeof sound==='function')sound(k);}catch(_){}};

// 방에 들어온 직후(R600 go 가 부른다): 본진이면 둥지·사냥터·포탈 자리를 잡고, 일기토 방이면 보스를 세운다.
function entered(kind,r){const x=ensureRun();if(!x||!r)return;const b=B(),S=x.S,A=r.survivalR600.arena;x.room=r;x.regionAt=NaN;x.spawnAt=0;x.upkeepAt=0;
 if(kind==='duel'){const D=x.duel;uiHide();if(!D){return;}const R=r.survivalR600.roster,c=r.survivalR600.centre,src=R&&R.boss;
  const e=src?b.boss(src,{x:c.x,y:c.y-Math.min(4,A.h/2-1.5)},true,x.keep[D.idx]):null;
  if(!e){D.state='abort';return;}e.r1430Duel=true;D.boss=e;D.state='in';D.t0=now();S.bossUp=true;stats.duels++;
  try{b.narrate(b.scenes(D.id,'post'));}catch(err){fail(err);}say('일기토 · '+e.name+' — 본진은 배치 영웅과 정화 코어가 지킵니다',3.6);snd('boss');return;}
 // 본진
 const ns=nestSpots(A);for(let i=0;i<x.nests.length;i++){const n=x.nests[i];n.x=ns[i].x;n.y=ns[i].y;n.e=null;r.props.push(prop('nest',n.side,n,'출현 둥지'));}
 const ps=portalSpot(A,'E');x.portal={x:ps.x,y:ps.y};r.props.push(prop('portal','E',ps,'이야기의 문'));
 for(const k of ['S','W','N'])if(wings[k]){const q=portalSpot(A,k);r.props.push(prop('wing',k,q,wings[k].title));}
 const lowFx=b.low();x.hunts=huntSpots(A).map(q=>({x:q.x,y:q.y,mobs:[],respawnAt:0,want:lowFx?2:3,cleared:false}));
 if(x.back){const bk=x.back;x.back=null;stats.returns++;
  if(bk.sim){S.core.hp=clamp(fin(bk.sim.core,S.core.hp),1,b.coreStats().max);x.w=waveClean(bk.sim.w);const n=returnMobs(bk.sim.mobs,b.cap()),c=r.survivalR600.centre;
   for(let k=0;k<n;k++){const a=Math.random()*Math.PI*2,d=7+Math.random()*4;waveMob({x:clamp(c.x+Math.cos(a)*d,A.x0+.8,A.x1-.8),y:clamp(c.y+Math.sin(a)*d,A.y0+.8,A.y1-.8)},false);}}
  if(bk.won){give(C.BOSS_REWARD);say('보스 처치 · 정화 결정 +'+C.BOSS_REWARD+' · 동 구역 '+x.idx+' / '+EAST.length,3.4);}
  else if(bk.lost)say('일기토에서 쓰러져 본진으로 돌아왔습니다 · 문이 열려 있는 동안 다시 도전할 수 있습니다',3.6);
  else if(bk.left)say('본진으로 돌아왔습니다 · 보스는 남은 체력 그대로 기다립니다',3.2);}
 x.wasOpen=portalNow().open;}
// 물결 몹 하나(그 지역 일반 몹, 13번째마다 정예). 모두 코어로 행진한다.
function waveMob(at,elite){const x=X,b=B(),R=rosterNow();if(!R||!R.normal.length)return null;const src=R.normal[(x.S.serial||0)%R.normal.length],e=b.spawn(src,at);if(!e)return null;
 b.swarm(e,!!elite);e.r600Core=true;e.r1430Wave=true;if(e.damage>0)x.mobDmg=e.damage;return e;}
function nestGuard(n){const x=X,b=B(),R=rosterNow(),A=arena();if(!R||!R.normal.length||!A)return null;const i=SIDES.indexOf(n.side),src=R.normal[i%R.normal.length],e=b.spawn(src,near(n,1.2,A));if(!e)return null;
 b.swarm(e,true);e.r600Core=false;e.r1430Nest=n.side;e.maxHp=e.hp=nestHp(e.maxHp,x.w.done);/* 정예 체력의 4배에서 시작해 물결마다 +0.5배(상한 24배) */b.guard(e,C.NEST_DPS_CAP);/* 영웅 화력이 아무리 높아도 한순간에 터지지 않는다(초당 최대 체력 12% → 7초 남짓) */e.speed=0;/* 둥지는 자리를 지킨다(끌려 나와 코어 옆에서 죽지 않게) */e.homeX=e.x;e.homeY=e.y;e.name='출현 둥지 · '+String(e.name||'').replace(/ · 짙은 형상$/,'');
 if(e.combatProfile)e.combatProfile={...e.combatProfile,aggro:9};stats.nestsUp++;return e;}
function huntMob(h,k){const b=B(),R=rosterNow(),A=arena();if(!R||!R.normal.length||!A)return null;const src=R.normal[(k+1)%R.normal.length],e=b.spawn(src,near(h,1.6,A));if(!e)return null;
 b.swarm(e,false);e.r600Core=false;e.r1430Hunt=true;e.maxHp=e.hp=Math.max(1,Math.round(e.maxHp*2));e.speed=(e.speed||1)*.75;e.homeX=h.x;e.homeY=h.y;if(e.combatProfile)e.combatProfile={...e.combatProfile,aggro:6.5};stats.hunts++;return e;}
// 둥지·사냥터 돌보기(0.5초마다).
function upkeep(t){const x=X,b=B(),done=x.w.done;
 for(const n of x.nests){const up=nestUp(n,done);
  if(n.e&&!b.living(n.e)){n.e=null;if(up){nestBreak(n,done);stats.nestsDown++;give(C.NEST_REWARD);say(SIDE_NAME[n.side]+' 출현 둥지가 무너졌습니다 · '+C.NEST_DOWN+'물결 동안 잠잠 · 정화 결정 +'+C.NEST_REWARD,3.2);snd('clear');}}
  else if(!n.e&&up){n.e=nestGuard(n);}}
 x.hunts.forEach((h,k)=>{h.mobs=h.mobs.filter(e=>b.living(e));
  if(!h.mobs.length){if(!h.cleared&&h.spawned){h.cleared=true;h.respawnAt=t+C.HUNT_RESPAWN;stats.huntClears++;give(C.HUNT_REWARD);say('사냥터 정리 · 정화 결정 +'+C.HUNT_REWARD,2);}
   if(!h.spawned||h.cleared&&t>=h.respawnAt){for(let i=0;i<h.want;i++){const e=huntMob(h,k+i);if(e)h.mobs.push(e);}h.spawned=true;h.cleared=false;}}});}
const portalNow=()=>X?portalInfo(X.w.done,X.wonKey,X.idx,EAST.length):{open:false,key:0};
const waveAlive=()=>{let n=0;for(const e of room.enemies)if(e.r1430Wave&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead')n++;return n;};
function simParams(){const b=B(),S=X.S,atk=b.baseAtk(),cs=b.coreStats(),P=RP(),lowFx=b.low(),dc=diffCap(S);
 return {dps:atk*fin(G(()=>HD().dpsMul(),0),0)+atk*1.1*cs.dmg*cs.shots/Math.max(.2,cs.rate),mobHp:P.mobHp(S.i,S.loop,S.diff,atk,false),mobDmg:X.mobDmg,coreMax:cs.max,regen:cs.regen,heal:cs.heal,cap:Math.max(10,b.cap()),size:k=>waveSize(k,dc,lowFx)};}

// 한 프레임(R600 step 이 부른다). 참 = 이 프레임은 여기서 돌렸다.
function step(dt){const x=ensureRun();if(!x)return false;const b=B(),S=x.S,t=now();if(x.busy||x.suspended)return true;
 if(G(()=>room.survivalR600.duelR1430===true,false))return duelStep(dt,t);
 if(x.room!==room)entered('base',room);
 b.tokens();b.coreTick(dt);if(S.over)return true;
 if(Number.isFinite(x.regionAt)){b.gemTick(dt,true);if(t>=x.regionAt&&!b.gemCount()&&!b.busy()&&!G(()=>modal,false)){x.regionAt=NaN;x.busy=true;stats.regions++;Promise.resolve(b.next()).catch(fail).finally(()=>{x.busy=false;});}ui(t);return true;}
 b.gemTick(dt,false);
 for(const n of x.nests){const e=n.e;if(e&&(e.x!==e.homeX||e.y!==e.homeY)){e.x=e.homeX;e.y=e.homeY;}}/* 둥지는 밀려나지 않는다 */
 if(t>=x.upkeepAt||t<x.upkeepAt-1){x.upkeepAt=t+.5;upkeep(t);}
 const alive=waveAlive(),A=arena();
 if(x.w.phase==='spawn'&&x.w.left>0&&(t>=x.spawnAt||t<x.spawnAt-1)){x.spawnAt=t+.35;const sides=activeSides(x.nests,x.w.done);
  if(!sides.length)x.w.left=0;/* 둥지를 넷 다 부쉈으면 이 물결은 오지 않는다 */
  else{const cap=Math.max(10,b.cap()-(b.low()?10:12)),n=Math.min(3,x.w.left,cap-alive);
   if(x.midFor===x.w.n&&n>0){x.midFor=0;const R=rosterNow(),sd=sides[x.side%sides.length],nest=x.nests.find(q=>q.side===sd),q=near(nest,1.5,A);
    if(R&&R.mid){const e=b.boss(R.mid,q,false);if(e){e.r600Core=true;e.r1430Wave=true;say('정예 물결 · '+e.name,3);snd('boss');}}
    else for(let k=0;k<3;k++)waveMob(near(nest,1.5,A),true);}
   for(let k=0;k<n;k++){const sd=sides[(x.side++)%sides.length],nest=x.nests.find(q=>q.side===sd);if(waveMob(near(nest,1.5,A),(S.serial%13)===12))x.w.left--;else break;}}}
 const r=waveStep(x.w,dt,waveAlive());x.w=r.w;
 if(r.ev==='start'){x.w.left=waveSize(x.w.n,diffCap(S),b.low());x.midFor=waveKind(x.w.n)==='mid'?x.w.n:0;S.phase='pre';say('물결 '+x.w.n+(x.midFor?' · 정예 물결':''),2);}
 else if(r.ev==='done'){stats.waves++;if(waveAlive()>0)stats.forced++;/* 남은 적이 90초 넘게 안 죽어 넘긴 물결 */if(r.region){x.regionAt=t+C.WIN_WAIT;S.phase='clear';/* 배치 영웅 정화 보너스(R720)는 이 단계 표시를 본다 */try{b.prefetch();}catch(e){fail(e);}say('물결 '+x.w.done+' 정화 완료 · 다음 장으로 넘어갑니다',2.6);snd('clear');}else say('물결 '+x.w.done+' 막음 · '+C.REST+'초 숨 고르기',2);}
 // 포탈
 const pi=portalNow();if(pi.open&&!x.wasOpen){const ent=eastAt(x.idx);say('동쪽 「이야기의 문」이 열렸습니다 · '+(ent?ent.name:'')+' · '+C.PORTAL_OPEN+'물결 동안',4);snd('boss');}x.wasOpen=pi.open;
 const p=G(()=>player,null);
 if(p&&p.hp>0&&!b.busy()&&!G(()=>modal,false)){
  if(pi.open&&x.portal&&Math.hypot(p.x-x.portal.x,p.y-x.portal.y)<C.ENTER_R){enterDuel(pi.key);return true;}
  for(const k of ['S','W','N']){const h=wings[k];if(!h||!G(()=>h.ready()===true,false))continue;const q=portalSpot(A,k);if(Math.hypot(p.x-q.x,p.y-q.y)<C.ENTER_R){enterWing(k,h);return true;}}}
 ui(t);return true;}
function enterDuel(key){const x=X,b=B(),S=x.S,ent=eastAt(x.idx);if(!ent||x.busy)return false;x.busy=true;
 x.simP=simParams();x.sim={core:S.core.hp,mobs:waveAlive(),w:waveClean(x.w),over:false};x.simAcc=0;b.creditGems();x.duel={idx:x.idx,id:ent.id,name:ent.name,key,boss:null,state:'enter',leave:false,t0:now()};
 const box=duelBox(G(()=>window.__STORYWORLD_EXPLORATION__.layout(ent.id).bounds,null));
 Promise.resolve(b.go(S.i,{duel:{id:ent.id,box}})).then(ok=>{x.busy=false;if(!ok||!G(()=>room.survivalR600.duelR1430===true,false)){x.duel=null;stats.backFail++;say('문이 열리지 않았습니다 · 잠시 뒤 다시 들어가 보세요',3);if(!SV().here())goBack({});else S.ready=true;/* R600 go 는 실패하면 ready 를 되돌리지 않는다 */}}).catch(e=>{x.busy=false;x.duel=null;fail(e);});return true;}
function goBack(bk){const x=X,b=B();if(x.busy)return;const t=performance.now();if(t<x.retryAt)return;x.busy=true;x.back=bk;x.duel=null;uiHide();
 Promise.resolve(b.go(x.S.i,{back:true})).then(ok=>{x.busy=false;if(!ok){stats.backFail++;x.retryAt=performance.now()+2000;x.back=bk;x.S.ready=true;/* 다음 프레임에 다시 시도 */}}).catch(e=>{x.busy=false;x.retryAt=performance.now()+2000;fail(e);});}
function duelStep(dt,t){const x=X,b=B(),S=x.S,D=x.duel;
 if(!D){goBack(x.back||{sim:x.sim});return true;}
 b.tokens();if(b.gemCount())b.creditGems();
 x.simAcc+=dt;let guard=0;while(x.simAcc>=1&&guard++<5){x.simAcc-=1;x.sim=baseSim(x.sim,1,x.simP);stats.simSteps++;}if(x.simAcc>5)x.simAcc=0;
 S.core.hp=x.sim.core;if(x.sim.over){S.core.hp=0;uiHide();b.over('core');return true;}
 if(D.state==='in'){const e=D.boss,alive=e&&b.living(e);
  if(!alive){if(!room.enemies.some(q=>b.living(q))){D.state='won';D.wonAt=t;x.idx++;x.wonKey=D.key;delete x.keep[D.idx];stats.wins++;say('일기토 승리 · '+D.name,3);snd('clear');}}
  else if(D.leave){D.state='leave';x.keep[D.idx]=clamp(e.hp/Math.max(1,e.maxHp),.01,1);stats.leaves++;}}
 if(D.state==='won'){if(t-D.wonAt>=C.WIN_WAIT)goBack({sim:x.sim,won:true});}
 else if(D.state==='leave')goBack({sim:x.sim,left:true});
 else if(D.state==='lost')goBack({sim:x.sim,lost:true});
 else if(D.state==='abort')goBack({sim:x.sim});
 ui(t);return true;}
// 일기토에서 쓰러짐(R600 showDeath 감싸기가 묻는다): 판을 끝내지 않고 체력 40% 로 본진에. 보스는 체력을 되찾는다.
function duelLost(){const x=X,D=x&&x.duel;if(!D||!G(()=>room.survivalR600.duelR1430===true,false))return false;
 try{player.hp=Math.max(1,maxHP()*C.LOSE_HP);player.invincible=Math.max(+player.invincible||0,2.5);player.invReason='귀환';}catch(e){fail(e);return false;}
 if(D.state==='in'||D.state==='enter'){D.state='lost';delete x.keep[D.idx];stats.losses++;}return true;}
function enterWing(k,h){const x=X,b=B();if(x.busy)return;x.busy=true;const api={suspend:()=>{x.suspended=true;},resume:()=>{x.suspended=false;x.back={};return b.go(x.S.i,{back:true});}};
 Promise.resolve().then(()=>h.enter(api)).catch(fail).finally(()=>{x.busy=false;});}

// ── 그리기(둥지·포탈은 그 방 소품 차례에 그린다 — 엔진 그리기 순서 안, 새 캔버스 없음) ──
const img=p=>{const im=G(()=>readyImage(p),null)?.image;return im&&(im.naturalWidth||im.width)>0?im:null;};
function drawWing(p){const x=X;if(!x||x.room!==G(()=>room,null))return;const t=now(),q=project(p.x,p.y),ah=Math.max(64,typeof actorHeight==='function'?actorHeight():70);
 let im=null,s=0,a=1,f=Math.floor(Math.max(0,t)*SHEET.fps)%SHEET.n,label='';
 if(p.r1430==='nest'){const n=x.nests.find(k=>k.side===p.r1430Side);if(!n||!nestUp(n,x.w.done))return;im=img(NEST_IMG);s=ah*1.9;a=.9;}
 else if(p.r1430==='portal'){const pi=portalNow();im=img(PORTAL_IMG);if(pi.open){s=ah*2.6;const ent=eastAt(x.idx);label='이야기의 문'+(ent?' · '+ent.name:'');}else{s=ah*1.5;a=.28;f=0;}}
 else{const h=wings[p.r1430Side];if(!h||!G(()=>h.ready()===true,false))return;im=img(PORTAL_IMG);s=ah*2.4;label=h.title;}
 if(!im||!(s>0)||!Number.isFinite(q.x)||!Number.isFinite(q.y))return;
 ctx.save();try{ctx.globalAlpha=a;ctx.drawImage(im,f*SHEET.w,0,SHEET.w,SHEET.h,q.x-s/2,q.y-s*SHEET.py/SHEET.h,s,s);stats.draws++;
  if(label&&typeof ctx.fillText==='function'){ctx.globalAlpha=1;ctx.font='bold 12px "Malgun Gothic",sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';const ty=q.y-s*.86;ctx.fillStyle='rgba(0,0,0,.85)';ctx.fillText(label,q.x+1,ty+1);ctx.fillStyle='#f0dca0';ctx.fillText(label,q.x,ty);}
 }catch(e){fail(e);}finally{ctx.restore();}}

// ── 안내(HUD 글·본진 상태 막대·포탈 방향) ──
const titleNow=()=>{const S=X&&X.S;if(!S)return '';const sid=S.ids[S.i];return String(G(()=>window.__STORYWORLD_SURVIVAL_SAMONG_R1006__.stage(sid).title,null)||G(()=>regionById[sid].title,'')||'');};
function hudText(){const x=X;if(!x)return '';if(x.duel)return '일기토 · '+x.duel.name+' · 동 구역 '+(x.duel.idx+1)+' / '+EAST.length;
 const w=x.w,up=x.nests.filter(n=>nestUp(n,w.done)).length,ph=Number.isFinite(x.regionAt)?'정화 완료':w.phase==='spawn'?'몰려오는 적':w.phase==='fight'?'남은 적 정리':'숨 고르기 '+Math.max(0,Math.ceil(w.rest))+'초';
 return '본진 방어 · '+titleNow()+' · 물결 '+w.n+' · '+ph+' · 둥지 '+up+'/4'+(portalNow().open?' · 동쪽 문 열림':'');}
function resultHtml(){const x=X;if(!x)return '';return '<p class="small">본진 방어전 · 물결 '+x.w.n+'까지 · 동 구역 보스 '+x.idx+' / '+EAST.length+' 처치</p>';}
const CSS='#r1430Base{position:fixed;left:50%;top:calc(104px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:8981;display:none;align-items:center;gap:8px;padding:3px 8px;white-space:nowrap;max-width:calc(100vw - 16px);border-radius:8px;background:rgba(10,7,9,.62);box-shadow:0 0 0 1px rgba(143,212,200,.3) inset;font:11px "Malgun Gothic",sans-serif;color:#e8e1d2;text-shadow:0 1px 2px #000;pointer-events:none}'+
 '#r1430Base.on{display:flex}#r1430Base .bar{width:84px;flex:0 0 auto;height:7px;border-radius:4px;background:rgba(0,0,0,.6);overflow:hidden}#r1430Base .bar i{display:block;height:100%;background:linear-gradient(90deg,#3fa59a,#a8f0e4)}#r1430Base.warn .bar i{background:linear-gradient(90deg,#c2452f,#ff9a7a)}#r1430Base.warn{box-shadow:0 0 0 1px rgba(255,122,90,.7) inset}'+
 '#r1430Base button{pointer-events:auto;min-height:30px;padding:3px 12px;white-space:nowrap;border-radius:6px;border:1px solid rgba(201,184,140,.55);background:#1d2a2f;color:#f1e7cf;font:12px "Malgun Gothic",sans-serif;cursor:pointer}#r1430Base.warn button{border-color:#ff9a7a;color:#fff}'+
 '#r1430Dir{position:fixed;left:50%;top:calc(104px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:8981;display:none;gap:8px;align-items:center;padding:3px 10px;white-space:nowrap;max-width:calc(100vw - 16px);overflow:hidden;border-radius:8px;background:rgba(10,7,9,.55);box-shadow:0 0 0 1px rgba(230,194,122,.4) inset;font:11px "Malgun Gothic",sans-serif;color:#f0dca0;text-shadow:0 1px 2px #000;pointer-events:none}#r1430Dir.on{display:flex}#r1430Dir b{display:inline-block;font-size:14px}'+
 'body.r600Modal #r1430Base,body.r600Modal #r1430Dir{display:none!important}'+
 '.r1430Opt{display:flex;gap:10px;align-items:flex-start;margin-top:12px;padding:10px 12px;border-radius:8px;border:1px solid rgba(230,194,122,.4);background:linear-gradient(180deg,rgba(32,26,30,.92),rgba(16,13,16,.95));color:#efe6d6;text-align:left;cursor:pointer}.r1430Opt input{width:20px;height:20px;margin-top:2px;flex:0 0 auto}.r1430Opt b{display:block;font-size:14px;color:#f0dca0}.r1430Opt span{display:block;font-size:12px;line-height:1.45;opacity:.88}';
let baseEl=null,dirEl=null;
function css(){try{if(!document.getElementById('r1430Style')){const st=document.createElement('style');st.id='r1430Style';st.textContent=CSS;document.head.appendChild(st);}}catch(e){fail(e);}}
function uiHide(){try{baseEl?.classList?.remove('on');dirEl?.classList?.remove('on');}catch(_){}}
function ui(t){const x=X;if(!x||t<x.uiAt&&t>x.uiAt-1)return;x.uiAt=t+.25;try{css();
 if(x.duel){if(!baseEl||!baseEl.isConnected){baseEl=document.createElement('div');baseEl.id='r1430Base';baseEl.innerHTML='<span class="t"></span><span class="bar"><i></i></span><button type="button" id="r1430Return">돌아가기</button>';document.body.appendChild(baseEl);
   baseEl.querySelector('button').onclick=()=>{try{const D=X&&X.duel;if(D&&D.state==='in')D.leave=true;}catch(e){fail(e);}};}
  const mx=Math.max(1,x.simP?.coreMax||1),r=clamp(x.sim.core/mx,0,1),won=x.duel.state==='won';baseEl.querySelector('.t').textContent=won?'보스 처치 · 본진으로 돌아갑니다':'본진 · 코어 '+Math.round(r*100)+'% · 남은 적 '+Math.round(x.sim.mobs)+' · 물결 '+x.sim.w.n;
  baseEl.querySelector('.bar i').style.width=(r*100).toFixed(1)+'%';baseEl.classList.toggle('warn',r<C.RETURN_WARN);baseEl.querySelector('button').style.display=won?'none':'';baseEl.classList.add('on');dirEl?.classList?.remove('on');return;}
 baseEl?.classList?.remove('on');const pi=portalNow(),p=G(()=>player,null);
 if(pi.open&&x.portal&&p){if(!dirEl||!dirEl.isConnected){dirEl=document.createElement('div');dirEl.id='r1430Dir';dirEl.innerHTML='<b>➤</b><span></span>';document.body.appendChild(dirEl);}
  const a=project(p.x,p.y),q=project(x.portal.x,x.portal.y),ang=Math.atan2(q.y-a.y,q.x-a.x),d=Math.hypot(p.x-x.portal.x,p.y-x.portal.y),ent=eastAt(x.idx);
  dirEl.querySelector('b').style.transform='rotate('+(Number.isFinite(ang)?ang:0).toFixed(2)+'rad)';dirEl.querySelector('span').textContent='이야기의 문 · '+(ent?ent.name:'')+' · '+Math.round(d)+'칸 · 물결 '+pi.closesAt+' 뒤 닫힘';dirEl.classList.add('on');}
 else dirEl?.classList?.remove('on');}catch(e){fail(e);}}
// 난이도 창의 켜기 칸(R600 difficultyPicker 가 부른다).
function optionHtml(){css();return '<label class="r1430Opt"><input type="checkbox" id="r1430Wings"'+(enabled()?' checked':'')+'><div><b>본진 방어전 (혼자 하기)</b><span>몹이 네 방향 출현 둥지에서 정화 코어로 행진합니다. 나가서 둥지를 부수고 사냥터를 돌며, 7물결마다 열리는 동쪽 「이야기의 문」에서 보스와 일기토를 벌입니다. 일기토 동안 본진은 배치 영웅과 코어가 지킵니다.</span></div></label>';}
function optionBind(){try{const el=document.getElementById('r1430Wings');if(el)el.onchange=()=>{setEnabled(!!el.checked);};}catch(e){fail(e);}}

// ── 엔진 연결: 소품 그리기만 감싼다 ──
try{if(typeof drawProp==='function'){const base=drawProp;drawProp=function(p,...a){if(p&&p.r1430){if(G(()=>B().prePass(),false))return;try{drawWing(p);}catch(e){fail(e);}return;}return base.apply(this,[p,...a]);};}}catch(e){fail(e);}
// 판이 끝나거나 생존 밖으로 나가면 안내를 감춘다.
try{const iv=setInterval(()=>{try{if((baseEl||dirEl)&&!(G(()=>B().on(),false)&&G(()=>SV().here(),false)&&X&&!X.S.over))uiHide();}catch(_){}},500);iv?.unref?.();}catch(_){}

const state=()=>{const x=X,b=B();if(!x||!b||!b.on())return {on:enabled(),run:false};const t=now();return {on:enabled(),run:true,busy:x.busy,w:{...x.w},regionAt:x.regionAt,idx:x.idx,wonKey:x.wonKey,keep:{...x.keep},
 nests:x.nests.map(n=>({side:n.side,x:n.x,y:n.y,up:nestUp(n,x.w.done),downUntil:n.downUntil,alive:!!(n.e&&b.living(n.e)),hp:n.e?n.e.hp:0,maxHp:n.e?n.e.maxHp:0})),
 hunts:x.hunts.map(h=>({x:h.x,y:h.y,alive:h.mobs.filter(e=>b.living(e)).length,cleared:!!h.cleared,respawnIn:h.cleared?Math.max(0,h.respawnAt-t):0})),
 portal:{...portalNow(),x:x.portal?.x,y:x.portal?.y,name:eastAt(x.idx)?.name||null,id:eastAt(x.idx)?.id||null},
 duel:x.duel?{idx:x.duel.idx,id:x.duel.id,name:x.duel.name,state:x.duel.state,bossHp:x.duel.boss?x.duel.boss.hp:null,bossMax:x.duel.boss?x.duel.boss.maxHp:null}:null,sim:x.sim?{core:x.sim.core,mobs:x.sim.mobs,w:{...x.sim.w},over:!!x.sim.over}:null,hud:hudText()};};
window.__STORYWORLD_SURVIVAL_WINGS_R1430__=Object.freeze({revision:REV,enabled,setEnabled,registerWing,entered,step,duelLost,hudText,resultHtml,optionHtml,optionBind,paths:()=>[NEST_IMG,PORTAL_IMG],state,
 /* 검사·스크린샷용 */qa:Object.freeze({done:n=>{const x=ensureRun();if(!x)return false;const d=Math.max(0,Math.floor(+n)||0);x.w={n:Math.max(1,d),phase:'rest',left:0,rest:C.REST,done:d,fight:0};return true;},rest:v=>{if(!X)return false;X.w.rest=Math.max(0,+v||0);return true;},idx:i=>{const x=ensureRun();if(!x||!eastAt(Math.floor(+i)))return false;x.idx=Math.floor(+i);return true;},leave:()=>{const D=X&&X.duel;if(!D||D.state!=='in')return false;D.leave=true;return true;},simCore:v=>{if(!X||!X.sim)return false;X.sim.core=Math.max(0,+v||0);return true;},huntRespawn:()=>{if(!X)return false;for(const h of X.hunts)if(h.cleared)h.respawnAt=0;return true;}}),
 pure:Object.freeze({C,EAST,SIDES,arenaOf,ringR,sidePos,nestSpots,huntSpots,portalSpot,waveSize,waveKind,waveNew,waveStep,portalInfo,eastAt,nestsNew,nestUp,nestBreak,activeSides,nestHp,blockRatio,baseSim,returnMobs,duelBox}),
 inspect:()=>({revision:REV,on:enabled(),stats:{...stats},lastError,wings:Object.keys(wings)})});
})();
