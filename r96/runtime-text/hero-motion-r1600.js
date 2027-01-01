// R1600 3D 영웅 새 몸·새 몸놀림을 본편에 잇는 부분 — 사용자 2026-12-23 "영웅들도 맥스로 개선" · "얼굴보다는 주로 몸동작과 모션 퀄이 높아야 함".
//  · 붙이는 법: 공용 3D 영웅(R1302)이 예전 모델(assets/r1305/<영웅>-3d.glb)을 받으러 갈 때 새 모델로 바꿔 준다(R1580 환도와 같은 방식). 예전 파일은 그대로 있다.
//    새 모델과 동작 파일을 둘 다 받았을 때만 바꾸고, 하나라도 못 받으면 예전 모델 + 예전 동작으로 통째로 돌아간다(몸과 동작이 섞이지 않게).
//  · 그리는 순간(장면 onBeforeRender, 행렬 갱신 뒤)에 게임이 드러낸 값만 읽어(누른 공격·기술 대기 시간·피격·막기·자리) 계산기(hero-rig-r1600.js)를 한 걸음 돌리고
//    뼈에 옮긴다(hero-look-r1600.js). 판정·피해·속도·저장·입력은 건드리지 않는다.
//  · 예전 모델에 덧붙던 것(R1309 대검·R1310 걷기·R1313/R1320 무기·먹선·R1347 검술)은 own(묶음)이 참이면 스스로 물러난다.
//  · 새 렌더러를 만들지 않는다. 한 장면에 한 번만 계산한다(층마다 여러 번 그려도).
//  · 끄기: localStorage storyworld.r1600.heroes=off 또는 주소 ?hero16=0 뒤 새로고침 → 예전 모델. 점검: window.__STORYWORLD_HERO_R1600__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_R1600__)return;
const REV='R1600-hero-4',KEY='storyworld.r1600.heroes',API='__STORYWORLD_HWANDO3D_R1302__',LAYER=2,BODY_H=1.75;
const MODELS=Object.freeze({slayer:Object.freeze({glb:'assets/r1600/slayer-3d.glb',motion:'assets/r1600/slayer-motion.bin'}),seoha:Object.freeze({glb:'assets/r1600/seoha-3d.glb',motion:'assets/r1600/seoha-motion.bin'}),neon:Object.freeze({glb:'assets/r1600/neon-3d.glb',motion:'assets/r1600/neon-motion.bin'}),michaela:Object.freeze({glb:'assets/r1600/michaela-3d.glb',motion:'assets/r1600/michaela-motion.bin'}),lauren:Object.freeze({glb:'assets/r1600/lauren-3d.glb',motion:'assets/r1600/lauren-motion.bin'}),hunter:Object.freeze({glb:'assets/r1600/hunter-3d.glb',motion:'assets/r1600/hunter-motion.bin'}),persona:Object.freeze({glb:'assets/r1600/persona-3d.glb',motion:'assets/r1600/persona-motion.bin'}),ego:Object.freeze({glb:'assets/r1600/ego-3d.glb',motion:'assets/r1600/ego-motion.bin'}),gunner:Object.freeze({glb:'assets/r1600/gunner-3d.glb',motion:'assets/r1600/gunner-motion.bin'})});
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const stats={routed:0,fellBack:0,mounted:0,frames:0,cleared:0,events:{},errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,400);},count=k=>{stats.events[k]=(stats.events[k]||0)+1;};
const RIG=()=>window.__STORYWORLD_HERO_RIG_R1600__,LOOK=()=>window.__STORYWORLD_HERO_LOOK_R1600__;
// 켬·끔은 새로고침 때 한 번 정한다(도중에 바꾸면 몸과 동작의 짝이 어긋난다)
const on=(()=>{const m=/[?&]hero16=([01])\b/.exec(G(()=>location.search,'')||'');return !!RIG()&&!!LOOK()&&(m?m[1]==='1':G(()=>localStorage.getItem(KEY),null)!=='off');})();

// ── 새 파일로 바꿔 받기 ──
const NEW_GLB=/^((?:.*\/)?)assets\/r1305\/([a-z]+)-3d\.glb([?#].*)?$/,NEW_ATK=/^((?:.*\/)?)assets\/r1306\/([a-z]+)-attack\.json([?#].*)?$/;
function servedUrl(u){/* 이름을 route 로 두면 게임의 '남은 길'(전역 route)을 가린다: 함수의 length 는 늘 1 이라 선 영웅이 길이 남은 줄 알고 제자리에서 0.12초 더 달렸다(R2575) */if(typeof u!=='string')return null;let m=NEW_GLB.exec(u);if(m&&MODELS[m[2]]){const h=MODELS[m[2]],tail=m[3]||'';return{kind:'glb',id:m[2],glb:m[1]+h.glb+tail,motion:m[1]+h.motion+tail};}
 m=NEW_ATK.exec(u);return m&&MODELS[m[2]]?{kind:'attack',id:m[2]}:null;}
const files=Object.create(null);/* 영웅 → {phase:'new'|'old', motion, wait} */
const file=id=>files[id]||(files[id]={phase:null,motion:null,wait:null});
function wrapFetch(){const prev=window.fetch;if(typeof prev!=='function'||prev.__r1600)return;
 const f=function(u,...a){const r=on?servedUrl(u):null;if(!r)return prev.call(this,u,...a);const s=file(r.id),self=this;
  if(r.kind==='attack')/* 예전 모델의 공격 동작을 덧대는 파일: 새 모델엔 얹지 않는다 */return Promise.resolve(s.wait).then(()=>s.phase==='new'?new Response('{}',{status:404}):prev.call(self,u,...a));
  const get=async x=>{const q=await prev.call(self,x,...a);if(!q||!q.ok)throw Error('HTTP '+(q&&q.status)+' '+x);return q.arrayBuffer();};
  const both=Promise.all([get(r.glb),s.motion||get(r.motion).then(b=>{if(RIG().readMotion(b).hero!==r.id)throw Error('R1600 motion hero');return b;})]).then(([g,m])=>{if(new DataView(g).getUint32(0,true)!==0x46546c67)throw Error('R1600 GLB header');s.motion=m;s.phase='new';stats.routed++;return new Response(g,{status:200});})
   .catch(e=>{s.phase='old';stats.fellBack++;lastError=String(e&&e.message||e).slice(0,200);return null;});
  s.wait=both;return both.then(x=>x||prev.call(self,u,...a));};
 f.__r1600=true;for(const k of Object.keys(prev))if(!(k in f))f[k]=prev[k];window.fetch=f;}

// ── 새 모델인가 ── 이름이 -r1600 으로 끝나는 메시가 든 묶음만 내 것
const known=new WeakMap();
function own(o){if(!o||typeof o!=='object'||!/^r1305-[a-z]+-3d-(shared|model)$/.test(o.name||''))return false;const c=known.get(o);if(c!==undefined)return c;let mine=false,any=false;
 const walk=n=>{for(const x of n.children||[]){if(x.isMesh){any=true;if(/-r1600$/.test(x.name||''))mine=true;}if(!mine)walk(x);}};walk(o);if(any)known.set(o,mine);return mine;}
const idOf=o=>(/^r1305-([a-z]+)-3d-/.exec(o&&o.name||'')||[])[1]||null;
// 공용 3D 영웅의 상태 정보를 실제로 받은 파일로 바로잡는다
function servedApi(api){if(!api||api.__r1600||typeof api.inspect!=='function')return api;
 return Object.freeze({...api,__r1600:true,inspect:()=>{const i=api.inspect();if(!i||files[i.hero]?.phase!=='new')return i;return{...i,glbPath:MODELS[i.hero].glb,attackVariant:i.attackVariant?'r1600':i.attackVariant};}});}
function wrapApi(){const d=Object.getOwnPropertyDescriptor(window,API);let cur=servedApi(d?(d.get?d.get.call(window):d.value):undefined);
 Object.defineProperty(window,API,{configurable:true,enumerable:true,get:()=>cur,set:v=>{if(d&&d.set){d.set.call(window,v);v=d.get.call(window);}cur=servedApi(v);}});}

// ── 게임이 드러낸 값 → 몸놀림 신호 ── 순수 계산(Node 에서 그대로 검사). M = 앞 장면의 기억, s = 이번 장면의 값
//  공격은 타격 맞춤(R1552)의 '누른 순간'(닿을 때까지 남은 시간을 함께 줌)을 먼저 보고, 그것이 없는 곳(협동·관전·군무)에선 공격 자세 값이 새로 오를 때를 본다.
const SHADE_Y=.014,HOLD=.05,ATTACK_LEAD=.10,DANCE_LEAD=.05,WARY=9,REST=1.6;/* 적이 9칸 안에 있거나 싸운 지 1.6초가 안 됐으면 싸울 자세, 아니면 대검을 늘어뜨리고 쉰다 */
// 총을 든 영웅(기억사수): 게임은 누른 장면에 이미 탄을 낸다 → 몸도 그 장면에 쏜다(lead 는 반동이 시작될 때까지의 틈). k = 여섯 발 묶음에서 몇째 발인가(게임이 센 발 수로 정해야 세 발째·여섯 발째에 한 발 더 나가는 때와 몸이 맞는다)
function gunShot(p,id){const h=LOOK()?.HEROES[id];if(!h?.gun)return null;const c=p.combo,n=h.gun.beat,o={lead:h.body.snap.lead};if(fin(c)&&c>0)o.k=(Math.floor(c)-1)%n;return o;}
const memory=()=>({n:0,busyAt:-Infinity,seen:false,now:-Infinity,hero:null,p:null,attack:null,skill:null,hurt:null,swingAt:null,cd:null,skillAt:-9,hurtAt:-9,skillEnds:0,cast:null,rate:1,rateWas:1});
function sense(M,s){const n0=M.n,fresh=!M.seen||s.now<M.now-1e-6||s.hero!==M.hero,p=M.p,ready={...s.ready},I={fresh,moving:!!s.moving&&!s.dancing,guard:!!s.guard,dead:!(s.hp>0),aim:null};
 // 길을 따라가다 꺾이는 점에 닿는 장면마다 게임이 '멈춤'을 한 번 알린다 → 달리기가 처음부터 다시 시작했다. 길이 남아 있고 방금까지 걸었으면 이어서 달린다(R1818)
 if(!fresh&&!s.moving&&!s.dancing&&s.now-M.walkAt<(s.onRoute?.12:s.chasing?.034/* 적을 쫓다 길을 다시 찾는 한 장면 */:0))I.moving=true;
 // 군무 중에 걸으면 달리기 자세로 넘어가지는 않되 다리는 달린다(R1818)
 I.stride=!!s.moving&&!!s.dancing;
 if(fresh){Object.assign(M,memory(),{n:M.n,seen:true,cd:s.hero===M.hero?M.cd:null,swingAt:s.swing?s.swing.at:null});}
 else{const up=(k,by=.02)=>s[k]>p[k]+by,FAR=300,/* 배우지 않은 기술은 게임이 장면마다 100만 초 뒤로 미뤄 잠가 둔다 */slot=k=>{const a=ready[k],b=p.ready[k]-M.now>FAR?0:p.ready[k];return a>b+1e-3&&a-s.now>=.3&&a-s.now<=FAR;};
  // 기술: W·E·R 은 대기 시간 표, Q·점멸은 자기 대기 시간. 시험용으로 대기 시간이 0 이면 자세 값과 시전 기록으로 알아본다
  //  네 기술의 대기 시간을 모두 스스로 적는 영웅(기억사수 R561, sure)은 표만 본다: W 가 쏘는 순간에도 자세 값을 다시 올려, 그것을 새 Q 로 읽으면 W 의 반동이 끊긴다
  let name=slot('e')?'E':slot('r')?'R':slot('w')?'W':null;
  if(!name&&s.arts&&s.arts.includes('F')&&up('egoLeft',.5))name='F';/* 각성(F): 전용 동작을 구워 둔 영웅만(EGO) */
  if(!name&&!s.dancing){if(up('specialCD',.05))name='Q';else if(up('blinkCD',.05)||up('dashAnim',.05)&&(s.now-M.skillAt>.35||Math.hypot(s.x-p.x,s.y-p.y)>1))name='Dash';/* 각성 동안엔 점멸의 대기 시간이 곧바로 0 이 되어 안 보인다 → 자리가 뛰었으면 다른 기술 바로 뒤라도 점멸이다. E 도 같은 자세 값을 올리지만 자리는 그대로다(R1022) */
   else if(!s.sure&&up('skillAnim',.05)&&s.skillAnim>=.3&&s.now-M.skillAt>.35){const c=typeof s.casts==='function'?s.casts():null;name={w:'W',e:'E',r:'R'}[c]||'Q';}}
  if(name){M.skill={id:++M.n,name};M.skillAt=s.now;}
  // 기본 공격. 누름 표(R1552)에는 서 있는 몸의 이름이 적힌다. EGO 는 게임 안에서 hero='hwando' 인 사람이라 그 이름(s.key)으로 적힌 것도 받는다
  const w=s.swing&&(s.swing.hero===undefined||s.swing.hero===s.hero||s.swing.hero===s.key)?s.swing:null,press=w&&w.at!==M.swingAt&&s.now-w.at<.3;
  const synced=w&&(s.now<=w.at+w.lead+.10||fin(w.hitAt)&&s.now-w.hitAt<.06);
  // 손으로 싸우며 각성하면(손플레이 보상 R274) 대기 시간이 1.77~2.5배 빨리 준다 → 적힌 값만 믿으면 획이 끝나기 전에 다음 획이 와서 칼이 잘린다. 실제로 줄어드는 빠르기를 재고(두 장면 잇달아 같을 때만), 그만큼 획을 당긴다
  const el=s.now-M.now;if(el>1e-4&&p.attackCD>0&&s.attackCD>0&&s.attackCD<p.attackCD){const k=(p.attackCD-s.attackCD)/el;M.rate=clamp(Math.min(k,M.rateWas),1,3);M.rateWas=k;if(M.rate<1.04)M.rate=1;}
  const rush=M.rate>1,left=s.attackCD/M.rate;
  if(press){M.swingAt=w.at;M.attack={id:++M.n,lead:w.lead,cd:w.cd||M.cd||s.interval||.6,at:w.at,age:clamp(s.now-w.at,0,.1)/* 게임은 그 사이 벌써 이만큼 셌다(느린 화면은 두세 셈에 한 번 그린다) → 몸도 같은 때부터 */,hit:false};}
  else if(!synced&&s.attackAnim>p.attackAnim+.005){const step=s.now-(M.riseAt??-9);M.riseAt=s.now;const gun=!s.dancing&&s.gun||null;M.attack={id:++M.n,lead:s.dancing?DANCE_LEAD:gun?gun.lead:rush?clamp(left*.43,.05,ATTACK_LEAD):ATTACK_LEAD,k:gun?.k,cd:s.dancing?clamp(step,.14,.40):s.attackCD>.12?left:M.cd||s.interval||.6,at:s.now,hit:true};}
  if(w&&M.attack&&!M.attack.hit&&M.attack.at===w.at&&fin(w.hitAt)){/* 닿은 순간: 이번 획의 실제 간격을 안다. 진짜 맞혔을 때만 멈칫한다 */M.attack.hit=true;if(s.attackCD>0){M.cd=clamp(s.now-w.at+left,.16,3);M.attack.cd=M.cd;}if(s.contact??!!w.target)M.attack.hold=HOLD;}
  if(M.attack&&!s.dancing){M.attack.rush=rush;if(rush&&M.attack.hit&&s.attackCD>0){M.attack.cd=clamp(s.now-M.attack.at+left,.14,3);if(w&&M.attack.at===w.at)M.cd=M.attack.cd;}}
  // 맞음: 적 반대쪽으로. 연달아 맞아도 몸이 떨지 않게 .3초에 한 번
  /* R4156 막음·받아침: 맞은 것과 다른 몸짓이라 따로 알린다(막은 순간의 '맞음'은 이것이 대신한다) */const fd=s.fend,fended=!!fd&&fd.id!==M.fendId;if(fended){const dx=s.x-fd.x,dy=s.y-fd.y,d=Math.hypot(dx,dy);M.fendId=fd.id;M.hurtAt=s.now;M.fend={id:++M.n,kind:fd.kind,wx:d>1e-3?dx/d:null,wz:d>1e-3?dy/d:null,k:fd.k};}
  if(!fended&&up('hurtAnim',.05)&&s.now-M.hurtAt>=.3){const f=typeof s.foe==='function'?s.foe():s.foe,dx=f?s.x-f.x:0,dy=f?s.y-f.y:0,d=Math.hypot(dx,dy);/* 잃은 피가 클수록 크게, 이어 맞으면 두 번째부터는 작게(떼에 둘러싸여도 몸이 떨지 않는다) */const lost=fin(p.hp)?(p.hp-s.hp)/Math.max(1,M.top):0,k=(lost>0?clamp(.62+lost*6.2,.62,1.35):.85)*clamp((s.now-M.hurtAt)/1.2,.5,1);M.hurtAt=s.now;M.hurt={id:++M.n,wx:d>1e-3?dx/d:null,wz:d>1e-3?dy/d:null,k};}}
 // 협주탄(R1094): 세 번째 타엔 창, 다섯 번째 타엔 구슬이 피해 .08초 뒤에 나간다 → 그 순간부터 왼손만 따로 손짓한다. 둘이 겹치면 큰 손짓(구슬) 하나
 if(!fresh&&s.kit&&p.kit&&s.kit.basic>p.kit.basic&&s.combo>0){const c=s.combo%5===0?'seed':s.combo%3===0?'lance':null;if(c)M.cast={id:++M.n,name:c};}
 const threat=typeof s.threat==='function'?s.threat():!!s.threat;if(threat||s.guard||s.dancing||M.n!==n0||s.attackAnim>0||s.hurtAnim>0)M.busyAt=s.now;I.calm=s.now-M.busyAt>=REST;
 if(s.moving)M.walkAt=s.now;M.now=s.now;M.top=Math.max(M.hero===s.hero&&fin(M.top)?M.top:0,fin(s.hp)?s.hp:0);M.hero=s.hero;M.p={hp:s.hp,x:s.x,y:s.y,attackAnim:s.attackAnim,attackCD:s.attackCD,skillAnim:s.skillAnim,specialCD:s.specialCD,blinkCD:s.blinkCD,dashAnim:s.dashAnim,hurtAnim:s.hurtAnim,ready,egoLeft:s.egoLeft,kit:s.kit?{basic:s.kit.basic}:null};
 I.attack=M.attack;I.skill=M.skill;I.hurt=M.hurt;I.fend=M.fend;I.cast=M.cast;I.casting=!!M.skill&&s.now-M.skillAt<.5;I.skillAt=M.skillAt;return I;}

// ── 발밑 ── 게임은 2D 영웅의 발밑 그림자(검은 원반 여러 겹)와 내 위치 고리(R143)를 맨 위 층에 그려 3D 영웅의 장화를 덮는다.
//  새 몸이 서 있을 때만: 내 발밑의 검은 원반·번진 얼룩은 걷고(대신 hero-look 의 바닥 그림자), 고리는 바닥에 눕힌다. 다른 몹·영웅·이펙트는 건드리지 않는다
const RINGS=/^(fill|stroke)$/,INK=/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/;
function extent(c){let a=Infinity,b=-Infinity,d=Infinity,e=-Infinity;for(const p of c.paths||[])for(const q of p&&p.points||[]){if(q[0]<a)a=q[0];if(q[0]>b)b=q[0];if(q[1]<d)d=q[1];if(q[1]>e)e=q[1];}return b>=a?[a,b,d,e]:null;}
function clearFeet(list,hero,at){if(!Array.isArray(list)||!hero||!at)return list;const mine=o=>Math.abs(o.x-hero.x)<.02&&Math.abs(o.y-hero.y)<.02,near=(c,w,h)=>{const b=extent(c);return !!b&&b[1]-b[0]<=w*at.unit&&b[3]-b[2]<=h*at.unit&&Math.abs(b[0]+b[1]-2*at.x)<=at.unit&&Math.abs(b[2]+b[3]-2*at.y)<=at.unit;},out=[];
 for(const c of list){const o=c&&c.owner;if(o){
   if(o.kind==='contact'&&c.kind==='image'&&mine(o))continue;
   if(RINGS.test(c.kind)){const m=c.kind==='fill'&&o.kind==='hero'&&mine(o)&&INK.exec(c.style&&c.style.fillStyle||'');if(m&&+m[1]<=12&&+m[2]<=12&&+m[3]<=12&&near(c,1.4,.7))continue;
    if(c.kind==='stroke'&&o.id==='scene'&&near(c,.8,.4)){out.push({...c,order:LOOK().ORDER.ring,owner:{...o,kind:'contact',groundAligned:true,x:hero.x,y:hero.y}});continue;}}}
  out.push(c);}return out;}

// 활 영웅(헌터)은 누른 순간 당기기 시작해 놓는 순간 화살이 난다. 그 두 때는 활 순환(R1364)이 정하므로 거기서 읽어 다른 영웅의 '누름~닿음'과 같은 꼴로 바꾼다.
// 기술을 쓰려고 당긴 것과 화살 없는 당김은 기본 공격이 아니다. 놓는 순간 간격이 이미 정해져 있어 함께 넘긴다
function bowSwing(cycle,cd){const l=cycle&&cycle.lead;return l&&!l.skill&&l.shots>0&&fin(l.req)&&fin(l.rel)?{at:l.req,lead:l.rel-l.req,hero:'hunter',cd:fin(cd)&&cd>.12?cd:null}:null;}

// ── 눈길과 상처(R2582) ── 서 있거나 달리는 동안 무엇을 바라보는가. M = 기억, foes = 적들, hit = 방금 친 적. 돌려주는 at = 세계 각(몸의 각과 같은 잣대), soft = 급하지 않은 눈길, off = 몸 앞에서 벗어난 각
//  보던 적이 살아 있고 SEE 안이면 다른 적이 STICK 만큼 더 가까워질 때까지 그대로 본다(둘 사이에서 고개가 왔다 갔다 하지 않게). 쉬는 동안(calm)에는 이따금 좌우를 천천히 둘러본다
const SEE=9,STICK=.72,GLANCE=Object.freeze({every:[4.2,8.5],hold:[1.1,2.3],off:[.32,.62]});
function gaze(M,p,foes,now,hit){const d=e=>Math.hypot(e.x-p.x,e.y-p.y),ok=e=>!!e&&e.hp>0&&fin(e.x+e.y)&&d(e)<=SEE;let b=null,n=SEE;for(const e of foes||[])if(ok(e)){const q=d(e);if(q<n){n=q;b=e;}}
 const was=M.eye;let e=ok(hit)?hit:ok(was)&&(foes||[]).includes(was)&&(!b||n>d(was)*STICK)?was:b;M.eye=e||null;if(e&&d(e)>.05){M.next=null;return{at:Math.atan2(e.x-p.x,e.y-p.y),soft:false};}
 if(!p.calm||p.moving||e){M.next=null;return null;}
 const mix=(r,k)=>r[0]+(r[1]-r[0])*k,rnd=()=>{M.seed=(Math.imul(M.seed??(Math.floor(now*997)|1),1103515245)+12345)&0x7fffffff;return M.seed/0x80000000;};
 if(!fin(M.next)||now-M.next>60){M.next=now+mix(GLANCE.every,rnd());M.side=rnd()<.5?-1:1;M.off=0;}
 if(now>=M.next){if(!M.off){M.off=M.side*mix(GLANCE.off,rnd());M.till=now+mix(GLANCE.hold,rnd());if(rnd()<.8)M.side=-M.side;}else if(now>=M.till){M.off=0;M.next=now+mix(GLANCE.every,rnd());}}
 return M.off?{off:M.off,soft:true}:null;}
// 다친 정도: 남은 체력 35% 부터 숙기 시작해 15% 면 다 숙인다
const wounded=p=>{const k=p.hp/p.maxHp;return k>0?clamp((.35-k)/.20,0,1):0;};

// ── 게임 값 읽기 ──
const host=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;return r?.scene&&r?.T&&r?.projection?r:null;};
const P=()=>G(()=>player,null),clock=()=>{const t=G(()=>time,NaN);return fin(t)?t:performance.now()/1000;};
const live=()=>G(()=>room.enemies,null)||[];
function nearest(p,d=6){let b=null;for(const e of live())if(e&&e.hp>0){const q=Math.hypot(e.x-p.x,e.y-p.y);if(q<d){d=q;b=e;}}return b;}
function lastCast(p,now){const c=G(()=>window.__STORYWORLD_WER__.inspect().casts,null),l=c&&c[c.length-1];return l&&l.hero===p.hero&&Math.abs(l.at-now)<.12?String(l.slot).toLowerCase():null;}
// 미카엘라 W·E(R247)와 기억사수 W·E·R(R561)은 새 기술이 맡아 대기 시간을 따로 센다. 본편 표에는 '100만 초 뒤'로 잠겨 있어 그쪽을 읽으면 쓴 줄 모른다
const OWNED={michaela:['__STORYWORLD_MICHAELA_R247__','w','e'],gunner:['__STORYWORLD_GUNNER_ARMS_R561__','w','e','r']};
function ownReady(p,s,now){const o=OWNED[p.hero];if(!o||!o.includes(s,1)||P()!==p)return null;const v=G(()=>{const m=window[o[0]];return m&&m.on()?+m.remain(s):NaN;},NaN);return fin(v)?v>0?now+v:0:null;}
const ownsAll=p=>{const o=OWNED[p.hero];return !!o&&['w','e','r'].every(k=>o.includes(k,1))&&P()===p&&G(()=>window[o[0]].on(),false)===true;};
// 왼손 협주를 하는 몸(EGO)만: 협주 기술(R1094)이 센 횟수와 연타 수
const kitOf=(p,m)=>m&&m.casts&&P()===p?G(()=>{const k=window.__STORYWORLD_EGO_KIT_R1094__.inspect();return k.active?k.stats:null;},null):null;
// R4156 게임의 hurt 가 '받아침'·'막은 채 맞음'이라고 답한 순간만 적어 둔다(피해·답은 그대로 돌려준다). 가시가 조금씩 깎는 피해와 스친 피해는 뺀다. 환도는 제 것(R4145)이 있다
let fendAt=null;
const spotOf=s=>{if(!s||typeof s!=='object')return null;if(fin(s.x)&&fin(s.y))return s;const o=s.owner??s.enemy??s.attacker;if(o&&typeof o==='object'&&fin(o.x)&&fin(o.y))return o;return typeof o==='string'?G(()=>room.enemies.find(e=>e.id===o),null)||null:null;};
function fendNote(p,h,r,source){if(!p||p.hero==='hwando'&&!p.egoSovereignR1046/* EGO 는 게임 안에서 환도의 이름을 쓴다 */||source?.r87ThornDot||r!=='parried'&&!(r==='hit'&&p.guard&&p.hp<h))return;const q=r==='hit'?(h-p.hp)/Math.max(1,G(()=>maxHP(),0)||+p.maxHp||100):0;if(r==='hit'&&q<.004)return;
 const s=spotOf(source)||nearest(p)||p,mv=source?.attack?.r4093?.move,now=clock(),k=r==='parried'||mv==='sweep'||mv==='crush'||q>=.08?1:+clamp(.15+q*5,.15,.55).toFixed(3);
 if(r==='hit'&&fendAt&&fendAt.p===p&&fendAt.kind==='block'&&fendAt.k>=k&&now-fendAt.now>=0&&now-fendAt.now<.3)return;/* 떼에 둘러싸여 막을 때 몸이 떨지 않게: 더 센 것만 이어 받는다 */
 fendAt={id:(fendAt?.id||0)+1,p,kind:r==='parried'?'parry':'block',x:+s.x,y:+s.y,k,now};}
try{if(typeof hurt==='function'){const base=hurt,w=function(damage,source,...a){const p=on?G(()=>player,null):null,h=p?.hp,r=base.call(this,damage,source,...a);if(p)try{fendNote(p,h,r,source);}catch(e){fail(e);}return r;};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}hurt=w;}}catch(_){}
function snapshot(p,id,now,m=null){const r=p.storyWER?.ready||{},k=s=>ownReady(p,s,now)??(+r[p.hero+':'+s]||0),v=n=>+p[n]||0;
 // R1552의 hitAt은 헛친 획에도 기록된다. R1553이 확인한 실제 피해를 우선한다.
 const swing=(p.hero==='hunter'?bowSwing(G(()=>window.__STORYWORLD_HUNTER_CYCLE_R1364__.inspect(),null),v('attackCD')):G(()=>window.__STORYWORLD_HIT_SYNC_R1552__.swing(),null))||null;
 const contact=fin(swing?.hitAt)&&p.hero!=='hunter'?window.__STORYWORLD_HIT_IMPACT_R1553__?.landed?.(swing):null;
 return{hero:id,key:p.hero,egoLeft:v('ego'),arts:m&&m.clips.F?['F']:null,kit:kitOf(p,m),combo:v('combo'),now,x:+p.x,y:+p.y,hp:+p.hp,top:G(()=>p===player?maxHP():NaN,NaN)||+p.maxHp,moving:!!p.moving,onRoute:G(()=>p===player&&route.length>0,false),chasing:G(()=>p===player&&!!command,false),guard:!!p.guard,attackAnim:v('attackAnim'),attackCD:v('attackCD'),skillAnim:v('skillAnim'),specialCD:v('specialCD'),blinkCD:v('blinkCD'),dashAnim:v('dashAnim'),hurtAnim:v('hurtAnim'),fend:fendAt&&fendAt.p===p&&now-fendAt.now<.25?fendAt:null,ready:{w:k('w'),e:k('e'),r:k('r')},
  swing,contact,dancing:G(()=>window.__STORYWORLD_DANCES_R74__.moving(p),false)===true,interval:G(()=>HEROES[p.hero].interval,.6),foe:()=>nearest(p),threat:()=>!!nearest(p,WARY),casts:()=>lastCast(p,now),sure:ownsAll(p),gun:gunShot(p,id)};}
// 기술이 겨눈 쪽(세계 각). 게임이 남긴 시전 기록의 표적, 없으면 화면 조준
function skillAim(p,at){const a=G(()=>window.__STORYWORLD_CURRENT_HERO__.actions(p),null)||[];for(let i=a.length-1;i>=0;i--){const r=a[i];if(r.state!=='skill'||Math.abs(r.at-at)>.1)continue;if(r.target&&fin(r.target.x+r.target.y)){const x=r.target.x-r.origin.x,y=r.target.y-r.origin.y;if(Math.hypot(x,y)>.05)return Math.atan2(y,x);}break;}
 const v=G(()=>storyAim22(),NaN);return fin(v)?v:null;}
const half=()=>G(()=>matchMedia('(pointer:coarse)').matches,false)||G(()=>!!settings.lowFx,false);

// ── 배우 한 명 ──
const actors=new WeakMap();let shown=null;
function mount(T,g,id){const model=g.children.find(o=>o.name==='r1305-'+id+'-3d-model');if(!model||!files[id]?.motion)return null;
 // 공용 3D 영웅이 두른 굵은 먹 껍질을 걷고 화면 픽셀 두께의 먹선으로 바꾼다. 발바닥 0 은 모델이 이미 맞다
 const old=[];model.traverse(o=>{if(o.name==='r1305-ink-shell')old.push(o);});for(const o of old){o.removeFromParent();o.material?.dispose?.();}model.position.set(0,0,0);
 const look=LOOK().mount(T,model,files[id].motion,id,{half:half(),over:true});stats.mounted++;
 return{id,g,model,look,M:memory(),t:NaN,real:NaN,x:g.position.x,z:g.position.z,X:0,Z:0,off:0,rate:16,hold:false,shot:null,body:NaN,face:NaN,set:NaN,room:null,seenAt:NaN,bad:0,I:{x:0,y:0,z:0,yaw:0,moving:false},head:model.getObjectByName('Head'),spirit:null,ver:-1,v:new T.Vector3(),legacy:new T.Vector3()};}
const AIM_HOLD=.2,AIM_RATE=200,TRACK=12,steering=()=>G(()=>window.__STORYWORLD_GUNNER_ARMS_R561__.steering(),null)||null;
// 총을 든 영웅이 볼 쪽(세계 각, 없으면 NaN)과 도는 빠르기. 탄은 누른 장면에 벌써 표적 쪽으로 난다 → 얼굴 방향(R1314, 초당 9배)을 기다리지 않는다:
//  방금 쏜 표적은 두 장면 안에, 쏘지 않는 동안은 다음에 쏠 적을 부드럽게 따라가 겨누고 있는다
// 다음 발을 맞을 적: 게임이 고르는 그대로(nearestEnemy: 고른 적이 사거리 안이면 그 적, 아니면 가장 가까운 적). 따로 세면 발 사이마다 몸이 다른 적 쪽으로 돌았다가 돌아온다. 아무도 없으면 반 칸 밖까지 미리 본다
function nextFoe(p){const r=G(()=>HEROES[p.hero].range,8),f=G(()=>nearestEnemy,null);return typeof f==='function'?G(()=>f(r)||f(r+.5),null):nearest(p,r+.5);}
function gunAim(A,p,now){const s=A.shot;if(s&&now>=s.at&&now-s.at<=AIM_HOLD)return[Math.atan2(s.x-p.x,s.y-p.y),AIM_RATE];const e=nextFoe(p);return[e?Math.atan2(e.x-p.x,e.y-p.y):NaN,TRACK];}
// 몸이 도는 길: 얼굴 방향(R1314)은 늘 초당 9배로 다가가, 뒤의 적을 치면 닿는 순간에도 몸이 덜 돌아 있었다(반 바퀴면 헌터 61도, 시전 영웅 43도). 같은 목표를 임계 감쇠 용수철로 따라간다:
//  부드럽게 떠나 때리기 전에 95% 를 돌고(SETTLE/때리는 순간), 달리다 꺾을 때는 옆으로 미끄러지지 않게 얼른 돈다
const BACKOFF=Object.freeze({ids:['seoha','hunter'],at:.34/* E 의 몸짓이 풀리는 때. 더 이르면 뛰던 발이 돌면서 끌린다 */,until:.62/* 그 뒤로는 적이 움직여도 몸은 두고 눈길(R2582)만 따라간다 */,see:9,turn:16});
const SETTLE=4.74,TURN=Object.freeze({walk:30,skill:40,Dash:60,rest:14});
function faceGoal(g){const f=window.__STORYWORLD_FACE3D_R1314__;if(!G(()=>f.on(),false))return NaN;const l=f.inspect()?.last;return l&&l.hero===g.name&&fin(l.target)?l.target:NaN;}
function turnTo(A,goal,w,dt){
 if(!fin(A.body)){A.yv=0;return goal;}
 const v=A.yv||0,e=Math.exp(-w*dt);
 let x=wrap(A.body-goal);
 // 정반대에 걸친 목표가 좌우로 조금 흔들려도 이미 디딘 쪽으로 돈다.
 if(Math.abs(x)>Math.PI-.08&&v*x>0)x-=Math.sign(x)*2*Math.PI;
 const q=(v+w*x)*dt;
 A.yv=(v-w*q)*e;
 return A.body+((x+q)*e-x);
}
const LIVE_KEY='storyworld.r2582.alive';let lively=G(()=>localStorage.getItem(LIVE_KEY),null)!=='off';/* 끄면 예전처럼 앞만 보고 선다 */
function eyes(A,p,s,I,now){if(!lively){I.look=NaN;I.soft=false;I.wound=0;return;}const w=s.swing,e=gaze(A.eyes||(A.eyes={}),{x:s.x,y:s.y,calm:I.calm,moving:s.moving},live(),now,w&&now-w.at<.9?w.target:null);I.look=e?e.at??I.yaw+e.off:NaN;I.soft=!!e&&e.soft;I.wound=wounded({hp:s.hp,maxHp:s.top});}
function restart(A){A.eyes=null;A.look.rig.reset();A.look.trail.clear();A.M=Object.assign(memory(),{n:A.M.n,cd:A.M.cd});A.off=0;A.hold=false;A.shot=null;A.body=NaN;A.yv=0;A.hitAt=-9;A.x=A.g.position.x;A.z=A.g.position.z;}
function advance(A,p,r){const g=A.g,k=g.scale.y||1,now=clock(),perf=performance.now()/1000,rm=G(()=>room,null);
 // 얼굴 방향(R1314)이 정한 값에 기술 겨눔만 더한다. 여러 번 그려도 겹쳐 더하지 않게 내가 넣은 값은 되돌려 읽는다
 if(g.rotation.y!==A.set)A.face=g.rotation.y;
 let dt=fin(A.t)?now-A.t:0;const gap=fin(A.seenAt)&&perf-A.seenAt>.5;A.seenAt=perf;
 if(dt<0||rm!==A.room||gap&&dt>.5){A.room=rm;restart(A);A.first=true;A.I.hurt=A.I.fend=null;dt=0;}
 const first=!fin(A.t)||A.first!==false;A.first=false;
 if(dt===0&&!first){/* 쓰러진 뒤 게임 시간이 멈추면 쓰러지는 동작만 실제 시간으로 마저 보인다. 시간이 멈춘 다음에 체력이 0 이 되었으면(장면 셈 밖에서 맞음) 여기서 쓰러지기 시작한다 */const S=A.look.rig.state;if(!(p.hp>0)&&(S.kind!=='dead'||S.t<2.5)){const d=clamp(perf-A.real,0,.05),I=A.I;A.real=perf;if(S.kind!=='dead'){I.dead=true;I.moving=I.stride=I.guard=false;}if(d>0)A.look.update(d,I);}A.real=perf;return;}
 A.t=now;A.real=perf;dt=Math.min(dt,.1);const s=snapshot(p,A.id,now,A.look.rig.motion),n0=A.M.n,I0=sense(A.M,s),I=A.I;if(A.M.n!==n0)for(const e of ['attack','skill','hurt','fend','cast'])if(I0[e]&&I0[e].id>n0)count(e==='skill'?'skill:'+I0.skill.name:e==='cast'?'cast:'+I0.cast.name:e);
 // 몸이 볼 방향
 const newSkill=I0.skill&&I0.skill.id>n0,newHit=I0.attack&&I0.attack.id>n0;
 if(newSkill){A.hold=true;A.rate=I0.skill.name==='Dash'?34:18;A.aim=null;const dx=g.position.x-A.x,dz=g.position.z-A.z;if(I0.skill.name==='Dash')A.aim=Math.hypot(dx,dz)>.3?Math.atan2(dz,dx):null;}
 if(newHit||s.moving&&!I0.casting||s.dancing)A.hold=false;if(newHit)A.hitAt=now;
 if(A.hold&&I0.casting&&I0.skill.name!=='Dash'){const a=skillAim(p,I0.skillAt);if(a!==null)A.aim=a;}
 // 물러나는 E(윤서하·헌터): 뛰는 동안은 뛴 쪽, 발이 닿으면 가까운 적 쪽으로 디디며 돈다. 전에는 적에게 등을 보인 채 서 있었다(R4153)
 const back=A.hold&&I0.skill?.name==='E'&&BACKOFF.ids.includes(A.id)&&now-I0.skillAt>=BACKOFF.at;if(back&&now-I0.skillAt<BACKOFF.until){const e=nearest(p,BACKOFF.see);if(e)A.aim=Math.atan2(e.y-p.y,e.x-p.x);}
 let want=A.hold&&A.aim!==null&&A.aim!==undefined?wrap(Math.atan2(Math.cos(A.aim),Math.sin(A.aim))-A.face):0;if(I0.moving||I0.stride)want=clamp(want,-.6,.6);/* 달리는 중엔 다리가 옆걸음이 되지 않을 만큼만 */
 const gun=!!A.look.cfg.gun,led=gun?steering():null;A.led=led;let rate=A.hold?A.rate:10;
 /* 기술(Q 광선·W·E)은 총구 조준(R1350)이 몸 방향을 쥔다: 그동안 몸은 그 방향 그대로다. 돌려줄 때는 내가 보려는 쪽을 넘겨 그리로 부드럽게 돌아오게 한다 */if(led){A.hold=false;A.shot=null;A.face=led.next;if(led.hold)A.off=wrap(led.yaw-led.next);}
 if(gun&&!A.hold&&!I0.moving&&!s.dancing&&!I0.dead){const [t,r]=gunAim(A,p,now);if(fin(t)){/* 얼굴 방향(R1314)도 같은 적 쪽으로 따로 돌고 있다 → 지난 장면의 몸 방향에서 이어 돌아야 두 번 더해져 지나쳤다가 돌아오지 않는다 */if(fin(A.body))A.off=wrap(A.body-A.face);want=wrap(t-A.face);rate=r;}}
 let w=0;if(!led&&!s.dancing&&!I0.dead&&(!gun||I0.moving)){const f=faceGoal(g);if(fin(f)){const goal=A.hold&&fin(A.aim??NaN)?A.face+want:f,q=I0.attack,on=q&&now-(A.hitAt??-9)<(q.lead||.16)+.1;w=A.hold?(I0.skill?.name==='Dash'?TURN.Dash:back?BACKOFF.turn:TURN.skill):Math.max(I0.moving?TURN.walk:TURN.rest,on?SETTLE/Math.max(.05,q.lead||.16):0);A.off=wrap(turnTo(A,goal,w,dt)-A.face);}}
 if(!w){A.yv=0;if(!led?.hold)A.off=wrap(A.off+wrap(want-A.off)*(1-Math.exp(-dt*rate)));}I.turn=w;
 // 자리: 화면 배율이 바뀌어도 튀지 않게 움직인 만큼만 모델 단위로 쌓는다
 A.X+=(g.position.x-A.x)/k;A.Z+=(g.position.z-A.z)/k;A.x=g.position.x;A.z=g.position.z;
 I.x=A.X;I.z=A.Z;I.y=g.position.y/k;I.yaw=led?led.yaw:A.face+A.off;A.body=led&&!led.hold?A.face+A.off:I.yaw;I.moving=I0.moving;I.stride=I0.stride;I.calm=I0.calm;eyes(A,p,s,I,now);I.guard=I0.guard;I.dead=I0.dead;I.attack=I0.attack;I.skill=I0.skill;I.cast=I0.cast;
 if(I0.hurt&&I0.hurt.id>n0){const h=I0.hurt,c=Math.cos(I.yaw),q=Math.sin(I.yaw);I.hurt=h.wx===null?{id:h.id,dx:0,dz:-1,k:h.k}:{id:h.id,dx:c*h.wx-q*h.wz,dz:q*h.wx+c*h.wz,k:h.k};}
 if(I0.fend&&I0.fend.id>n0){const h=I0.fend,c=Math.cos(I.yaw),q=Math.sin(I.yaw);I.fend=h.wx===null?{id:h.id,kind:h.kind,dx:0,dz:-1,k:h.k}:{id:h.id,kind:h.kind,dx:c*h.wx-q*h.wz,dz:q*h.wx+c*h.wz,k:h.k};}
 A.look.update(dt,I);stats.frames++;}
// 어깨 빛(공용 3D 영웅)은 예전 자세의 머리와 '그 장면 처음의 몸 방향'에 맞춰 적혀 있다 → 새 머리 자리로 옮기고, 그 뒤 몸이 더 돈 만큼 되돌려 늘 화면 왼쪽 어깨 옆에서 카메라를 보게 한다.
//  되돌리지 않으면 빛이 몸에 붙어 돌아 때릴 때 얼굴 앞을 지나가고 옆으로 선 실처럼 보였다(R2061).
function moveSpirit(A,before){let s=A.spirit;if(!s||s.parent!==A.g)s=A.spirit=A.g.children.find(o=>o.name==='hero-spirit-light-batch')||null;const pos=s?.geometry?.attributes?.position,v=pos?.version;if(!s||!A.head)return;const y=q=>clamp(q,1.02,1.75);
 if(before){if(v!==A.ver){A.ver=v;A.head.getWorldPosition(A.legacy);A.g.worldToLocal(A.legacy);}return;}
 A.head.getWorldPosition(A.v);A.g.worldToLocal(A.v);const l=A.legacy,a=quadTurn(pos?.array,host()?.camera?.matrixWorld?.elements,A.g.rotation.y),c=Math.cos(a),n=Math.sin(a);
 s.rotation.set(0,a,0);s.position.set(A.v.x-(l.x*c+l.z*n),y(A.v.y)-y(l.y),A.v.z-(l.z*c-l.x*n));const r=host();if(A.look.cfg.gun)clearGun(A,s,pos?.array,r?.camera?.matrixWorld?.elements);if(r)LOOK().soul?.(r.T,s,clock(),r.camera);/* 납작한 점 대신 일렁이는 혼불(R1614) */}
// 총을 세워 안고 위로 달리면 총구가 화면 왼쪽 어깨 위로 나와 혼불 한가운데를 지난다 → 총구가 불꽃 높이에 있는 동안만 불꽃이 총구 바깥으로 비켜선다. 걸음마다 총이 오르내려도 따라 떨지 않게 빨리 물러나고 천천히 돌아온다(R2919)
const ASIDE=Object.freeze({gap:.18/* 총구에서 불꽃 가운데까지 m */,max:.34,near:.18,far:.30/* 총구와 불꽃의 높이 차이가 이보다 크면 비키지 않음 */,out:9,back:1.4,hold:.25/* 달리는 동안에는 거의 그 자리에 머문다 */});
function clearGun(A,s,p,e){const now=clock(),dt=clamp(now-(A.asideAt??now),0,.1);A.asideAt=now;if(!p||!e)return;const m=A.g.matrixWorld,k=A.g.scale.y||1,W=A.look.bones[A.look.rig.ix.Weapon];s.updateMatrix();const a=A.v.fromArray(A.look.cfg.gun.muzzle).applyMatrix4(W.matrixWorld),X=a.x*e[0]+a.y*e[1]+a.z*e[2],Y=a.x*e[4]+a.y*e[5]+a.z*e[6];a.set((p[0]+p[6])/2,(p[1]+p[7])/2,(p[2]+p[8])/2).applyMatrix4(s.matrix).applyMatrix4(m);
 const dx=(a.x*e[0]+a.y*e[1]+a.z*e[2]-X)/k,dy=Math.abs(a.x*e[4]+a.y*e[5]+a.z*e[6]-Y)/k,u=clamp((ASIDE.far-dy)/(ASIDE.far-ASIDE.near),0,1),want=clamp(dx+ASIDE.gap,0,ASIDE.max)*u*u*(3-2*u),was=A.aside||0;A.aside=was+(want-was)*(1-Math.exp(-dt*(want>was?ASIDE.out:want>0?ASIDE.hold:ASIDE.back)));if(!fin(A.aside))A.aside=0;
 const c=Math.cos(A.g.rotation.y),n=Math.sin(A.g.rotation.y);s.position.x-=A.aside*(e[0]*c-e[2]*n);s.position.y-=A.aside*e[1];s.position.z-=A.aside*(e[2]*c+e[0]*n);}
// 네모가 적힌 뒤 몸이 돈 만큼(되돌릴 각). 적힐 때의 몸 방향은 남아 있지 않아 네모에서 되읽는다: 네모의 앞(두 변의 외적)은 그때 몸에서 본 카메라 쪽이다
function quadTurn(p,cam,yaw){if(!p||!cam||Math.hypot(cam[8],cam[10])<1e-3)return 0;const ax=p[3]-p[0],ay=p[4]-p[1],az=p[5]-p[2],bx=p[9]-p[0],by=p[10]-p[1],bz=p[11]-p[2],x=ay*bz-az*by,z=ax*by-ay*bx;if(!(x*x+z*z>1e-12))return 0;
 const a=wrap(Math.atan2(cam[8],cam[10])-Math.atan2(x,z)-yaw);return fin(a)?a:0;}
const leave=A=>{A.look.trail.mesh.visible=false;A.look.shade.mesh.visible=false;};
function step(scene){let g=null;for(const o of scene.children)if(o.visible&&/^r1305-[a-z]+-3d-shared$/.test(o.name||'')){g=o;break;}
 if(shown&&(!g||shown.g!==g)){leave(shown);shown=null;}if(!g||!own(g))return;
 let A=actors.get(g);const r=host(),p=P();if(!r||!p)return;
 if(!A){const id=idOf(g);A=mount(r.T,g,id)||{dead:true};actors.set(g,A);}if(A.dead)return;
 try{shown=A;const pel=A.look.bones[A.look.rig.ix.Pelvis],L=A.look.rig.LQ,j=A.look.rig.ix.Pelvis*4;moveSpirit(A,true);const t0=A.t,i0=stats.frames;advance(A,p,r);
  const yaw=A.I.yaw;if(stats.frames===i0&&t0===A.t&&(pel.quaternion.x!==L[j]||pel.quaternion.y!==L[j+1]||pel.quaternion.z!==L[j+2]))A.look.apply();/* 공용 3D 영웅의 믹서가 같은 장면에서 다시 덮었을 때 */
  if(!A.led)g.rotation.y=A.set=yaw;else{/* 돌려주기가 끝난 장면에는 내가 넘긴 값이 몸 방향으로 남는다 → 그것을 얼굴 방향으로 잘못 읽지 않게 적어 둔다 */const to=wrap(A.face+A.off);A.set=A.led.hold?NaN:to;if(!A.led.hold)G(()=>window.__STORYWORLD_GUNNER_ARMS_R561__.handover(to));}g.updateMatrixWorld(true);moveSpirit(A,false);A.spirit?.updateMatrixWorld(true);
  const tm=A.look.trail.mesh,k=g.scale.y||1;if(tm.parent!==scene)scene.add(tm);tm.layers.mask=1<<LAYER;tm.scale.setScalar(k);tm.position.set(g.position.x-A.I.x*k,g.position.y-A.I.y*k,g.position.z-A.I.z*k);tm.updateMatrixWorld(true);
  const fm=A.look.shade.mesh;if(fm.parent!==scene)scene.add(fm);fm.visible=true;fm.layers.mask=1<<LAYER;fm.scale.setScalar(k);fm.position.set(g.position.x,g.position.y+SHADE_Y,g.position.z);fm.updateMatrixWorld(true);
  const q=r.projection,px=k*BODY_H*q.tile*q.zoom*Math.sqrt(1.5);A.look.screen(q.width,q.height,clamp(px/200,.80,1.6)/* 작은 화면에서도 먹선이 한 픽셀은 되게 */);A.look.fade(A.look.sources[0].opacity);/* 공용 3D 영웅이 제 재질에 적은 투명도를 따른다 */A.look.uniforms.uTone.value.w=g.position.y;A.bad=0;}
 catch(e){fail(e);if(++A.bad>=5){A.dead=true;leave(A);}}}
// 그 영웅의 새 몸이 지금 화면에 있는가(공격 내딛기 덧댐이 물러날 때 씀)
const ownHero=id=>!!shown&&!shown.dead&&shown.id===id&&shown.g.visible;
// 활 영웅의 시위 가운데와 발 자리(세계 좌표): 화살 꼬리가 여기서 나간다(활 순환 R1364 가 화면 자리로 바꿔 쓴다)
const nock=()=>{const A=shown,i=A&&A.look.rig.ix.Nock,r=host();if(!r||i===undefined||!ownHero(A.id))return null;const T=r.T,a=new T.Vector3().setFromMatrixPosition(A.look.bones[i].matrixWorld),o=A.model.getWorldPosition(new T.Vector3());return{T,anchor:a.toArray(),origin:o.toArray()};};
// 맨손 영웅의 손끝 빛: 새 몸이 서서 제 빛을 그리고 있으면 참(예전 2D 구슬 빛은 물러난다). 지금 긋는 손끝이 발밑에서 화면으로 얼마나 떨어져 있는가(픽셀) → 탄이 그 손에서 나가 보이게 한다
const handLight=()=>!!shown&&!shown.dead&&shown.g.visible&&!!shown.look.trail.light;
const castHand=()=>{const A=handLight()?shown:null,q=host()?.projection,p=P();if(!A||!q||!p)return null;const s=A.look.rig.state,m=A.look.rig.motion,v=A.v.fromArray(A.look.trail.at(s.kind==='attack'&&m.hands?.[s.stroke]||'R')).applyMatrix4(A.look.trail.mesh.matrixWorld),a=q.worldToScreen(v.x,v.z,v.y),o=q.worldToScreen(p.x,p.y);return fin(a.x+a.y+o.x+o.y)?{x:a.x-o.x,y:a.y-o.y}:null;};

// 창을 든 영웅의 창끝: 이번 장면에 그려질 자리가 발밑에서 화면으로 얼마나 떨어져 있는가(픽셀). 창끝 기운(R425)이 숨어 있는 2D 그림의 창끝에 붙어, 새 몸의 얼굴·등 앞에 별처럼 떠 있었다(R1614)
//  2D 그림은 뼈가 움직이기 전에 적히므로 동작이 한 장면 나아간 만큼 미리 옮긴다
//  화면이 느리면(한 장면이 .03초 넘게) 이번 장면에 새로 시작될 획·기술, 달리기 시작과 멈춤, 빠른 돌기로 창이 멀리 뛴다. 그것은 미리 읽을 수 없으니 그 한 장면만 빛을 끈다(clear 0).
const leap=(A,p,dt)=>{if(!(dt>.03))return false;if(Math.abs(A.yv||0)*dt>.35)return true;const M={...A.M,attack:A.M.attack&&{...A.M.attack}}/* 엿보기만: 기억은 그대로 둔다 */,I=sense(M,snapshot(p,A.id,clock(),A.look.rig.motion)),n=A.M.n;return !!(I.moving!==A.I.moving||I.skill&&I.skill.id>n||I.attack&&I.attack.id>n);};
// 이번 장면에 막 맞혀서 곧 멈칫할 시간(몸은 이 뒤에 안다). 멈칫 중이거나 헛쳤으면 0
const landing=(A,p)=>{const a=A.M.attack;if(!a||a.hit)return 0;const s=snapshot(p,A.id,clock(),A.look.rig.motion),w=s.swing;return w&&a.at===w.at&&fin(w.hitAt)&&(s.contact??!!w.target)?HOLD:0;};
const spearTip=()=>{try{const A=shown,p=P(),r=A&&A.look.cfg.reach,R=A&&A.look.rig;if(!r||!p||p.hero!==A.id||!ownHero(A.id))return null;const dt=clamp(clock()-A.t,0,.1)/* 몸이 한 장면에 나아가는 가장 긴 시간과 같게(advance) */,yaw=A.I.yaw,w=landing(A,p),a=offset(A,R.forecast(dt,R.ix.Weapon,[0,r[1]-.05,0],w),yaw),h=a&&offset(A,R.forecast(dt,R.ix.Head,[0,.09,0],w),yaw),H=a&&Math.abs(offset(A,[0,1.5,0],0).y);if(!h)return null;
 const u=clamp((Math.hypot(a.x-h.x,a.y-h.y)/H-.14)/.2,0,1);return{x:a.x,y:a.y,clear:leap(A,p,dt)?0:u*u*(3-2*u)};}catch(e){fail(e);return null;}};

// 총을 든 영웅의 총구: 발밑에서 화면으로 얼마나 떨어져 있는가(픽셀). 새 몸이 서 있을 때만 값이 있다(없으면 예전 2D 총구표를 쓴다)
//  gunMuzzle = 방금 쏜 탄이 나갈 자리. 탄은 뼈가 움직이기 전에 나므로 그 획이 쏘는 순간의 자세를 미리 읽는다. echo = 세 발째·여섯 발째에 게임이 조금 뒤에 한 발 더 내는 탄
//  gunTip = 이번 장면에 그려질 총구와 총열이 화면에서 향한 각. 총구 섬광이 반동을 따라가는 데 쓴다
const armedActor=()=>{const A=shown,p=P();return A&&A.look.cfg.gun&&p&&ownHero(A.id)&&p.hp>0&&p.hero===A.id?A:null;};
function offset(A,l,yaw){const q=host()?.projection,p=P(),k=A.g.scale.y||1,h=+p.renderHeight||0,c=Math.cos(yaw),s=Math.sin(yaw);if(!q)return null;const a=q.worldToScreen(p.x+(c*l[0]+s*l[2])*k,p.y+(c*l[2]-s*l[0])*k,h+l[1]*k),o=q.worldToScreen(p.x,p.y,h);return fin(a.x+a.y+o.x+o.y)?{x:a.x-o.x,y:a.y-o.y}:null;}
function gunMuzzle(tg,echo){try{const A=armedActor(),p=P();if(!A||!tg||!fin(tg.x+tg.y)||p.moving)return null;const rig=A.look.rig,m=rig.motion;
  if(echo&&rig.state.kind==='skill')return offset(A,rig.forecast(clamp(clock()-A.t,0,.1),rig.ix.Weapon,A.look.cfg.gun.muzzle),A.I.yaw);/* 메아리가 나기 전에 기술이 시작됐으면 이번 장면에 그려질 총구 */
  if(steering()?.hold)return null;const dx=tg.x-p.x,dy=tg.y-p.y;if(!(Math.hypot(dx,dy)>.05))return null;
  const k=echo&&rig.state.kind==='attack'?rig.state.stroke:rig.pick(gunShot(p,A.id).k??0)/* 몸놀림이 이번 장면에 고를 그 획 */,t=k*m.stroke+m.hit+(echo?m.echo?.[k]||0:0),o=offset(A,rig.peek('chain',t,rig.ix.Weapon,A.look.cfg.gun.muzzle),Math.atan2(dx,dy));if(o)A.shot={x:tg.x,y:tg.y,at:clock(),t};return o;}catch(e){fail(e);return null;}}
function gunTip(){try{const A=armedActor(),p=P();if(!A)return null;const rig=A.look.rig,m=rig.motion,s=rig.state,g=A.look.cfg.gun,W=rig.ix.Weapon,wait=Math.max(0,clock()-A.t),fired=A.shot&&A.shot.at>A.t-1e-9;let a,b,yaw=A.I.yaw;
  if(fired){const t=A.shot.t;a=rig.peek('chain',t,W,g.muzzle);b=rig.peek('chain',t,W,g.back);yaw=Math.atan2(A.shot.x-p.x,A.shot.y-p.y);}
  else if(s.kind==='attack'&&!s.layered){const t=s.stroke*m.stroke+Math.min(m.stroke-1e-4,rig.shotAhead(wait,landing(A,p)));a=rig.peek('chain',t,W,g.muzzle);b=rig.peek('chain',t,W,g.back);if(A.shot)yaw=Math.atan2(A.shot.x-p.x,A.shot.y-p.y);}
  else return null;const o=offset(A,a,yaw),q=offset(A,b,yaw);return o&&q?{x:o.x,y:o.y,a:Math.atan2(o.y-q.y,o.x-q.x)}:null;}catch(e){fail(e);return null;}}

// 기술(Q 광선·W·E)의 총구: 이번 장면에 그려질 자리를 몸 기준(앞 +Z, 세계 크기)으로. 2D 그림은 뼈가 움직이기 전에 적히므로 동작이 한 장면 나아간 만큼 미리 옮긴다. 처음 켜지는 장면부터 값이 있다(총구 조준 R1350 이 씀)
function muzzleNow(){try{const A=armedActor();if(!A)return null;const k=A.g.scale.y||1,R=A.look.rig,G=A.look.cfg.gun,t=clamp(clock()-A.t,0,.1),w=landing(A,P()),at=l=>{const m=R.forecast(t,R.ix.Weapon,l,w);return fin(m[0]+m[1]+m[2])?{x:m[0]*k,y:m[1]*k,z:m[2]*k}:null;},m=at(G.muzzle);if(m)m.back=at(G.back);/* 총열의 뒤 끝: 화면에서 총열이 향한 각을 잴 때 */return m;}catch(e){fail(e);return null;}}

// 목덜미가 발밑에서 화면으로 얼마나 떨어져 있는가(픽셀). EGO 등 뒤 광륜(R1048)이 여기에 붙는다
const nape=()=>{const A=shown,q=host()?.projection;if(!A||!q||!ownHero(A.id))return null;const e=A.look.bones[A.look.rig.ix.Neck]?.matrixWorld.elements,g=A.g.position;if(!e)return null;const a=q.worldToScreen(e[12],e[14],e[13]),o=q.worldToScreen(g.x,g.z,g.y);return fin(a.x+a.y+o.x+o.y)?{x:a.x-o.x,y:a.y-o.y}:null;};

// 그리기 명령에서 내 발밑 손보기: 공용 3D 영웅(R1302)이 감싼 바깥에 한 번만 서고, 밑 함수의 표식은 그대로 옮긴다(서로 다시 감싸며 쌓이지 않게)
const wrapped=new WeakSet();
function wrapCommands(r){const c=r&&r.commands;if(!c||typeof c.render!=='function'||!c.render.__r1304||wrapped.has(c))return;const base=c.render,w=function(list){try{if(shown&&!shown.dead&&shown.g.visible&&Array.isArray(list)){const p=P(),q=r.projection,at=q.worldToScreen(p.x,p.y),out=clearFeet(list,p,{x:at.x,y:at.y,unit:q.tile*q.zoom});stats.cleared+=list.length-out.length;for(let i=0;i<out.length;i++)list[i]=out[i];list.length=out.length;}}catch(e){fail(e);}return base.apply(this,arguments);};
 Object.assign(w,base);w.__r1600=true;wrapped.add(c);c.render=w;}

if(on)try{wrapFetch();wrapApi();}catch(e){fail(e);}
let hooked=null;
if(on)(function tick(){try{const r=host();if(r&&r.scene!==hooked){const scene=r.scene,prev=scene.onBeforeRender;
  scene.onBeforeRender=function(...a){try{prev?.apply(this,a);}finally{try{step(scene);}catch(e){fail(e);}}};hooked=scene;}if(r)wrapCommands(r);}catch(e){fail(e);}requestAnimationFrame(tick);})();
window.__STORYWORLD_HERO_R1600__=Object.freeze({revision:REV,on:()=>on,heroes:()=>Object.keys(MODELS),set:v=>{G(()=>localStorage.setItem(KEY,v?'on':'off'));return !!v;},own,ownHero,nock,handLight,castHand,gunMuzzle,gunTip,muzzleNow,spearTip,nape,motion:id=>files[id]?.phase==='new'?files[id].motion:null,actor:()=>shown,
 alive:Object.freeze({on:()=>lively,set:v=>{lively=!!v;G(()=>localStorage.setItem(LIVE_KEY,v?'on':'off'));return lively;}}),
 pure:Object.freeze({route:servedUrl,memory,sense,bowSwing,gunShot,servedApi,clearFeet,HOLD,turnTo,SETTLE,TURN,gaze,wounded,fendOf:()=>fendAt}),
 inspect:()=>({revision:REV,on,hooked:!!hooked,files:Object.fromEntries(Object.entries(files).map(([k,v])=>[k,v.phase])),actor:shown?{id:shown.id,...shown.look.rig.state,yaw:+shown.I.yaw.toFixed(3),off:+shown.off.toFixed(3),speed:+shown.look.rig.root.speed.toFixed(2),half:half()}:null,...stats,events:{...stats.events},lastError})});
})();
