/* R1398 강화 위험 영역(보스 패턴 예고 리워크 1차) — 사용자 2026-11-29 "보스 패턴 예고 및 스킬 VFX 리워크".
 *  무엇: 엔진 공격 발자국 표식(strokeFootprint154 — 옅은 면 .075 + 흰 실선 1.2px)을, 같은 판정 도형을 그대로 읽어
 *        ① 반투명 면 ② 먹선 밑줄 + 밝은 경계 ③ 판정 원점에서 차오르는 진행률(끝에 닿는 순간 = 실제 발동) ④ 발동 섬광 → 잔광
 *        으로 바꿔 그린다. 보스·중간보스의 근접 부채꼴(대검 베기)은 판정 바깥 둘레에 반달 띠를, 방향 있는 패턴은 초반에 먹 쐐기(공격 의도)를 더한다.
 *  읽기만 하는 것(쓰지 않음): 발자국 도형 g(shape·x·y·originX/Y·angle·radius·width·innerRadius), 엔진 단계(warning|flight|active|recovery),
 *        시간 = 보스 패턴 row150.warningAt/impactAt · 장판·광선 h.age/h.warning/h.life · 근접 a.elapsed/(castWindup150|shape154.windup)/active/recovery ·
 *        원거리 e.rangedWindup(남은 시간; 시전마다 처음 본 값을 전체로 삼아 비율만 냄). 따로 만든 공격 타이머·판정 없음.
 *  도형: circle·donut·safe·cross·line·capsule·arc·cone 을 판정식(footprintContains154)과 같은 모양으로 그린다(사각 띠를 부채꼴로 바꾸지 않음).
 *        그 밖의 도형·기록기 없는 Legacy 2D 캔버스·한 프레임 상한 초과·좌표 NaN → 기존 표식 그대로(fallback).
 *        R1398-2: 표식 호출이 없는 R241 보스 운석도 엔진 원 판정(distance<radius·age≥warning)을 그대로 읽어 같은 표식으로(강화 끔·예고 꺼짐이면 기존처럼 테 없음). R62 격자 장판은 칸·안전 주머니 판정이라 계속 제외.
 *  보이는 조건(공격 예고를 지우는 기능과 구분): 기존 표식이 보이는 때에만 대신 그린다.
 *        = R98 '적 공격 범위 미리보기'(R425 '적 공격·돌진 예고 표시'가 함께 켬)가 켜져 있거나 협동 중일 때. 예고 표시가 꺼져 있으면(기본) 아무것도 더 그리지 않는다.
 *        강화 끄기 → 기존 흰 실선 표식으로 복귀: 설정 창 '강화 위험 영역' 체크 해제 · localStorage['storyworld.r1398.telegraph']='{"enhanced":false}' · API set({enhanced:false}).
 *  상태 없음: 표식은 매 프레임 엔진의 살아 있는 공격·장판에서만 만들어진다 → 공격 취소·사망·일시정지·맵 전환·되감기·복원 때 남는 표식이 없다.
 *        프레임 경계는 draw() 감싸기(시작·끝에 남은 대기열 비움). tick·판정·시계 함수는 감싸지 않는다.
 *  그리기: 한 프레임의 표식을 모아 effects 표지 항목(r1398-tele, R1040 등과 같은 관례) 자리에서 한 번에 그린다(drawEnemy·drawHazard 바깥 — 다른 오버레이의 몸 그림 후처리·ctx.stroke 비우기에 안 걸림).
 *        표지 항목은 그 프레임에 강화 표식이 처음 생길 때 넣는다(effects 가 바뀌어도 즉시 복구). 그린 뒤에 온 호출·draw() 밖 호출은 기존 표식.
 *        주인 {kind:'hazard',groundAligned:true} = 엔진 바닥 표식과 같은 길(바닥면 투영·깊이 검사, R1369 위험 범위 규칙: 선 ≤.70 · 면 ≤.30 — 이 파일 값도 그 안).
 *        기존 표식 호출은 그대로 실행(R88·R86·R601·R98 훅·통계 유지)하고 그 호출이 남긴 그리기 명령만 뺀다.
 *  품질: high(PC) 상한 24·32분할·전 층 / mid(모바일) 14·22분할·의도 쐐기 없음 / low(lowFx·모바일 최저) 8·14분할·면+경계+진행 선만. 깜빡임 없음(알파는 진행률에 따라 한 방향으로만).
 *  R1398-4: 도넛 구멍 = 외접 다각형(안전 원 침범 없음, 불가능하면 기존 표식) · 반각>90° 부채꼴은 시트 생략 · since 없는 발동 호출은 처음 본 엔진 시각부터 ·
 *        시트 차지 프레임을 공격 시작/진행률에 맞춤 · half(모바일 50%) · 지연 로딩(low·끔 = 요청 없음) · arc↔cone 시트 공유(line↔capsule 은 판정이 달라 안 함).
 *  R1398-5: release 시트 예열(prefetch:true 명세만) — 예고 중 같은 도형·품질 변형의 발동 시트를 엔진 addImage 로 1회 요청, 준비 전에는 코드 표식(발동 시각 불변).
 *  R1398-7 보스 전용(사용자 확정): 공격 예고는 보스·중간보스(엔진 majorActor3)와 그들이 만든 패턴·장판에만. 일반·정예·소환 몹 자신의 공격은
 *        흰 실선·원·부채꼴·조준선·강화 표식·바닥 예고 그림('warning'/'flight') 모두 없음 — 강화 끔·fallback 에서도. 주인 불명 장판은 판정하지 않고 기존 동작(inspect().ownerUnknown 기록).
 *        R425 머리 위 상자·조준선 묶음과 R170 신호 숨김은 각 파일이 quietEnemy(e) 를 물어 같은 기준으로 일반 몹만 늘 숨긴다.
 *  ※ 여기 면·선·띠는 코드 표식이다. Dots 시트 등록은 별도 telegraph-assets-r1398.js(이 파일 뒤) 가 setTexture(kind,spec) 로 한다 — 명세 TELEGRAPH_HANDOFF.md.
 *  Canonical source; copied by scripts/sync-r99.py. 점검: window.__STORYWORLD_TELEGRAPH_PLUS_R1398__.inspect() */
(()=>{'use strict';
if(window.__STORYWORLD_TELEGRAPH_PLUS_R1398__)return;
const REV='R1398-telegraph-plus-7',KEY='storyworld.r1398.telegraph',DEFAULT_ENHANCED=true,SENT_TYPE='r1398-tele';
const SUPPORTED=new Set(['circle','donut','safe','cross','line','capsule','arc','cone']),DIRECTED=new Set(['line','capsule','arc','cone']);
const QUALITY=Object.freeze({low:Object.freeze({name:'low',cap:8,seg:14,layers:1}),mid:Object.freeze({name:'mid',cap:14,seg:22,layers:2}),high:Object.freeze({name:'high',cap:24,seg:32,layers:3})});
// 먹·한지 팔레트: 보스 = 자색 먹, 일반 = 검붉은 주묵, 안전 = 옥빛 한지. 알파는 globalAlpha 로만 준다(색 문자열 고정 — 프레임마다 문자열을 만들지 않음).
const PAL=Object.freeze({major:Object.freeze({face:'rgb(78,26,104)',core:'rgb(132,46,156)',rim:'rgb(226,180,255)',flash:'rgb(240,216,255)',ink:'rgb(16,6,20)'}),
 minor:Object.freeze({face:'rgb(112,24,32)',core:'rgb(164,42,46)',rim:'rgb(255,198,172)',flash:'rgb(255,228,208)',ink:'rgb(20,8,8)'}),
 safe:Object.freeze({face:'rgb(190,232,214)',core:'rgb(150,214,190)',rim:'rgb(214,255,236)',flash:'rgb(236,255,246)',ink:'rgb(8,24,20)'})});
const ALPHA=Object.freeze({faceMin:.13,faceMax:.26,core:.2,flash:.3,linger:.17,rim:.68,ink:.5,front:.7,safeFace:.1});// R1369: 면 ≤ .30 · 선 ≤ .70
let prefs={enhanced:DEFAULT_ENHANCED,quality:'auto'};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s.enhanced==='boolean')prefs.enhanced=s.enhanced;if(s&&(s.quality==='auto'||QUALITY[s.quality]))prefs.quality=s.quality;}catch(_){}
const stats={enhanced:0,passed:0,capped:0,unsupported:0,unarmed:0,legacyDropped:0,fields:0,meteors:0,flushes:0,textures:0,staleCleared:0,errors:0,sinceSeen:0,textureLoads:0,textureFallback:0,textureSkippedLow:0,textureHalf:0,texturePrefetch:0,textureColdRelease:0,minorSuppressed:0,minorSkipped:0,minorGroundArt:0,minorFields:0,ownerUnknown:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e&&e.message||e).slice(0,200);};
const fin=Number.isFinite,clamp=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2,HEX=/^#[\da-f]{6}$/i;
const T=()=>typeof time==='number'&&fin(time)?time:0;
const nowMs=()=>{try{return performance.now();}catch(_){return Date.now();}};
const solo=()=>{try{const m=window.__STORYWORLD_COOP_SIM_R62__?.mode;return typeof m!=='function'||m()==='off';}catch(_){return true;}};
const rec=()=>{try{return typeof ctx==='object'&&!!ctx&&typeof ctx.scope==='function'&&Array.isArray(ctx.commands);}catch(_){return false;}};
// ---- 보이는 조건·품질(0.2초마다 다시 읽음) ----
let gateAt=-1e9,gate={foot:false,q:QUALITY.high};
function pickQuality(){if(prefs.quality!=='auto')return QUALITY[prefs.quality]||QUALITY.high;
 try{if(typeof settings!=='undefined'&&settings&&settings.lowFx)return QUALITY.low;}catch(_){}
 try{const M=window.__STORYWORLD_MOBILE_TIER_R1023__;if(M&&typeof M.tier==='function'){if(typeof M.pcGrade==='function'&&M.pcGrade())return QUALITY.high;return M.tier()<=0?QUALITY.low:QUALITY.mid;}}catch(_){}
 try{if(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches)return QUALITY.mid;}catch(_){}return QUALITY.high;}
function gates(){const n=nowMs();if(n-gateAt<200&&n>=gateAt)return gate;gateAt=n;let foot=true;
 try{const r98=window.__STORYWORLD_VFX_R98__;if(r98&&typeof r98.prefs==='function')foot=!!r98.prefs().telegraph||!solo();}catch(_){}
 gate={foot,q:pickQuality()};return gate;}
const refresh=()=>{gateAt=-1e9;return gates();};
const active=()=>prefs.enhanced&&gates().foot;
// ---- 시간·주인 읽기(엔진 값 그대로) ----
let curH=null,curE=null,eCalls=0,strokeSeen=0;
// R1398-7 보스 전용 예고(사용자 확정 2026-11-29 "고품질 공격 예고는 보스 및 중간보스에만, 일반·정예 몹은 예고 없이"):
//  보스 판별 = 엔진 majorActor3(index.html: boss===true||midboss===true). 페르소나·시련·우주(cosmic)는 actor3(…,boss=true)로 만들어져 여기 포함,
//  정예(elite)는 boss/midboss 가 아니면 일반, R61 소환·분신은 엔진이 boss:false·midboss:false 로 덮어써 일반.
const isMajor=e=>{if(!e)return false;try{if(typeof majorActor3==='function')return !!majorActor3(e);}catch(_){}return e.boss===true||e.midboss===true;};
const hzOwner=new WeakMap(),rangedMax=new WeakMap(),fieldGeo=new WeakMap();
function ownerOf(h){if(!h||h.owner==null)return null;if(typeof h.owner==='object')return h.owner;let e=hzOwner.get(h);if(e)return e;e=null;try{if(typeof room!=='undefined'&&room&&Array.isArray(room.enemies))e=room.enemies.find(v=>v&&v.id===h.owner)||null;}catch(_){}if(e)hzOwner.set(h,e);return e;}
const friendly=h=>!!(h&&(h.friendly===true||h.hero===true||h.fromPlayer===true||h.ownerKind==='hero'));
const friendlyE=e=>!!(e&&(e.friendly===true||e.hero===true||e.ally===true));
// 공격 소유권: 'major' | 'minor'(일반·정예·소환 — 예고 없음) | 'friendly'(아군 — 손대지 않음) | 'unknown'(주인 불명 — 판정하지 않고 기존 동작 그대로, 기록만).
//  장판 = drawHazard 중 h.owner → room.enemies(id 일치). 적 몸 = drawEnemy 중 그 적. 둘 다 없거나 주인을 못 찾으면 unknown.
const unknownSeen=new Map();
function noteUnknown(k){stats.ownerUnknown++;if(unknownSeen.size<16||unknownSeen.has(k))unknownSeen.set(k,(unknownSeen.get(k)||0)+1);}
function ownerClass(){const h=curH;
 if(h){if(friendly(h))return 'friendly';const o=ownerOf(h);if(o)return friendlyE(o)?'friendly':isMajor(o)?'major':'minor';
  if(h.owner==null&&h.storyPattern5)return 'major';/* 보스 패턴 표(storyPattern5) 장판 = 보스 소유(timing 의 TM.major 와 같은 기준) */
  noteUnknown('hazard:'+(h.type||'?')+(h.storyPattern5?':storyPattern5':'')+(h.personaWarning150?':persona':'')+(h.owner==null?':no-owner':':owner-missing'));return 'unknown';}
 const e=curE;if(e)return friendlyE(e)?'friendly':isMajor(e)?'major':'minor';noteUnknown('no-scope');return 'unknown';}
const quietEnemy=e=>!!e&&typeof e==='object'&&!friendlyE(e)&&!isMajor(e);
// 일반 몹 예고: 강화·기존 모두 안 보이게. 기록기가 있으면 기존 사슬(R88·R98 훅·통계)은 돌리고 그 명령만 뺀다(R98 과 같은 방식), Legacy 2D 는 호출 자체를 건너뜀(뺄 방법이 없음).
function silenced(self,args,base){stats.minorSuppressed++;if(!rec()){stats.minorSkipped++;return;}const cs=ctx.commands,n0=cs.length;
 try{return base.apply(self,args);}finally{try{if(ctx.commands===cs&&cs.length>n0)cs.length=n0;}catch(_){}}}
// R1398-4: TM.el/TM.dur = 예고(차지) 구간의 엔진 경과·전체 시간(시트 차지 프레임을 공격마다 0 에서 시작). TM.src = since 출처('engine'|'seen').
const TM={u:null,fade:1,since:null,major:false,id:'',el:null,dur:null,src:''};
function timing(g){const t=T(),h=curH,e=curE;TM.u=null;TM.fade=1;TM.since=null;TM.major=false;TM.id='';TM.el=null;TM.dur=null;TM.src='';
 if(h){TM.id='h:'+h.id;TM.major=isMajor(ownerOf(h))||(h.owner==null&&!!h.storyPattern5);const r=h.row150;
  if(r&&fin(r.warningAt)&&fin(r.impactAt)&&r.impactAt>r.warningAt){TM.u=(t-r.warningAt)/(r.impactAt-r.warningAt);TM.el=t-r.warningAt;TM.dur=r.impactAt-r.warningAt;if(t>=r.impactAt){TM.since=t-r.impactAt;TM.fade=1-clamp(TM.since/.48,0,1);}}
  else if(fin(h.age)&&fin(h.warning)&&h.warning>0){TM.u=h.age/h.warning;TM.el=h.age;TM.dur=h.warning;if(h.age>=h.warning){TM.since=h.age-h.warning;if(fin(h.life)&&h.life>h.warning)TM.fade=1-clamp(TM.since/(h.life-h.warning),0,1);}}
 }else if(e){TM.major=isMajor(e);const a=e.attack,k=eCalls++;
  if(a&&a.footprint154===g){TM.id='e:'+e.id+':m';const s=a.shape154||e.combatProfile?.attackShape,W=fin(a.castWindup150)?a.castWindup150:s?.windup;
   if(fin(W)&&W>0&&fin(a.elapsed)){TM.u=a.elapsed/W;TM.el=a.elapsed;TM.dur=W;const A=fin(s?.active)?s.active:0,R=fin(s?.recovery)?s.recovery:0;if(a.elapsed>=W){TM.since=a.elapsed-W;if(a.elapsed>=W+A&&R>0)TM.fade=1-clamp((a.elapsed-W-A)/R,0,1);}}}
  else if(fin(e.rangedWindup)&&e.rangedWindup>0){TM.id='e:'+e.id+':r'+k;const w=e.rangedWindup,snap=e.rangedSnapshot154||null;let m=rangedMax.get(e);
   if(!m||m.snap!==snap||w>m.max){m={snap,max:w};rangedMax.set(e,m);}TM.u=1-w/m.max;TM.el=m.max-w;TM.dur=m.max;}
  else TM.id='e:'+e.id+':x'+k;}
 if(TM.u!=null)TM.u=fin(TM.u)?clamp(TM.u,0,1):null;if(TM.since!=null)TM.src='engine';if(!fin(TM.el)||!fin(TM.dur)||!(TM.dur>0)){TM.el=null;TM.dur=null;}return TM;}
// R1398-4: 발동·회수 단계인데 엔진 시간값이 없는 호출(drawEnemy 안의 다른 도형·시간 없는 장판·effects 단계 호출) → since 가 null 이라 섬광이 계속 최대·release 시트가 0 프레임에 멈췄다.
//  같은 판정 도형 g(엔진이 공격마다 frozen 으로 고정)를 처음 발동 단계로 본 엔진 시각(time)부터 잰다. 되감기(time 감소)·0.5초 넘게 안 보임 → 새로 잼. 예고 단계로 돌아오면 지움. 판정·엔진 객체에는 쓰지 않음.
const relSeen=new WeakMap();
function sinceFallback(g,stage){if(!g||typeof g!=='object')return null;if(stage==='warning'){relSeen.delete(g);return null;}const t=T();let r=relSeen.get(g);
 if(!r||t<r.at||t-r.last>.5){r={at:t,last:t};relSeen.set(g,r);}r.last=t;stats.sinceSeen++;return t-r.at;}
// ---- 모으기(슬롯 재사용) ----
const Q=[];let qn=0,frameOpen=false,flushed=false,sentOK=false,sentIn=false;
// 표지 항목(SENT)은 이 프레임에 강화 표식이 실제로 생길 때에만 effects 에 넣는다 — 맵 전환·되감기·복원·협동 스냅샷으로 effects 배열이 바뀌어도 그 자리에서 다시 넣으므로 '기존 표식/강화 표식'이 번갈아 깜빡이지 않는다.
function ensureSent(){if(sentOK)return true;try{if(typeof effects==='undefined'||!Array.isArray(effects))return false;let has=effects.indexOf(SENT)>=0;
  if(!has)for(let i=0;i<effects.length;i++){const e=effects[i];if(e&&e.type===SENT_TYPE){has=true;break;}}/* 협동 손님: 방장 스냅샷에 실려 온 사본 */
  if(!has){SENT.age=0;effects.push(SENT);}sentIn=true;sentOK=true;return true;}catch(err){fail(err);return false;}}
function dropSent(){sentIn=false;try{if(typeof effects!=='undefined'&&Array.isArray(effects)){const i=effects.indexOf(SENT);if(i>=0)effects.splice(i,1);}}catch(_){}}
function dropQueue(){if(!qn)return;stats.staleCleared+=qn;for(let i=0;i<qn;i++)Q[i].g=null;qn=0;}
function valid(g){if(!g||!SUPPORTED.has(g.shape))return false;if(!fin(g.x)||!fin(g.y)||!fin(g.radius)||!(g.radius>0))return false;
 if(DIRECTED.has(g.shape)&&(!fin(g.angle)||!fin(g.width)||!(g.width>0)))return false;if(g.shape==='cross'&&(!fin(g.width)||!(g.width>0)))return false;
 if(g.shape==='donut'&&(!fin(g.innerRadius)||g.innerRadius<0||!donutRing(g,QUALITY.low.seg)))return false;return true;}
function enqueue(g,stage,color){const tm=timing(g);let s=Q[qn];if(!s)s=Q[qn]={g:null,stage:'',accent:null,u:null,fade:1,since:null,el:null,dur:null,src:'',major:false,owner:{id:'',kind:'hazard',x:0,y:0,groundAligned:true,alive:false,r1398:true}};qn++;
 s.g=g;s.stage=stage==='active'||stage==='recovery'?stage:'warning';s.accent=typeof color==='string'&&HEX.test(color)?color:null;s.u=tm.u;s.fade=tm.fade;s.since=tm.since;s.src=tm.src;s.el=tm.el;s.dur=tm.dur;s.major=tm.major;
 if(s.since==null){const f=sinceFallback(g,s.stage);if(f!=null){s.since=f;s.src='seen';}}else if(s.stage==='warning')relSeen.delete(g);
 const o=s.owner;o.id='r1398:'+(tm.id||('x:'+qn));o.x=fin(g.originX)&&DIRECTED.has(g.shape)?g.originX:g.x;o.y=fin(g.originY)&&DIRECTED.has(g.shape)?g.originY:g.y;return s;}
function take(g){if(!prefs.enhanced||!rec())return false;const G=gates();if(!G.foot)return false;if(!valid(g)){stats.unsupported++;return false;}
 /* draw() 바깥에서 온 호출·이 프레임 표식을 이미 그린 뒤(effects 순회 뒤)의 호출·effects 없음 → 기존 표식 */
 if(!frameOpen||flushed||!ensureSent()){stats.unarmed++;return false;}if(qn>=G.q.cap){stats.capped++;return false;}return true;}
// ---- 길(판정식과 같은 모양; 세계 좌표 → project) ----
const pt=(x,y,first)=>{const p=project(x,y);if(first)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);};
function pCircle(x,y,r,seg,rev){for(let i=0;i<seg;i++){const a=(rev?-i:i)*TAU/seg;pt(x+Math.cos(a)*r,y+Math.sin(a)*r,i===0);}ctx.closePath();}
function pSector(ox,oy,ang,half,r0,r1,seg){const n=Math.max(3,Math.ceil(seg*half/Math.PI));for(let i=0;i<=n;i++){const a=ang-half+2*half*i/n;pt(ox+Math.cos(a)*r1,oy+Math.sin(a)*r1,i===0);}
 if(r0>1e-3)for(let i=n;i>=0;i--){const a=ang-half+2*half*i/n;pt(ox+Math.cos(a)*r0,oy+Math.sin(a)*r0,false);}else pt(ox,oy,false);ctx.closePath();}
function pRect(ox,oy,ang,l0,l1,hw){const c=Math.cos(ang),s=Math.sin(ang),nx=-s*hw,ny=c*hw;pt(ox+c*l0+nx,oy+s*l0+ny,true);pt(ox+c*l1+nx,oy+s*l1+ny,false);pt(ox+c*l1-nx,oy+s*l1-ny,false);pt(ox+c*l0-nx,oy+s*l0-ny,false);ctx.closePath();}
function pCapsule(ox,oy,ang,len,hw,seg){const n=Math.max(3,seg>>2),ex=ox+Math.cos(ang)*len,ey=oy+Math.sin(ang)*len;
 for(let i=0;i<=n;i++){const a=ang-Math.PI/2+Math.PI*i/n;pt(ex+Math.cos(a)*hw,ey+Math.sin(a)*hw,i===0);}for(let i=0;i<=n;i++){const a=ang+Math.PI/2+Math.PI*i/n;pt(ox+Math.cos(a)*hw,oy+Math.sin(a)*hw,false);}ctx.closePath();}
function pCross(x,y,R,W){const v=[-W,-R,W,-R,W,-W,R,-W,R,W,W,W,W,R,-W,R,-W,W,-R,W,-R,-W,-W,-W];for(let i=0;i<24;i+=2)pt(x+v[i],y+v[i+1],i===0);ctx.closePath();}
const org=g=>({x:fin(g.originX)?g.originX:g.x,y:fin(g.originY)?g.originY:g.y});
const halfOf=g=>Math.min(Math.PI,g.width);
// R1398-4 도넛 안전 영역: 판정은 innerRadius ≤ d ≤ radius(안쪽 d<innerRadius = 안전). 예전엔 구멍을 '내접' 다각형(변 중점 반지름 ri·cos(π/n))으로 파서
//  위험 면이 안전 원 가장자리(ri·cos(π/n)~ri)를 덮었다. → 구멍은 '외접' 다각형(꼭짓점 ri/cos(π/n), 변 중점 = ri)으로 파서 안전 원 전체를 비운다.
//  바깥은 같은 각도의 내접 다각형(≤ radius). 두 다각형이 같은 각도를 쓰므로 바깥 반지름 ≥ 구멍 꼭짓점 반지름이면 바깥이 구멍을 포함 → evenodd 가 안전 원을 다시 칠하지 않음.
//  분할 수 n 은 구멍 꼭짓점이 radius 안에 들도록 키운다(상한 128). 그래도 안 되면(아주 얇은 고리) null → valid() 가 거절 → 기존 표식(엔진 타원 그대로).
function donutRing(g,seg){const R=g.radius,ri=Math.min(g.innerRadius,R);if(!(ri<R))return null;if(ri<=1e-3)return{n:seg,rh:0};
 const c=ri/R;let n=seg;if(Math.cos(Math.PI/n)*R*.999<=ri)n=Math.ceil(Math.PI/Math.acos(Math.min(.999999,c/.999)))+1;if(n>128)return null;
 const rh=ri/Math.cos(Math.PI/n);return rh<R?{n,rh}:null;}
// k(0~1] = 판정 원점(가운데)에서 자란 비율. 1 이면 판정 도형 그대로. edge='outer' = 도넛 위험색 테는 바깥 둘레만(안쪽 둘레 선이 안전 원으로 번지지 않게 — 안쪽은 옥빛 테 ⑥).
function trace(g,k,seg,edge){ctx.beginPath();const s=g.shape;
 if(s==='circle'||s==='safe'){pCircle(g.x,g.y,g.radius*k,seg,false);return 'nonzero';}
 if(s==='donut'){const D=donutRing(g,seg);if(!D)return 'evenodd';pCircle(g.x,g.y,D.rh+(g.radius-D.rh)*k,D.n,false);if(D.rh>0&&edge!=='outer')pCircle(g.x,g.y,D.rh,D.n,true);return 'evenodd';}
 if(s==='cross'){const R=Math.max(g.radius,g.width),W=Math.min(g.radius,g.width);pCross(g.x,g.y,Math.max(W,R*k),W);return 'nonzero';}
 const o=org(g);
 if(s==='line'){pRect(o.x,o.y,g.angle,0,g.radius*k,g.width);return 'nonzero';}
 if(s==='capsule'){pCapsule(o.x,o.y,g.angle,g.radius*k,g.width,seg);return 'nonzero';}
 const half=halfOf(g);if(half>=Math.PI-1e-3)pCircle(o.x,o.y,g.radius*k,seg,false);else pSector(o.x,o.y,g.angle,half,0,g.radius*k,seg);return 'nonzero';}
// ---- Dots 시트 끼우기(이 파일은 등록하지 않음 — 등록은 telegraph-assets-r1398.js) ----
//  spec {path,cell:[w,h],cols,frames,fps,loop,stage:'charge'|'release',alpha}. 시트는 위에서 본 바닥 그림, +X = 공격 방향, 기준점 = 원(가운데)·방향 도형(왼쪽 가운데).
//  R1398-4 추가(선택, 하위 호환 — 예전 명세·반환값 그대로): half = 모바일 50% 해상도 시트('경로' 또는 {path,cell}; cell 생략 시 원 cell 의 절반),
//   sync = 차지 프레임 맞춤 'clock'(공격 시작부터 fps 로 — loop 기본) | 'progress'(진행률 u 에 맞춰 마지막 프레임 = 실제 발동). loop 생략 시 charge=반복, release=1회.
//  공유: arc↔cone 은 엔진 판정식이 같은 분기(부채꼴)라 한쪽 시트만 있으면 같이 쓴다. line(사각 띠)↔capsule(둥근 끝) 은 판정이 달라 공유하지 않는다.
//  로딩: 시트는 setTexture 때 받지 않고, 그 도형·단계 표식을 처음 그릴 때 한 번만 addImage(지연). 강화 끔·예고 꺼짐(그리지 않음)·low 품질(시트 그리지 않음) → 요청 자체가 없다.
//   R1398-5: release 명세에 prefetch:true(선택, 기본 false — 예전 동작 그대로)면 같은 도형의 예고를 그리는 동안 그 release 시트도 같은 품질 변형으로 1회 요청(첫 공격 발동 프레임이 콜드 캐시로 통째로 빠지는 것 완화, 전투·시각은 기다리지 않음).
//   mid(모바일) 는 half 가 있으면 half 만, high 는 원본만 요청. 해제 = releaseTextures(): 이 파일의 등록·요청 기록만 지운다 — 엔진 imageCache 에는 해제 API 가 없어 이미지·GPU 메모리 해제는 하지 않는다(지원 안 함으로 보고).
const TEX_KINDS=new Set(['arc','cone','circle','line','capsule','donut','cross','safe']),textures=new Map(),requested=new Set(),TEX_ALIAS=Object.freeze({arc:'cone',cone:'arc'});
function setTexture(kind,spec){if(!TEX_KINDS.has(kind))return false;if(spec==null){textures.delete(kind);return true;}
 const c=Array.isArray(spec.cell)?spec.cell:[spec.cell,spec.cell];if(typeof spec.path!=='string'||!(c[0]>0)||!(c[1]>0)||!(spec.cols>0)||!(spec.frames>0)||!(spec.fps>0))return false;
 const stage=spec.stage==='release'?'release':'charge';let half=null;
 if(spec.half!=null){const hp=typeof spec.half==='string'?spec.half:spec.half&&spec.half.path,hc=spec.half&&spec.half.cell!=null?(Array.isArray(spec.half.cell)?spec.half.cell:[spec.half.cell,spec.half.cell]):[Math.round(c[0]/2),Math.round(c[1]/2)];
  if(typeof hp!=='string'||!(hc[0]>0)||!(hc[1]>0))return false;half=Object.freeze({path:hp,cell:Object.freeze([+hc[0],+hc[1]])});}
 const row=Object.freeze({path:spec.path,cell:Object.freeze([+c[0],+c[1]]),cols:spec.cols|0,frames:spec.frames|0,fps:+spec.fps,loop:typeof spec.loop==='boolean'?spec.loop:stage==='charge',stage,alpha:clamp(fin(spec.alpha)?spec.alpha:.3,0,.3),
  half,sync:spec.sync==='progress'?'progress':'clock',prefetch:stage==='release'&&spec.prefetch===true});
 const list=(textures.get(kind)||[]).filter(r=>r.stage!==row.stage);list.push(row);textures.set(kind,list);return true;}
function releaseTextures(kind){if(kind==null){textures.clear();requested.clear();}else textures.delete(kind);return{registryCleared:true,engineCacheReleased:false,gpuReleased:false,reason:'엔진 imageCache 에 해제 API 없음 — 이미지·GPU 메모리는 엔진 수명 그대로'};}
function sheetReady(path){try{const r=typeof readyImage==='function'?readyImage(path):null;if(r&&r.ready!==false&&r.image)return r.image;}catch(_){}return null;}
function requestSheet(path){if(requested.has(path))return false;requested.add(path);try{if(typeof addImage==='function'){addImage(path,'R1398 위험 영역 시트');stats.textureLoads++;return true;}}catch(_){}return false;}
function sheetImage(path){const im=sheetReady(path);if(im)return im;requestSheet(path);return null;}
// 차지 프레임: progress = 진행률 u(끝 = 실제 발동 프레임) · clock = 그 공격 예고 시작부터의 엔진 경과(공격마다 0 프레임에서 시작, loop 면 반복·아니면 마지막 프레임 유지). 엔진 시간값이 없으면 예전처럼 전역 time.
// 발동 프레임: since = 실제 발동(impactAt·age≥warning·elapsed≥windup 또는 처음 본 발동 시각)부터의 엔진 경과. loop 아니면 frames 를 다 돌면 그리지 않음.
function frameOf(tx,s,release){let i;
 if(release){i=Math.floor((s.since||0)*tx.fps);if(tx.loop)i%=tx.frames;else if(i>=tx.frames)return -1;}
 else if(tx.sync==='progress'&&s.u!=null)i=Math.min(tx.frames-1,Math.floor(s.u*tx.frames));
 else{i=Math.floor((s.el!=null?s.el:T())*tx.fps);if(tx.loop)i%=tx.frames;else i=Math.min(i,tx.frames-1);}
 return i>=0?i:0;}
function sheetList(shape){return textures.get(shape)||(TEX_ALIAS[shape]&&textures.get(TEX_ALIAS[shape]))||null;}
function paintTexture(s,base,q){const g=s.g,list=sheetList(g.shape);if(!list)return;if(q.layers<2){stats.textureSkippedLow++;return;}/* low 품질: 시트 요청·그리기 없음 */
 const wide=g.shape==='arc'||g.shape==='cone';
 // 반각 > 90°(전체 180° 초과) 부채꼴은 원점 뒤로 넘어가는데, 시트(원점 = 왼쪽 가운데, +X 앞쪽 반원)로는 뒤쪽을 덮을 수 없다 → 시트 생략, 코드 도형(면·테) 그대로.
 if(wide&&halfOf(g)>Math.PI/2+1e-6){stats.textureFallback++;return;}
 const release=s.stage!=='warning',useHalf=q.name!=='high';
 for(const tx of list){const src=useHalf&&tx.half?tx.half:tx;
  // R1398-5 예열: 차지(예고)를 그리는 중 같은 도형·같은 품질 변형의 release 시트를 엔진 addImage 로 1회 요청(prefetch:true 로 등록한 시트만). 기다리지 않음 — 준비 전 발동 프레임은 코드 표식.
  if(!release&&tx.stage==='release'){if(tx.prefetch&&!requested.has(src.path)&&!sheetReady(src.path)&&requestSheet(src.path))stats.texturePrefetch++;continue;}
  if((tx.stage==='release')!==release)continue;const im=sheetImage(src.path);if(!im){if(release)stats.textureColdRelease++;continue;}
  const i=frameOf(tx,s,release);if(i<0)continue;
  const [cw,ch]=src.cell,sx=(i%tx.cols)*cw,sy=Math.floor(i/tx.cols)*ch;if(sx+cw>(im.naturalWidth||im.width)||sy+ch>(im.naturalHeight||im.height))continue;
  let x=g.x,y=g.y,w=g.radius*2,h=w,ang=0;if(DIRECTED.has(g.shape)){const o=org(g);ang=g.angle;x=o.x+Math.cos(ang)*g.radius/2;y=o.y+Math.sin(ang)*g.radius/2;w=g.radius+(g.shape==='capsule'?2*g.width:0);h=g.shape==='line'||g.shape==='capsule'?g.width*2:2*g.radius*Math.sin(Math.min(Math.PI/2,halfOf(g)));}
  const p=project(x,y),u=project(x+Math.cos(ang),y+Math.sin(ang)),v=project(x-Math.sin(ang),y+Math.cos(ang));
  ctx.save();try{const rule=trace(g,1,q.seg);ctx.clip(rule);ctx.globalAlpha=base*tx.alpha*(release?s.fade:1);ctx.transform(u.x-p.x,u.y-p.y,v.x-p.x,v.y-p.y,p.x,p.y);ctx.drawImage(im,sx,sy,cw,ch,-w/2,-h/2,w,h);stats.textures++;if(src!==tx)stats.textureHalf++;}finally{ctx.restore();}}}
// ---- 한 표식 그리기 ----
function paint(s,q){const g=s.g,safe=g.shape==='safe',P=safe?PAL.safe:s.major?PAL.major:PAL.minor,seg=q.seg,u=s.u,charging=s.stage==='warning',z=typeof zoom==='number'&&fin(zoom)?zoom:1,base=ctx.globalAlpha;
 const uu=u==null?.5:u,since=s.since==null?0:s.since,flash=charging?0:s.stage==='active'?clamp(1-since/.22,0,1):0;
 ctx.save();try{ctx.globalCompositeOperation='source-over';ctx.lineJoin='round';ctx.lineCap='round';
  // ① 면
  const fa=safe?ALPHA.safeFace:charging?ALPHA.faceMin+(ALPHA.faceMax-ALPHA.faceMin)*uu:s.stage==='active'?ALPHA.linger+(ALPHA.flash-ALPHA.linger)*flash:ALPHA.linger*s.fade;
  if(fa>.004){const rule=trace(g,1,seg);ctx.fillStyle=flash>.5?P.flash:P.face;ctx.globalAlpha=base*fa;ctx.fill(rule);}
  if(textures.size)paintTexture(s,base,q);
  // ② 진행률: 원점에서 차오르는 속 + 앞선(끝에 닿으면 발동)
  if(charging&&u!=null&&!safe&&u>.02){if(q.layers>=2){const rule=trace(g,u,seg);ctx.fillStyle=P.core;ctx.globalAlpha=base*ALPHA.core*(.55+.45*u);ctx.fill(rule);}
   if(u<.985){trace(g,u,seg,'outer');ctx.strokeStyle=s.accent||P.rim;ctx.lineWidth=Math.max(1,1.3*z);ctx.globalAlpha=base*ALPHA.front;ctx.stroke();}}
  // ③ 보스 근접 부채꼴 = 반달 띠(판정 바깥 둘레 34%, 판정 안쪽에만)
  const arc=(g.shape==='arc'||g.shape==='cone')&&halfOf(g)<Math.PI-1e-3;
  if(arc&&s.major&&q.layers>=2){const o=org(g),a=charging?.06+.12*uu:s.stage==='active'?.3:.24*s.fade;if(a>.004){ctx.beginPath();pSector(o.x,o.y,g.angle,halfOf(g),g.radius*.66,g.radius,seg);ctx.fillStyle=charging?P.core:P.flash;ctx.globalAlpha=base*a;ctx.fill();}}
  // ④ 공격 의도: 방향 도형 초반(진행률 45% 전)에 원점에서 뻗는 먹 쐐기
  if(q.layers>=3&&charging&&u!=null&&u<.45&&s.major&&DIRECTED.has(g.shape)){const o=org(g),k=u/.45,len=Math.min(g.radius*.5,1.6)*(1-(1-k)*(1-k)),hw=Math.min(.16,g.shape==='line'||g.shape==='capsule'?g.width*.6:.16),c=Math.cos(g.angle),sn=Math.sin(g.angle);
   if(len>.05){ctx.beginPath();if(g.shape==='arc'||g.shape==='cone')pSector(o.x,o.y,g.angle,Math.min(halfOf(g),.14),0,len,seg);/* 부채꼴은 판정 안쪽의 가는 쐐기(원점 옆으로 삐져나오지 않게) */
    else{pt(o.x-sn*hw,o.y+c*hw,true);pt(o.x+c*len,o.y+sn*len,false);pt(o.x+sn*hw,o.y-c*hw,false);ctx.closePath();}ctx.fillStyle=P.ink;ctx.globalAlpha=base*.3*(1-k);ctx.fill();}}
  // ⑤ 경계: 먹선 밑줄 + 밝은 테(발동 직전 15% 는 굵게 — 깜빡이지 않음)
  const ra=charging?ALPHA.rim*(.72+.28*uu):s.stage==='active'?ALPHA.rim:ALPHA.rim*.6*s.fade;
  if(ra>.01){if(q.layers>=2){trace(g,1,seg,'outer');ctx.strokeStyle=P.ink;ctx.lineWidth=Math.max(2,3.4*z);ctx.globalAlpha=base*ALPHA.ink*(ra/ALPHA.rim);ctx.stroke();}
   trace(g,1,seg,'outer');ctx.strokeStyle=flash>.5?P.flash:P.rim;ctx.lineWidth=Math.max(1,(charging&&u!=null&&u>.85?2.3:1.6)*z);ctx.globalAlpha=base*ra;ctx.stroke();}
  // ⑥ 안전 구역 구분: 도넛 안쪽 구멍·safe 원은 옥빛 테(위험 면과 다른 색), safe 는 테를 따라 진행률 호
  //  R1398-4: 도넛 안쪽 둘레는 위험색 테 대신 옥빛 테만(내접 다각형 = 안전 원 안쪽) — 모든 품질·단계(발동 뒤에는 바깥 테와 같이 옅어짐).
  if(g.shape==='donut'&&g.innerRadius>.05){const sa=charging?.5:.5*clamp(ra/ALPHA.rim,0,1);if(sa>.01){ctx.beginPath();pCircle(g.x,g.y,Math.min(g.innerRadius,g.radius),seg,false);ctx.strokeStyle=PAL.safe.rim;ctx.lineWidth=Math.max(1,1.2*z);ctx.globalAlpha=base*sa;ctx.stroke();}}
  if(safe&&charging&&u!=null&&u>.02){const n=Math.max(2,Math.ceil(seg*u));ctx.beginPath();for(let i=0;i<=n;i++){const a=-Math.PI/2+TAU*u*i/n;pt(g.x+Math.cos(a)*g.radius,g.y+Math.sin(a)*g.radius,i===0);}ctx.strokeStyle=P.flash;ctx.lineWidth=Math.max(2,3*z);ctx.globalAlpha=base*ALPHA.front;ctx.stroke();}
 }finally{ctx.restore();}}
// ---- 발자국 표식 호출이 없는 판정(R1398-2) ----
//  R241 운석(type 'meteor-r241'): 엔진 tick 은 beam/field 가 아닌 장판을 distance(player,h)<h.radius(원)·h.age≥h.warning 부터 친다 → 같은 원·같은 시간.
//  R241 태그가 이 파일 뒤라 drawHazard 를 먼저 막는다 → 여기서 hazards 를 읽기만 한다(장판 객체에 아무것도 쓰지 않음). 기존(강화 끔)에는 운석 테가 없으므로 끄면 그대로 없다.
const extraGeo=new WeakMap();
function hzList(){try{return typeof hazards!=='undefined'&&Array.isArray(hazards)?hazards:null;}catch(_){return null;}}
const isMeteor=h=>!!(h&&h.r241Meteor&&h.type==='meteor-r241'&&fin(h.x)&&fin(h.y)&&fin(h.radius)&&h.radius>0&&fin(h.age)&&fin(h.warning)&&fin(h.life)&&h.age<h.life&&!friendly(h)&&!quietEnemy(ownerOf(h)));/* R1398-7: 주인이 일반 몹이면 제외(주인 불명은 기존 동작) */
function hasExtras(){const L=hzList();if(!L)return false;for(let i=0;i<L.length;i++)if(isMeteor(L[i]))return true;return false;}
function collectExtras(){const L=hzList();if(!L)return;const was=curH;
 try{for(let i=0;i<L.length;i++){const h=L[i];if(!isMeteor(h))continue;let g=extraGeo.get(h);if(!g||g.x!==h.x||g.y!==h.y||g.radius!==h.radius){g={shape:'circle',x:h.x,y:h.y,radius:h.radius};extraGeo.set(h,g);}
   if(!take(g))break;curH=h;enqueue(g,h.age<h.warning?'warning':'active',null);curH=was;stats.meteors++;}}catch(err){fail(err);}finally{curH=was;}}
function flush(){try{collectExtras();}catch(err){fail(err);}flushed=true;const n=qn;qn=0;if(!n)return 0;let done=0;if(rec()){const q=gates().q;for(let i=0;i<n;i++){const s=Q[i];try{ctx.scope(s.owner,()=>paint(s,q));done++;}catch(err){fail(err);}}}
 for(let i=0;i<n;i++)Q[i].g=null;stats.enhanced+=done;stats.flushes++;return done;}
// ---- 끼우기 ----
const SENT={type:SENT_TYPE,x:0,y:0,age:0,life:Infinity,r1398Sentinel:true};
function install(){const done=[];
 if(typeof strokeFootprint154==='function'){const base=strokeFootprint154;strokeFootprint154=function(g,stage,color){strokeSeen++;let ok=false,oc='unknown';
   try{oc=ownerClass();}catch(err){fail(err);}
   if(oc==='minor')return silenced(this,arguments,base);/* R1398-7: 일반·정예·소환 몹 = 예고 없음(강화 끔·fallback 포함, 시트 요청 없음) */
   try{ok=take(g)&&!friendly(curH);if(ok)enqueue(g,stage,color);}catch(err){fail(err);ok=false;}
   if(!ok){stats.passed++;return base.apply(this,arguments);}
   // 기존 표식 사슬은 그대로 돈다(훅·통계). 그 호출이 남긴 그리기 명령만 화면에서 뺀다.
   const cs=ctx.commands,n0=cs.length;try{return base.apply(this,arguments);}finally{try{if(ctx.commands===cs&&cs.length>n0){stats.legacyDropped+=cs.length-n0;cs.length=n0;}}catch(_){}}};done.push('strokeFootprint154');}
 if(typeof drawHazard==='function'){const base=drawHazard;drawHazard=function(h){const was=curH,seen0=strokeSeen;curH=h||null;let r;try{r=base.apply(this,arguments);}finally{curH=was;}
   // 적 장판(field)은 R105 가 통째로 그려 발자국 표식 호출이 없다 → 같은 원 판정을 직접 모은다(예고 표시가 켜져 있을 때만).
   // 협동 격자 장판(r62Field — 안전 칸이 따로 있음)·보스 패턴 장판은 판정이 단순 원이 아니므로 여기서 만들지 않는다(기존 그림 그대로).
   // R1398-3: 엔진 tick 은 h.age<h.life 인 장판만 남긴다. R61 투척 장판은 취소·주인 사망·방 이동 때 tick 뒤에서 h.life=0 만 걸어 두고 다음 tick 까지 배열에 남는다 — 그 프레임에 기존 그림은 아무것도 없는데 강화 표식만 뜨지 않게, 죽은 장판은 모으지 않는다.
   try{if(h&&h.type==='field'&&!h.r62Field&&!h.storyPattern5&&strokeSeen===seen0&&!friendly(h)&&(isMajor(ownerOf(h))||(ownerOf(h)&&(stats.minorFields++,false)))&&fin(h.radius)&&fin(h.age)&&fin(h.warning)&&fin(h.life)&&h.age<h.life){let g=fieldGeo.get(h);if(!g||g.x!==h.x||g.y!==h.y||g.radius!==h.radius){g={shape:'circle',x:h.x,y:h.y,radius:h.radius};fieldGeo.set(h,g);}/* 장판 객체에는 아무것도 쓰지 않는다 */
     if(take(g)){curH=h;try{enqueue(g,h.age<h.warning?'warning':'active',null);stats.fields++;}finally{curH=was;}}}}catch(err){fail(err);}return r;};done.push('drawHazard');}
 if(typeof drawEnemy==='function'){const base=drawEnemy;drawEnemy=function(e){const was=curE,k0=eCalls;curE=e||null;eCalls=0;try{return base.apply(this,arguments);}finally{curE=was;eCalls=k0;}};done.push('drawEnemy');}
 // R1398-7: 일반 몹의 바닥 예고 그림(엔진 drawNativeGroundArt154 'warning'·'flight' — 근접 부채꼴 위 칼빛·광선/장판 예고 띠)은 그리지 않는다.
 //  발동('active')·잔흔('recovery')·맞은 자리 그림은 공격 이펙트라 그대로. R425 가 예고 표시 끔에서 지우는 것과 같은 단계 기준.
 if(typeof drawNativeGroundArt154==='function'){const base=drawNativeGroundArt154;drawNativeGroundArt154=function(path,rect,g,alpha,stage){
   try{if((stage==='warning'||stage==='flight')&&(curE||curH)&&ownerClass()==='minor'){stats.minorGroundArt++;return false;}}catch(err){fail(err);}return base.apply(this,arguments);};done.push('drawNativeGroundArt154');}
 if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(e){if(e&&e.type===SENT_TYPE){try{flush();}catch(err){fail(err);}return;}return base.apply(this,arguments);};done.push('drawEffect');}
 // 프레임 경계 = draw()(엔진 frame() 이 전역 이름으로 부름). tick 은 감싸지 않는다 — 게임 시계·판정 쪽에는 손대지 않는다.
 if(typeof draw==='function'){const base=draw;draw=function(){const was=frameOpen;frameOpen=true;flushed=false;sentOK=false;
   try{dropQueue();if(sentIn&&!active())dropSent();else if(active()&&hasExtras())ensureSent();/* 운석만 있는 프레임에도 표지(effects 가 바뀌었으면 다시 넣음) */}catch(err){fail(err);}
   try{return base.apply(this,arguments);}finally{frameOpen=was;try{dropQueue();}catch(_){}}};done.push('draw');}
 return done;}
let installed=[];try{installed=install();}catch(e){fail(e);}
// ---- 설정: 기존 '적 공격·돌진 예고 표시'(R425) 바로 아래에 한 줄 ----
function set(patch={}){if(typeof patch.enhanced==='boolean')prefs.enhanced=patch.enhanced;if(patch.quality==='auto'||QUALITY[patch.quality])prefs.quality=patch.quality;
 try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}refresh();try{if(!active()){dropSent();dropQueue();}}catch(_){}return{...prefs};}
function injectRow(n){try{const panel=document.getElementById('panel');if(!panel)return false;if(panel.querySelector('#r1398TeleRow'))return true;
 const after=panel.querySelector('#r425TeleRow'),host=after?after.parentNode:(n>=8?(panel.querySelector('#accessR420')||panel.querySelector('#quickSettingsR114')):null);if(!host)return false;
 const lab=document.createElement('label');lab.className='r420-row';lab.id='r1398TeleRow';
 lab.innerHTML='<input type="checkbox" id="r1398Tele"'+(prefs.enhanced?' checked':'')+'> 보스 공격 예고 강화(보스·중간보스만 — 반투명 면·또렷한 경계·진행률) — 위 예고 표시가 켜져 있을 때만 보이고, 끄면 보스만 기존 흰 실선 표식. 일반·정예 몹은 예고 없이 공격';
 if(after&&after.nextSibling)host.insertBefore(lab,after.nextSibling);else host.appendChild(lab);
 const box=lab.querySelector('input');if(box)box.onchange=ev=>set({enhanced:!!ev.target.checked});return true;}catch(e){fail(e);return true;}}
try{if(typeof openPanel==='function'){const ob=openPanel;openPanel=function(html,...a){const r=ob.call(this,html,...a);
  try{if(typeof html==='string'&&/설정/.test(html)&&typeof requestAnimationFrame==='function'){let n=0;const go=()=>{if(!injectRow(n)&&++n<30)requestAnimationFrame(go);};requestAnimationFrame(go);}}catch(e){fail(e);}return r;};installed.push('openPanel');}}catch(e){fail(e);}
window.__STORYWORLD_TELEGRAPH_PLUS_R1398__=Object.freeze({revision:REV,storageKey:KEY,defaultEnhanced:DEFAULT_ENHANCED,shapes:[...SUPPORTED],quality:QUALITY,palette:PAL,alpha:ALPHA,
 prefs:()=>({...prefs}),set,refresh,active,supports:g=>valid(g),setTexture,textures:()=>[...textures.entries()].map(([k,v])=>({kind:k,sheets:v.map(r=>({...r}))})),injectRow,
 releaseTextures,requestedSheets:()=>[...requested],textureAlias:TEX_ALIAS,
 bossOnly:true,isMajor:e=>isMajor(e),quietEnemy,
 inspect:()=>({revision:REV,bossOnly:true,ownerUnknown:[...unknownSeen.entries()].map(([k,n])=>({kind:k,count:n})),prefs:{...prefs},installed:[...installed],visible:gates().foot,active:active(),sentinel:sentIn,frameOpen,flushed,quality:gates().q.name,queued:qn,stats:{...stats},lastError,
  presentationOnly:true,gameplayChanged:false,timersCreated:false,savesTouched:false,browserVerified:false,finalArt:false})});
})();
