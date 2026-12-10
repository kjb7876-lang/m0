// R1462 서사 인물 '악성 사념체' — 사용자 2026-12-10 "감정의탑뿐만아니라 게임 모든 서사스토리에"(인물마다 '<이름> 악성 사념체' 중간보스),
//  "다리없고 유령망령느낌으로 모션 뽑기좋게", "피안도 이토준지 다크판타지초현실주의 인간망령형으로",
//  "서사에맞는 프레임애니메이션 고유스킬공격1개씩은 보유하고 사용하도록". 기획 24명(1순위 13·2순위 11), 그림은 Dots(SW-2D-R1462/SN-xx).
//  · 등장: 그림이 들어온 구역만. 그 구역의 원래 중간보스가 쓰러지는 순간(게임 중 tick) 그 중간보스를 본떠(체력·피해·속도·AI 같음)
//    '두 번째 중간보스'를 숨김 상태로 방 적 목록 맨 뒤에 붙인다. 엔진 제단 흐름(summon3)이 살아 있는 중간보스를 먼저 부르므로
//    제단 → 원래 중간보스 → 제단 → 사념체 → 제단 → 보스 순서가 된다. makeRoom 결과(원래 적 계약 R81·R86)는 건드리지 않는다.
//    쓰러뜨린 사념체는 '<층>:<구역>' 으로 기억해(저장 복원 뒤 다시 안 나옴), 원래 중간보스가 다시 살아 있는 새 도전이면 지운다.
//    원래 중간보스·보스·일반 몹·서사 글은 그대로(서사 불변). 사념체가 살아 있으면 보스 단계로 안 넘어간다(엔진 그대로).
//  · 그림: R1377 방향 그림 표에 '<id>@<구역>' 항목(대기·걷기 3방향·공격 3방향·피격·죽음 + skill_cast_side)을 넣는다. 엔진 기본 그림 경로는 대기 첫 칸(body.webp).
//  · SN-01 r2(QA 12-10 8.31 미달 4가지): 외곽 흰 안개 테 빼기(r1462/dehalo.py), 시전 1·2칸 옆 조각 지움(despeck.py), skill_fx8 이름표 덩어리마다 4.4배+충돌 칸 금빛 섬광·먼지(fxtags.py),
//    walk_side 떠오름·자락 흔들림(walkbob.py). 원본은 r1462/src/SN-01, 고친 판 r1462/src/SN-01-r2.
//  · 고유 스킬: 깨어 있고(active) 영웅이 가까우면 쿨마다 시전 — 몸은 skill_cast_side 8칸(R1377 가 e.r1462Cast 를 보고 고름), 시전 중간에
//    영웅 둘레 자리마다 skill_fx 8칸 시트를 한 번 재생, 시트 충돌 칸(impact)에 그 자리 반지름 안이면 한 시전에 한 번 hurt.
//    바닥 예고 장판·도형 투사체 없음(시트 첫 칸들이 떨어지는 그림 = 신호). 시전자 몸과 겹치는 이펙트는 0.3(R1369).
//  끄기: localStorage['storyworld.r1462.thoughtform']='{"on":false}'. 점검: window.__STORYWORLD_THOUGHTFORM_R1462__.inspect()
(()=>{'use strict';
if(window.__STORYWORLD_THOUGHTFORM_R1462__)return;
const REV='R1462-thoughtform-3',KEY='storyworld.r1462.thoughtform';
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={rooms:0,spawned:0,casts:0,hits:0,fxDrawn:0,errors:0};let lastError=null,lastDraw=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const G=k=>{try{return Function('return typeof '+k+'!=="undefined"?'+k+':undefined')();}catch(_){return undefined;}};
const T=()=>{const t=G('time');return typeof t==='number'&&Number.isFinite(t)?t:0;};
const F6=[488,488,488,488,488,488];
// 시트 칸 수는 Dots 납품 규격(R1377 + skill_cast_side8·skill_fx8). feet 는 칸마다 발 줄(scripts 없이 PIL 로 잰 값).
const SHEETS=(dir,ft)=>{const o={};for(const [k,f,n] of [['idle_side','idle_side4',4],['walk_side','walk_side6',6],['walk_up','walk_up4',4],['walk_down','walk_down4',4],
 ['atk_side','atk_side6',6],['atk_up','atk_up6',6],['atk_down','atk_down6',6],['hit_side','hit_side3',3],['death_side','death_side6',6],['skill_cast_side','skill_cast_side8',8]])
 o[k]={path:dir+f+'.webp',n,feet:(ft&&ft[k])||F6.concat(F6).slice(0,n)};return o;};
// rain3: 영웅 자리와 둘레 두 자리(시간 차) — 위에서 떨어지는 시트(이름표·칼날 비)
// blades6: 그림자 칼 여섯 자루가 영웅 둘레에 차례로 / one: 한 판(실 창·비상벨 파동) / fan3: 빗방울 부채 세 박자 / sweep2: 기록지가 두 줄 훑음 / stamp3: 도장 셋
const LAYOUT={rain3:[[0,0,0],[1.45,-.85,.16],[-1.35,.95,.32]],blades6:[[0,0,0],[1.1,.35,.12],[-1.1,-.35,.24],[.45,1.05,.36],[-.45,-1.05,.48],[.9,-.8,.6]],
 one:[[0,0,0]],fan3:[[0,0,0],[.55,.35,.3],[-.55,-.35,.6]],sweep2:[[0,0,0],[0,.9,.18]],stamp3:[[0,0,0],[1.35,.7,.22],[-1.35,-.7,.44]]};
const TABLE=[
 {sn:'SN-01',zone:'ep1a10',base:'mb-ep1a10',nid:'r1462-sn01',name:'마지막 수호자 악성 사념체',dir:'assets/r1462/sn01/',vis:399,
  feet:{idle_side:[484,484,483,483],walk_side:[484,484,484,484,484,484]/* 떠오름 칸이라 발 줄은 떠오르기 전 값(QA 12-10 4번) */,walk_up:[482,482,482,482],walk_down:[486,486,486,486],atk_side:[483,484,481,482,483,483],
   atk_up:[482,482,482,483,482,482],atk_down:[486,486,483,483,486,486],hit_side:[483,484,483],death_side:[484,487,487,487,487,488],skill_cast_side:[483,488,488,488,488,488,488,483]},
  skill:{name:'수호자의 이름표',layout:'rain3',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.05,size:4.6,anchor:488,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}},
// SN-02~07 Dots 납품(12-10). anchor = 시트 칸에서 땅에 닿는 줄(가로로 뻗는 시트는 가운데 아래), flip = 오른쪽으로 뻗는 시트라 영웅이 왼쪽이면 뒤집음,
//  QA 12-10(6종 8.29~8.61 미달): 그림 크기 약 1.6배(size)·반지름 1.25배, 터지는 칸 진하게(r1462/fxpunch.py), 걷기 3방향 떠오름(walkbob.py, 발 줄은 떠오르기 전 값), 옅은 네모 안개 지움(clean8.py). 원본 src/SN-0x, 고친 판 SN-0x-r2.
//  pull = 맞으면 사념체 쪽으로 끌리는 칸 수(라우렌 실 창, 막힌 칸 앞에서 멈춤). 수치는 SN-01 기준에 스킬 모양만 다르게.
 {sn:'SN-04',zone:'murder01',base:'mb-murder01',nid:'r1462-sn04',name:'윤하람 악성 사념체',dir:'assets/r1462/sn04/',vis:398,
  feet:{idle_side:[486,486,486,486],walk_side:[486,486,486,486,486,486],walk_up:[488,488,488,488],walk_down:[486,486,486,486],atk_side:[486,488,488,487,487,486],atk_up:[488,488,488,488,488,488],atk_down:[486,488,488,487,487,486],hit_side:[484,484,486],death_side:[484,488,487,487,486,482],skill_cast_side:[486,488,488,488,488,488,488,486]},
  skill:{name:'받지 못한 전화',layout:'fan3',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.35,size:7.6,anchor:330,flip:1,dmgK:1.25,cast:1.0,release:.5,cd:9,first:4,range:8}},
 {sn:'SN-05',zone:'murder02',base:'mb-murder02',nid:'r1462-sn05',name:'장민재 악성 사념체',dir:'assets/r1462/sn05/',vis:404,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[487,487,487,487],atk_side:[488,487,487,488,488,488],atk_up:[488,488,488,488,488,488],atk_down:[487,488,488,488,488,487],hit_side:[488,488,488],death_side:[488,488,487,475,474,470],skill_cast_side:[488,488,488,488,487,488,488,488]},
  skill:{name:'지워진 출입 기록',layout:'sweep2',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.5,size:8.2,anchor:370,flip:1,dmgK:1.3,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
 {sn:'SN-06',zone:'murder04',base:'murder04-mid',nid:'r1462-sn06',name:'고서진 악성 사념체',dir:'assets/r1462/sn06/',vis:404,
  feet:{idle_side:[488,488,487,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[488,488,488,488],atk_side:[488,488,488,488,488,488],atk_up:[488,487,487,487,488,488],atk_down:[488,488,488,488,488,488],hit_side:[488,488,488],death_side:[488,488,486,488,488,487],skill_cast_side:[488,488,488,488,488,488,488,488]},
  skill:{name:'끊긴 비상벨',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.95,size:7.8,anchor:380,dmgK:1.35,cast:1.0,release:.5,cd:10,first:4,range:7}},
 {sn:'SN-07',zone:'murder03',base:'mb-murder03',nid:'r1462-sn07',name:'한이경 악성 사념체',dir:'assets/r1462/sn07/',vis:403,
  feet:{idle_side:[487,487,486,487],walk_side:[487,487,487,487,487,487],walk_up:[488,488,488,488],walk_down:[487,487,487,487],atk_side:[487,488,488,488,488,487],atk_up:[488,488,488,488,488,488],atk_down:[487,487,487,487,487,487],hit_side:[488,488,487],death_side:[488,488,488,488,487,484],skill_cast_side:[487,488,488,488,487,488,488,487]},
  skill:{name:'공실 도장',layout:'stamp3',fx:'skill_fx8',n:8,fps:10,impact:2,radius:1.25,size:6.2,anchor:400,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}}
];
// QA r2 미달로 뺀 것(12-10 11:42Z, SN-02 8.62 칼날 이펙트 가늚·SN-03 8.38 위 공격·두 몸 엉킴) — 새 그림이 오면 TABLE 로 옮긴다. 자산은 /mnt/project-files/r1462/held-webp
const HELD_R1462=[
 {sn:'SN-02',zone:'u202',base:'u202-mid',nid:'r1462-sn02',name:'의목사 B 악성 사념체',dir:'assets/r1462/sn02/',vis:397,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[487,487,488,487],atk_side:[488,488,487,487,488,488],atk_up:[488,488,488,488,488,488],atk_down:[487,487,487,487,487,487],hit_side:[488,487,488],death_side:[488,487,484,483,477,488],skill_cast_side:[488,488,488,488,488,488,488,488]},
  skill:{name:'구원의 칼날',layout:'blades6',fx:'skill_fx8',n:8,fps:12,impact:4,radius:1.05,size:5.8,anchor:486,dmgK:1.25,cast:1.0,release:.55,cd:9,first:4,range:8}},
 {sn:'SN-03',zone:'hando01',base:'mb-hando01',nid:'r1462-sn03',name:'라우렌 두 주인 악성 사념체',dir:'assets/r1462/sn03/',vis:403,
  feet:{idle_side:[487,487,487,487],walk_side:[487,487,487,487,487,487],walk_up:[487,487,487,487],walk_down:[487,487,487,487],atk_side:[487,488,488,488,488,487],atk_up:[487,488,488,488,488,487],atk_down:[487,487,487,487,487,487],hit_side:[488,488,487],death_side:[488,488,488,488,488,487],skill_cast_side:[487,487,487,487,488,488,488,487]},
  skill:{name:'기다리는 인형의 창',layout:'one',fx:'skill_fx8',n:8,fps:11,impact:2,radius:1.5,size:7.6,anchor:300,flip:1,pull:1.2,dmgK:1.2,cast:1.0,release:.5,cd:9.5,first:4,range:8}}
];
const BY_ZONE=new Map(TABLE.map(s=>[s.zone,s])),BY_NID=new Map(TABLE.map(s=>[s.nid,s]));
// ── 그림 표(R1377) ──
function registerArt(){const D=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!D||!D.enemies)return false;
 for(const s of TABLE){const k=s.nid+'@'+s.zone;if(D.enemies[k]&&D.enemies[k].r1462)continue;
  D.enemies[k]={name:s.name,game:s.name,r1462:s.sn,full:1,anyRef:1,own:1,idle:[],block:[],cell:512,foot:488,cx:256,sheets:SHEETS(s.dir,s.feet),vis:s.vis};}return true;}
// ── 방 만들기 ──
function copyActor(b){const c={};for(const [k,v] of Object.entries(b)){if(v&&typeof v==='object'){if(Array.isArray(v))c[k]=v.slice();else if(v instanceof Set)c[k]=new Set();else if(v instanceof Map)c[k]=new Map();
  else{try{c[k]=structuredClone(v);}catch(_){c[k]=null;}}}else c[k]=v;}return c;}
// R1346 보스 표: 사념체는 제 고유 스킬이 있으니(own) 공용 시그니처를 받지 않고, 이름 해시로 붙던 R330 재해(화산 등)도 끈다 — 고유 스킬이 묻히지 않게(사용자 12-10 '공용보다 고유 스킬 위주'). 공용 운석(R241)은 모든 보스 유지 규칙대로 둔다.
function registerIdentity(){const I=window.__STORYWORLD_BOSS_IDENTITY_R1346__;if(!I||typeof I.register!=='function')return false;for(const s of TABLE){try{I.register(s.nid,{own:true,disaster:false});}catch(err){fail(err);}}return true;}
function addTo(r,id,b){const s=BY_ZONE.get(String(id));if(!s||!b)return null;registerArt();registerIdentity();
 const c=copyActor(b);const zp=String(b.id||'').includes(':')?String(b.id).split(':')[0]:String(id);
 Object.assign(c,{id:zp+':'+s.nid,nativeId:s.nid,name:s.name,path:s.dir+'body.webp',midboss:true,boss:false,hp:b.maxHp,maxHp:b.maxHp,spawnState:'hidden',state:'idle',x:Number(b.homeX??b.x),y:Number(b.homeY??b.y),
  deadRecorded:false,attack:null,aim:null,r1462:s.sn,r1462Cast:null,floatR1462:true});
 r.enemies.push(c);r.r1462Spawned=s.nid;r.r1462Down=0;stats.spawned++;try{image(s.dir+s.skill.fx+'.webp');}catch(_){}stats.rooms++;return c;}
const DKEY='storyworld.r1462.defeated';let defeated={};try{const v=JSON.parse(localStorage.getItem(DKEY)||'{}');if(v&&typeof v==='object')defeated=v;}catch(_){}
const saveDef=()=>{try{localStorage.setItem(DKEY,JSON.stringify(defeated));}catch(_){}};
const layerNow=()=>String(G('layer')||'STORY');
function doneZone(id){try{const f=G('completed');return typeof f==='function'?!!f(id):false;}catch(_){return false;}}
// 방마다 한 번: 원래 중간보스가 쓰러졌고(체력 0) 사념체가 아직 없고 지역이 끝나지 않았으면 붙인다
const TPL=new WeakMap();/* 방마다 원래 중간보스 본(엔진이 쓰러진 적을 목록에서 빼도 남게) */
function template(r,s){const b=r.enemies.find(e=>e&&e.midboss&&e.nativeId===s.base);if(b){if(b.hp>0||!TPL.has(r))TPL.set(r,copyActor(b));return {b,t:TPL.get(r)};}
 if(!TPL.has(r)){try{const mk=G('makeRoom');const f=typeof mk==='function'?mk(String(r.id)):null;const o=f&&f.enemies&&f.enemies.find(e=>e&&e.midboss&&e.nativeId===s.base);if(o)TPL.set(r,copyActor(o));}catch(err){fail(err);}}
 return {b:null,t:TPL.get(r)||null};}
// 원래 중간보스가 쓰러졌거나(체력 0) 목록에서 빠졌고, 사념체가 아직 없고, 쓰러뜨린 적 없고, 지역이 끝나지 않았으면 붙인다
function ensureSpawn(r){const id=String(r&&r.id||''),s=BY_ZONE.get(id);if(!prefs.on||!s||!Array.isArray(r.enemies)||r.samongR103||r.survivalR600)return null;/* 사몽 방 id 는 에피소드 host(RA=ep1a10·RE=u202)·무한생존 방도 지역 id 를 빌림 → 이야기 사념체가 새지 않게(R1462c2) */const dk=layerNow()+':'+id;
 const {b,t}=template(r,s);
 if(b&&b.hp>0){if(defeated[dk]){delete defeated[dk];saveDef();}return null;}/* 새 도전(원래 중간보스가 살아 있음) */
 if(!t||r.enemies.some(e=>e&&e.nativeId===s.nid)||defeated[dk]||doneZone(id))return null;return addTo(r,id,t);}
// ── 고유 스킬 ──
let casts=[];const state=new WeakMap();
const hero=()=>{const p=G('player');return p&&typeof p==='object'?p:null;};
function awake(e,r){return !!e&&e.hp>0&&e.spawnState==='active'&&!e.disabled&&!!r&&Array.isArray(r.enemies)&&r.enemies.includes(e);}
function endCast(e){if(!e)return;const st=state.get(e);if(st&&st.speed!=null){e.speed=st.speed;st.speed=null;}e.r1462Cast=null;}
function start(e,s,now,p){const k=s.skill;e.r1462Cast={t0:now,t1:now+k.cast,sheet:'skill_cast_side',skill:k.name};const st=state.get(e);st.speed=e.speed;e.speed=0;e.cd=Math.max(Number(e.cd)||0,k.cast+.2);
 const C={e,s,k,t0:now,fire:now+k.release,rows:[],hit:false,dmg:Math.max(1,(Number(e.damage)||12)*k.dmgK),fired:false};casts.push(C);if(casts.length>8)casts.shift();stats.casts++;}
function fire(C,p){const L=LAYOUT[C.k.layout]||LAYOUT.rain3;C.left=p.x<C.e.x;for(const [dx,dy,d] of L)C.rows.push({x:p.x+dx,y:p.y+dy,t0:C.fire+d,hit:false});C.fired=true;}
function hurtHero(C,w){if(C.hit)return;const hf=G('hurt');if(typeof hf!=='function')return;let r;try{r=hf(C.dmg,{kind:'r1462-thoughtform',name:C.k.name,owner:C.e.id,enemy:C.e,source:C.e,boss:true,r1462:C.s.sn,x:w.x,y:w.y});}catch(err){fail(err);return;}
 if(r==='ignored'||r==='invulnerable'||r==='parried'||r===false)return;C.hit=true;stats.hits++;if(C.k.pull)pull(C);}
// 실 창: 영웅을 사념체 쪽으로 조금 끈다 — 네 걸음으로 나눠 막힌 칸(blocked) 앞에서 멈춘다. 끄는 길이는 사념체까지 거리-1.2 를 넘지 않음
function pull(C){const p=hero(),bl=G('blocked');if(!p||typeof bl!=='function')return;const dx=C.e.x-p.x,dy=C.e.y-p.y,d=Math.hypot(dx,dy);if(!(d>1.3))return;
 const L=Math.min(C.k.pull,d-1.2),ux=dx/d,uy=dy/d;for(let i=0;i<4;i++){const nx=p.x+ux*L/4,ny=p.y+uy*L/4;let b=true;try{b=bl(nx,ny);}catch(_){}if(b)break;p.x=nx;p.y=ny;}stats.pulls=(stats.pulls||0)+1;}
function step(){const now=T(),r=G('room'),p=hero();if(!prefs.on||!r||!p||G('loading')){return;}
 /* 쓰러짐 기억: 체력 0 이거나 엔진이 목록에서 뺐으면(쓰러진 적 정리) */if(r.r1462Spawned&&!r.r1462Down&&!(r.enemies||[]).some(e=>e&&e.nativeId===r.r1462Spawned&&e.hp>0)){r.r1462Down=1;defeated[layerNow()+':'+r.id]=1;saveDef();}
 try{ensureSpawn(r);}catch(err){fail(err);}
 if(G('modal'))return;
 for(const C of casts){const live=awake(C.e,r);if(!C.fired&&now>=C.fire){if(live)fire(C,p);else C.fired=true;}
  for(const w of C.rows){if(w.hit||now<w.t0+C.k.impact/C.k.fps)continue;w.hit=true;if(!live)continue;if(Math.hypot(p.x-w.x,p.y-w.y)<=C.k.radius&&!(p.invincible>0))hurtHero(C,w);}}
 casts=casts.filter(C=>!C.fired||C.rows.some(w=>now-w.t0<C.k.n/C.k.fps+.05));
 for(const e of r.enemies||[]){if(!e||!BY_NID.has(e.nativeId))continue;const s=BY_NID.get(e.nativeId),k=s.skill;let st=state.get(e);if(!st){st={next:0,speed:null};state.set(e,st);}
  if(e.r1462Cast&&(now>=e.r1462Cast.t1||!awake(e,r)))endCast(e);
  if(!awake(e,r)){st.next=0;continue;}
  const d=Math.hypot(p.x-e.x,p.y-e.y);if(d>k.range){if(st.next)st.next=Math.max(st.next,now+1.5);continue;}
  if(!st.next){st.next=now+k.first;continue;}
  if(now>=st.next&&!e.r1462Cast&&!casts.some(C=>C.e===e)){st.next=now+k.cd;start(e,s,now,p);}}
 if(casts.length)arm();}
// ── 그리기(효과 목록 표지 하나로 effects 그리기 순서를 탄다 — R1346 과 같은 방식) ──
const asked=new Map();
function image(p){try{const got=G('readyImage')?.(p),im=got&&got.ready!==false?got.image:null;/* 덜 읽힌 그림을 넘기면 기록기가 빈 텍스처를 굳혀 버린다 — 다 읽힌 것만 */if(im&&(im.complete!==false)&&(im.naturalWidth||im.width)>0)return im;const t=Date.now();if(t-(asked.get(p)||0)>1500){asked.set(p,t);const en=G('ensureImages');if(typeof en==='function')Promise.resolve(en([p])).catch(()=>{});else G('addImage')?.(p,'R1462 사념체 스킬');}}catch(e){fail(e);}return null;}
function unit(x,y){const pr=G('project');if(typeof pr!=='function')return 34;const a=pr(x,y),b=pr(x+1,y),c=pr(x,y+1);return Math.max(Math.hypot(b.x-a.x,b.y-a.y),Math.hypot(c.x-a.x,c.y-a.y));}
function draw(){const c=G('ctx'),pr=G('project');if(!c||typeof pr!=='function')return;const now=T();
 for(const C of casts){const im=image(C.s.dir+C.k.fx+'.webp');if(!im)continue;
  for(const w of C.rows){const a=now-w.t0;if(a<0)continue;const f=Math.floor(a*C.k.fps);if(f>=C.k.n)continue;const q=pr(w.x,w.y),W=unit(w.x,w.y)*C.k.size;
   let al=1;const pe=pr(C.e.x,C.e.y),U=unit(C.e.x,C.e.y);if(Math.abs(q.x-pe.x)<U*1.1&&q.y>pe.y-U*2.2&&q.y-W*.9<pe.y)al=.3;/* 시전자 몸과 겹치면 0.3(R1369) */
   const an=(C.k.anchor||488)/512,fl=!!(C.k.flip&&C.left);
   const fn=()=>{const ga=c.globalAlpha;try{c.globalAlpha=al;if(fl&&typeof c.scale==='function'){c.save();try{c.translate(q.x,0);c.scale(-1,1);c.drawImage(im,f*512,0,512,512,-W/2,q.y-W*an,W,W);}finally{c.restore();}}
    else c.drawImage(im,f*512,0,512,512,q.x-W/2,q.y-W*an,W,W);stats.fxDrawn++;lastDraw={sn:C.s.sn,src:C.s.dir+C.k.fx+'.webp',f,x:q.x,y:q.y,w:W,an:C.k.anchor||488,fl,al};}finally{c.globalAlpha=ga;}};
   if(typeof c.scope==='function')c.scope({id:'r1462:'+C.s.sn+':'+C.t0+':'+w.x.toFixed(2),kind:'effect',x:w.x,y:w.y,enemy:true},fn);else fn();}}}
const SENT={type:'r1462-fx',x:0,y:0,age:0,life:Infinity};
function arm(){try{const fx=G('effects');if(Array.isArray(fx)&&!fx.includes(SENT)){SENT.age=0;fx.push(SENT);}}catch(_){}}
function installLoop(){const DE=G('drawEffect');if(typeof DE==='function'&&!DE.__r1462){const base=DE;const w=function(fx,...a){if(fx&&fx.type==='r1462-fx'){try{if(prefs.on)draw();}catch(err){fail(err);}return;}return base.apply(this,[fx,...a]);};w.__r1462=true;try{Function('f','drawEffect=f')(w);}catch(err){fail(err);}}
 const TK=G('tick');if(typeof TK==='function'&&!TK.__r1462){const base=TK;const w=function(...a){const r=base.apply(this,a);try{step();}catch(err){fail(err);}return r;};w.__r1462=true;try{Function('f','tick=f')(w);}catch(err){fail(err);}}}
registerArt();installLoop();
if(typeof G('tick')!=='function'){let n=0;const again=()=>{registerArt();installLoop();if(typeof G('tick')!=='function'&&++n<40)setTimeout(again,250);};setTimeout(again,0);}
function set(v){prefs={...prefs,...(v&&typeof v==='object'?v:{on:v!==false})};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}if(!prefs.on){for(const C of casts)endCast(C.e);casts=[];}return {...prefs};}
window.__STORYWORLD_THOUGHTFORM_R1462__=Object.freeze({revision:REV,set,table:()=>TABLE.map(s=>({sn:s.sn,zone:s.zone,name:s.name,skill:s.skill.name})),skill:sn=>{const s=TABLE.find(t=>t.sn===sn);return s?{...s.skill}:null;},
 cast:e=>{const s=e&&BY_NID.get(e.nativeId);if(!s)return false;if(!state.get(e))state.set(e,{next:0,speed:null});start(e,s,T(),hero());arm();return true;},
 defeated:()=>({...defeated}),
 inspect:()=>({revision:REV,prefs:{...prefs},...stats,casting:casts.length,spots:casts.flatMap(C=>C.rows.filter(w=>!w.hit).map(w=>[+w.x.toFixed(2),+w.y.toFixed(2)])),lastError,lastDraw})});
})();
