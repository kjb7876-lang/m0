// R1812 슬레이어 R '사방 검기' · W '7초 피의 검기'
//  사용자 2026-12-24 08:42Z(손그림: 가운데 칼 든 사람, 둘레로 끊어진 붉은 초승달 여덟 개씩 세 겹) "슬레이어를 중심으로 슬레이어가 q스킬처럼 검을회전하면서
//   휘두르면 저렇게 모든방향으로 q스킬이 시전+피의검기가 3번연속 모든방향으로 광범위하게 나가도록"
//  사용자 08:46Z "슬레이어 w스킬사용시 7초간 슬레이어 공격모션에 맞게 피의검기가 나가게해줘 기존 프레임애니메이션 폐기하고 조금더 간지나는걸로"
//
//  R(재사용 대기 12.5초 그대로): R425 가 엔진의 옛 R 을 막고 세우던 십자가 다섯·폭발 대신, .32·.66·1.02초(칼끝이 정면을 지나는 때)에 세 번
//   여덟 방향 피의 검기와 그 사이로 나가는 굵은 적혈 회오리 넷(Q 회오리)을 낸다. 회오리는 파동마다 자리를 돌려 세 번을 합치면 열두 방향이다. 파동마다 그 순간의 영웅 자리에서 8.5칸(셋째 9.2칸)까지 퍼진다.
//   피해(공격력 배수): 검기 파동마다 적당 한 번 .6, 회오리 .12 + 출혈 .08×5 → 다 맞으면 2.56(출혈이 이어 붙어도 2.6 아래). 옛 큰 십자가(3.2칸 안 2.6, 둘레 작은 십자가 1.1)와 같은 총량이고 닿는 넓이만 커진다.
//   회오리는 처음에 여덟이었다. 가는 S 자 줄이 겹쳐 파동이 읽히지 않아(심사 권고) 넷으로 줄이고 굵게 그렸고, 거리마다 평균 피해가 그대로이게 맞는 반지름(.9 → 1.3칸)과 출혈(.06 → .08)을 키웠다.
//   7초 적혈 오라(R425)는 그대로 두고 세 바퀴가 끝난 1.15초에 켠다.
//  W(재사용 대기·체력 소모·3초 공격력 버프·R586 처형 일격 그대로): 7초 동안 기본 공격이 닿는 순간마다 겨눈 쪽으로 검기 하나가 날아간다.
//   기울기는 그 획에서 칼끝이 실제로 지나간 길(R1600 pure.cutPaths)에서 잰다. 6.5칸 관통, 적당 한 번 공격력 .45배, 벽에서 멈춘다.
//   옛 W 그림(R585 피의 십자, R1379 발밑 노바, R586 처형의 코드 기둥)은 부르지도 그리지도 않는다.
//  이 파일이 주는 피해는 R425 와 같은 출처(kind r425)라 오라 연쇄 폭발을 새로 일으키지 않는다.
//  협동(R62, R1814): 피해는 방장만 계산한다. 방장은 파동·검기를 숫자만 든 기록(effects)으로, 몸에 붙은 기술의 때는 몸의 공개 칸(storyWER.buffs.r1814)으로 남기고
//   친구는 받은 기록과 방장 시각으로 같은 그림을 그린다. 협동의 옛 R 은 3.3칸 안을 공격력 1배씩 일곱 번 베었으므로 그 안의 총량(7배)은 지키고, 그 밖은 혼자 할 때와 같다.
//  그림: 검기·W 시전 앞뒤·발밑 고리는 모두 Dots 가 그린 assets/r1814(SW-2D-R1812 A~F). 회오리는 Dots 의 Q 회오리(R585)를 굵게 다듬은 한 장(scripts/r1814-whirl.py), 회전 고리는 R587 Dots 시트 그대로다.
//  끄기: localStorage['storyworld.r1812.slayerWaves']='{"on":false}' (옛 십자가 R·옛 W 그림으로 돌아감). 점검: window.__STORYWORLD_SLAYER_WAVES_R1812__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SLAYER_WAVES_R1812__)return;
const REV='R1812-slayer-waves-1',KEY='storyworld.r1812.slayerWaves',HERO='slayer',TAU=Math.PI*2;
const RULE=Object.freeze({
 r:Object.freeze({at:Object.freeze([.32,.66,1.02]),reach:Object.freeze([8.5,8.5,9.2]),grow:Object.freeze([1,1,1.18]),dirs:8,whirls:4,life:.78,pad:.35,mult:.6,tornado:.12,tornadoLife:.95,tornadoReach:7.6,tornadoR:1.3,bleed:.08,aura:1.15,shake:Object.freeze([2.5,3,5.5]),coop:Object.freeze({near:3.3,mult:2.06})/* 세 번 × (2.06+회오리 .12) + 출혈 .4 = 6.94배. 옛 일곱 번(7배)을 넘지 않는다 */}),
 w:Object.freeze({time:7,reach:6.5,life:.46,tail:.12,mult:.45,half:.75,gap:.12,cap:12,contact:.1})});
const sheetOf=(p,cw,ch,cols,frames,px,py,o={})=>Object.freeze({p,cw,ch,cols,frames,px,py,...o});
const S=Object.freeze({
 // 검기: Dots 가 그린 수묵 피 검기(SW-2D-R1812 A·B·F). a·b = W 와 R 첫째·둘째 파동, c = 가장 넓은 R 셋째 파동. 앞날의 모서리만 둥근 활로 폈다(scripts/r1814-dots-sheets.py)
 //  칸의 +x 가 날아가는 쪽, y 가 칼이 지나간 쪽. (px,py) = 앞날이 가장 앞선 자리, tip = 날 끝까지(칸 높이 기준), bow = 날 끝이 뒤로 처진 만큼(칸 폭 기준)
 a:sheetOf('assets/r1814/slayer-bloodwave-a.webp',192,288,6,24,.74,.5,{bow:.18,tip:.34}),b:sheetOf('assets/r1814/slayer-bloodwave-b.webp',192,288,6,24,.74,.5,{bow:.19,tip:.34}),
 c:sheetOf('assets/r1814/slayer-bloodwave-c.webp',256,384,6,24,.74,.5,{bow:.19,tip:.34}),
 // W 를 켤 때 발밑에서 솟아 몸을 감는 피(Dots C·D, 몸 뒤와 앞)
 ib:sheetOf('assets/r1814/slayer-w-ignite-back.webp',224,256,6,24,.5,.82,{fps:30}),if:sheetOf('assets/r1814/slayer-w-ignite-front.webp',224,256,6,24,.5,.82,{fps:30}),
 // 7초 동안 발밑에서 숨 쉬듯 커졌다 작아지는 피의 고리(Dots E)
 pool:sheetOf('assets/r1814/slayer-w-pool.webp',256,128,4,16,.5,.5,{fps:12}),
 // R 의 회오리: 뒤·앞 띠와 속살이 한 장에 다 들어 있다. wide = 칸에서 그림이 차지하는 너비
 wh:sheetOf('assets/r1814/slayer-r-whirl.webp',192,150,5,20,.5,.9,{fps:30,wide:.77}),
 sb:sheetOf('assets/r587/slayer-q-thorn-back.webp',192,192,6,24,.5,150/256,{fps:40}),sf:sheetOf('assets/r587/slayer-q-thorn-front.webp',192,192,6,24,.5,150/256,{fps:40}),
 hit:sheetOf('assets/r587/slayer-hit.webp',192,192,6,24,132/256,158/256,{fps:34})});
const PATHS=Object.freeze([...new Set(Object.values(S).map(s=>s.p))]);
let on=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.on===false)on=false;}catch(_){}
const stats={rCasts:0,volleys:0,waveHits:0,tornadoHits:0,wCasts:0,blades:0,bladeHits:0,capped:0,cancelled:0,draws:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const T=()=>G(()=>fin(time)?time:0,0),P=()=>G(()=>player,null),RM=()=>G(()=>room,null),AH=()=>G(()=>actorHeight(),60),U=()=>G(()=>TILE,34)*G(()=>zoom,1);
const low=()=>!!G(()=>settings.lowFx,false);
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';};
const COOP=()=>{if(solo())return null;const c=window.__STORYWORLD_COOP_SIM_R62__;return typeof c.withPlayer==='function'?c:null;};
const away=()=>{const c=COOP();return !!c&&!c.isHost();};/* 친구 쪽: 계산하지 않고 받은 기록만 그린다 */
const me=()=>{const p=P();return p?.__coopFacadeR62?G(()=>COOP().currentPlayer(),p):p;};/* 협동의 player 는 대리 객체라 지금 가리키는 진짜 몸으로 */
const as=(q,fn)=>{const c=COOP();return c&&q?.coopIdR62?c.withPlayer(q,fn):fn();};
const S425=()=>window.__STORYWORLD_SLAYER_BLOOD_R425__;
const live=()=>G(()=>liveEnemies(),null)||[];
const sees=(a,b)=>G(()=>typeof clearLine!=='function'||clearLine(a,b),true),wall=(x,y)=>G(()=>typeof blocked==='function'&&blocked(x,y,.2),false);
const strike=(e,v,tag,c)=>G(()=>S425().strike(e,v,tag,c?.coop?{caster:P(),castId:c.id}:c?.R),false);
const asHero=fn=>{const D=window.__STORYWORLD_HERO_DEFENSE_R720__;return D&&typeof D.asHero==='function'?D.asHero(HERO,fn):fn();};/* 배치된 슬레이어가 쓴 기술이면 그 몸으로 이어 간다(R425 와 같은 길) */
const scr=(dx,dy,u)=>[(dx-dy)*u,(dx+dy)*u*.5],UP=Math.sqrt(1.5);/* 높이 1칸 = 화면 √1.5 칸(공용 3D 시점) */

// ── 상태 ──
const casts=[],volleys=[],blades=[],buffs=new Map();let serial=0;
const push=f=>G(()=>{effects.push(f);return f;},null),pull=f=>G(()=>{const i=effects.indexOf(f);if(i>=0)effects.splice(i,1);});
function clearAll(){for(const v of [...volleys,...blades])pull(v.d);casts.length=volleys.length=blades.length=seenR.length=0;buffs.clear();}
/* 둘째·셋째 파동의 적중 그림은 옅고 짧게: 세 번 겹쳐 몸이 오래 분홍빛으로 남지 않게 한다(심사 권고) */
function mark(e,i=0){if(marks<(low()?4:10)){marks++;push({type:'r1812-mark',x:e.x,y:e.y,age:0,life:i?.46:.62,k:i?.68:1,flip:!!(marks&1)});}}let marks=0,marksAt=-1;

// ── R ── 혼자 할 때는 R425 startR 가 부른다. 참을 돌려주면 옛 십자가·폭발은 쉬고 오라 시작만 늦춘다
function startR(R){if(!on||!R||!solo())return false;casts.push({R,caster:R.caster||P(),room:RM(),t0:T(),fired:0,power:R.power});stats.rCasts++;return true;}
// 협동: 엔진의 시전 신호를 방장이 직접 받는다(R425 의 십자가·오라는 혼자 할 때만). 받은 시전의 옛 일곱 번 베기는 아래 hitEnemy 에서 막는다
const seenR=[];
function claimR(o){if(o.castId==null||seenR.includes(o.castId))return;seenR.push(o.castId);if(seenR.length>16)seenR.shift();
 const q=me();casts.push({coop:true,id:o.castId,caster:q,room:RM(),t0:T(),fired:0,power:G(()=>attackPower(),48)});stats.rCasts++;G(()=>S425().cool('r'));wear(q);}
// 한 파동의 열두 발(검기 여덟 뒤에 회오리 넷)은 몇 번째 파동인지(i)와 첫 번호(id)만으로 정해진다 → 기록은 가볍고, 친구도 똑같은 그림을 그린다. stop[k] = 벽에 막힌 [때, 거리]
const SHOTS=RULE.r.dirs+RULE.r.whirls,TURN=[Math.PI/8,0,Math.PI*3/8];/* 파동마다 회오리의 첫 방향: 늘 검기와 검기 사이 한가운데이고, 세 번이 서로 다르다 */
const shotsOf=d=>Array.from({length:SHOTS},(_,k)=>{const o={id:d.id+k,k,stop:d.stop[k]||null};return k<RULE.r.dirs?{...o,kind:'wave',angle:k*TAU/RULE.r.dirs+d.i%2*Math.PI/8,v:(k+d.i)%2,flip:!!((k>>1)+d.i&1)}:{...o,kind:'tornado',angle:(k-RULE.r.dirs)*TAU/RULE.r.whirls+TURN[d.i]};});
function volley(c){const i=c.fired++,q=c.caster,d={type:'r1812-volley',x:q.x,y:q.y,age:0,life:RULE.r.tornadoLife+.02,i,id:serial+1,t0:T(),stop:Array(SHOTS).fill(0)};serial+=SHOTS;
 volleys.push({c,d,r:0,hit:new Set(),spun:new Set()});push(d);stats.volleys++;
 G(()=>{if(!settings.reducedMotion)shake=Math.max(shake,RULE.r.shake[i]);});G(()=>sound('special'));}
const reachAt=(d,t)=>{const u=clamp(t/RULE.r.life,0,1);return .55+(RULE.r.reach[d.i]-.55)*(1-(1-u)*(1-u)*(1-u*.35));},spinAt=t=>.5+RULE.r.tornadoReach*clamp(t/RULE.r.tornadoLife,0,1);
function runVolley(v){const o=v.d,t=T()-o.t0,r0=v.r,r=reachAt(o,t),pad=RULE.r.pad,shots=shotsOf(o);
 for(const s of shots){if(s.stop)continue;const d=s.kind==='wave'?r:spinAt(t);if(wall(o.x+Math.cos(s.angle)*d,o.y+Math.sin(s.angle)*d))s.stop=o.stop[s.k]=[t,d];}
 for(const e of live()){const dx=e.x-o.x,dy=e.y-o.y,d=Math.hypot(dx,dy),er=e.radius||.3;
  if(t<=RULE.r.life&&!v.hit.has(e)&&d<=r+pad+er&&d<=RULE.r.reach[o.i]+pad+er&&d>=r0-pad-er&&sees(o,e)){v.hit.add(e);if(strike(e,v.c.power*(v.c.coop&&d<=RULE.r.coop.near+er?RULE.r.coop.mult:RULE.r.mult),'r-burst',v.c)){stats.waveHits++;mark(e,o.i);}}
  if(!v.spun.has(e))for(const s of shots){if(s.kind!=='tornado')continue;const k=s.stop?s.stop[1]:spinAt(t);if(s.stop&&t-s.stop[0]>.2)continue;if(Math.hypot(dx-Math.cos(s.angle)*k,dy-Math.sin(s.angle)*k)<=RULE.r.tornadoR+er&&sees(o,e)){v.spun.add(e);if(strike(e,v.c.power*RULE.r.tornado,'r-tornado')){stats.tornadoHits++;G(()=>S425().bleed(e,v.c.power*RULE.r.bleed,v.c.caster));}break;}}}
 v.r=r;}

// ── W ──
function castW(body){buffs.set(body,{t0:T(),until:T()+RULE.w.time,room:RM(),last:-9,n:0});stats.wCasts++;G(()=>S425().cool('w'));wear(body);}
const buffLeft=body=>{const b=buffs.get(body?.__coopFacadeR62?me():body);return b?Math.max(0,b.until-T()):0;};
// 협동: 몸에 붙은 기술의 때(R 시작 r, W 시작 w·끝 u)를 그 몸의 공개 칸에 적어 두면 방장의 상태 기록에 늘 실려 친구 화면까지 간다(이펙트 기록은 뒤에서 160개만 건너가 7초를 못 버틴다)
function wear(q){if(!q?.coopIdR62||!COOP())return;const c=casts.find(c=>c.caster===q)||volleys.find(v=>v.d.i===2&&v.c.caster===q)?.c,b=buffs.get(q),s=q.storyWER||(q.storyWER={ready:{},buffs:{}}),o=s.buffs||(s.buffs={});if(c||b)o.r1814={r:c?c.t0:null,w:b?b.t0:null,u:b?b.until:null};else delete o.r1814;}
// 칼끝 길(몸 기준 x=왼오른, y=높이) → 검기가 놓일 면의 기울기와 쓸린 쪽. 몸의 +x 는 진행 방향의 오른손 쪽(= −side)
function tiltOf(path){if(!path||path.length<3)return null;const a=path[0],b=path[path.length-1],side=a[0]-b[0],up=b[1]-a[1];if(Math.hypot(side,up)<1e-3)return null;let k=Math.atan2(up,side);const flip=side<0;if(k>Math.PI/2)k-=Math.PI;else if(k<=-Math.PI/2)k+=Math.PI;return{tilt:k,flip};}
const PLAIN=Object.freeze([.1,-.62,.5,-.12,.78]);/* 2D 몸·배치 영웅: 획을 알 수 없어 번갈아 기운다 */
function strokeTilt(body,n){const r=body===(COOP()?G(()=>COOP().localPlayer(),null):P())&&!body.r720Ally?G(()=>{const A=window.__STORYWORLD_HERO_R1600__.actor();if(!A||A.id!==HERO)return null;const s=A.look.rig.state;return tiltOf(window.__STORYWORLD_HERO_TOWER_R1600__.pure.cutPaths(A.look.rig,HERO)[Math.max(0,s.stroke)]);},null):null;return r||{tilt:PLAIN[n%PLAIN.length],flip:!!(n&1)};}
function blade(body,b,angle){b.last=T();if(blades.length>=(low()?RULE.w.cap/2:RULE.w.cap)){pull(blades.shift().d);stats.capped++;}const k=strokeTilt(body,b.n),d={type:'r1812-blade',x:body.x,y:body.y,age:0,life:RULE.w.life+RULE.w.tail,id:++serial,angle,tilt:k.tilt,flip:k.flip,v:b.n%2,ox:body.x,oy:body.y,t0:T(),stop:0};b.n++;blades.push({d,body,at:0,hit:new Set(),room:RM(),power:G(()=>attackPower(),48),hurts:solo()||!!COOP()});stats.blades++;push(d);}
// R425 의 적혈 오라가 분신으로 먼 적을 벨 때 불린다(R767: 그때 영웅은 서 있다). W 7초 동안에는 영웅도 제자리에서 같은 쪽으로 휘두르고 칼이 닿는 때 검기가 나간다.
//  공격 자세만 켠다 — 분신의 박자·피해는 그대로이고 확률 패시브도 새로 굴리지 않는다. contact = 자세 값이 오른 뒤 3D 칼이 닿기까지(R1600 ATTACK_LEAD)
function echo(q,angle){const b=on?buffs.get(q):null;if(!b||T()>=b.until||!fin(angle)||q.moving||q.guard||q.skillAnim>0||q.dashAnim>0||q.ultimateAnim>0)return false;
 q.attackAnim=Math.max(+q.attackAnim||0,.24);b.swing={at:T()+RULE.w.contact,angle,room:RM()};return true;}
const bladeAt=t=>.35+(RULE.w.reach-.35)*clamp(t/RULE.w.life,0,1),bladeNow=(d,t=T()-d.t0)=>Math.min(bladeAt(t),d.stop?d.stop[1]:99);
function runBlade(s){const o=s.d,t=T()-o.t0,c=Math.cos(o.angle),n=Math.sin(o.angle),d0=s.at,d=bladeAt(t);if(!o.stop&&wall(o.ox+c*d,o.oy+n*d))o.stop=[t,d0];const D=o.stop?o.stop[1]:d;
 if(s.hurts&&(!o.stop||o.stop[0]===t))for(const e of live()){if(s.hit.has(e))continue;const dx=e.x-o.ox,dy=e.y-o.oy,f=dx*c+dy*n,w=Math.abs(dy*c-dx*n),er=e.radius||.3;if(f<-.2||f>D+.3+er||f<d0-.5-er||w>RULE.w.half+er||!sees({x:o.ox,y:o.oy},e))continue;s.hit.add(e);if(strike(e,s.power*RULE.w.mult,'w-wave')){stats.bladeHits++;mark(e);}}
 s.at=D;o.x=o.ox+c*D;o.y=o.oy+n*D;}

function step(){const t=T(),rm=RM(),co=COOP();if(t!==marksAt){marksAt=t;marks=0;}
 for(let i=casts.length-1;i>=0;i--){const c=casts[i],dead=c.room!==rm||!(c.caster?.hp>0);if(!dead)as(c.caster,()=>{while(c.fired<3&&t-c.t0>=RULE.r.at[c.fired]-1e-6)volley(c);});if(dead||c.fired>=3){if(dead)stats.cancelled++;casts.splice(i,1);}}
 for(let i=volleys.length-1;i>=0;i--){const v=volleys[i];if(v.c.room!==rm||!(v.c.caster?.hp>0)||t-v.d.t0>RULE.r.tornadoLife){pull(v.d);volleys.splice(i,1);continue;}as(v.c.caster,()=>runVolley(v));}
 for(const [q,b] of buffs){const w=b.swing;if(!w||t<w.at-1e-6)continue;b.swing=null;if(w.room===rm&&q.hp>0&&t<b.until)as(q,()=>{blade(q,b,w.angle);G(()=>sound('attack'));});}
 for(let i=blades.length-1;i>=0;i--){const s=blades[i];if(s.room!==rm||t-s.d.t0>RULE.w.life+RULE.w.tail){pull(s.d);blades.splice(i,1);continue;}as(s.body,()=>runBlade(s));}
 for(const [k,b] of buffs)if(t>=b.until||b.room!==rm&&!(b.room=rm)||!(k.hp>0))buffs.delete(k);
 if(co){for(const q of G(()=>co.players(),[]))wear(q);/* 맞은 적이 많으면 새 이펙트가 쏟아져 날아가는 기록이 뒤에서 160개 밖으로 밀린다 → 다시 끝으로 */for(const v of [...volleys,...blades])G(()=>{const i=effects.indexOf(v.d);if(i>=0&&effects.length-i>100){effects.splice(i,1);effects.push(v.d);}});}}

// ── 그림 ──
let asked=-9;function ask(){const c=COOP(),p=P(),t=T();if(!p||!(c?G(()=>c.players().some(q=>q.hero===HERO),false):p.hero===HERO)&&!casts.length&&!buffs.size||t-asked<2&&t>=asked)return;const miss=PATHS.filter(x=>!img(x));if(!miss.length)return;asked=t;G(()=>{const r=ensureImages(miss);r?.catch?.(()=>{});});}/* 엔진 그림 저장소는 지역이 바뀌면 비워진다 → 빠진 것만 2초마다 다시 */
const img=p=>G(()=>readyImage(p)?.image,null)||null;
const scope=(o,fn)=>typeof ctx?.scope==='function'?ctx.scope(o,fn):fn();
function cell(s,f,paint,own,al,gloss=0){const im=img(s.p);if(!im||f<0||f>=s.frames||!(al>.004))return false;const sx=f%s.cols*s.cw,sy=Math.floor(f/s.cols)*s.ch;
 scope({kind:'effect',sourcePath:s.p,groundAligned:false,...own},()=>{ctx.save();try{ctx.globalAlpha*=al;paint(ctx);ctx.drawImage(im,sx,sy,s.cw,s.ch,-s.px*s.cw,-s.py*s.ch,s.cw,s.ch);stats.draws++;if(gloss&&!low()){ctx.globalAlpha*=gloss;ctx.globalCompositeOperation='lighter';ctx.drawImage(im,sx,sy,s.cw,s.ch,-s.px*s.cw,-s.py*s.ch,s.cw,s.ch);stats.draws++;}}finally{ctx.restore();}});return true;}
// 눕힌 검기: 진행 방향 f 와 기울인 가로축으로 만든 면에 시트를 붙인다. 시점에서 날로 서 보이는 기울기는 가장 가까운 읽히는 기울기로
function plane(angle,tilt,u){const f=scr(Math.cos(angle),Math.sin(angle),u),s=scr(-Math.sin(angle),Math.cos(angle),u),at=k=>[s[0]*Math.cos(k),s[1]*Math.cos(k)-Math.sin(k)*UP*u],face=k=>{const q=at(k);return Math.abs(f[0]*q[1]-f[1]*q[0])/(Math.hypot(...f)*Math.hypot(...q)||1)*Math.min(1,Math.hypot(...q)/(u*.62));};
 let k=tilt;for(let i=1;face(k)<.5&&i<24;i++)k=tilt+(i&1?1:-1)*Math.ceil(i/2)*.1;return{f,s:at(k),k};}
// 면을 있는 그대로 비추면 옆으로 나는 누운 검기는 화살처럼 늘어나고, 위로 나는 선 검기는 실처럼 얇아진다
//  → 날과 나아가는 쪽 사이를 58도보다 좁히지 않고 길이는 날의 .5~.72배로 둔다. 칼의 기울기는 날이 기운 만큼으로 남고, 어느 쪽으로 베어도 초승달로 읽힌다. 돌려주는 값 = 칸의 두 변(화면)
function crest(L,wide,long,u){const fl=Math.hypot(...L.f),x=L.f[0]/fl,y=L.f[1]/fl,al=Math.max(Math.hypot(...L.s),u*.95),n=L.s[1]*x-L.s[0]*y,b=(n<0?-1:1)*Math.max(Math.abs(n),al*.85),k=Math.abs(b)*.62,a=clamp(L.s[0]*x+L.s[1]*y,-k,k),s=[(a*x-b*y)*wide,(a*y+b*x)*wide],w=Math.hypot(...s),l=clamp(long*fl,w*.5,w*.72);return{f:[x*l,y*l],s};}
const MAX=.66;/* 시전·날아가는 이펙트의 상한(R1475 기본 .666). 날아가는 검기·회오리는 kind 'projectile'(R1369 가 '투사체'로 보아 적중 이펙트처럼 .16초 만에 옅어지지 않는다) */
const SPAN=1.22;/* 이 그림은 날이 칸 높이의 4분의 3만 차지한다 → wide 가 화면의 날 길이가 되게 */
/* 24칸 가운데 앞 5칸은 모이고 15칸부터 흩어진다 → 태어날 때와 닿는 거리 끝에서만 그 칸들을 쓰고, 날아가는 동안은 가득 펼친 칸으로 */
const phase=u=>u<.12?u/.12*.21:u<.76?.21+(u-.12)/.64*.42:.63+(u-.76)/.24*.37;
function drawWave(o){const u=o.u,q=project(o.x,o.y),L=plane(o.angle,o.tilt,U()),s=[S.a,S.b,S.c][o.v],wide=o.wide*SPAN,C=o.crest?crest(L,wide,o.long,U()):{f:L.f.map(v=>v*o.long),s:L.s.map(v=>v*wide)},lift=Math.max(o.lift,Math.abs(Math.sin(L.k))*o.wide*.5*UP*U()*.86),m=o.flip?-1:1;
 return cell(s,Math.min(s.frames-1,Math.floor(phase(u)*s.frames)),c=>c.transform(C.f[0]/s.cw,C.f[1]/s.cw,C.s[0]/s.ch*m,C.s[1]/s.ch*m,q.x,q.y-lift),{kind:'projectile',id:'r1812:'+o.name+':'+o.id%256,x:o.x,y:o.y},MAX*o.al,o.gloss??.34);}
// 친구 쪽 기록은 최대 .27초 늦게 온다. 몸에서 떨어진 자리에 불쑥 나타나지 않게, 처음 본 순간부터 몸에서 떠나 .25초 안에 제자리를 따라잡는다
const late=new Map();
function shown(d){const t=T()-d.t0;if(!away())return t;let s=late.get(d.id);if(!s||t+.05<s.d){s={at:T(),d:clamp(t,0,.3)};late.set(d.id,s);if(late.size>64)late.delete(late.keys().next().value);}const k=clamp((T()-s.at)/.25,0,1);return t-s.d*(1-k)*(1-k);}
/* 파동이 막 태어난 1.8칸 안에서는 옅게 두어 회전하는 몸과 칼이 보이고, 2.7칸부터 다 진해진다 */
const birth=d=>d<1.8?.34*clamp((d-.4)/.5,0,1):lerp(.34,1,clamp((d-1.8)/.9,0,1)),lerp=(a,b,t)=>a+(b-a)*t;
/* R1692: 앞의 두 파동 회오리는 .1초 먼저 옅어져 셋째 파동에 자리를 비키고, 적의 몸 위를 지날 때는 .62 로 옅어져 맞는 적이 보인다 */
const LEAVE=.1,OVER=.62,foesNear=v=>{const out=[];try{for(const e of room.enemies)if(e&&e.hp>0&&e.visible!==false&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&Math.abs(e.x-v.x)<11&&Math.abs(e.y-v.y)<11)out.push(e);}catch(_){}return out;};
const overBody=(L,x,y)=>{let d=9;for(const e of L)d=Math.min(d,Math.hypot(e.x-x,e.y-y)-Math.max(0,(+e.radius||.3)-.3));const k=clamp((d-.7)/1,0,1);return OVER+(1-OVER)*k*k*(3-2*k);};
function drawVolley(v){const t=shown(v),H=AH(),g=RULE.r.grow[v.i],foes=foesNear(v),stay=RULE.r.tornadoLife-(v.i<2?LEAVE:0);if(t<0||t>RULE.r.tornadoLife)return;
 for(const s of shotsOf(v)){const wave=s.kind==='wave',c=Math.cos(s.angle),n=Math.sin(s.angle),d=Math.min(wave?reachAt(v,t):spinAt(t),s.stop?s.stop[1]:99),x=v.x+c*d,y=v.y+n*d,end=s.stop?clamp(1-(t-s.stop[0])/.16,0,1):1;
  /* 폭은 이웃과 날 길이의 4분의 1 넘게 떨어지게 거리로 막고, 길이는 폭에 묶어 어느 거리에서나 같은 납작한 호로 둔다(손그림의 끊어진 초승달) */
  if(wave){const u=t/RULE.r.life,wide=Math.min((.9+d*.35)*g,d*.6);if(u<1)drawWave({id:s.id,name:'wave',x,y,angle:s.angle,tilt:0,u,v:v.i===2?2:s.v,flip:s.flip,gloss:.14,wide,long:wide*.8,lift:H*.34,al:end*birth(d)});}
  /* 넷이 줄지어 보이지 않게 크기와 칸을 저마다 달리하고, 도는 쪽은 칼이 도는 한쪽이라 좌우를 뒤집지 않는다. 키의 두 배 너비라 그림의 반지름이 맞는 반지름과 비슷하다 */
  else{const k=S.wh,a=clamp((stay-t)*4,0,1)*end*Math.min(birth(d-.2),.92)*overBody(foes,x,y),z=(s.id*.618034)%1,w=(.88+.24*z)*(.98+.05*v.i)*H*1.99*Math.min(1,.45+t*4)/k.cw,q=project(x,y);
   cell(k,(Math.floor(t*k.fps)+Math.floor(z*k.frames))%k.frames,c=>c.transform(w,0,0,w,q.x,q.y),{kind:'projectile',id:'r1812:whirl:'+s.id%256,x,y},MAX*a,.1);}}}
function drawBlade(s){const t=shown(s),u=t/(RULE.w.life+RULE.w.tail),d=bladeNow(s,t);if(u>=0&&u<1)drawWave({id:s.id,name:'blade',x:s.ox+Math.cos(s.angle)*d,y:s.oy+Math.sin(s.angle)*d,angle:s.angle,tilt:s.tilt,u,v:s.v,flip:s.flip,crest:true,wide:4.4,long:3.5,lift:AH()*.42,al:s.stop?clamp(1-(t-s.stop[0])/.14,0,1):1});}
function drawMark(f){const s=S.hit,d=AH()*1.15/s.cw,q=project(f.x,f.y);cell(s,Math.floor(f.age*s.fps),c=>c.transform(f.flip?-d:d,0,0,d,q.x,q.y-AH()*.45),{id:'r1812:hit',x:f.x,y:f.y},MAX*(f.k??1));}
// W 의 처형 일격: 코드로 그은 기둥·흰 줄 대신 같은 검기가 머리 위에서 내려꽂히고, 닿으면 피가 튄다. R586 이 그리기만 물어보고 피해·때는 그대로다
const EXEC={fall:.2,rest:.34};
function drawExec(f){if(!on||!img(S.b.p))return false;const t=f.age||0,H=AH(),q=project(f.x,f.y),u=clamp(t/EXEC.fall,0,1),own={kind:'projectile',id:'r1812:exec',x:f.x,y:f.y},s=S.b,w=H*1.5*SPAN/s.ch,l=H*2.1/s.cw,y=q.y-H*2.5*(1-u*u)-H*.06,k=t<EXEC.fall?u*.42:.42+(t-EXEC.fall)/EXEC.rest*.58;
 if(k<1)cell(s,Math.floor(k*s.frames),c=>c.transform(0,l,w,0,q.x,y),own,MAX*clamp(t/.05,0,1),.34);
 if(t>=EXEC.fall){const h=S.hit,d=H*1.5/h.cw;cell(h,Math.floor((t-EXEC.fall)*h.fps),c=>c.transform(d,0,0,d,q.x,q.y-H*.4),{id:'r1812:exec-hit',x:f.x,y:f.y},MAX);}return true;}
/* W 가 끝나기 1초 전부터 발밑 고리가 세 번 깜빡여 끝을 알린다(움직임 줄이기면 그대로) */
const ebb=left=>left<1&&!G(()=>settings.reducedMotion,false)?.65+.35*Math.cos(TAU*3*(1-left)):1;
const foot=p=>{const q=project(p.x,p.y),H=AH();return{x:q.x,y:q.y-clamp(+p.visualLiftPx||0,0,H*.65),H};};
// 몸에 붙은 기술의 때: a = R 을 쓴 지 몇 초, w = W 의 시작·끝. 친구는 몸의 공개 칸에서 읽는다
function worn(p){const t=T();if(away()){const o=p.hp>0&&p.storyWER?.buffs?.r1814;return{a:o&&fin(o.r)?t-o.r:-1,w:o&&fin(o.w)&&t>=o.w&&t<o.u?{t0:o.w,until:o.u}:null};}
 const c=casts.find(c=>c.caster===p),v=!c&&volleys.find(v=>v.d.i===2&&v.c.caster===p);return{a:c?t-c.t0:v?RULE.r.at[2]+t-v.d.t0:-1,w:buffs.get(p)||null};}
// 몸 뒤(before)·앞(after): R 의 회전 고리, W 의 시전 그림과 발밑 웅덩이
function around(p,front){const t=T(),{a,w:b}=worn(p),{x,y,H}=foot(p),own=id=>({id:'r1812:'+id,x:p.x,y:p.y});
 const end=RULE.r.at[2]+.18;if(a>=0&&a<end){const s=front?S.sf:S.sb,i=RULE.r.at.filter(x=>a>=x-1e-6).length,k=H*256/150*(1.2+.16*Math.min(i,2))*(.75+.25*Math.min(1,a/.12))/192;cell(s,Math.floor(a*s.fps)%s.frames,z=>z.transform(k,0,0,k,x,y),own(front?'spin-front':'spin-back'),(front?.42:MAX)*clamp((end-a)/.16,0,1),front?.12:.3);}
 if(!b)return;const w=t-b.t0,left=b.until-t;
 if(!front){const s=S.pool,k=H*2.5/s.cw*Math.min(1,.5+w*2);cell(s,Math.floor(w*s.fps)%s.frames,z=>z.transform(k,0,0,k,x,y),{...own('pool'),groundAligned:true},.6*Math.min(1,w*4,left*3+.02)*ebb(left));}
 const s=front?S.if:S.ib,k=H*2.35/s.ch;cell(s,Math.floor(w*s.fps),z=>z.transform(k,0,0,k,x,y),{...own(front?'ignite-front':'ignite-back'),kind:front?'effect':'scene'},MAX,.3);}

// ── 연결 ──
const seen=[];
function claimW(o){const id=o.castId??'t'+Math.round(T()*10);if(seen.includes(id))return;seen.push(id);if(seen.length>16)seen.shift();castW(me());}
if(typeof fx==='function'){const base=fx;fx=function(type,x,y,opt){
 try{if(on&&opt){const p=P();if(p?.hero===HERO){
   if(type==='storySourceSkill'&&opt.storyWER&&opt.sourceHero===HERO&&opt.stage!=='hit'&&!away()){
    if(opt.sourceSlot==='w'){claimW(opt);return null;}
    if(opt.sourceSlot==='r'&&!opt.r139SamongUlt&&COOP()){claimR(opt);return null;}}
   if(type==='slash'&&buffs.size&&opt.asset===G(()=>VFX.slash,NaN)&&fin(opt.angle)&&Math.hypot(x-p.x,y-p.y)<.6){const q=me(),b=buffs.get(q);if(b&&T()<b.until&&T()-b.last>=RULE.w.gap)blade(q,b,opt.angle);}}}}catch(e){fail(e);}
 return base.apply(this,arguments);};}
// 협동에서 새 R 로 바꾼 시전의 옛 일곱 번 베기(3.3칸)는 들어가지 않는다. 혼자 할 때는 R425 가 막는다(seenR 은 비어 있다)
if(typeof hitEnemy==='function'){const base=hitEnemy;hitEnemy=function(e,v,s,...a){if(on&&s?.storyWER&&s.sourceSlot==='r'&&s.sourceHero===HERO&&!s.r425&&seenR.includes(s.attackId9))return false;return base.call(this,e,v,s,...a);};}
let coopWas=false;
if(typeof tick==='function'){const base=tick;tick=function(...a){const r=base.apply(this,a);if(on)try{const co=!!COOP();if(co!==coopWas){coopWas=co;clearAll();}ask();if(casts.length||volleys.length||blades.length||buffs.size)co?step():asHero(step);}catch(e){fail(e);}return r;};}
if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(f,...a){const k=f?.type;
 if(k==='r1812-volley'||k==='r1812-blade'||k==='r1812-mark'){if(on)try{if(k==='r1812-mark')drawMark(f);else if(k==='r1812-blade'){if(away()||blades.some(s=>s.d===f))drawBlade(f);}else if(away()||volleys.some(v=>v.d===f))drawVolley(f);}catch(e){fail(e);}return;}
 return base.call(this,f,...a);};}
let depth=0;
if(typeof drawHero==='function'){const base=drawHero;drawHero=function(...a){const c=COOP(),l=on&&!depth&&(casts.length||volleys.length||buffs.size||c&&away())?(c?G(()=>c.players(),[]):[P()]).filter(p=>p?.hero===HERO):[];/* 분신처럼 안쪽에서 다시 부르는 몸에는 그리지 않는다. 협동은 한 번 부르면 모두를 그리므로 슬레이어마다 */
 const wrap=front=>{for(const p of l)try{around(p,front);}catch(e){fail(e);}};wrap(false);depth++;try{return base.apply(this,a);}finally{depth--;wrap(true);}};}
const recs=(l,k)=>away()?G(()=>effects.filter(f=>f?.type===k),[]):l.map(v=>v.d);
const view=()=>[...recs(volleys,'r1812-volley').flatMap(d=>shotsOf(d).filter(s=>s.kind==='tornado'||T()-d.t0<RULE.r.life).map(s=>({id:s.id,kind:s.kind,angle:s.angle,volley:d.i,ox:d.x,oy:d.y,stopped:!!s.stop}))),...recs(blades,'r1812-blade').map(s=>({id:s.id,kind:'blade',angle:s.angle,tilt:s.tilt,flip:s.flip,ox:s.ox,oy:s.oy,d:bladeNow(s),stopped:!!s.stop}))];
window.__STORYWORLD_SLAYER_WAVES_R1812__=Object.freeze({revision:REV,rule:RULE,sheets:S,on:()=>on,startR,claimed:id=>seenR.includes(id),drawExec,buffLeft,echo,pure:Object.freeze({tiltOf,plane}),
 inspect:()=>({revision:REV,on,stats:{...stats},lastError,casts:casts.length,shots:view(),buffs:buffs.size,ready:PATHS.filter(p=>img(p)).length+'/'+PATHS.length,GPU:false,browser:false}),
 set(v){on=v!==false;if(!on)clearAll();G(()=>localStorage.setItem(KEY,JSON.stringify({on})));return on;}});
})();
