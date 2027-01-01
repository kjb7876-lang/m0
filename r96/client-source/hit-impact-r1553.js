// R1553 맞은 적의 반응 · R1554 공격 내딛기와 영웅 발밑 그림자 · R1555 영화 모드 당겨 보기
//  (사용자 2026-12-22 13:26Z 참고 글: 히트스톱 .04초, 흰 번쩍임 .08초 + 좌우 3~5px 떨림, 센 타격·보스 기술 화면 흔들림 .1~.15초,
//   공격 때 10~15px 전진, 발밑 그림자, 영화 모드 10~15% 줌인)
//  R1553 — hitEnemy 로 실제 피해가 들어간 적에게만:
//   ① 멈칫: 일반 몹은 .04초 그 자리에 묶였다가 ② 밀림: .1초 동안 영웅 반대쪽으로 최대 .22칸(벽은 엔진 moveActor 가 막고, 사거리 끝에서는 밀지 않아 연타가 끊기지 않는다). R113 넉백은 .13칸뿐이라 안 보였다.
//      공격 중인 적은 밀지 않는다(R1053 슈퍼아머). 보스·중간보스·구조물·페르소나는 자리를 옮기지 않고 그림만 반응한다.
//      게임 전체는 멈추지 않는다: 영웅 쪽 멈춤은 R1406 의 50ms 칼 멈춤이 맡고, 공격 간격·협동·영화 모드 음성 맞춤이 어긋나지 않게 한다.
//   ③ 떨림: .12초 동안 좌우 4px(보스·중간보스 5px)로 줄어들며 떨고, 보스는 맞은 쪽으로 살짝 밀렸다 돌아온다. 그림만, 판정 자리는 그대로.
//   ④ 흰 번쩍임: 엔진의 번쩍임(밝기 1.7배)은 어두운 몹에서 잘 안 보인다 → 처음 .08초만 몸 그림을 흰색 쪽으로 섞는다.
//      광과민 제한(R1267, 같은 몹 .4초에 한 번)과 설정 '화면 번쩍임 세기'(R1421)를 따른다.
//   ⑤ 화면 흔들림: 스킬 적중·보스 처치·영웅이 크게 맞을 때 .13초, 3~6px. 설정 '화면 반동 세기'·동작 줄이기를 따르고 .3초에 한 번만.
//  R1554 — ⑥ 근접 3D 영웅은 휘두르는 동안 적 쪽으로 12px 내디뎠다 돌아온다(그리는 동안만, 벽·적 몸에는 파고들지 않음). ⑦ 영웅 발밑 그림자를 넓고 부드럽게 한 겹 더.
//   ⑧ 몹 접지 그림자(사용자 2026-12-22 13:58Z 결정 '작고 옅은 접지 그림자만'): R206 의 좁은 발밑 점 둘레에 옅은 테를 두 겹 더해 부드럽게 넓힌다.
//      예전의 큰 타원은 되살리지 않는다(발밑 점의 1.6배까지). 떠다니는 몹·쓰러진 몹은 R206 규칙대로 없음.
//  R1555 — ⑨ 영화 모드에서 1.1배 당겨 그린다. 영웅·보스가 화면 밖으로 나가게 되면 그만큼 덜 당긴다.
//  R1559(사용자 2026-12-22 14:26Z) — ⑩ 멈칫을 세기로 나눈다: 보통 .04초, 강한 타격(스킬·궁극기·평소의 2.2배 넘는 한 방)과 보스·중간보스 .07초. 멈칫 동안 맞은 적의 동작 그림도 그 순간에 멈춘다
//   (그리는 동안만 시각을 맞은 순간으로 돌림, 게임 시간·판정·다른 몹은 그대로). 강한 타격은 .3칸 밀린다. 큰 몹(키·너비)과 보스는 번쩍임 .24·.05초. 번쩍임은 흰색으로 덮지 않고 밝은 곳을 더 밝히는 쪽이 커서 먹선이 남는다(1505·1508 심사 지적).
//   화면 흔들림은 hit-juice-r1560.js 가 있으면 그쪽(누적식)이 맡는다.
//  끄기: localStorage['storyworld.r1553.impact']='{"on":false}' (부분: stop·push·shake·white·camera·lunge·ground·mob·zoom). 점검: window.__STORYWORLD_HIT_IMPACT_R1553__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HIT_IMPACT_R1553__)return;
const REV='R1553-hit-impact-1',KEY='storyworld.r1553.impact';
const RULE=Object.freeze({stop:.04,stopHeavy:.07,push:.22,pushHeavy:.3,crit:2.2,whiteBig:.24,whiteBigT:.05,pushTime:.1,gap:.18,shake:.12,shakePx:4,majorPx:5,recoilPx:4,white:.08,whiteMix:.42,cam:.13,camGap:.3,lungePx:12,zoom:1.1});
const DEF=Object.freeze({on:true,stop:true,push:true,shake:true,white:true,camera:true,lunge:true,ground:true,mob:true,zoom:true});
let prefs={...DEF};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');for(const k in DEF)if(typeof s?.[k]==='boolean')prefs[k]=s[k];}catch(_){}
const stats={hits:0,held:0,frozen:0,pushes:0,shakes:0,whites:0,cams:0,lunges:0,shadows:0,rims:0,zooms:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const now=()=>G(()=>fin(time)?time:0,0),on=k=>prefs.on&&prefs[k];
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';};
const reduced=()=>G(()=>!!settings.reducedMotion,false);
const level=k=>{const v=G(()=>window.__STORYWORLD_FEEL_R1421__[k](),1);return fin(v)?clamp(v,0,k==='shake'?3:1)/* 1을 넘는 흔들림은 R4310 조절판에서만 */:1;};
// ── 순수 계산 ──
const shakeAt=(age,px)=>age>=0&&age<RULE.shake?px*Math.cos(age/RULE.shake*Math.PI*5)*(1-age/RULE.shake):0;
const recoilAt=age=>age>=0&&age<.16?RULE.recoilPx*Math.sin(Math.PI*Math.pow(age/.16,.5)):0;
const pushAt=(age,stop=RULE.stop,push=RULE.push)=>{const u=clamp((age-stop)/RULE.pushTime,0,1);return push*(1-(1-u)*(1-u));};// 멈칫이 끝난 뒤 빠르게 밀리고 느려짐(지금까지 간 거리)
const whiteAt=(age,big=false)=>{const T=big?RULE.whiteBigT:RULE.white;return age>=0&&age<T?(big?RULE.whiteBig:RULE.whiteMix)*(1-.5*age/T):0;};
const flashMix=(v,big=false)=>[1+v,(big?.1:.36)*v];// [곱하기, 더하기]: 어두운 먹선은 거의 그대로, 밝은 면이 하얗게 뜬다
// 내딛기(px): 살짝 뒤로 → 닿는 순간 끝까지 → 잠깐 멈춤 → 제자리
function lungeAt(age,lead){if(!(age>=0)||!(lead>0))return 0;const L=RULE.lungePx,a=lead*.45;if(age<a)return -3*sm(age/a);if(age<lead)return -3+(L+3)*sm((age-a)/(lead-a));if(age<lead+.05)return L;return L*(1-sm((age-lead-.05)/.16));}
const camAt=(age,amp)=>age>=0&&age<RULE.cam?[amp*Math.cos(age*95)*(1-age/RULE.cam),amp*.6*Math.sin(age*120)*(1-age/RULE.cam)]:[0,0];
// ── 대상 나누기 ──
const structure=e=>!!(e.r170Tower||e.r446Pillar||e.r251Circle||e.towerR193||e.r193Tower||e.prop||e.object||e.terrainWall);
const major=e=>!!(e.boss||e.midboss||e.miniBoss);
const attacking=e=>G(()=>window.__STORYWORLD_ENEMY_RULES_R1053__.attacking(e),!!e.attack);
const movable=e=>!major(e)&&!structure(e)&&!e.persona;
const S=new WeakMap(),live=new Set();
let cam={at:-9,amp:0};
function shakeCamera(amp){const t=now();if(!on('camera')||reduced()||!solo()||t>=cam.at&&t-cam.at<RULE.camGap)return;cam={at:t,amp};stats.cams++;}
const JUICE=()=>window.__STORYWORLD_HIT_JUICE_R1560__;
const large=e=>major(e)||(+e.combatProfile?.spriteRect?.height||1)*(+e.defScale||1)>1.35||G(()=>window.__STORYWORLD_HIT_CENTER_R259__.centreOf(e).w>actorHeight()*1.15,false);// 옆으로 긴 네 발 몹도 큰 몹
// R1671: 부마다 멈칫·밀림의 결이 조금 다르다(.85~1.15). 값이 없으면 1 = 예전 그대로
const FEEL=k=>{const v=G(()=>window.__STORYWORLD_STORY_TONE_R1671__.hit()[k],1);return fin(v)?clamp(v,.85,1.15):1;};
// R1788: 배치 영웅(R720)의 탄은 몸 밖, 조종 영웅 차례에 맞는다 → 조각·먹 튐은 쏜 영웅에게서 멀어지는 쪽으로 튄다(밀림은 예전 그대로 조종 영웅 기준)
function allyAim(e){const who=window.__STORYWORLD_ACTING_ALLY_R720__;if(!who||player.r720Ally)return null;const D=window.__STORYWORLD_HERO_DEFENSE_R720__,b=G(()=>D.bodies().find(v=>D.heroOf(v)===who),null);if(!b)return null;const x=e.x-b.x,y=e.y-b.y,d=Math.hypot(x,y);return d>1e-6&&Number.isFinite(d)?[x/d,y/d]:null;}
// 시작과 해제 시각이 모두 일치하는 획만 멈춘다. 이전 방의 명중은 남기지 않는다.
// 탄을 쏘는 영웅은 놓는 순간에 아직 아무도 맞지 않았다 → null(모름)을 돌려 예전처럼 겨눈 적이 있으면 멈칫하게 둔다.
const contacts=new WeakMap();
const melee=()=>G(()=>{const h=HEROES[player.hero];return !!(h.melee||h.type==='blade'||h.type==='heavy');},true);
function landed(w){
 if(!installed||!prefs.on||!solo()||!w||typeof room!=='object'||!room)return null;
 const c=contacts.get(room);
 return !!c&&c.at===w.at&&c.hitAt===w.hitAt&&c.hero===w.hero||(melee()?false:null);
}
let usual=0;// 영웅의 평소 한 방(느리게 따라가는 평균)
function onHit(e,killed,source,dealt){const t=now(),p=player;stats.hits++;
 const own=!source||!source.r1157Summon&&source.friendly!==false,crit=own&&usual>0&&dealt>=usual*RULE.crit,basic=G(()=>window.__STORYWORLD_HIT_SYNC_R1552__.releasing(),false),heavy=own&&(!basic&&(p.skillAnim>0||p.ultimateAnim>0)||crit)||killed&&!!e.boss;
 if(basic&&own&&dealt>0&&room){
  const w=window.__STORYWORLD_HIT_SYNC_R1552__.swing?.();
  if(w)contacts.set(room,{hero:w.hero,at:w.at,hitAt:t});
 }
 if(own&&dealt>0)usual=usual>0?usual+(Math.min(dealt,usual*3)-usual)*.12:dealt;
 let dx=e.x-p.x,dy=e.y-p.y;const d=Math.hypot(dx,dy),aim=d>1e-6&&Number.isFinite(d);if(aim){dx/=d;dy/=d;}
 if(own)CLUTCH()?.hit?.(heavy,killed&&!!e.boss);const J=JUICE();if(J){const v=allyAim(e)||(aim?[dx,dy]:null);if(v)J.onHit(e,{heavy,killed,own,dx:v[0],dy:v[1]});}
 if(!J?.camera()){if(own&&(p.skillAnim>0||p.ultimateAnim>0))shakeCamera(4);else if(killed&&e.boss)shakeCamera(6);}
 if(killed){live.delete(e);return;}
 const s=S.get(e);if(s&&t>=s.at&&t-s.at<RULE.gap&&(s.heavy||!heavy))return;
 if(!aim)return;
 // 연타로 영웅 사거리 밖까지 밀려 때리던 적을 놓치지 않게: 사거리 끝 1칸 앞부터 밀림이 줄어 .4칸 앞에서 0
 const reach=G(()=>+HEROES[p.hero].range,3.15)||3.15,power=clamp((reach-Math.min(.4,reach*.127)-d)/Math.min(.6,reach*.19),0,1)*(window.__STORYWORLD_POISE_R4231__?.push(e)??1);/* R1815: 사거리가 짧은 칼 영웅은 같은 비율로 */
 S.set(e,{at:t,dx,dy,power,x:e.x,y:e.y,gone:0,room,heavy,stop:clamp((heavy||major(e)?RULE.stopHeavy:RULE.stop)*FEEL('stop'),.04,.08),push:(heavy?RULE.pushHeavy:RULE.push)*FEEL('push')*(window.__STORYWORLD_FEEL_TUNER_R4310__?.k('push')??1),move:movable(e)&&!attacking(e),white:e.flash>0});live.add(e);}
// 틱 뒤: 멈칫(자리 묶기) → 밀림
function step(){const t=now();for(const e of [...live]){const s=S.get(e),age=s?t-s.at:9;if(!s||s.room!==room||!(e.hp>0)||age<0||age>s.stop+RULE.pushTime+.03){live.delete(e);continue;}
  if(!s.move||attacking(e))continue;
  if(age<s.stop-1e-6){if(on('stop')&&(e.x!==s.x||e.y!==s.y)&&Math.hypot(e.x-s.x,e.y-s.y)<.3){e.x=s.x;e.y=s.y;stats.held++;}continue;}
  if(!on('push')||typeof moveActor!=='function')continue;const want=pushAt(age,s.stop,s.push)*s.power,go=want-s.gone;if(go>1e-5){moveActor(e,s.dx*go,s.dy*go,Math.max(.14,+e.combatProfile?.bodyBlock?.r||+e.radius||.3));if(!s.gone)stats.pushes++;s.gone=want;}}}
// 화면 px → 땅 좌표 차이
function ground(px,py){const k=TILE*Math.max(.05,zoom),a=px/k,b=py/(k*.5);return [(a+b)/2,(b-a)/2];}
function screenDir(dx,dy){const x=dx-dy,y=(dx+dy)*.5,n=Math.hypot(x,y)||1;return [x/n,y/n];}
// 엔진 R7 은 맞은 몸에 brightness(1.38→1) 을 따로 건다. 멈칫 동안 시각이 멈춰 1.38 이 그대로 남고 내 번쩍임과 겹쳐 보스가 회백색으로 떴다(4차 심사)
// → 이 몹을 그리는 동안만 R7 밝기를 뺀다. 엔진 flash 도 0 이면 null(원래 색 처리), 아니면 1.7 배 번쩍임으로 떨어지지 않게 중립값.
let calm=null;const CALM=new WeakSet();
function hookR7(){const R=G(()=>window.__STORYWORLD_COMBAT_R7__,null);if(typeof R?.filterFor!=='function'||CALM.has(R))return;
 try{const n=Object.freeze({...R,filterFor(a){if(a&&a===calm)return a.flash>0?(G(()=>layer,'')==='DREAM'?'saturate(.8)':'none'):null;return R.filterFor(a);}});window.__STORYWORLD_COMBAT_R7__=n;CALM.add(n);}catch(e){fail(e);}}
// 보스·큰 몹은 몸을 밝히지 않는 대신, 같은 그림을 몸 '뒤'에 2~3px 어긋나게 깔아 때린 쪽 가장자리만 빛나게 한다(5차 심사: 정점이 너무 조용함)
const RIM=Object.freeze({T:.07,alpha:.5,at:[[-2.4,-1],[-.6,-2.4]],mul:.25,add:.62}),RIMKEY=/:r1553rim\d/;
function edgeLight(e,s,age,cm,st0){if(!large(e)||reduced()||!(age<RIM.T))return;const g=level('flash');if(!(g>0))return;let c=null,bh=0;
 for(let i=st0;i<cm.length;i++){const q=cm[i];if(q?.kind!=='image'||q.owner?.kind!=='enemy'||q.owner.groundAligned===true||q.r760Ghost||q.r620Ghost||!Array.isArray(q.points)||q.points.length<4)continue;const h=Math.abs(q.points[2][1]-q.points[0][1]);if(h>bh){bh=h;c=q;}}
 if(!c)return;const v=screenDir(s.dx,s.dy),side=v[0]<0?-1:1,a=RIM.alpha*Math.min(1,g)*(1-.6*age/RIM.T)*(c.style?.globalAlpha??1);
 cm.splice(cm.indexOf(c),0,...RIM.at.map(([x,y],i)=>({...c,style:{...(c.style||{}),globalAlpha:a},points:c.points.map(p=>Array.isArray(p)?[p[0]+x*side,p[1]+y,...p.slice(2)]:p),key:String(c.key??'enemy:'+e.id)+':r1553rim'+i})));stats.rimLights=(stats.rimLights||0)+1;}
// 새 그림으로 바꾸는 R974(→R1377)가 나를 감싸고 있으면 여기서 깔지 않는다: 복사본이 몸 앞에 있으면 R1377 이 몸 대신 복사본을 새 그림으로 바꿔, 맞는 순간 몸이 옛 그림으로 돌아갔다(7차).
// R974 가 다 바꾼 뒤 edge() 를 불러 완성된 몸을 복사한다.
const outer=()=>!!G(()=>window.__STORYWORLD_MOVE_DIR_R974__.nested(),false);
function edgeOf(e){const s=e&&S.get(e),age=s?now()-s.at:9;return s&&e.hp>0&&s.room===room&&age>=0&&age<RIM.T&&large(e)&&on('white')&&!structure(e)?[s,age]:null;}
function edge(e,cm,st0){const q=edgeOf(e);if(q&&Array.isArray(cm)&&st0>=0)try{edgeLight(e,q[0],q[1],cm,st0);}catch(err){fail(err);}}
// ── 몹 그리기: 떨림 ──
// R1676: 종이·흰옷처럼 옅은 몸은 엔진의 1.8배 번쩍임에 새하얗게 타므로 그리는 동안만 뺀다(맞은 기록이 없는 피해·쓰러지는 순간까지)
const PALE=e=>e?.flash>0&&G(()=>window.__STORYWORLD_BODY_READ_R1676__.pale(e),false)===true;
function wrapEnemy(plain){const base=function(e,...a){if(!PALE(e))return plain.call(this,e,...a);const v=e.flash;e.flash=0;try{return plain.call(this,e,...a);}finally{if(e.flash===0)e.flash=v;}};
 const w=function(e,...a){const s=e&&S.get(e),age=s?now()-s.at:9;
  if(!s||!(e.hp>0)||s.room!==room||!(age>=0&&age<.16)||structure(e))return base.call(this,e,...a);
  if(!on('white'))return shown.call(this,e,s,age,a);hookR7();const c0=calm,cm=G(()=>ctx.commands,null),st0=Array.isArray(cm)?cm.length:-1;calm=e;try{return lit.call(this,e,s,age,a);}finally{calm=c0;if(st0>=0&&!outer())try{edgeLight(e,s,age,cm,st0);}catch(err){fail(err);}}};
 function lit(e,s,age,a){
  if(e.flash>0&&(mine.has(String(e.id))||age>=(large(e)?RULE.whiteBigT:RULE.white)-1e-6)){const v=e.flash;e.flash=0;/* 엔진의 brightness(1.8) .12~.14초 번쩍임도 여기까지만(그리는 동안만) */try{return shown.call(this,e,s,age,a);}finally{if(e.flash===0)e.flash=v;}}
  return shown.call(this,e,s,age,a);}
 function shown(e,s,age,a){if(!on('stop')||age>=s.stop-1e-6)return jitter.call(this,e,s,age,a);
  const t=time;time=s.at;stats.frozen++;try{return jitter.call(this,e,s,age,a);}finally{if(time===s.at)time=t;}}
 function jitter(e,s,age,a){if(!on('shake')||reduced())return base.call(this,e,...a);
  const x=e.x,y=e.y,k=e.knockTimer;let nx=x,ny=y;
  try{const big=major(e),v=screenDir(s.dx,s.dy),r=big?recoilAt(age):0,o=ground(shakeAt(age,big?RULE.majorPx:RULE.shakePx)+v[0]*r,v[1]*r);if(fin(o[0])&&fin(o[1])){nx=x+o[0];ny=y+o[1];}}catch(err){fail(err);}
  e.x=nx;e.y=ny;e.knockTimer=Math.max(+k||0,.01);/* R1234 자리 고르기가 떨림을 지우지 않게 */stats.shakes++;
  try{return base.call(this,e,...a);}finally{if(e.x===nx)e.x=x;if(e.y===ny)e.y=y;if(k===undefined)delete e.knockTimer;else e.knockTimer=k;}}
 for(const k of Object.keys(plain))try{w[k]=plain[k];}catch(_){}return w;}
// ── 흰 번쩍임: 엔진 몸 재질의 색 필터(R1030 과 같은 자리)에 흰색을 섞고 그린 뒤 되돌린다 ──
const MARK={};
const CLUTCH=()=>window.__STORYWORLD_CLUTCH_R1564B__,WHITE=[1,1,.96],EMBER=[.95,.24,.1];// R1564b: 보스 준비 동작 예고빛(붉음)은 맞은 흰빛이 없을 때만
function whites(){const out=new Map();if(!on('white'))return out;const g=level('flash');if(!(g>0))return out;for(const e of G(()=>room.enemies,[])||[]){if(!(e.hp>0))continue;const s=S.get(e),v=s?.white&&e.flash>0?whiteAt(now()-s.at,large(e))*g:0;if(v>.01){out.set(String(e.id),{v,c:WHITE,big:large(e)});continue;}const b=(CLUTCH()?.glow?.(e)||0)*g;if(b>.01)out.set(String(e.id),{v:b,c:EMBER});}return out;}
const PREFIX=/^(?:enemy|r\d+:(?:mob|puppet|circle|tower)):/;// 전용 시트 몹(R161·R248·R355 등)은 이름표가 다르다
const mine=new Set();let learnAt=-9;// 이 번쩍임이 실제로 걸리는 몹(그런 몹은 엔진 brightness(1.8) 번쩍임을 처음부터 끈다)
const enemyId=(ow,key)=>{const id=String(ow?.id||'');if(id)return id.replace(PREFIX,'');const k=String(key),m=PREFIX.test(k)&&/^(.+):\d+$/.exec(k.replace(PREFIX,''));return m?m[1]:'';};
function wrapGL(r){const gl=r.renderer;if(!gl||gl.r1553Wrapped===MARK)return;const base=gl.render;
 gl.render=function(scene,camera,...a){const undo=[];
  try{const pass=camera?.layers?.mask;if(scene===r.scene&&camera===r.camera&&(pass===4||pass===8)){const W=whites(),t=now(),learn=on('white')&&(t===learnAt||!(t-learnAt<.25&&t>=learnAt));/* 같은 그림의 두 번째 단계(층 8)에서도 배운다 */if(learn)learnAt=t;if(W.size||learn||S&&live.size){const seen=new Set();
    for(const [key,row] of r.commands?.rows?.entries?.()||[]){const ow=row?.geometryState?.owner,mesh=row?.mesh,m=mesh?.material;if(ow?.kind!=='enemy'||ow.groundAligned===true||!m?.map||!(mesh.layers.mask&pass)||m.blending!==undefined&&m.blending!==1)continue;
     const id=enemyId(ow,key),w=W.get(id),v=w?.v,f=m.userData?.filter;if(!f?.m?.elements||!f.offset)continue;if(learn&&level('flash')>0){if(mine.size>400)mine.clear();mine.add(id);}const edge=RIMKEY.test(String(key));if(!v&&!edge||seen.has(f))continue;seen.add(f);
     if(edge){mesh.renderOrder=-.01;const b=r.commands.rows.get(String(key).replace(RIMKEY,''))?.mesh?.material?.opacity;if(b<.97){const op=m.opacity;m.opacity=0;undo.push(()=>{m.opacity=op;});}}/* R350·R109 이 영웅을 가린 몸을 옅게 하면 뒤의 빛이 비쳐 몸이 허옇게 떴다 */
     const me=f.m.elements.slice(),o=[f.offset.x,f.offset.y,f.offset.z];const col=edge?WHITE:w.c,[g,ad]=edge?[RIM.mul,RIM.add]:w.c===WHITE?flashMix(v,w.big):[1-v,v];for(let i=0;i<9;i++)f.m.elements[i]=me[i]*g;f.offset.set(o[0]*g+ad*col[0],o[1]*g+ad*col[1],o[2]*g+ad*col[2]);
     undo.push(()=>{for(let i=0;i<9;i++)f.m.elements[i]=me[i];f.offset.set(o[0],o[1],o[2]);});stats.whites++;}}}}catch(e){fail(e);}
  try{return base.call(this,scene,camera,...a);}finally{for(const f of undo)try{f();}catch(e){fail(e);}}};
 gl.r1553Wrapped=MARK;}
function hookGL(){const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);if(r?.renderer&&r.scene&&r.commands)wrapGL(r);}
// ── 내딛기 ──
const LUNGERS=new Set(['hwando','slayer','lauren']);
function lungeOffset(){if(!on('lunge')||reduced())return null;const w=G(()=>window.__STORYWORLD_HIT_SYNC_R1552__.swing(),null),p=player;
 const own=solo()?G(()=>window.__STORYWORLD_HWANDO_MOTION_R1581__.advance(w)):undefined;if(own!==undefined)return own;/* R1581: 3D 환도는 제 발로 내딛고 물러선다(벨 때마다 한 장면에 되돌아 튀지 않게) */
 if(!w||!p||!(p.hp>0)||!LUNGERS.has(w.hero)||globalThis.__STORYWORLD_HERO_R1600__?.ownHero?.(w.hero)/* 새 몸(R1600)은 스스로 내디딘다 */||p.moving||p.skillAnim>0||p.dashAnim>0||!solo())return null;
 const px=lungeAt(now()-w.at,w.lead);if(Math.abs(px)<.05)return null;const v=screenDir(Math.cos(w.angle),Math.sin(w.angle));let o=ground(v[0]*px,v[1]*px);
 const e=w.target;if(px>0&&e&&e.hp>0){const room1=Math.hypot(e.x-p.x,e.y-p.y)-(+e.radius||.3)-.35,len=Math.hypot(o[0],o[1]);if(len>room1){const k=Math.max(0,room1)/len;o=[o[0]*k,o[1]*k];}}
 if(!fin(o[0])||!fin(o[1])||typeof blocked==='function'&&blocked(p.x+o[0],p.y+o[1],.23))return null;return o;}
// ── 영화 모드 당겨 보기 ──
const cinema=()=>G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
let zk=1,zAt=0;
function fits(k){const list=[player];for(const e of room?.enemies||[])if(e.hp>0&&(e.boss||e.midboss)&&room.engaged&&Math.hypot(e.x-player.x,e.y-player.y)<14)list.push(e);
 for(const a of list){const q=project(a.x,a.y),h=actorHeight()*(+a.combatProfile?.spriteRect?.height||1)*(+a.defScale||1),in0=q.x>8&&q.x<W-8&&q.y<H-8&&q.y-h>8;if(!in0)continue;/* 원래 밖이면 줌 탓이 아님 */
  const x=W/2+(q.x-W/2)*k,y=H*.52+(q.y-H*.52)*k;if(x<8||x>W-8||y>H-8||y-h*k<8)return false;}return true;}
function zoomFactor(){let want=1;if(on('zoom')&&cinema()&&started&&!modal&&player){want=1;for(const k of [RULE.zoom*(CLUTCH()?.cineMul?.()||1),RULE.zoom,1.05])if(fits(k)){want=k;break;}}
 const t=G(()=>performance.now(),0)/1000,dt=clamp(t-zAt,0,.1);zAt=t;zk+=(want-zk)*(1-Math.exp(-4*dt));if(Math.abs(zk-want)<.001)zk=want;return zk*(1+(CLUTCH()?.kick?.()||0));}
// ── 화면 흔들림: R750 이 쓴 translate 위에 더한다 ──
const LAYERS=['game','phase1-webgl','combat-hud-r51'],mineT=new Map();
function applyCam(){const off=modal||loading||!started,[x,y]=off?[0,0]:camAt(now()-cam.at,cam.amp*level('shake'));const act=Math.abs(x)+Math.abs(y)>.05;if(!act&&!mineT.size)return;
 for(const id of LAYERS){const el=document.getElementById(id);if(!el?.style)continue;let base=el.style.translate||'';const m=mineT.get(id);if(m&&m.set===base)base=m.base;
  if(!act){el.style.translate=base;mineT.delete(id);continue;}
  const q=base.split(/\s+/).map(parseFloat),v=((q[0]||0)+x).toFixed(2)+'px '+((q[1]||0)+y).toFixed(2)+'px';el.style.translate=v;mineT.set(id,{set:el.style.translate,base:''});}}
function wrapDraw(base){const w=function(...a){let z=0;
  try{hookGL();if(player&&started&&!loading){const k=zoomFactor();if(k!==1){z=zoom;zoom=z*k;stats.zooms++;}}}catch(e){fail(e);}
  const z1=G(()=>zoom,0);
  try{return base.apply(this,a);}finally{if(z&&zoom===z1)zoom=z;try{applyCam();}catch(e){fail(e);}}};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}return w;}
// ── 영웅 발밑 그림자 한 겹 더 ──
let inHero=0;
// 내딛기는 영웅 몸을 그리는 동안만 자리를 옮긴다: 화면 전체를 그리는 동안 옮기면 분신·소환 자리까지 따라 움직인다(SW-0027 '시전자는 제자리' 검사가 잡음)
// R1788: 배치·소환 영웅(r720Ally)도 player 를 바꿔 끼우고 같은 drawHero 로 그린다 → 조종 영웅이 때릴 때마다 모두 함께 미끄러지던 것. 조종 영웅만 내딛고, 얼마나 내딛었는지는 lunged() 로 알린다(R1336 이 내 몸을 자리로 찾는다).
let lunged=null,heroDepth=0;
function wrapHero(base0){const base=function(...a){let o=null;const p=G(()=>player,null),x=p?.x,y=p?.y;if(p?.r720Ally===true)return base0.apply(this,a);try{if(p&&started&&!loading)o=lungeOffset();}catch(e){fail(e);}if(!heroDepth)lunged=o;/* 안쪽에서 다시 부르는 분신 그리기는 알리지 않는다 */
  heroDepth++;try{if(!o)return base0.apply(this,a);p.x=x+o[0];p.y=y+o[1];stats.lunges++;try{return base0.apply(this,a);}finally{p.x=x;p.y=y;}}finally{heroDepth--;}};
 for(const k of Object.keys(base0))try{base[k]=base0[k];}catch(_){}
 const w=function(...a){if(inHero||!on('ground')||typeof shadow!=='function')return base.apply(this,a);inHero++;const s0=shadow;let done=false;
  const mine=function(x,y,r,opt,...q){const out=s0.call(this,x,y,r,opt,...q);if(!done&&fin(x)&&fin(y)){done=true;try{s0.call(this,x,y,r,{...(opt||{}),scale:(+opt?.scale||1)*1.3,alpha:.85});stats.shadows++;}catch(e){fail(e);}}return out;};
  shadow=mine;try{return base.apply(this,a);}finally{if(shadow===mine)shadow=s0;inHero--;}};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}return w;}
// ── 몹 접지 그림자: R206 이 발밑 점을 실제로 그렸을 때만 같은 자리에 옅은 테 두 겹 ──
const RIMS=[[.64,.13],[.52,.17]],DOTS=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]);
function rim(e,radius,opt){const g=ctx,q=project(e.x,e.y),z=fin(zoom)&&zoom>0?zoom:1;if(!g||!fin(q.x)||!fin(q.y)||!(radius>0))return;
 const fade=fin(opt?.alpha)?clamp(opt.alpha,0,1):1,paint=()=>{for(const [k,a] of RIMS){const rx=Math.min(radius*k,35*z*k/.64),ry=rx*.34;g.save();try{g.globalAlpha*=a*fade;g.fillStyle='#0a0c0d';g.beginPath();g.moveTo(q.x+rx,q.y);for(let i=1;i<16;i++)g.lineTo(q.x+DOTS[i][0]*rx,q.y+DOTS[i][1]*ry);g.closePath();g.fill();}finally{g.restore();}}};
 if(typeof g.scope!=='function')paint();else if(g.owner?.kind==='enemy')g.scope({...g.owner,kind:'contact'},paint);else return;stats.rims++;}
function hookContact(){const A=window.__STORYWORLD_MOB_GROUND_R206__;if(!A||typeof A.contactOnly!=='function'||A.r1553)return;
 window.__STORYWORLD_MOB_GROUND_R206__=Object.freeze({...A,r1553:true,contactOnly(e,radius=18,opt){const n=A.inspect().stats.contacts,out=A.contactOnly(e,radius,opt);try{if(on('mob')&&A.inspect().stats.contacts>n)rim(e,radius,opt);}catch(err){fail(err);}return out;}});}
let installed=false;
function install(){if(installed||typeof hitEnemy!=='function'||typeof tick!=='function')return installed;installed=true;
 const hb=hitEnemy,hw=function(e,value,source,...a){const before=e?.hp,r=hb.call(this,e,value,source,...a);try{if(prefs.on&&r&&e&&player&&fin(before)&&fin(e.hp)&&e.hp<before&&!(source&&source.friendly===false)&&solo())onHit(e,e.hp<=0,source,before-Math.max(0,e.hp));}catch(err){fail(err);}return r;};
 for(const k of Object.keys(hb))try{hw[k]=hb[k];}catch(_){}hitEnemy=hw;
 const tb=tick,tw=function(...a){
  const p=typeof player==='object'?player:null,hp=p?.hp,s0=G(()=>shake,0),r=tb.apply(this,a);
  try{if(prefs.on){
   if(live.size)step();
   // 휘두르기만 해도 엔진 흔들림이 올라갈 수 있다. 대체 반동은 영웅이 피해를 받은 때만.
   if(p&&p===player&&p.hp<hp&&G(()=>shake,0)>s0+.5&&!JUICE()?.camera())shakeCamera(3);
  }}catch(e){fail(e);}
  return r;
 };
 for(const k of Object.keys(tb))try{tw[k]=tb[k];}catch(_){}tick=tw;
 hookContact();if(typeof drawEnemy==='function')drawEnemy=wrapEnemy(drawEnemy);if(typeof drawHero==='function')drawHero=wrapHero(drawHero);if(typeof draw==='function')draw=wrapDraw(draw);return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_HIT_IMPACT_R1553__=Object.freeze({revision:REV,RULE,install,landed,edge,edgeWants:e=>!!edgeOf(e),
 set:(v={})=>{if(typeof v==='boolean')v={on:v};for(const k in DEF)if(typeof v[k]==='boolean')prefs[k]=v[k];try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};},
 lunged:()=>lunged&&lunged.slice(),
 pure:Object.freeze({shakeAt,recoilAt,pushAt,whiteAt,flashMix,lungeAt,camAt,enemyId}),state:e=>{const s=S.get(e);return s?{...s,room:undefined}:null;},
 inspect:()=>({revision:REV,prefs:{...prefs},installed,live:live.size,cam:{...cam},zoom:zk,stats:{...stats},lastError})});
})();
