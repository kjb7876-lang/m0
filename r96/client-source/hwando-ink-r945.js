// R945 환도 확률 발동 수묵 패시브 — 사용자 2026-11-12 12:01Z (요약) 환도 확률 발동 특수 패시브 연출, 옛이야기 속 의협 세 사람(도술 부리는 도사·매화 가지를 남기는 의적·
//  축지와 분신을 쓰는 두령) 모티브로 동양화·수묵화풍 기술. ① 흑백 검기·참격이 기본 공격 방향으로 적을 관통하며 날아감 ② 수묵 분신 7체를 7초간 적 주변에 불러
//  환도의 모든 모션을 따라 하게 ③ 세 모티브를 엮은 수묵 합동 기술. 자산은 Dots 에 요청(CX-0086HI), 드라이브에 쓸 만한 이펙트가 있으면 개선 적용.
//  다른 작품·인물은 느낌만 참고했다. 기술 이름·그림·연출은 StoryWorld 고유(먹 검정·여백 흰색·낙관 주홍 세 색).
//  새 키·새 슬롯 없음. 기본 공격(A)이 성공할 때마다 주사위 한 번 → 셋 중 하나만 터진다(한 번의 공격에 하나).
//   ① 「묵월(墨月)」 18%, 대기 1.2초 : 먹 초승달 한 줄이 방금 벤 적 쪽으로 7칸 날아가며 줄 위 적을 모두 꿰뚫는다(각 공격력 ×0.9, 벽에서 멈춤).
//      그림 = Dots CX-0062HW 검풍 시트(assets/r590/hwando-q-wind-blade)를 먹 층(검정)·여백 층(흰색) 두 겹으로 크게 다시 씀 + 먹 붓 자국 꼬리.
//   ② 「칠묵영(七墨影)」 6%, 대기 7초 : 수묵 분신 7체가 7초 동안 6칸 안 적들 곁에 선다. 분신은 진짜 영웅 그리기(drawHero)를 자리만 옮겨 먹빛으로 다시 그리므로
//      걷기·기본 공격·Q·W·E·R·피격 자세까지 영웅과 같은 순간 같은 모션이다. 영웅이 기본 공격·Q·W·E·R 을 쓸 때마다 분신도 곁(1.8칸)의 적을 한 번씩 벤다(공격력 ×0.25).
//   ③ 「삼협묵희(三俠墨戲)」 3%, 대기 20초 : 7칸 안 적 일곱의 발밑에 수묵 난초가 하나씩 피어 흔들리고 → 먹 그림자 셋(세 의협)이 나타나
//      저마다 흑백 검으로 무리를 한 획씩 가로지른 뒤(Dots HI-07 붓 획) → 1.6초에 난초가 한꺼번에 베어진다(Dots HI-05 난초 흑백검 베기, 흰 검흔 칸 = 피해):
//      표식 적 ×2.2, 사거리 안 나머지 적 ×0.6. 영웅은 옮기지 않는다. (사용자 11-12 14:13Z: 부적·매화 낙관 대신 Dots 난초 흑백검 베기에 맞게)
//      시전 순간 화면 위쪽에 한지 띠 컷인 — 도사·매화 의적·삿갓 두령 세 사람 수묵 상반신(Dots CX-0086HI HI-09)이 차례로 스쳐 지나간다(조종 영웅만, 1.2초).
//  판정은 엔진 hitEnemy(난이도·노출·보스 규칙 그대로)·blocked·clearLine. 협동(R62 mode≠off)에서는 발동하지 않는다.
//  생존 배치 영웅(R720, player.r720Ally 몸): 대기 시간·분신·합동기 상태를 몸마다 따로 둔다 — 배치된 환도가 부른 분신은 그 환도 곁 적에게 서고, 조종 영웅 상태와 섞이지 않는다.
//  코드 그림(붓 자국·먹 번짐·구름)은 처음 한 번 오프스크린 캔버스에 그려 둔 고정 그림(기록기 정적 원본)이며 Dots 시트가 오기 전 임시다. 삼협묵희는 Dots 시트 둘을 쓴다.
//  렉: 한 프레임 그림 48개 상한(저사양 28), 검기 동시 4개, 할 일이 없으면 그리기 표지를 effects 에서 뺀다. 필터는 grayscale·contrast·brightness 만.
//  끄기: localStorage['storyworld.r945.hwandoInk']='{"on":false}'
(()=>{'use strict';
if(window.__STORYWORLD_HWANDO_INK_R945__)return;
const REV='R945-hwando-ink-11',KEY='storyworld.r945.hwandoInk';
let on=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.on===false)on=false;}catch(_){}
const CFG=Object.freeze({
 moon:Object.freeze({chance:.18,icd:1.2,mult:.9,range:7,radius:.7,speed:13,max:4}),
 clones:Object.freeze({chance:.06,count:7,life:7,icd:7,mult:.25,seek:6,ring:1,reach:1.8,guard:4,zone:4,chase:7.5,stand:.85,guardGap:1.2,guardReach:1.15,lunge:.45}),
 trio:Object.freeze({chance:.03,icd:20,mult:2.2,bloomMult:.6,range:7,marks:7,strikeAt:1.6,life:2.3}),
 maxDraws:48,maxVis:40});
const INK='grayscale(1) contrast(1.5) brightness(0.92)',INKDARK='grayscale(1) brightness(0.1)';// 분신 수묵빛: 어두운 바닥에서 읽히게 한지처럼 밝은 무채색 몸에 먹 선(기록기 허용 필터만)
const BLADE=Object.freeze({path:'assets/r590/hwando-q-wind-blade.webp',cell:256,cols:6,pivot:[205,122],th:150,loop:20});
// 삼협묵희 Dots 시트(CX-0086HI): HI-05 난초 흑백검 베기 8칸(256칸 4x2, 1칸=핀 난초, 3칸=흰 검흔, 4~8칸=잘린 꽃잎 흩어짐), HI-07 먹 붓 획 16칸(2048x512 로 줄임, 512x128 칸 4x4)
const ORCHID_H=2.6;// R982: 난초 높이 = 영웅 키 × 2.6(이전 1.4)
const ORCHID=Object.freeze({path:'assets/r945/hwando-orchid-slash.webp',cw:256,ch:256,cols:4,frames:8,pivot:[112,216],plantH:228,fps:12,cutFrame:2});
// R984: Dots 후보 심사 통과분 — HI-02 먹 튐(묵월 적중·벽 막힘 'splash'), HI-03 먹 연기(분신 등장·퇴장 'puff'). 둘 다 256칸 6x2·12칸, 그림만(피해·판정 불변). HI-04 발밑 먹구름은 심사 미달로 보류(기존 절차 구름 유지).
const BURST=Object.freeze({path:'assets/r945/hwando-ink-burst.webp',cw:256,ch:256,cols:6,frames:12,pivot:[128,128],span:180});
const VAPOR=Object.freeze({path:'assets/r945/hwando-ink-vapor.webp',cw:256,ch:256,cols:6,frames:12,pivot:[128,232],span:200});
const SWEEP=Object.freeze({path:'assets/r945/hwando-ink-sweep.webp',cw:512,ch:128,cols:4,frames:16,pivot:[20,70],len:334,fps:18});
// R1589 묵월: 검풍 시트의 모양 그대로 먹 몸·한지빛 얇은 테두리·마르는 결을 한 장에 미리 구운 시트(만들기 qa/r1589/make-ink-moon.py). 필터 없이 한 장이라 공통 투명도 규칙의 한도가 그대로 지켜진다
const INKMOON=Object.freeze({path:'assets/r945/hwando-ink-moon.webp',cw:132,ch:180,cols:6,frames:20,pivot:[105,94]});
// 키의 배수: tall=다 자란 높이(예전 먹 몸과 같음), from→1=쏜 자리에서 화면으로 키의 (.4+grow)배 멀어지는 동안 자람(위·아래로 날면 화면에서 느리게 멀어지므로 칸이 아니라 화면 거리로 — 영웅 몸을 덮지 않게),
//  rim=한지빛 테두리 두께(구운 시트를 아직 못 읽었을 때).  body·wisp: 칸에서 잘라 그리는 자리(초승달 몸, 뒤로 흩날리는 결). 빈 자리까지 네모로 그리면 공통 규칙(R350·R1369)이 영웅·몹을 다 덮은 것으로 보고 4% 까지 옅게 했다
const MOON=Object.freeze({tall:1.98,from:.34,grow:1.1,rim:.05,body:[140,34,90,168],wisp:[18,34,136,168]});
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
let lastError=null,errors=0;const fail=e=>{errors++;lastError=String(e?.message||e).slice(0,200);};
const T=()=>typeof time==='number'?time:0;
const H=()=>typeof actorHeight==='function'?actorHeight():60;
const unit=()=>(typeof TILE==='number'?TILE:32)*(typeof zoom==='number'?zoom:1);
const solo=()=>{let m=null;try{m=window.__STORYWORLD_COOP_SIM_R62__?.mode?.();}catch(_){}return !m||m==='off';};
const low=()=>!!(typeof settings!=='undefined'&&settings?.lowFx)||!!window.__STORYWORLD_MOBILE_PERF_R298__?.inspect?.().mobile;
const isHw=p=>!!p&&p.hero==='hwando'&&p.hp>0;
const P=()=>{try{return typeof player!=='undefined'?player:null;}catch(_){return null;}};
const open=(x,y,r=.2)=>typeof blocked!=='function'||!blocked(x,y,r,room);
const line=(a,b)=>typeof clearLine!=='function'||clearLine(a,b,room);
const foes=()=>{try{return typeof liveEnemies==='function'?liveEnemies():[];}catch(_){return [];}};
const power=()=>{try{return typeof attackPower==='function'?attackPower():0;}catch(_){return 0;}};
const aim=()=>{try{return typeof storyAim22==='function'?storyAim22():0;}catch(_){return 0;}};
const say=(t,x,y)=>{try{if(typeof floatText==='function')floatText(t,x,y,'#f4f1e6');}catch(_){}};
const sfx=k=>{try{if(typeof sound==='function')sound(k);}catch(_){}};
// ---- 상태: 조종 영웅 하나 + 생존 배치 영웅(r720Ally 몸)마다 하나 ------------------------------------------------
const fresh=body=>({body,ready:{moon:-1e9,clones:-1e9,trio:-1e9},force:null,clones:[],cloneEnd:-1e9,phantoms:[],trio:null,blades:[],mim:{},drawT:null,drawC:null,contacts:[],
 stats:{swings:0,moons:0,cloneCasts:0,trios:0,multi:0,hits:0,damage:0,cloneHits:0,wallStops:0,coopSkipped:0,cloneDraws:0,noTarget:0,guardHits:0}});
const main=fresh(null),allyState=new WeakMap(),allies=[];
function st(p,make=true){if(p&&p.r720Ally===true){let s=allyState.get(p);if(!s&&make){s=fresh(p);allyState.set(p,s);allies.push(s);if(allies.length>8)allies.shift();}return s||null;}return main;}
const states=()=>[main,...allies];
const bodyOf=s=>s.body||P();
const busy=s=>s.blades.length||s.clones.length||s.phantoms.length||s.trio;
function wipe(s){s.blades.length=0;s.clones.length=0;s.phantoms.length=0;s.trio=null;s.cloneEnd=-1e9;s.contacts.length=0;}
// ---- 피해 ----------------------------------------------------------------------------------------------------
// Presentation receipts only, never actors: one positive native strike per serial/slot.
const CONTACT_LIFE=.18,MAX_CONTACTS=14;
const contactZone=()=>typeof zone==='undefined'?null:zone;
function contactSnapshot(s,e,c,id){
 if(!c||s!==main||![c.x,c.y,e.x,e.y].every(fin))return null;
 const p=P(),view=window.__STORYWORLD_HWANDO3D_R1302__?.acceptInkContacts?.(p);
 if(!p||!view)return null;
 return {id:'r945:'+id,slot:c.i,family:id[0]==='g'?'guard':'mimic',target:e.id??null,
  at:T(),room,zone:contactZone(),body:p,view,fromX:c.x,fromY:c.y,targetX:e.x,targetY:e.y,radius:fin(e.radius)?Math.max(0,e.radius):0};
}
function recordContact(s,row,point){
 const rows=s.contacts;
 if(rows.some(r=>r.id===row.id))return;
 if(fin(point?.x)&&fin(point?.y)){row.pointX=point.x;row.pointY=point.y;}
 rows.push(row);if(rows.length>MAX_CONTACTS)rows.shift();
}
function cloneContacts(p,now){
 if(!on||!isHw(p)||p!==P()||p.r720Ally||!solo()||!fin(now))return [];
 const view=window.__STORYWORLD_HWANDO3D_R1302__?.acceptInkContacts?.(p);
 return view?main.contacts.filter(row=>row.body===p&&row.view===view&&row.room===room&&row.zone===contactZone()&&now>=row.at&&now<row.at+CONTACT_LIFE)
  .map(({body,room,zone,view,...row})=>({...row,ends:row.at+CONTACT_LIFE})):[];
}
function strike(s,e,mult,base,tag,id,c=null){if(!solo()){s.stats.coopSkipped++;return false;}if(typeof hitEnemy!=='function'||!e||!(e.hp>0))return false;const dmg=base*mult*M1207('hwando');if(!(dmg>0))return false;
 if(typeof damageable3==='function'&&!damageable3(e))return false;const old=e.hp,source={kind:'story-hwando-ink-r945',attackKind9:'skill',friendly:true,owner:'hero',sourceHero:'hwando',sourceSlot:'a',attackId9:'r945:'+id,r945:tag};
 let contact=null;try{contact=contactSnapshot(s,e,c,id);}catch(_){}
 const ok=hitEnemy(e,dmg,source);
 if(ok&&old>e.hp&&contact)try{recordContact(s,contact,source.impactPoint152);}catch(_){}
 if(ok&&old>e.hp){s.stats.hits++;s.stats.damage+=old-e.hp;if(tag==='clone')s.stats.cloneHits++;try{if(typeof floatText==='function')floatText(Math.round(old-e.hp),e.x,e.y);}catch(_){}}return ok;}
// ---- 그림 목록·표지 ------------------------------------------------------------------------------------------
const vis=[];let serial=0;
const addVis=v=>{vis.push({t0:T(),...v});while(vis.length>CFG.maxVis)vis.shift();arm();};
const SENT={type:'r945-hwando-ink',x:0,y:0,age:0,life:Infinity,r945Sentinel:true};
function arm(){try{if(typeof effects!=='undefined'&&Array.isArray(effects)&&!effects.includes(SENT)){SENT.age=0;effects.push(SENT);}}catch(_){}}
function disarm(){try{if(typeof effects!=='undefined'&&Array.isArray(effects)){const i=effects.indexOf(SENT);if(i>=0)effects.splice(i,1);}}catch(_){}}
function clearAll(){for(const s of states())wipe(s);vis.length=0;disarm();}
// ---- 발동 ----------------------------------------------------------------------------------------------------
const G971=(h,a)=>{try{const g=window.__STORYWORLD_PASSIVE_GROWTH_R971__,v=g&&g.chances(h,a);return Array.isArray(v)&&v.length===a.length&&v.every(x=>Number.isFinite(x)&&x>=0)?v:a;}catch(_){return a;}},D971=(h,s,k)=>{try{const g=window.__STORYWORLD_PASSIVE_GROWTH_R971__,v=g&&g.cooldown(h,s,k);return Number.isFinite(v)&&v>0?v:s;}catch(_){return s;}};/* R971 특수 패시브 강화(0단계=원래 값) */
const M1207=h=>{try{const v=window.__STORYWORLD_PASSIVE_GROWTH_R971__?.damage?.(h);return Number.isFinite(v)&&v>0?Math.min(1,v):1;}catch(_){return 1;}};/* R1207 확률 상향만큼 고정 피해 배율(체력 비례 피해에는 안 씀) */
const U1025=(h,a,k)=>{try{const u=window.__STORYWORLD_PASSIVE_UNLOCK_R1025__,v=u&&u.mask(h,a,k);return Array.isArray(v)&&v.length===a.length&&v.every(x=>Number.isFinite(x)&&x>=0)?v:a;}catch(_){return a;}},S1025=h=>{try{const v=window.__STORYWORLD_PASSIVE_UNLOCK_R1025__?.share(h);return Number.isFinite(v)?Math.max(0,Math.min(1,v)):1;}catch(_){return 1;}},W1025=(h,w)=>{try{const v=window.__STORYWORLD_PASSIVE_UNLOCK_R1025__?.weights(h,w);return v||w;}catch(_){return w;}},A1025=(h,k)=>{try{const u=window.__STORYWORLD_PASSIVE_UNLOCK_R1025__;return u?u.unlocked(h,k)!==false:true;}catch(_){return true;}},O1025=id=>{try{const u=window.__STORYWORLD_PASSIVE_UNLOCK_R1025__;return u?u.summonOpen(id)!==false:true;}catch(_){return true;}};/* R1025 특수 패시브 레벨별 해금·소환 영웅 서사 확인(파일 없으면 원래 값) */
function pick(s){const t=T();if(s.force){const k=s.force;s.force=null;return k;}
 const r=Math.random(),[m,c,q]=U1025('hwando',G971('hwando',[CFG.moon.chance,CFG.clones.chance,CFG.trio.chance]),['moon','clones','trio']),k=r<m?'moon':r<m+c?'clones':r<m+c+q?'trio':null;
 /* R1401: 시간 되감기(사망 뒤 '저장 지점 불러오기'·슬롯 불러오기·새 여정) 뒤 main 의 옛 ready 가 미래에 남아 달·분신·삼연이 되돌아간 시간만큼 안 나왔다 → 남은 대기를 한 번의 최대치로 자른다 */
 if(k){const cap=D971('hwando',CFG[k].icd,k);if(s.ready[k]>t+cap+.5)s.ready[k]=t+cap;}
 return k&&t>=s.ready[k]?k:null;}
function onSwing(p,pre){const s=st(p);s.stats.swings++;mimic(s,p,'a');if(!solo()){s.stats.coopSkipped++;return;}
 const k=pick(s);if(!k)return;const t=T();
 // 둘레에 대상이 없어 기술이 안 나가면 대기 시간을 쓰지 않는다(빈 휘두름이 칠묵영 7초·삼협묵희 20초를 헛되이 태우던 것).
 const ok=k==='moon'?castMoon(s,p,pre):k==='clones'?castClones(s,p):castTrio(s,p);if(ok!==false)s.ready[k]=t+D971('hwando',CFG[k].icd,k);else s.stats.noTarget=(s.stats.noTarget||0)+1;}
const engineFoe=p=>{try{if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||typeof liveEnemies!=='function')return null;let R=3.15;try{const h=typeof HEROES!=='undefined'?HEROES[p.hero]:null;if(h&&Number.isFinite(h.range))R=h.range;}catch(_){}let tid=null;try{tid=typeof target!=='undefined'?target:null;}catch(_){}
 /* R1123: 엔진 basicAttack 과 같은 규칙 — 사거리 안·벽 너머 아님, 조준 대상(target=적 id) 먼저, 없으면 가장 가까운 적. 휘두르기 전에 골라 둔다(맞고 죽으면 목록에서 빠지므로). */
 const c=liveEnemies().filter(v=>v&&v.hp>0&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Math.hypot(v.x-p.x,v.y-p.y)<=R&&(typeof clearLine!=='function'||clearLine(p,v)));return (tid!=null&&c.find(v=>v.id===tid))||c.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]||null;}catch(_){return null;}};
const nearOf=(p,r)=>{let b=null,bd=r;for(const e of foes()){if(!(e.hp>0)||!fin(e.x)||!fin(e.y))continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<=bd){bd=d;b=e;}}return b;};
// ① 묵월
function castMoon(s,p,pre){const e=pre||nearOf(p,4.5),/* R1123: 방금 벤 적(엔진과 같은 고르기) 쪽으로 */a=e?Math.atan2(e.y-p.y,e.x-p.x):aim(),ux=Math.cos(a),uy=Math.sin(a),id='m'+(++serial);s.stats.moons++;
 s.blades.push({id,ox:p.x,oy:p.y,x:p.x+ux*.6,y:p.y+uy*.6,ux,uy,a,pw:power(),travel:.6,hit:new Set(),room,t0:T()});while(s.blades.length>CFG.moon.max)s.blades.shift();
 addVis({k:'splash',x:p.x+ux*.7,y:p.y+uy*.7,life:.4,size:1.3});say('묵월',p.x,p.y-.4);sfx('special');arm();}
function stepBlades(s,dt){const M=CFG.moon;for(let i=s.blades.length-1;i>=0;i--){const b=s.blades[i];if(b.room!==room){s.blades.splice(i,1);continue;}
 let move=M.speed*dt,dead=false;while(move>1e-9&&!dead){const d=Math.min(.2,move);move-=d;const nx=b.x+b.ux*d,ny=b.y+b.uy*d;
  if(!open(nx,ny)){s.stats.wallStops++;dead=true;addVis({k:'splash',x:b.x,y:b.y,life:.45,size:1.5});break;}b.x=nx;b.y=ny;b.travel+=d;
  for(const e of foes()){if(!(e.hp>0)||b.hit.has(e))continue;if(Math.hypot(e.x-b.x,e.y-b.y)<M.radius+(e.radius||0)&&line(b,e)){b.hit.add(e);if(strike(s,e,M.mult,b.pw,'moon',b.id))addVis({k:'splash',x:e.x,y:e.y,life:.35,size:1});}}
  if(b.travel>=M.range){dead=true;addVis({k:'splash',x:b.x,y:b.y,life:.45,size:1.2});}}
 if(dead)s.blades.splice(i,1);}}
// ② 칠묵영 — R978(사용자 11-13 01:51Z "한쪽에 뭉쳐있지말고 환도를 7방향으로 조금 거리두고 둘러싸고 주변적을 공격하는 경호 느낌")
// 분신 일곱이 영웅 둘레 2칸에 7방향(바라보는 쪽이 한 자리)으로 둘러서서 영웅을 따라 움직인다. 벽이면 그 방향만 안쪽으로 당겨 선다.
// 영웅이 칠 때(기본 공격·Q·WER) 저마다 곁(1.8칸)의 적을 함께 베고, 적이 경호 자리 1.15칸 안으로 파고들면 1.2초에 한 번 스스로 끊어 낸다(×0.25).
// 벨 때는 그 적 쪽으로 한 걸음 내디뎠다가(0.45칸) 제자리로 돌아온다.
// R1034(사용자 2026-11-14 13:34Z "원지름을 2배정도 넓힌다음 그원만큼 소환된분신들을 각각 중심으로 또원을그려 행동반경으로 하여 각원안에 적이들어오면 분신이 그리로가 적과 전투"):
//  경호 원 반지름 2→4칸(지름 2배). 분신마다 제자리(경호 자리)를 중심으로 큰 원과 같은 반지름 4칸의 행동 원을 둔다.
//  행동 원 안에 적이 있으면 그 분신이 초당 7.5칸으로 달려가(적 0.85칸 앞에 섬) 1.2초마다 공격력 ×0.25(경호 베기 그대로)로 싸우고,
//  적이 죽거나 행동 원 밖으로 나가면(또는 벽에 가려지면) 제자리로 돌아온다. 적이 여럿이면 다른 분신이 아직 맡지 않은 적을 먼저 고른다.
//  벽: 한 걸음마다 blocked 확인, 막히면 축 하나로 미끄러지고 그래도 막히면 멈춘다. 제자리에서 행동 원 2배 넘게 떨어지면 제자리로 바로 옮긴다.
const GUARD_TURN=Math.PI*2/7;
function guardSpot(p,i,face){const C=CFG.clones,a=(fin(face)?face:0)+i*GUARD_TURN;
 for(const r of [C.guard,C.guard*.75,C.guard*.5,C.guard*.25]){const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;if(fin(x)&&fin(y)&&open(x,y,.2)&&line(p,{x,y}))return {x,y,a};}
 return {x:p.x,y:p.y,a};}
function faceOf(p){const d=String(p?.direction||'');return d==='left'?Math.PI:d==='up'||d==='back'?-Math.PI/2:d==='down'||d==='front'?Math.PI/2:0;}
// 한 걸음 내딛기: 분신 자리를 적 쪽으로 옮겨 두면 경호 자리 따라가기(초당 10배 감쇠)가 0.2초쯤에 제자리로 되돌린다.
function lungeAt(c,e){const dx=e.x-c.x,dy=e.y-c.y,d=Math.hypot(dx,dy);if(!(d>1e-6))return;const k=Math.min(CFG.clones.lunge,d*.5)/d,x=c.x+dx*k,y=c.y+dy*k;if(fin(x)&&fin(y)&&open(x,y,.2)){c.x=x;c.y=y;}}
function castClones(s,p){const C=CFG.clones,near=foes().filter(e=>e.hp>0&&fin(e.x)&&fin(e.y)&&Math.hypot(e.x-p.x,e.y-p.y)<=C.seek);
 if(!near.length)return false;const t=T();s.stats.cloneCasts++;s.clones.length=0;s.cloneEnd=t+C.life;const face=faceOf(p);s.guardFace=face;
 for(let i=0;i<C.count;i++){const q=guardSpot(p,i,face);s.clones.push({i,foe:null,x:q.x,y:q.y,hx:q.x,hy:q.y,a:q.a,t0:t+i*.03,next:t+.35+i*.11});addVis({k:'puff',x:q.x,y:q.y,life:.8,size:1.2});}
 say('칠묵영',p.x,p.y-.4);sfx('blink');arm();}
function stepClones(s,dt){if(!s.clones.length)return;const t=T(),C=CFG.clones,b=bodyOf(s);
 if(t>=s.cloneEnd||s.cloneEnd-t>CFG.clones.life+.5/* R1401 시간 되감기 */||!isHw(b)){for(const c of s.clones)addVis({k:'puff',x:c.x,y:c.y,life:.8,size:1});s.clones.length=0;s.contacts.length=0;return;}
 if(!fin(b.x)||!fin(b.y))return;const face=fin(s.guardFace)?s.guardFace:faceOf(b),k=Math.min(1,Math.max(0,fin(dt)?dt:0)*10);
 const sd=Math.max(0,fin(dt)?dt:0),list=solo()?foes().filter(e=>e.hp>0&&fin(e.x)&&fin(e.y)):[];
 const inZone=(c,e)=>Math.hypot(e.x-c.hx,e.y-c.hy)<=C.zone+(e.radius||0)&&line({x:c.hx,y:c.hy},e);
 for(const c of s.clones){const q=guardSpot(b,c.i,face);c.a=q.a;c.hx=q.x;c.hy=q.y;}
 // 맡은 적 정리(죽음·원 밖·벽 너머면 놓음) → 빈 분신은 원 안 적 가운데 아직 아무도 안 맡은 가까운 적, 없으면 가까운 적
 const taken=new Set();for(const c of s.clones){if(c.foe&&!(list.includes(c.foe)&&inZone(c,c.foe)))c.foe=null;if(c.foe)taken.add(c.foe);}
 for(const c of s.clones){if(c.foe)continue;let best=null,bd=1e9,free=false;
  for(const e of list){if(!inZone(c,e))continue;const f=!taken.has(e),dd=Math.hypot(e.x-c.hx,e.y-c.hy);if(f&&!free||f===free&&dd<bd){best=e;bd=dd;free=f;}}
  if(best){c.foe=best;taken.add(best);s.stats.chases=(s.stats.chases||0)+1;}}
 for(const c of s.clones){const e=c.foe;let tx=c.hx,ty=c.hy,run=false;
  if(e){const dx=c.x-e.x,dy=c.y-e.y,dd=Math.hypot(dx,dy)||1,st=C.stand+(e.radius||0);tx=e.x+dx/dd*st;ty=e.y+dy/dd*st;run=true;}
  if(Math.hypot(c.hx-c.x,c.hy-c.y)>C.zone*2+1){c.x=c.hx;c.y=c.hy;}
  else if(run){const dx=tx-c.x,dy=ty-c.y,dd=Math.hypot(dx,dy),mv=Math.min(dd,C.chase*sd);if(dd>1e-6&&mv>0){const nx=c.x+dx/dd*mv,ny=c.y+dy/dd*mv;
    if(open(nx,ny,.2)){c.x=nx;c.y=ny;}else if(open(nx,c.y,.2)){c.x=nx;}else if(open(c.x,ny,.2)){c.y=ny;}}}
  else{const nx=c.x+(tx-c.x)*k,ny=c.y+(ty-c.y)*k,far=Math.hypot(tx-c.x,ty-c.y);
   // 돌아올 때 지름길이 벽이면 축 하나로 미끄러지고, 막혀 갇히면 제자리로 옮긴다
   if(open(nx,ny,.2)){c.x=nx;c.y=ny;}else if(open(nx,c.y,.2))c.x=nx;else if(open(c.x,ny,.2))c.y=ny;else if(far>.3){c.x=tx;c.y=ty;}}
  if(!fin(c.x)||!fin(c.y)){c.x=c.hx;c.y=c.hy;}
  // 싸움: 맡은 적(없으면 곁에 파고든 적)이 손닿는 곳(1.15칸)이면 1.2초에 한 번 벤다
  if(solo()&&t>=c.next){const near=e&&Math.hypot(e.x-c.x,e.y-c.y)<=C.guardReach+(e.radius||0)?e:nearOf(c,C.guardReach);if(near&&line(c,near)){c.next=t+C.guardGap;if(!c.foe)c.foe=near;if(!run)lungeAt(c,near);
    if(strike(s,near,C.mult,power(),'clone','g'+(++serial)+':'+c.i,c)){s.stats.guardHits=(s.stats.guardHits||0)+1;if(!low())addVis({k:'cut',a:{x:c.x,y:c.y},b:{x:near.x,y:near.y},life:.22});}}}}}
// 영웅 모션을 따라 벤다: 기본 공격·Q·W·E·R 한 번마다 분신도 곁의 적을 한 번씩
function mimic(s,p,slot){if(!s||!s.clones.length||!solo())return;const t=T();if(s.mim[slot]===t&&slot!=='a'&&slot!=='q')return;s.mim[slot]=t;const C=CFG.clones,pw=power(),id='c'+(++serial);
 for(const c of s.clones){let e=c.foe&&c.foe.hp>0&&Math.hypot(c.foe.x-c.x,c.foe.y-c.y)<=C.reach?c.foe:nearOf(c,C.reach);if(!e||!line(c,e))continue;
  c.foe=e;lungeAt(c,e);if(strike(s,e,C.mult,pw,'clone',id+':'+c.i,c)&&!low())addVis({k:'cut',a:{x:c.x,y:c.y},b:{x:e.x,y:e.y},life:.22});}}
// ③ 삼협묵희
function castTrio(s,p){const Q=CFG.trio,near=foes().filter(e=>e.hp>0&&fin(e.x)&&fin(e.y)&&Math.hypot(e.x-p.x,e.y-p.y)<=Q.range).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,Q.marks);
 if(!near.length)return false;let cx=0,cy=0;for(const e of near){cx+=e.x;cy+=e.y;}cx/=near.length;cy/=near.length;const t=T();s.stats.trios++;
 s.trio={t0:t,room,ox:p.x,oy:p.y,cx,cy,marks:near,pw:power(),struck:false,done:false,id:'t'+(++serial),flip:(Math.random()*128)|0,ph:[]};
 s.phantoms.length=0;for(let i=0;i<3;i++){const a=-Math.PI/2+i*Math.PI*2/3,R=2.4;let x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;if(!open(x,y,.2)){x=cx+Math.cos(a)*.8;y=cy+Math.sin(a)*.8;}
  s.phantoms.push({i,x,y,t0:t+.75+i*.2,end:t+Q.strikeAt+.35});s.trio.ph.push({x,y});}
 say('삼협묵희',p.x,p.y-.5);sfx('ego');if(!p.r720Ally)cutin();arm();}
function stepTrio(s){const R=s.trio;if(!R)return;const t=T(),Q=CFG.trio;if(R.room!==room||!isHw(bodyOf(s))){s.trio=null;s.phantoms.length=0;return;}
 if(!R.struck&&t>=R.t0+Q.strikeAt){R.struck=true;const set=new Set(R.marks),o={x:R.ox,y:R.oy};
  for(const e of R.marks)if(e.hp>0)strike(s,e,Q.mult,R.pw,'trio',R.id);
  for(const e of foes())if(e.hp>0&&!set.has(e)&&Math.hypot(e.x-o.x,e.y-o.y)<=Q.range&&line(o,e))strike(s,e,Q.bloomMult,R.pw,'bloom',R.id+'b');
  try{if(typeof shake!=='undefined'&&fin(shake))shake=Math.max(shake,1.2);}catch(_){}sfx('special');}
 for(let i=s.phantoms.length-1;i>=0;i--)if(t>=s.phantoms[i].end)s.phantoms.splice(i,1);
 if(t>=R.t0+Q.life){R.done=true;s.trio=null;s.phantoms.length=0;}}
// ---- 코드 그림(임시): 처음 한 번 오프스크린에 그려 두는 고정 수묵 조각 ------------------------------------------
const tex=new Map(),INKRGB='14,14,18',WHITERGB='246,243,234';
function rnd(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function make(key,w,h,paint){if(tex.has(key))return tex.get(key);let c=null;try{if(typeof document==='undefined')return null;c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(!g)return null;paint(g,w,h,rnd(key.length*7919+w));
  c.__storyworldStaticSource=Object.freeze({path:'r945:'+key,immutable:true});}catch(e){fail(e);c=null;}tex.set(key,c);return c;}
// 마른 붓 자국(비백): 왼쪽 굵은 먹 머리 → 오른쪽으로 갈라지는 가는 결
function strokeTex(key,rgb){return make(key,512,128,(g,w,h,r)=>{const cy=h*.5;
  // 붓털 결: 머리(왼쪽)에서 넓게 퍼졌다가 꼬리(오른쪽)로 가며 모이고 끊긴다(비백). 끝이 뾰족해 네모 띠로 보이지 않게.
  for(let i=0;i<150;i++){const sp=(r()-.5)*2,y0=cy+sp*h*.42*Math.sqrt(1-Math.min(1,Math.abs(sp))*.4),x0=w*(.02+r()*.1),L=w*(.55+r()*.42)*(1-Math.abs(sp)*.35),x1=x0+L,y1=cy+sp*h*.08+(r()-.5)*4,th=1.2+r()*3.6*(1-Math.abs(sp)*.5),al=.22+r()*.55;
   const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,`rgba(${rgb},${al})`);gr.addColorStop(.55,`rgba(${rgb},${al*.85})`);gr.addColorStop(.85,`rgba(${rgb},${al*.35})`);gr.addColorStop(1,`rgba(${rgb},0)`);
   g.strokeStyle=gr;g.lineWidth=th;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.bezierCurveTo(x0+L*.35,y0+(r()-.5)*6,x0+L*.7,(y0+y1)/2+(r()-.5)*5,x1,y1);g.stroke();}
  const gr=g.createRadialGradient(40,cy,4,40,cy,54);gr.addColorStop(0,`rgba(${rgb},.95)`);gr.addColorStop(.65,`rgba(${rgb},.55)`);gr.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=gr;g.beginPath();g.ellipse(46,cy,50,h*.42,0,0,7);g.fill();});}
// 먹 번짐: 들쭉날쭉한 가장자리 + 튄 점
function blotTex(white){const C=white?WHITERGB:INKRGB;return make(white?'blotw':'blot',256,256,(g,w,h,r)=>{const cx=w/2,cy=h/2;for(let L=0;L<4;L++){g.fillStyle=`rgba(${C},${.26+L*.14})`;g.beginPath();const n=26,R=w*(.44-L*.07);
   for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,rr=R*(.72+r()*.3),x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;if(i)g.lineTo(x,y);else g.moveTo(x,y);}g.closePath();g.fill();}
  g.fillStyle=`rgba(${C},.8)`;for(let i=0;i<26;i++){const a=r()*7,d=w*(.3+r()*.19),s=1+r()*5;g.beginPath();g.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,s,0,7);g.fill();}});}
// 담묵 구름(여백에 번지는 옅은 먹)
function cloudTex(){return make('cloud',256,128,(g,w,h,r)=>{for(let i=0;i<16;i++){const x=w*(.15+r()*.7),y=h*(.35+r()*.4),R=22+r()*34,gr=g.createRadialGradient(x,y,2,x,y,R),v=205+Math.floor(r()*45);
   gr.addColorStop(0,`rgba(${v},${v},${v-6},.36)`);gr.addColorStop(1,`rgba(${v},${v},${v-6},0)`);g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,7);g.fill();}});}
// 주홍 매화 낙관(다섯 꽃잎 + 먹 꽃술)
// ---- 합동기 컷인(Dots CX-0086HI HI-09: 도사·매화 의적·삿갓 두령 수묵 상반신 3장) --------------------------------
// 삼협묵희가 나갈 때 화면 위쪽 1/3 에 한지 띠를 깔고 세 사람이 오른쪽에서 차례로 스치듯 들어와 1.2초 안에 사라진다.
// 게임 캔버스(3D 기록기) 밖 DOM 이라 렌더러 필터·몸 가림(R350)과 얽히지 않는다. 조종 영웅이 쓸 때만(R720 배치 몸은 player 를 바꿔 끼워 부르므로 r720Ally 로 가름), 대화창·컷신 중엔 안 띄움.
const CUTIN=Object.freeze({paths:['assets/r945/hwando-cutin-dosa.webp','assets/r945/hwando-cutin-plum.webp','assets/r945/hwando-cutin-gat.webp'],ms:1250});
const cutStats={shown:0,skipped:0};let cutEl=null,cutTimer=0;
function cutBuild(){if(cutEl)return cutEl;if(typeof document==='undefined'||!document||typeof document.createElement!=='function'||!document.body)return null;
 const st=document.createElement('style');st.id='r945CutinStyle';st.textContent=[
  '#r945Cutin{position:fixed;left:0;right:0;top:13vh;height:min(30vh,250px,31vw);pointer-events:none;z-index:45;display:flex;justify-content:center;align-items:flex-end;opacity:0;visibility:hidden;contain:layout paint}',
  '#r945Cutin::before{content:"";position:absolute;left:-6%;right:-6%;top:14%;bottom:3%;background:linear-gradient(90deg,rgba(242,238,226,0) 0%,rgba(242,238,226,.80) 20%,rgba(246,242,232,.86) 50%,rgba(242,238,226,.80) 80%,rgba(242,238,226,0) 100%);transform:skewY(-2.5deg);-webkit-mask-image:linear-gradient(180deg,transparent 0%,#000 24%,#000 80%,transparent 100%);mask-image:linear-gradient(180deg,transparent 0%,#000 24%,#000 80%,transparent 100%)}',
  '#r945Cutin img{position:relative;height:100%;width:auto;margin:0 -2.2%;opacity:0;transform:translateX(18vw)}',
  '#r945Cutin.on{visibility:visible;animation:r945cBand 1.15s linear forwards}',
  '#r945Cutin.on img{animation:r945cIn 1.05s cubic-bezier(.2,.8,.2,1) forwards}',
  '#r945Cutin.on img:nth-of-type(2){animation-delay:.07s}#r945Cutin.on img:nth-of-type(3){animation-delay:.14s}',
  '@keyframes r945cBand{0%{opacity:0}10%{opacity:1}70%{opacity:1}96%{opacity:0}100%{opacity:0}}',
  '@keyframes r945cIn{0%{opacity:0;transform:translateX(18vw)}22%{opacity:1;transform:translateX(0)}74%{opacity:1;transform:translateX(-1.5vw)}100%{opacity:0;transform:translateX(-6vw)}}',
  '@keyframes r945cFade{0%{opacity:0}20%{opacity:1}74%{opacity:1}100%{opacity:0}}',
  '@media (prefers-reduced-motion:reduce){#r945Cutin.on img{animation-name:r945cFade}}'].join('\n');
 const el=document.createElement('div');el.id='r945Cutin';el.setAttribute('aria-hidden','true');
 for(const p of CUTIN.paths){const im=document.createElement('img');im.alt='';im.decoding='async';im.src=p;el.appendChild(im);}
 document.head?.appendChild(st);document.body.appendChild(el);cutEl=el;return el;}
function cutin(){try{if(window.__STORYWORLD_PASSIVE_CUTIN_R1033__?.allow?.('hwando')===false){cutStats.skipped++;return false;}if((typeof modal!=='undefined'&&modal)||(typeof storyScene!=='undefined'&&storyScene)){cutStats.skipped++;return false;}
  const el=cutBuild();if(!el){cutStats.skipped++;return false;}
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(cutTimer);cutTimer=setTimeout(()=>{try{el.classList.remove('on');}catch(_){}},CUTIN.ms);
  cutStats.shown++;return true;}catch(e){fail(e);cutStats.skipped++;return false;}}
function warm(){try{strokeTex('ink',INKRGB);strokeTex('white',WHITERGB);blotTex();blotTex(true);cloudTex();if(typeof ensureImages==='function')Promise.resolve(ensureImages([BLADE.path,ORCHID.path,SWEEP.path,BURST.path,VAPOR.path,INKMOON.path])).catch(()=>{});cutBuild();}catch(e){fail(e);}}
const asked=new Map();
function sheetImg(path){try{const got=typeof readyImage==='function'?readyImage(path):null;if(got?.image)return got.image;const t=Date.now();if(t-(asked.get(path)||0)>1500){asked.set(path,t);if(typeof ensureImages==='function')Promise.resolve(ensureImages([path])).catch(()=>{});}}catch(e){fail(e);}return null;}
const bladeSheet=()=>sheetImg(BLADE.path);
// ---- 그리기 --------------------------------------------------------------------------------------------------
let budget=0,drawCalls=0;
// 조각 한 장: (x,y)=기준점, w·h=화면 크기, px·py=기준점 비율, reveal=왼쪽부터 드러난 비율(붓이 지나가며 그려지는 느낌)
function img(im,x,y,w,h,o={}){if(!im||budget<=0||!(w>0)||!(h>0))return false;budget--;drawCalls++;const k=clamp(o.reveal??1,.02,1),iw=im.width,ih=im.height;ctx.save();
 try{ctx.globalCompositeOperation='source-over';ctx.globalAlpha*=clamp(o.alpha??1,0,1);if(o.filter)ctx.filter=o.filter;ctx.translate(x,y);if(o.ang)ctx.rotate(o.ang);
  ctx.drawImage(im,0,0,iw*k,ih,-w*(o.px??.5),-h*(o.py??.5),w*k,h);}catch(e){fail(e);}finally{ctx.restore();}return true;}
function cellAt(im,fr,x,y,ang,sc,alpha,filter,box=null){if(!im||budget<=0)return false;budget--;drawCalls++;const C=BLADE.cell;fr=((Math.floor(fr)%BLADE.loop)+BLADE.loop)%BLADE.loop;ctx.save();
 try{ctx.globalCompositeOperation='source-over';ctx.globalAlpha*=clamp(alpha,0,1);ctx.filter=filter;ctx.translate(x,y);ctx.rotate(ang);ctx.scale(sc,Math.cos(ang)<0?-sc:sc);
  const [u,v,w,h]=box||[0,0,C,C];ctx.drawImage(im,(fr%BLADE.cols)*C+u,Math.floor(fr/BLADE.cols)*C+v,w,h,u-BLADE.pivot[0],v-BLADE.pivot[1],w,h);}catch(e){fail(e);}finally{ctx.restore();}return true;}
// 시트 한 칸: (x,y)=피벗 자리, sc=배율, flip=좌우 뒤집기(회전 없음이면 0)
const sheetDraws={orchid:0,sweep:0,burst:0,vapor:0,moon:0};
function cell(im,S,fr,x,y,sc,o={}){if(!im||budget<=0||!(sc>0))return false;budget--;drawCalls++;if(S===ORCHID)sheetDraws.orchid++;else if(S===SWEEP)sheetDraws.sweep++;else if(S===BURST)sheetDraws.burst++;else if(S===VAPOR)sheetDraws.vapor++;else if(S===INKMOON)sheetDraws.moon++;fr=clamp(Math.floor(fr),0,S.frames-1);ctx.save();
 try{ctx.globalCompositeOperation='source-over';ctx.globalAlpha*=clamp(o.alpha??1,0,1);if(o.filter)ctx.filter=o.filter;ctx.translate(x,y);if(o.ang)ctx.rotate(o.ang);ctx.scale(o.flip?-sc:sc,sc*(o.sy||1));
  ctx.drawImage(im,(fr%S.cols)*S.cw,Math.floor(fr/S.cols)*S.ch,S.cw,S.ch,-S.pivot[0],-S.pivot[1],S.cw,S.ch);}catch(e){fail(e);}finally{ctx.restore();}return true;}
const scr=(x,y,lift=.42)=>{const q=project(x,y);return {x:q.x,y:q.y-H()*lift};};
const SAN=(p,q)=>Math.atan2(q.y-p.y,q.x-p.x),SD=(p,q)=>Math.hypot(q.x-p.x,q.y-p.y);
// 어두운 바닥에서도 먹이 읽히게: 여백(흰) 번짐을 먼저 넓게 깔고 그 위에 먹을 얹는다
function splat(x,y,w,h,alpha,ang=0){img(blotTex(true),x,y,w*1.28,h*1.28,{alpha:alpha*.8,ang:ang+1});img(blotTex(),x,y,w,h,{alpha,ang});}
function brush(A,B,th,alpha,reveal=1){stroke('white',A,B,th,alpha*.95,reveal);stroke('white',A,B,th*.8,alpha*.7,reveal);stroke('ink',A,B,th*.46,alpha,reveal);}
function stroke(kind,A,B,th,alpha,reveal=1){const im=strokeTex(kind,kind==='ink'?INKRGB:WHITERGB);return img(im,A.x,A.y,SD(A,B)*1.06,th,{ang:SAN(A,B),px:.03,py:.5,alpha,reveal});}
function drawAll(){const t=T(),lo=low(),h=H(),u=unit();budget=lo?28:CFG.maxDraws;
 const cloud=cloudTex(),sheet=bladeSheet(),orchid=sheetImg(ORCHID.path),sweep=sheetImg(SWEEP.path),burst=sheetImg(BURST.path),vapor=sheetImg(VAPOR.path),moon=sheetImg(INKMOON.path);
 for(const s of states()){
  // ③ 삼협묵희(바닥 것부터)
  const R=s.trio;if(R){const a=t-R.t0,Q=CFG.trio,o=scr(R.ox,R.oy,.5),c=scr(R.cx,R.cy,.35);
   if(a<Q.strikeAt+.3&&!lo)img(cloud,c.x,c.y+h*.3,u*5.2,u*2.2,{alpha:.75*smooth(a/.5)*(1-smooth((a-Q.strikeAt)/.3))});
   // 세 그림자의 흑백 검(HI-07 먹 붓 획): 그림자마다 제 자리에서 무리 가운데를 지나 맞은편까지 한 획. 한지빛(흰) 테두리 안에 먹 심 — 어두운 바닥에서도 흑백이 읽힘
   //  시트는 Dots 먹 획에 한지빛 테두리를 미리 구워 둔 것(필터 없이 한 장) — 기록기는 필터를 선형 색 공간에서 곱해 먹빛을 흰빛으로 올리기 어렵고, 분신(먹빛 필터) 다음에 필터 붙은 그림이 화면에서 빠지던 것도 피함
   for(let i=0;i<3;i++){const st=Q.strikeAt-.75+i*.18,f=(a-st)*SWEEP.fps;if(f<0||f>=SWEEP.frames)continue;const P0=R.ph[i]||{x:R.cx-2.4,y:R.cy},dx=R.cx-P0.x,dy=R.cy-P0.y,dl=Math.hypot(dx,dy)||1,L=3.2,A=scr(R.cx-dx/dl*L,R.cy-dy/dl*L,.45),B=scr(R.cx+dx/dl*L,R.cy+dy/dl*L,.45),sa=SAN(A,B),sc=SD(A,B)/SWEEP.len;
    if(!sweep){brush(A,B,h*1.1,.95*(1-smooth((f-10)/6)),smooth(f/6));continue;}
    const cm=Array.isArray(ctx.commands)?ctx.commands:null,n0=cm?cm.length:0;cell(sweep,SWEEP,f,A.x,A.y,sc,{ang:sa,sy:.7});
    // 0.9초 마무리 획은 R350 가림 옅게에서 뺀다(영웅 곁을 가로질러도 흑백이 읽히게) — 기록기 명령에 owner.r350 표시
    if(cm)for(let k=n0;k<cm.length;k++){const c=cm[k];if(c&&c.owner)c.owner={...c.owner,r350:true,r945Sweep:true};}}
   // 난초: 표식 적 발밑에 하나씩 피어 흔들리다가(HI-05 1칸) 세 그림자의 흑백 검이 지나간 뒤 한꺼번에 베어짐(2~8칸, 3칸 흰 검흔 = 피해 순간)
   // R982(사용자 11-13 02:58Z "꽃베는거 연출 꽃 크고 잘보이게"): 난초를 영웅 키 1.4배 → 2.6배로, 밝기·대비를 올리고 발밑에 옅은 한지빛 받침을 깐다.
   //  난초 그림 명령은 R350 영웅 가림 옅게에서 뺀다(영웅 곁 난초도 흐려지지 않게). 피해·시각·판정은 그대로.
   const cut0=Q.strikeAt-ORCHID.cutFrame/ORCHID.fps,osc=h*ORCHID_H/ORCHID.plantH,OF='grayscale(1) brightness(1.55) contrast(1.4)';
   const cmO=Array.isArray(ctx.commands)?ctx.commands:null,nO=cmO?cmO.length:0;
   R.marks.forEach((e,i)=>{if(!(e.hp>0)&&!R.struck)return;const g=project(e.x,e.y),fl=(R.flip>>i)&1,m=a-.25-i*.07;if(m<=0)return;
    const live=a<cut0?smooth(m/.35):1-smooth(((a-cut0)*ORCHID.fps-ORCHID.frames+.5)/2);if(orchid&&!lo&&live>0)img(cloud,g.x,g.y-h*.05,h*1.5,h*.55,{alpha:.42*live});
    if(a<cut0){const k=smooth(m/.35),sw=Math.sin(t*2.4+i*1.7)*.035*k;cell(orchid,ORCHID,0,g.x,g.y+h*.02,osc*(.55+.45*k),{alpha:k,ang:sw,flip:fl,filter:OF});}
    else{const f=(a-cut0)*ORCHID.fps;if(f<ORCHID.frames+1.5)cell(orchid,ORCHID,f,g.x,g.y+h*.02,osc,{alpha:1-smooth((f-ORCHID.frames+.5)/2),flip:fl,filter:OF});}
    if(R.struck){const k=(a-Q.strikeAt)/.4;if(k<1&&!lo)splat(g.x,g.y-h*.4,u*1.5*(.5+k),u*1.1*(.5+k),.7*(1-k*k),i);}});
   if(cmO)for(let k=nO;k<cmO.length;k++){const c=cmO[k];if(c&&c.owner)c.owner={...c.owner,r350:true,r945Orchid:true};}
   // 끝: 여백을 쓸고 가는 흰 구름
   const f=a-Q.strikeAt;if(f>0&&f<.7&&!lo)img(cloud,o.x,o.y+h*.3,u*CFG.trio.range*1.5*smooth(f/.5),u*CFG.trio.range*.75*smooth(f/.5),{alpha:.8*(1-smooth(f/.7))});}
  // ① 묵월(R1589): 흩날리는 결 → 먹 초승달(구운 시트).
  //  예전에는 코드로 그린 붓 꼬리가 거꾸로(뭉툭한 머리가 뒤) 놓이고 흰 겹이 먹보다 커서, 옅게 겹치면 회색 유리판으로 보였다. 바로 놓은 꼬리도 초승달에 붙은 막대(닻)로 보여 뺐다: 붓털 결은 시트 안에 있다.
  //  태어날 때 영웅을 통째로 덮던 것은 작게 나와 앞에서 자라게 했다. 판정은 그대로.
  for(const b of s.blades){const M=MOON,p=scr(b.x,b.y),q0=project(b.x+b.ux,b.y+b.uy),sa=Math.atan2(q0.y-h*.42-p.y,q0.x-p.x),kk=b.travel/CFG.moon.range,out=kk>.85?1-(kk-.85)/.15:1,
    D=SD(scr(b.ox,b.oy),p)/h,g=M.from+(1-M.from)*smooth((D-.4)/M.grow),al=out*smooth((D-.24)/.65),sc=h*M.tall*g/BLADE.th,fr=(t-b.t0)*14,cx=Math.cos(sa),INKF='grayscale(1) brightness(0.02)';
   // R1614(#1769 심사 권고): 몸을 벗어나는 순간 한 장면에 툭 진해지지 않게, 묵월과 결마다 제 기억(b.rise)을 단다 → 마지막 규칙(body-read-r1676 의 rise)이 약 .1초에 걸쳐 되살린다
   const cm=Array.isArray(ctx.commands)?ctx.commands:null,n1=cm?cm.length:0,rise=b.rise||(b.rise={wisp:{},moon:{}}),tag=(from,mem,want,more)=>{mem.want=want;if(cm)for(let i=from;i<cm.length;i++)if(cm[i]?.owner)cm[i].owner={...cm[i].owner,...more,r1614rise:mem};};
   if(sheet){cellAt(sheet,fr,p.x,p.y,sa,sc,al*.6,INKF,M.wisp);tag(n1,rise.wisp,al*.6);}
   // 다른 먹 획(R1034·③)처럼 R350 영웅 가림에서는 빼되(작게 태어나 영웅을 덮지 않음), 몸 위 합계 한도(R1676)에는 들어가게 표시한다
   if(moon){const n0=cm?cm.length:0;cell(moon,INKMOON,fr%INKMOON.frames,p.x,p.y,sc,{ang:sa,sy:cx<0?-1:1,alpha:al});tag(n0,rise.moon,al,{r350:true,r945Sweep:true});}
   else if(sheet){cellAt(sheet,fr,p.x,p.y,sa,sc*1.07,al,'grayscale(1) brightness(2.4) contrast(1.15)',M.body);cellAt(sheet,fr,p.x-cx*h*M.rim*g,p.y-Math.sin(sa)*h*M.rim*g,sa,sc,al,INKF,M.body);}
   else splat(p.x,p.y,h*1.5*g,h*1.5*g,.9*al);}
  // ② 칠묵영 발밑 담묵
  if(!lo)for(const c of s.clones){const g=project(c.x,c.y);img(cloud,g.x,g.y-h*.05,u*1.7,u*.7,{alpha:.7});}}
 for(const v of vis){const age=t-v.t0,k=age/v.life;if(k<0||k>=1)continue;
  // R984: 시트가 읽혔으면 Dots 시트 한 칸(진행값 k 로 12칸을 수명에 맞춰 넘김), 아니면 예전 절차 번짐
  if(v.k==='splash'){const g=scr(v.x,v.y,.35);if(burst){cell(burst,BURST,k*BURST.frames,g.x,g.y,u*v.size*1.5/BURST.span,{flip:(Math.floor(v.t0*7)&1)===1});continue;}
   const sz=u*v.size*(.55+.75*smooth(k/.4));splat(g.x,g.y,sz*1.3,sz,.9*(1-k*k),v.t0*7);}
  else if(v.k==='puff'){if(vapor){const g=project(v.x,v.y);cell(vapor,VAPOR,k*VAPOR.frames,g.x,g.y,h*1.35*v.size/VAPOR.span,{alpha:1-smooth((k-.85)/.15),flip:(Math.floor(v.t0*5)&1)===1});continue;}
   const g=scr(v.x,v.y,.45),sz=h*v.size*(.6+.9*k);splat(g.x,g.y,sz,sz*1.15,.8*(1-k),v.t0*5);if(!lo)img(cloud,g.x,g.y+h*.3,sz*1.7,sz*.7,{alpha:.7*(1-k)});}
  else if(v.k==='cut'){const A=scr(v.a.x,v.a.y),B=scr(v.b.x+(v.b.x-v.a.x)*.5,v.b.y+(v.b.y-v.a.y)*.5);brush(A,B,h*.55,.9*(1-k),smooth(k/.3));}}}
// 분신: 진짜 영웅 그리기를 자리만 옮겨 먹빛으로. 안쪽 그리기가 ctx.filter 를 'none' 등으로 다시 써도 먹빛이 앞에 남도록 그 동안만 filter 를 가로챈다.
function withInk(fn,F=INK){const own=Object.getOwnPropertyDescriptor(ctx,'filter');let proto=ctx,desc=null;while(proto&&!desc){proto=Object.getPrototypeOf(proto);desc=proto?Object.getOwnPropertyDescriptor(proto,'filter'):null;}
 const native=desc&&typeof desc.set==='function'&&typeof desc.get==='function';if(own&&!('value' in own)){fn();return;}
 const prev=native?desc.get.call(ctx):ctx.filter,comp=v=>{v=String(v||'none');return v.startsWith(F)?v:v==='none'?F:F+' '+v;};let cur=comp(prev);
 try{Object.defineProperty(ctx,'filter',{configurable:true,enumerable:true,get(){return cur;},set(v){cur=comp(v);if(native)desc.set.call(ctx,cur);}});if(native)desc.set.call(ctx,cur);}catch(e){fail(e);fn();return;}
 try{fn();}finally{try{delete ctx.filter;if(native)desc.set.call(ctx,prev);else ctx.filter=prev;}catch(e){fail(e);}}}
// R1524: 기록된 명령 한 벌(m.rows, 월드 m.x·m.y 에서 그린 것)을 (x,y) 자리로 옮겨 다시 넣는다. 원본 명령과 점·모양 값을 나눠 쓰지 않는다.
let replayOn=true;
function echo(cmds,m,x,y,k){const a=project(m.x,m.y),b=project(x,y),p=ctx.point(a.x,a.y),q=ctx.point(b.x,b.y),dx=q[0]-p[0],dy=q[1]-p[1],wx=x-m.x,wy=y-m.y,mv=v=>[v[0]+dx,v[1]+dy];
 const paths=list=>list.map(r=>({...r,points:r.points.map(mv)})),paint=v=>v&&typeof v==='object'&&Array.isArray(v.matrix)?{...v,matrix:[v.matrix[0],v.matrix[1],v.matrix[2],v.matrix[3],v.matrix[4]+dx,v.matrix[5]+dy]}:v;
 for(const c of m.rows){const o={...c.owner};if(fin(o.x)&&fin(o.y)){o.x+=wx;o.y+=wy;}const n=ctx.counts.get(o.id)||0;ctx.counts.set(o.id,n+1);
  const r={...c,owner:o,key:o.id+':'+n,order:cmds.length,style:{...c.style,globalAlpha:Math.min(1,c.style.globalAlpha*k),fillStyle:paint(c.style.fillStyle),strokeStyle:paint(c.style.strokeStyle)}};
  if(c.points)r.points=c.points.map(mv);if(c.paths)r.paths=paths(c.paths);if(c.point)r.point=mv(c.point);if(c.sourceRect)r.sourceRect=c.sourceRect.slice();if(Array.isArray(c.r114Anchor))r.r114Anchor=mv(c.r114Anchor);
  if(c.clips?.length)r.clips=c.clips.map((v,i)=>i<m.clips?v:{...v,paths:paths(v.paths)});/* 바깥에서 걸린 자르기는 옮기지 않는다 */
  cmds.push(r);}}
let cloneBusy=false;
function drawClones(self){const p=P();if(cloneBusy||!on||!p||window.__STORYWORLD_CLONE_R767__?.busy?.()/* R1785: R767 분신을 그리는 안쪽에서는 쉬고 바깥 차례에 그린다 */)return;const s=st(p,false);if(!s||!(s.clones.length||s.phantoms.length))return;
 const t=T(),cm=typeof ctx!=='undefined'&&ctx?ctx.commands:null;if(s.drawT===t&&s.drawC===cm)return;s.drawT=t;s.drawC=cm;// 같은 프레임에 영웅 그리기가 또 불려도(다른 분신 기능) 한 번만
 const first=Array.isArray(cm)?cm.length:-1;cloneBusy=true;try{const end=s.cloneEnd;
  // 자리만 옮겨 바깥쪽 영웅 그리기(덧씌우기 사슬 전체)를 그대로 다시 부른다 — 영웅 몸 그림을 따로 그리는 덧씌우기들도 player 자리를 읽으므로(R767 분신과 같은 길).
  // 방향·공격·걷기·스킬 자세 값은 건드리지 않아 영웅과 같은 순간 같은 모션이 된다. 무적 깜빡임만 끈다.
  const keep={x:p.x,y:p.y,invincible:p.invincible};
  const lo=low();
  const cmds=Array.isArray(cm)?cm:null;
  // 분신이 남긴 기록 명령은 '영웅 몸'에서 뺀다(owner.r350): R350 가림 옅게·R448·R409 가 분신까지 영웅 몸 상자로 묶으면 그 위를 지나는 검 획·난초가 거의 투명해졌다(헤드리스 실측).
  const tag=n0=>{if(!cmds)return;for(let i=n0;i<cmds.length;i++){const c=cmds[i];if(c&&c.owner&&c.owner.kind==='hero')c.owner={...c.owner,r350:true,r945Clone:true};}};
  const pass=(c,al,dx,flt)=>{const n0=cmds?cmds.length:0;ctx.save();try{p.x=c.x+dx;p.y=c.y+dx;p.invincible=0;ctx.globalAlpha=(ctx.globalAlpha??1)*al;withInk(()=>drawHero(),flt);s.stats.cloneDraws++;}catch(e){fail(e);}finally{ctx.restore();p.x=keep.x;p.y=keep.y;p.invincible=keep.invincible;try{tag(n0);}catch(e){fail(e);}}};
  // 먹 그림자 한 겹(오른쪽 아래로 살짝 비켜 짙은 먹) 위에 담묵 몸 — 수묵 윤곽처럼 읽히게. 저사양은 담묵 몸만.
  // R1524: 분신 7체 × 2겹이 영웅 그리기 사슬(덧씌우기 50여 개)을 프레임마다 14번 다시 불러 실기기에서 한 프레임이 19→36ms 로 늘었다.
  // 분신은 모두 영웅과 같은 순간 같은 자세이므로 겹마다 한 번만 부르고, 나머지는 그때 기록된 명령을 자리만 옮겨 되풀이한다.
  const canReplay=replayOn&&cmds&&ctx.counts instanceof Map&&typeof ctx.point==='function'&&typeof project==='function',tpl=new Map();
  const layer=(c,al,dx,flt)=>{if(!canReplay)return pass(c,al,dx,flt);const x=c.x+dx,y=c.y+dx,m=tpl.get(flt);
   if(m&&m.rows.length){try{echo(cmds,m,x,y,al/m.al);s.stats.cloneDraws++;s.stats.cloneReplays=(s.stats.cloneReplays||0)+1;}catch(e){fail(e);}return;}
   const n0=cmds.length,clips=ctx.clips?.length||0,e0=errors;pass(c,al,dx,flt);if(al>.05&&errors===e0)tpl.set(flt,{rows:cmds.slice(n0),x,y,al,clips});};
  const one=(c,al)=>{if(!(al>0))return;if(!lo)layer(c,al*.75,.07,INKDARK);layer(c,al,0,INK);};
  for(const c of s.clones)one(c,.86*smooth((t-c.t0)/.3+.35)*(end-t<.5?clamp((end-t)/.5,.15,1):1));
  for(const c of s.phantoms)if(t>=c.t0)one(c,.9*smooth((t-c.t0)/.15+.3)*clamp((c.end-t)/.3,0,1));}catch(e){fail(e);}finally{cloneBusy=false;
  try{window.__STORYWORLD_CLONE_R767__?.shield?.(ctx,first);}catch(e){fail(e);}/* R1785: 바깥 덧씌우기(R271 등)가 수묵 분신을 영웅 몸으로 고르지 않게 */}}
// ---- 설치 ----------------------------------------------------------------------------------------------------
let lastT=null;
try{
 if(typeof basicAttack==='function'){const base=basicAttack;basicAttack=function(...a){const p=P();if(!on||!isHw(p))return base.apply(this,a);const cd0=p.attackCD,pre=engineFoe(p),r=base.apply(this,a);
   try{if(!(cd0>0)&&p.attackCD>0&&P()===p)onSwing(p,pre);}catch(e){fail(e);}return r;};}
 if(typeof special==='function'){const base=special;special=function(...a){const p=P();if(!on||!isHw(p))return base.apply(this,a);const cd0=p.specialCD,r=base.apply(this,a);
   try{if(!(cd0>0)&&p.specialCD>0)mimic(st(p,false),p,'q');}catch(e){fail(e);}return r;};}
 if(typeof fx==='function'){const base=fx;fx=function(type,x,y,opt){const r=base.apply(this,arguments);
  try{const o=opt||{},p=P();if(on&&type==='storySourceSkill'&&o.storyWER&&o.sourceHero==='hwando'&&isHw(p)&&(o.stage==='release'||o.stage==='flight'))mimic(st(p,false),p,'wer:'+o.sourceSlot);}catch(e){fail(e);}return r;};}
 if(typeof drawHero==='function'){const base=drawHero;drawHero=function(...a){const r=base.apply(this,a);try{drawClones(this);}catch(e){fail(e);}return r;};}
 if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(e,...a){if(e===SENT){try{if(on)drawAll();}catch(err){fail(err);}return;}return base.apply(this,[e,...a]);};}
 if(typeof tick==='function'){const base=tick;tick=function(...a){const r=base.apply(this,a);try{const t=T(),dt=lastT==null?0:clamp(t-lastT,0,.1);lastT=t;let any=vis.length>0;
   if(on){if(!isHw(P())&&busy(main))wipe(main);
    for(const s of states()){if(!busy(s))continue;if(dt>0)stepBlades(s,dt);stepClones(s,dt);stepTrio(s);if(busy(s))any=true;}}
   const inkContacts=main.contacts;
   for(let i=inkContacts.length-1;i>=0;i--){const row=inkContacts[i];
    if(!on||!isHw(P())||!solo()||row.body!==P()||row.room!==room||row.zone!==contactZone()||t<row.at||t>=row.at+CONTACT_LIFE)inkContacts.splice(i,1);}
   for(let i=vis.length-1;i>=0;i--)if(t-vis[i].t0>=vis[i].life||t<vis[i].t0-1)vis.splice(i,1);
   if(any)arm();else disarm();}catch(e){fail(e);}return r;};}
 if(typeof enterRegion==='function'){const base=enterRegion;enterRegion=async function(...a){clearAll();const r=await base.apply(this,a);warm();return r;};}
 warm();
}catch(e){fail(e);}
function set(v){on=v!==false;if(!on)clearAll();try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;}
function force(kind,body){if(!CFG[kind]||kind==='maxDraws')return false;const s=st(body||P());if(!s)return false;s.force=kind;return true;}
function inspect(body){const s=st(body||P(),false)||fresh(null),t=T(),left=k=>Math.max(0,+(s.ready[k]-t).toFixed(3));
 return {revision:REV,on,errors,lastError,stats:{...s.stats},cd:{moon:left('moon'),clones:left('clones'),trio:left('trio')},vis:vis.length,drawCalls,sheetDraws:{...sheetDraws},cutin:{...cutStats},
  clones:s.clones.map(c=>({i:c.i,x:+c.x.toFixed(3),y:+c.y.toFixed(3),foe:c.foe?.id??null,home:fin(c.hx)&&fin(c.hy)?{x:+c.hx.toFixed(3),y:+c.hy.toFixed(3)}:null})),phantoms:s.phantoms.length,
  blades:s.blades.map(b=>({id:b.id,x:+b.x.toFixed(2),y:+b.y.toFixed(2),travel:+b.travel.toFixed(2),hit:b.hit.size})),
  trio:s.trio?{age:+(t-s.trio.t0).toFixed(3),marks:s.trio.marks.map(e=>e.id),struck:s.trio.struck,done:s.trio.done}:null};}
// Read-only presentation registry; no actors allocated or moved. Mobile/legacy keep the same draw path.
function echoSlots(body){const p=body||P(),s=p&&st(p,false);if(!on||!s)return [];
 const rows=s.phantoms.map(c=>({id:'r945:trio:'+c.i,fixed:true,x:c.x,y:c.y,t0:c.t0,ends:c.end,castAt:s.trio?.t0??c.t0}));
 for(const c of s.clones)rows.push({id:'r945:guard:'+c.i,fixed:false,x:c.x,y:c.y,t0:c.t0,ends:s.cloneEnd,castAt:s.cloneEnd-CFG.clones.life,target:c.foe?.id??null});
 return rows;}
window.__STORYWORLD_HWANDO_INK_R945__=Object.freeze({revision:REV,config:CFG,on:()=>on,set,force,inspect,echoSlots,cloneContacts,replay:v=>v===undefined?replayOn:(replayOn=v!==false)});
})();
