/* R2460~R2467 첫 보스 '뿌리의 문지기' 전투 무대.
 * 전투장이 함께 싸운다: 멀리서 뛰는 심장 나무, 뿌리에 묶인 날개, 바닥을 가르고 솟는 검은 뿌리.
 *  · 등장(심장 → 문지기 → 뿌리가 끊김) · 65%/30% 전환 · 굵은 뿌리 베기(R1640 기믹)를 진짜 뿌리로 · 번지는 뿌리 고리 · 처치
 * 규칙 고정: 체력·피해량·새 키를 바꾸지 않는다. 고리의 피해는 R1346 고유 스킬과 같은 값(한 번 .35, 합 1.4 이하)이고, 고리가 나오는 동안 고유 스킬은 쉰다.
 * 그림은 여기서 만든 메시(뿌리·날개·심장)와 벤 자국 시트 한 장(R2464)이다. 그리기 호출은 열 번 안팎, 이 방을 벗어나면 모두 치운다.
 * 끄기: localStorage 'storyworld.r2460.firstboss'='off' 또는 설정 창. 자동 검사 브라우저(webdriver)에서는 'on' 을 적은 때만 켜진다. */
(()=>{'use strict';
const REV='R2460',KEY='storyworld.r2460.firstboss',SEEN='storyworld.r2460.seen',FELL='storyworld.r2460.fell',ZONE='dist00',BOSS='dist00-boss';
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k);return k*k*(3-2*k);},out=k=>1-Math.pow(1-clamp(k),3),TAU=Math.PI*2;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const wrap=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI;};

// ── 셈(그림과 떨어져 검사할 수 있는 것) ──
const RULE=Object.freeze({turn:[.65,.3],intro:5.4,snap:2.6,again:2.1,see:9.5,turnT:2.7,haul:Object.freeze({far:2.6,at:.15,over:.75,room:1.5}),dead:5.2,hold:5,brisk:1.65,
 ult:Object.freeze({lead:1.05,first:1.25,step:.8,live:.24,half:.55,radii:Object.freeze([2.35,3.95,5.55,3.15]),gap:.55,hit:.35,cap:1.4,wait:3.5,late:9}),
 /* R2462 벨 때의 손맛: 이어 벤 다섯 번째(1.5초 안)와 기술에만 깊은 한 칼 */ cut:Object.freeze({chain:5,link:1.5,gap:.07,stop:.07}),
 /* R2463 마지막 버팀: 국면마다 큰 기술을 한 번 보이기 전에는 이 체력 아래로 내려가지 않는다(8초 만에 끝나 셋째 국면의 큰 기술을 못 보던 것). 한 방에 over 넘게 깎는 영웅은 막지 않는다 */ stand:Object.freeze({at:Object.freeze([.305,.305,.1]),over:.35}),
 /* R2464 한 대의 무게: 이어 벨수록 보스 몸이 오래 굳었다(freeze, 초) 세게 밀리고(push, 보스 3D 의 shove) 화면이 칼이 간 쪽으로 밀린다(cam, 칸). 게임 시간을 멈추는 것은 깊은 한 칼과 영웅이 맞을 때뿐.
  * 영웅이 맞으면 몸이 밀리기 시작한 뒤(after)에 멈춰 그 자세가 보인다(R2571). least·gap = 멈칫할 만한 피해(최대 체력의 몫)와 간격 */
 blow:Object.freeze({freeze:Object.freeze([.04,.045,.05,.06,.1]),push:Object.freeze([.8,.9,1.05,1.2,2]),cam:Object.freeze([.09,.095,.105,.12,.2]),max:.4,/* 뿌리를 벤 뒤 무릎 꿇은 장면을 큰 기술이 끊지 않는 시간 */kneel:1.9,hurt:Object.freeze({after:.06,stop:.09,cam:.24,least:.012,gap:.45}),slam:Object.freeze({cam:.07,shake:.16,gap:.3,reach:3.4})})});
const stageOf=f=>f<=RULE.turn[1]?2:f<=RULE.turn[0]?1:0;
/* 심장 박동: 두 번 치고 쉰다(쿵-쿵) */
const pulse=(t,bpm)=>{const p=((t*bpm/60)%1+1)%1,a=p<.36?Math.exp(-p*13):0,b=p>=.24?Math.exp(-(p-.24)*10)*.62:0;return clamp(Math.max(a,b));};
/* 번지는 뿌리 고리: 안에서 밖으로 하나씩. 고리마다 마주 보는 틈 둘, 다음 고리의 틈은 옆으로 조금 돈다. 굵은 뿌리를 베었으면 하나 줄어든다 */
function ultPlan(stage,weak,seed,aim=0){const U=RULE.ult,n=(stage>=2?4:3)-(weak?1:0),r=rng(seed|0),d=r()<.5?-1:1,a0=aim+(r()-.5)*.9;
 return U.radii.slice(0,n).map((rad,i)=>({i,r:rad,half:U.half,at:U.first+i*U.step+(i===3?.35:0),warn:U.first+i*U.step+(i===3?.35:0)-U.lead,a:wrap(a0+d*i*.7),gap:Math.min(1.1,U.gap*(i?1:1.35)*Math.max(1,2.9/rad))}));}
const inGap=(q,a)=>{const d=Math.abs(wrap(a-q.a));return Math.min(d,Math.PI-d)<=q.gap;};
const ringHit=(q,x,y,t)=>{if(t<q.at||t>q.at+RULE.ult.live)return false;const d=Math.hypot(x,y);return Math.abs(d-q.r)<=q.half&&!inGap(q,Math.atan2(y,x));};
const ultEnd=plan=>plan[plan.length-1].at+.95;
/* 변신할 때 날개에서 빠지는 깃: 화면에서 몸 뒤 양옆에 나서 바깥으로 (앞 = x+y 가 커지는 쪽, 옆 = x-y) */
const moult=()=>Array.from({length:8},(_,i)=>{const d=(i%2?1:-1)*Math.SQRT1_2,o=.75+Math.random()*.5,b=(.4+Math.random()*.4)*Math.SQRT1_2,v=1.5+Math.random()*1.6,w=Math.random()*.6;return{x:d*o-b,y:-d*o-b,vx:d*v-w,vy:-d*v-w,vh:2.4+Math.random()*1.6,s:.17+Math.random()*.13};});
/* 렉: 이 무대의 어둠이 대신하는 옛 안개 겹(R300·R98)은 늘, 어둠에 묻혀 보이지 않는 맵의 옅은 빛·흐름·그늘(R1740)은 싸우는 동안만 그리지 않는다 */
const FOG=/^(?:r300-fog-\d|r98-sky-haze)$/,GLOW=/^r1740-(?:glow|flow|shade|cast-noglow)(?:-\d+)?$/,veiled=(name,mode,dark)=>FOG.test(name)||(mode==='turn'||mode==='fight'||mode==='ult'||mode==='intro'&&dark<.4)&&GLOW.test(name);
function hush(r,m,k,H){for(const[o,q]of H)if(!veiled(o.name,m,k)){o.layers.mask=q;H.delete(o);}
 const see=o=>{if(o.name&&o.layers.mask&&veiled(o.name,m,k)){H.set(o,o.layers.mask);o.layers.mask=0;}};for(const o of r.scene.children)see(o);for(const o of r.spatialRoot?.children||[])if(o.name==='r1740-floor')for(const c of o.children)see(c);}
const pure=Object.freeze({turnOf:(x,y)=>gashTurn(x,y),moult,veiled,hush,RULE,stageOf,pulse,ultPlan,inGap,ringHit,ultEnd});

// ── 켜고 끄기 ──
const DEF=()=>!G(()=>navigator.webdriver===true,false);
const load=()=>{const v=G(()=>localStorage.getItem(KEY),null);return v==='off'?false:v==='on'?true:DEF();};
let on=load(),lastError=null,installed=false;const stats={intros:0,turns:0,ults:0,hits:0,cuts:0,deaths:0,cutsIn:0,deep:0,grazes:0,pulses:0,slams:0,wounds:0,errors:0};
const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,400);};
const T=()=>G(()=>time,0),P=()=>G(()=>player,null),R=()=>G(()=>room,null);
const calm=()=>G(()=>settings.reducedMotion===true,false)||G(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,false);
const low=()=>G(()=>settings.lowFx===true,false)||G(()=>JSON.parse(localStorage.getItem('storyworld.r1043.perf7')).step<=2,false);
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),null);return !m||m==='off';};
const busy=()=>G(()=>!!(modal||loading||typeof storyScene!=='undefined'&&storyScene),false);
const cinema=()=>G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
const ROOMS=()=>window.__STORYWORLD_BOSS_ROOMS_R3080__,roomKind=()=>G(()=>ROOMS().kind(),null);
/* 이야기의 첫 보스 방과 이야기의 문·탑 쿼터뷰(R3080)의 문지기 방에서만. 무한생존·탑·되찾아온 방·영화 모드·함께하기에서는 원래 전투 그대로 */
function here(){const r=R();return !!(on&&r&&G(()=>started,false)&&G(()=>zone,'')===ZONE&&r.layer==='STORY'&&!r.egoVisitId151&&solo()&&!cinema()
 &&(roomKind()||!r.survivalR600&&!G(()=>window.__STORYWORLD_SURVIVAL_R600__.active(),false)&&!G(()=>window.__STORYWORLD_TOWER_R1431__.here(),false)));}
const alive=e=>!!e&&e.hp>0&&!e.deadRecorded&&(!e.spawnState||e.spawnState==='active');
const bossIn=r=>(r?.enemies||[]).find(e=>e&&e.boss&&e.nativeId===BOSS||e&&e.boss&&e.id===BOSS)||null;
const B3=()=>window.__STORYWORLD_BOSS3D_R1590__,act3=(k,o)=>G(()=>B3().act(S.e,k,o),null)||null,form3=n=>G(()=>B3().form(S.e,n),null);
const GIM=()=>window.__STORYWORLD_BOSS_GIMMICK_R1640__;

// ── 진행 ── 이 방, 이 보스 하나의 상태
let S=null;const clock={game:0,real:0,pend:0},slow={k:1,left:0};
function fresh(r,e){return{stood:false,braced:false,lastHp:e.hp,flinch:0,punch:0,pulsed:false,blow:{n:0,at:-9,deepAt:-9},owed:0,rest:0,hurtAt:-9,slamAt:-9,due:new Map(),swung:0,room:r,e,mode:'sleep',t:0,stage:0,holdTo:0,hx:e.x,hy:e.y,ultAt:0,weak:false,ult:null,dealt:0,wave:[9,0],open:0,snapped:false,named:false,cut:null,later:null,pace:1,snap:RULE.snap,end:RULE.intro,acted:false,seen:G(()=>localStorage.getItem(SEEN)==='1',false)};}
function slowmo(k,sec){if(calm())return;slow.k=k;slow.left=sec;}
function hold(sec){S.holdTo=Math.max(S.holdTo,T()+sec);S.hx=S.e.x;S.hy=S.e.y;S.e.r1640Quiet=Math.max(+S.e.r1640Quiet||0,S.holdTo+.4);}
function go(mode){S.mode=mode;S.t=0;}
function begin(){const e=S.e,f=e.hp/Math.max(1,+e.maxHp||1);S.stage=stageOf(f);
 if(S.stage>0||f<.985){/* 이어 하기: 이미 지나간 등장·전환은 다시 보여 주지 않는다 */S.open=5+S.stage*1.6;go('fight');stageSet();form3(S.stage);return;}
 stats.intros++;go('intro');S.t=calm()||S.seen?RULE.again:0;hold(RULE.intro-S.t);G(()=>localStorage.setItem(SEEN,'1'));if(S.t<.01)thump(1);}
function tickStage(dt,real){const e=S.e,t=T();S.t+=dt*S.pace;
 if(S.mode!=='dead'&&S.mode!=='gone'&&(e.hp<=0||e.deadRecorded)){die();return;}
 const f=e.hp/Math.max(1,+e.maxHp||1),n=stageOf(f);
 if(S.mode==='sleep'){const p=P();if(alive(e)&&p&&!busy()&&Math.hypot(e.x-p.x,e.y-p.y)<RULE.see)begin();return;}
 if(S.mode==='intro'){const lead=S.snap-1.2;if(!S.acted&&S.t>=Math.min(lead,S.snap-.05)){S.acted=true;const a=act3('intro');if(a?.marks?.snap>0)S.snap=Math.max(RULE.snap,S.t+a.marks.snap);if(a?.dur>0){S.end=Math.max(S.end,S.t+a.dur-.2);hold(S.end-S.t);}}
  if(!S.snapped&&S.t>=S.snap){S.snapped=true;burst();}
  if(S.t>=S.end)go('fight');return;}
 if(S.mode==='turn'){haul();if(S.t>=RULE.turnT)go('fight');}
 else if(S.mode==='ult'){ultStep();}
 if(S.mode==='fight'){if(n>S.stage&&(S.stage===0||S.stood)){turn(n);return;}
  if(S.stage>0&&!S.stood&&S.braced&&!busy()&&t>=S.rest&&!e.attack?.r4093){rewrap();S.flinch=1;startUlt();return;}
  if(S.ultAt&&t>=S.ultAt&&(S.pulsed||!GIM()?.active?.())&&!busy()&&!(e.r1640Open>t)&&!e.attack?.r4093/* R4093: 직접 치던 것을 마친 뒤에 */)startUlt();}}
/* 지금 국면에서 지켜야 하는 체력(없으면 0) */
const floorOf=()=>!S||!here()||S.stood&&S.stage>0||!(S.mode==='fight'||S.mode==='turn'||S.mode==='ult')?0:RULE.stand.at[S.stage]*S.e.maxHp;
/* 체력 from 에서 to 로 깎였을 때 남길 체력 */
function stand(from,to){const f=floorOf();return !(f>0)||to>=f||from-to>=RULE.stand.over*S.e.maxHp-1e-6?to:(S.braced=true,Math.min(f,from));}
/* 구석까지 간 문지기는 국면이 바뀔 때 뿌리가 한가운데로 끌어온다: 큰 장면이 화면 가운데서 벌어지고, 영웅이 뒤 구석에 갇히지 않는다 */
function haulTo(){const e=S.e,p=P(),L=LAYOUT;if(Math.hypot(e.x-L.cx,e.y-L.cy)<=RULE.haul.far)return null;let x=L.cx,y=L.cy;const h=p?Math.hypot(x-p.x,y-p.y):9;
 if(h<RULE.haul.room){const a=h>.05?Math.atan2(y-p.y,x-p.x):Math.atan2(e.y-p.y,e.x-p.x);x=p.x+Math.cos(a)*RULE.haul.room;y=p.y+Math.sin(a)*RULE.haul.room;}
 return G(()=>blocked(x,y,.35),false)?null:{x0:e.x,y0:e.y,x,y};}
function haul(){const q=S.haul,e=S.e;if(!q)return;const k=ease((S.t-RULE.haul.at)/RULE.haul.over);S.hx=e.x=q.x0+(q.x-q.x0)*k;S.hy=e.y=q.y0+(q.y-q.y0)*k;if(k>=1){e.homeX=e.x;e.homeY=e.y;S.haul=null;thump(.8);rumble(.6,.5);spray(e.x,.3,e.y,'chip',14,4.5);}}
function turn(n){S.stood=false;S.stage=n;S.braced=S.e.hp<=RULE.stand.at[n]*S.e.maxHp+1e-6;stats.turns++;go('turn');S.weak=false;S.ult=null;hold(RULE.turnT-.3);S.ultAt=T()+RULE.ult.late;/* 기믹이 나오지 않는 때의 늦은 시각 */S.wave=[0,1.4];slowmo(.32,.55);shake(.55);form3(n);act3('form'+n);thump(1);stageSet();S.haul=haulTo();turnArt(n);}
function startUlt(){const e=S.e,p=P();S.ultAt=0;S.dealt=0;S.ult=ultPlan(S.stage,S.weak,Math.floor(T()*97)+S.stage*7,Math.atan2(p.y-e.y,p.x-e.x)+.9);S.ultX=e.x;S.ultY=e.y;S.ult.forEach(q=>{q.done=false;q.hit=false;});stats.ults++;go('ult');hold(ultEnd(S.ult));act3('ult',{hold:ultEnd(S.ult)-.4});G(()=>window.__STORYWORLD_BOSS_STAGE_R1641__.announce(e,'번지는 뿌리',T()+RULE.ult.first));thump(.8);}
function ultStep(){const p=P(),e=S.e;for(const q of S.ult){if(!q.done&&S.t>=q.at){q.done=true;ringArt(q);shake(.3+.12*q.i);thump(.7);rumble(.6,.5);}
  if(!q.hit&&p&&p.hp>0&&ringHit(q,p.x-S.ultX,p.y-S.ultY,S.t)){if(!(p.invincible>0)){q.hit=true;strike(e);}else if(p.invReason==='블링크 회피'){q.hit=true;graze(p);}}}
 if(S.t>=ultEnd(S.ult)){S.ult=null;S.stood=true;go('fight');}}
/* 솟는 고리를 블링크로 스치면 한순간이 느려지고 깃이 흩날린다 */
function graze(p){stats.grazes++;slowmo(.28,.2);S.flinch=1;S.punch=.05;spray(p.x,.7,p.y,'feather',8,3.2);spray(p.x,.3,p.y,'chip',8,4);rumble(.4,.25);}
/* 문지기를 벨 때: 칼이 간 쪽으로 뿌리 조각과 진이 튀고, 이어진 심장이 함께 움찔한다. 피해·판정은 건드리지 않는다 */
const duel=()=>!!(S&&G(()=>window.__STORYWORLD_BOSS_DUEL_R4093__.owns(S.e),false));
function struck(e,light=false/* 국면이 바뀌는 동안: 몸이 굳고 밀리는 것까지만 */){const t=T(),p=P(),C=RULE.cut,F=S.blow;if(!p||t-F.at<C.gap&&t>=F.at)return;F.n=t-F.at<=C.link&&t>=F.at?F.n+1:1;F.at=t;stats.cutsIn++;
 const skill=p.skillAnim>0||p.ultimateAnim>0,deep=!light&&(F.n%C.chain===0||skill&&t-F.deepAt>.6),d=Math.hypot(e.x-p.x,e.y-p.y)||1,dx=(e.x-p.x)/d,dy=(e.y-p.y)/d,side=F.n%2?1:-1,h=1+Math.random()*.6;
 const W=RULE.blow,k=deep?C.chain-1:light?0:(F.n-1)%C.chain;nudge(dx,dy,W.cam[k]);G(()=>window.__STORYWORLD_BOSS3D_R1590__.shove(e,dx,dy,W.push[k],W.freeze[k]));
 gash(e,dx,dy,side,k,GASH.h+(h-1.3)*.5);chips(e.x-dx*.4,h,e.y-dy*.4,dx,dy,side,deep?1:.45);S.flinch=Math.max(S.flinch,deep?1:.55);rumble(deep?.55:.26,deep?.2:.1);
 if(!deep)return;F.deepAt=t;stats.deep++;if(slow.left<C.stop)slowmo(.08,C.stop);shake(.3);S.punch=.045;stroke(e,side);thump(.4);S.wave=[Math.hypot(e.x-LAYOUT.cx,e.y-LAYOUT.cy),.9];for(const r of ring)if(Math.hypot(r.x-e.x,r.y-e.y)<9)kick(r,dx*3,1.6,dy*3);for(const r of tree)if(r.sway>.05)kick(r,dx*2,1.2,dy*2);}
/* 문지기에게 맞은 순간: 화면이 맞은 쪽으로 밀리고, 영웅 몸이 밀리기 시작하면 짧게 멈칫한다. 독 웅덩이 같은 재해(r330)와 작은 피해에는 쉰다 */
const byBoss=q=>{const e=S?.e;return !!q&&!!e&&!q.r330&&(q===e||q.source===e||q.enemy===e||q.owner===e||e.id!=null&&(q.owner===e.id||q.ownerId===e.id));};
function wounded(lost){const p=P(),e=S.e,H=RULE.blow.hurt,t=T();if(!(lost>=H.least*(+p.maxHp||777))||t-S.hurtAt<H.gap&&t>=S.hurtAt)return;S.hurtAt=t;stats.wounds++;const d=Math.hypot(p.x-e.x,p.y-e.y)||1,dx=(p.x-e.x)/d,dy=(p.y-e.y)/d;
 nudge(dx,dy,H.cam);S.owed=duel()?.001/* R4093: 직접 친 것은 소리·화면·멈칫이 한 장면에 */:H.after;chips(p.x,.9,p.y,dx,dy,Math.random()<.5?-1:1,.7);rumble(.6,.28);thump(.45);}
/* 문지기의 공격이 땅에 닿는 순간(맞았든 피했든): 가까운 뿌리가 튀고 화면이 한 번 눌린다 */
function slam(x,y){const e=S.e,W=RULE.blow.slam,t=T();if(t-S.slamAt<W.gap&&t>=S.slamAt)return;S.slamAt=t;stats.slams++;const d=Math.hypot(x-e.x,y-e.y),dx=d>.05?(x-e.x)/d:.7,dy=d>.05?(y-e.y)/d:.7;
 nudge(dx,dy,W.cam);shake(W.shake);S.wave=[Math.hypot(x-LAYOUT.cx,y-LAYOUT.cy),1];spray(x,.15,y,'chip',7,3.4);rumble(.45,.32);
 for(const r of roots)if(r.kind!=='tree'&&r.kind!=='tether'){const q=Math.hypot(r.x-x,r.y-y);if(q<W.reach)kick(r,(r.x-x)*.5,3.4*(1-q/W.reach)+.6,(r.y-y)*.5);}}
/* 예고(warning)가 끝나 떨어지는 때와 평타가 나가는 때를 지켜본다 */
function landing(){const e=S.e,D=S.due,L=G(()=>hazards,null);if(Array.isArray(L)){for(const h of L){if(!h||!(h.warning>0)||h.r330||!(h.owner===e.id||h.owner===e))continue;const was=D.get(h);D.set(h,h.age);if(was<h.warning&&h.age>=h.warning)slam(h.x,h.y);}if(D.size>L.length)for(const h of D.keys())if(!L.includes(h))D.delete(h);}
 /* 두 번 치는 공격(R4093)은 닿은 횟수가 늘 때마다 */const a=e.attack?.committed?e.attack.landed4093||1:0;if(a>S.swung){const p=P(),d=Math.hypot(p.x-e.x,p.y-e.y)||1,r=Math.min(1.2,d);slam(e.x+(p.x-e.x)/d*r,e.y+(p.y-e.y)/d*r);}S.swung=a;}
/* 문지기가 부른 분신(R61): 본체에 겹쳐 서면 누구와 싸우는지 흐려진다 → 문지기와 영웅에게서 떨어진 빈자리에서 뿌리를 뚫고 선다(한 번). 수·체력·피해는 그대로 */
const met=new WeakSet(),mineOf=v=>!!v&&v!==S.e&&v.hp>0&&v.r61Summoned?.owner===S.e.id;
function echoes(){const e=S.e,p=P(),L=LAYOUT;for(const v of S.room.enemies){if(!mineOf(v)||met.has(v))continue;met.add(v);if(!p||Math.hypot(v.x-e.x,v.y-e.y)>=3&&Math.hypot(v.x-p.x,v.y-p.y)>=1.5)continue;
  let best=null,far=-1;for(let i=0;i<16;i++)for(const R0 of[4.6,3.4]){const a=i/16*TAU,x=L.cx+Math.cos(a)*R0,y=L.cy+Math.sin(a)*R0,d=Math.hypot(x-e.x,y-e.y),h=Math.hypot(x-p.x,y-p.y);if(d<3.2||h<1.8||Math.hypot(x-L.tree.x,y-L.tree.y)<2.6||G(()=>blocked(x,y,.35),true))continue;const k=Math.min(d,5)+Math.min(h,4);if(k>far){far=k;best=[x,y];}}
  if(!best)continue;[v.x,v.y]=best;v.homeX=v.x;v.homeY=v.y;for(let i=0;i<5;i++){const a=i/5*TAU,c=Math.cos(a),s=Math.sin(a);add({p:[V(v.x+c*.5,-.3,v.y+s*.5),V(v.x+c*.7,.7,v.y+s*.7),V(v.x+c*.6,1.4,v.y+s*.6),V(v.x+c*.15,1.9+i*.08,v.y+s*.15)],r0:.15,r1:.02,glow:.9,speed:6,wait:i*.03,life:1.1,sway:0,kind:'spike'});}spray(v.x,.6,v.y,'chip',12,4);rumble(.4,.4);}}
function strike(e){const d=Math.max(1,(Number(e.damage)||20)*RULE.ult.hit),cap=Math.max(1,(Number(e.damage)||20)*RULE.ult.cap);if(S.dealt+d>cap+1e-9)return;
 const r=G(()=>hurt(d,{r2460:'root-ring',source:e,enemy:e,kind:'r1346-signature'}),false);if(r==='ignored'||r==='invulnerable'||r==='parried'||r===false)return;S.dealt+=d;stats.hits++;}
function die(){stats.deaths++;S.ult=null;S.ultAt=0;S.holdTo=0;go('dead');/* 처치 장면은 처음 한 번만 온전히, 다음부터는 3초 남짓 */S.pace=G(()=>localStorage.getItem(FELL)==='1',false)?RULE.brisk:1;G(()=>localStorage.setItem(FELL,'1'));slowmo(.05,.2);shake(.9);thump(1);paper=calm()?0:.24;dieArt();}
/* R1346 고유 스킬 '검은 뿌리': 판정 자리·시각은 그대로, 그림만 진짜 뿌리로 */
function sig(e,rows,lead){if(!S||!X||e!==S.e||!here())return false;const t=T();for(const w of rows){const a=Math.atan2(w.y-e.y,w.x-e.x),r=rng(Math.round(w.x*31+w.y*17));for(let i=0;i<3;i++){const b=a+(i-1)*.9+(r()-.5)*.4,c=Math.cos(b),s=Math.sin(b),h=(i===1?2.1:1.25)*(.85+r()*.3),o=i===1?0:.38,x=w.x+Math.cos(a+(i-1)*1.57)*o,y=w.y+Math.sin(a+(i-1)*1.57)*o;add({p:[V(x-c*.2,-.3,y-s*.2),V(x-c*.05,h*.4,y-s*.05),V(x+c*.3,h*.8,y+s*.3),V(x+c*.75,h,y+s*.75)],r0:i===1?.24:.17,r1:.015,glow:1,speed:10,wait:Math.max(0,w.t0+lead-t-.07),life:.7+r()*.12,sway:0,kind:'spike'});}}return true;}
/* R1640 기믹과 맞물림: 시작하면 2D 뿌리 대신 진짜 뿌리가 문지기를 묶고, 베면 무릎을 꿇는다 */
function heard(ev){if(!S||!here()||ev?.e!==S.e)return;const s=ev.spots?.[0];
 if(ev.type==='start'&&s){S.cut={x:s.x,y:s.y,hits:0,at:clock.game,dead:0};S.ultAt=0;S.pulsed=false;tether();}
 else if(ev.type==='solve'){stats.cuts++;S.weak=true;S.pulsed=false;S.ultAt=T()+RULE.ult.wait+1.2;S.rest=T()+RULE.blow.kneel;act3('kneel',{hold:3});slowmo(.12,.22);shake(.6);thump(1);severed(true);}
/* R2510: 못 풀고 시간이 흐르면 굵은 뿌리로 진이 흘러들어 문지기를 다시 감싼다. 회복·피해 감소 숫자는 R2510 이 맡는다 */
 else if(ev.type==='pulse'){stats.pulses++;S.pulsed=true;S.ultAt=T()+1.6;S.flinch=1;thump(.9);rumble(.7,.8);shake(.4);rewrap();}
 else if(ev.type==='miss'){S.ultAt=T()+1;severed(false);}}
function step(dt,real){const r=R();if(!here()){if(S)leave();return;}const e=S&&S.room===r?S.e:bossIn(r);if(S&&S.room!==r)leave();
 if(!S){if(!e||!(e.hp>0)||e.deadRecorded)return;S=fresh(r,e);settle();dress();}
 if(S.cut&&!S.cut.dead){const a=GIM()?.active?.(),h=a?.spots?.[0]?.hits||0;if(h>S.cut.hits){S.cut.hits=h;chop(h);}}
 if(S.e.hp>0)S.lastHp=S.e.hp;if(S.mode!=='sleep')echoes();if(S.mode==='fight'||S.mode==='ult')landing();
 if(S.owed>0&&(S.owed-=real)<=1e-6){S.owed=0;if(slow.left<RULE.blow.hurt.stop)slowmo(.06,RULE.blow.hurt.stop);}tickStage(dt,real);if(S&&S.mode==='dead')dieStep();else if(S)treeWall();if(S&&S.mode==='dead'&&S.t>=RULE.hold&&S.later){const f=S.later;S.later=null;f();}}
/* 나무 줄기 속으로는 걸어 들어가지 못한다: 방 가운데 쪽으로 밀어낸다 */
function treeWall(){const p=P(),L=LAYOUT.tree,R0=1.75;if(!p)return;const dx=p.x-L.x,dy=p.y-L.y,d=Math.hypot(dx,dy);if(d>=R0||d<1e-4)return;const x=L.x+dx/d*R0,y=L.y+dy/d*R0;if(!G(()=>blocked(x,y,.29),false)){p.x=x;p.y=y;}else{const a=Math.atan2(LAYOUT.cy-L.y,LAYOUT.cx-L.x);p.x+=Math.cos(a)*(R0-d);p.y+=Math.sin(a)*(R0-d);}}
/* R3355: 붙들어 둔 끝맺음은 그 보스의 방에서만 돌린다. 문을 먼저 나서면 다음 맵이 깬 것으로 적혔다 */
function leave(){const f=S?.later,r=S?.room;S=null;slow.left=0;jolt.x=jolt.y=jolt.vx=jolt.vy=0;paper=0;undress();if(f&&r===R()&&G(()=>started,false)&&R()?.cleared!==true)G(f);}

// ── 카메라·흔들림·소리 ──
let shakeA=0,paper=0,raw=null,shown=null;const cam={z:1,x:0,y:0};
const shake=a=>{if(!calm()&&G(()=>settings.shake!==false,true))shakeA=Math.max(shakeA,a*(window.__STORYWORLD_FEEL_TUNER_R4310__?.k('shake')??1));};
/* 한 대의 반동: 때린 쪽으로 튀었다가 .3초 안에 제자리로 오는 용수철(칸) */
const jolt={x:0,y:0,vx:0,vy:0},JW=30,JZ=.55;
function nudge(dx,dy,a){if(calm()||G(()=>settings.shake===false,false))return;const f=G(()=>+window.__STORYWORLD_FEEL_R1421__.shake(),1),v=a*(f>=0&&f<=3?f:1)*JW/.52;jolt.vx=jolt.vx*.3+dx*v;jolt.vy=jolt.vy*.3+dy*v;}
function joltStep(dt){if(!jolt.x&&!jolt.y&&!jolt.vx&&!jolt.vy)return;for(let n=Math.max(1,Math.ceil(dt/.005)),h=dt/n;n>0;n--){jolt.vx+=(-JW*JW*jolt.x-2*JZ*JW*jolt.vx)*h;jolt.vy+=(-JW*JW*jolt.y-2*JZ*JW*jolt.vy)*h;jolt.x+=jolt.vx*h;jolt.y+=jolt.vy*h;}
 const d=Math.hypot(jolt.x,jolt.y),M=RULE.blow.max;if(d>M){jolt.x*=M/d;jolt.y*=M/d;}if(d<5e-4&&Math.hypot(jolt.vx,jolt.vy)<.02)jolt.x=jolt.y=jolt.vx=jolt.vy=0;}
/* 등장·전환·처치 동안 눈이 갈 곳과 배율. 싸우는 동안은 손대지 않는다(R2130 일기토 카메라) */
function shot(){const e=S.e,p=P(),L=LAYOUT.tree;if(calm()||!p)return[1,0,0];
 if(S.mode==='intro'){const a=ease(S.t/.7),b=ease((S.t-1.45)/.85),c=ease((S.t-S.snap)/.18),d=ease((S.t-S.end+1.1)/1);
  const x=mix(L.x+L.front-L.heart*1.2,e.x,b),y=mix(L.y+L.front-L.heart*1.2,e.y,b),z=mix(mix(mix(1.25,1.7,S.t/1.5),1.7,b),1.02,c);return[mix(mix(1,z,a),1.3,d),(x-p.x)*a*(1-d),(y-p.y)*a*(1-d)];}
 if(S.mode==='turn'){const k=ease(S.t/.25)*(1-ease((S.t-1.7)/.9));return[mix(1.3,S.t<.8?1.7:1.14,k),(e.x-p.x)*.7*k,(e.y-p.y)*.7*k];}
 if(S.mode==='ult'){const k=ease(S.t/.5)*(1-ease((S.t-ultEnd(S.ult||[{at:1}])+.4)/.5));return[mix(1.3,1.16,k),(e.x-p.x)*.45*k,(e.y-p.y)*.45*k];}
 if(S.mode==='dead'){const k=ease(S.t/.2)*(1-ease((S.t-4.5)/1));return[mix(1,S.t<1.1?1.75:1.12,k),(e.x-p.x)*.75*k,(e.y-p.y)*.75*k];}
 /* R4093: 둘 사이를 본다(확대는 그대로) */const q=S.mode==='fight'&&G(()=>window.__STORYWORLD_BOSS_DUEL_R4093__.look(clock.dt||0),null)||[0,0];return S.mode==='fight'?[1.3*(1+S.punch),q[0],q[1]]:[1,0,0];}
function camera(base,self,args,dt){if(raw!==null&&G(()=>zoom===shown,false))zoom=raw;raw=null;const p=P();let z=1,x=0,y=0;if(S&&p&&!busy())[z,x,y]=shot();
 const g=1-Math.exp(-dt/.09);cam.z+=(z-cam.z)*g;cam.x+=(x-cam.x)*g;cam.y+=(y-cam.y)*g;if(Math.abs(cam.z-1)<.002&&z===1)cam.z=1;if(Math.hypot(cam.x,cam.y)<.01&&!x&&!y)cam.x=cam.y=0;
 let sx=0,sy=0;if(shakeA>.01){const t=clock.real*47;sx=Math.sin(t)*shakeA*.16;sy=Math.sin(t*1.31+2)*shakeA*.16;shakeA*=Math.exp(-dt*6.5);}else shakeA=0;
 joltStep(dt);const X=cam.x+sx+jolt.x,Y=cam.y+sy+jolt.y;let r;if(p&&(X||Y)){const a=p.x,b=p.y;p.x=a+X;p.y=b+Y;try{r=base.apply(self,args);}finally{p.x=a;p.y=b;}}else r=base.apply(self,args);
 if(cam.z!==1&&G(()=>zoom>0,false)){raw=zoom;zoom=shown=raw*cam.z;}return r;}
/* 심장 소리: 게임이 이미 연 소리 장치가 있을 때만 */
function thump(v){if(window.__STORYWORLD_SOUND_SPACE_R4120__?.stage?.('heart',v))return;try{const s=settings;if(!s.sound||!(+s.volume>0))return;const A=typeof audioContext!=='undefined'?audioContext:null;if(!A||A.state!=='running')return;const t=A.currentTime;
 for(const[d,k]of[[0,1],[.17,.62]]){const o=A.createOscillator(),g=A.createGain();o.type='sine';o.frequency.setValueAtTime(68,t+d);o.frequency.exponentialRampToValueAtTime(34,t+d+.22);g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(clamp(+s.volume)*.5*v*k,t+d+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d+.34);o.connect(g).connect(A.destination);o.start(t+d);o.stop(t+d+.4);}}catch(_){}}

/* 뿌리가 땅을 가르는 소리: 낮게 거른 잡음 한 번 */
let grit=null;function rumble(v,d=.7){if(window.__STORYWORLD_SOUND_SPACE_R4120__?.stage?.('rumble',v,d))return;try{const s=settings;if(!s.sound||!(+s.volume>0))return;const A=typeof audioContext!=='undefined'?audioContext:null;if(!A||A.state!=='running')return;if(!grit||grit.sampleRate!==A.sampleRate){grit=A.createBuffer(1,A.sampleRate,A.sampleRate);const q=grit.getChannelData(0);let l=0;for(let i=0;i<q.length;i++){l+=((Math.random()*2-1)-l)*.22;q[i]=l*(Math.random()<.02?2.4:1);}}
 const t=A.currentTime,n=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();n.buffer=grit;f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(140,t+d);g.gain.setValueAtTime(clamp(+s.volume)*.55*v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(f).connect(g).connect(A.destination);n.start(t,Math.random()*.2,d);}catch(_){}}

// ── 무대 배치 ── 단위는 바닥 칸, 높이 1 = 한 칸. 화면 위쪽(뒤)은 x+y 가 작은 쪽
/* 이야기 방의 자리. 이야기의 문·탑(R3080)에서는 그 방 가운데만큼 통째로 옮긴다 */
const AT={x:0,y:0},LAYOUT=Object.freeze({get cx(){return 16+AT.x;},get cy(){return 13+AT.y;},tree:Object.freeze({get x(){return 10.6+AT.x;},get y(){return 8.1+AT.y;},heart:2.7,front:1.2}),ring:12,R:6.7});
function settle(){const c=G(()=>ROOMS().seat(),null);AT.x=c?c.x-16:0;AT.y=c?c.y-13:0;}
const roots=[],wings=[],bits=[];let tree=[],ring=[],bind=[],teth=[],seedN=1;
const V=(x,h,y)=>[x,h,y],add=(o)=>{const r={p:o.p,r0:o.r0,r1:o.r1??.02,grow:o.grow??0,to:o.to??1,speed:o.speed??3,wait:o.wait??0,pet:0,petAt:o.petAt??0,crumb:0,glow:o.glow??.3,seed:(seedN=(seedN*7+13)%997)/997,curl:o.curl??0,sway:o.sway??.06,life:o.life??Infinity,o:[0,0,0],v:[0,0,0],rest:[0,0,0],kind:o.kind,age:0,x:o.p[0][0],y:o.p[0][2],thorn:o.thorn??1};roots.push(r);return r;};
const kick=(r,x,h,y)=>{r.v[0]+=x;r.v[1]+=h;r.v[2]+=y;};
/* 둘레 뿌리: 뒤쪽은 갈비뼈처럼 높이 휘어 안으로 말리고, 앞쪽은 낮게 웅크려 싸움을 가리지 않는다 */
function ribs(k){const q=[],r=rng(91);for(let i=0;i<LAYOUT.ring;i++){const a=(i+.5)/LAYOUT.ring*TAU+(r()-.5)*.22,c=Math.cos(a),s=Math.sin(a),back=clamp(.5-(c+s)/2.83),R0=LAYOUT.R*k*(.94+r()*.14),h=mix(.75,5.1,Math.pow(back,1.3))*(.85+r()*.35),w=(r()-.5)*1.6;
  const A=(rad,off,hh)=>V(LAYOUT.cx+c*rad-s*off,hh,LAYOUT.cy+s*rad+c*off);q.push({p:[A(R0,0,-.35),A(R0+1.1,w*.3,h*.62),A(R0-.5,w,h*1.12),A(R0-mix(1.1,2.9,back),w*1.3,h*.74)],r0:mix(.2,.46,back),r1:.05,curl:mix(.5,1.15,back)*(r()<.5?1:.8),a});}return q;}
function dress(){undress();const L=LAYOUT.tree,r=rng(17);
 // 심장 나무: 서로 꼬인 굵은 줄기, 바닥으로 뻗은 뿌리, 화면 밖으로 사라지는 가지
 const N=8;for(let i=0;i<N;i++){const a=i/N*TAU,tw=1.9,at=(k,rad,h)=>V(L.x+Math.cos(a+k*tw)*rad,h,L.y+Math.sin(a+k*tw)*rad);tree.push(add({p:[at(0,1.75,-.4),at(.25,.8,1.6),at(.62,1.28,4.1),at(1,.75,8.6)],r0:.62,r1:.34,grow:1,glow:.35,sway:.012,kind:'tree',thorn:.6}));}
 for(let i=0;i<7;i++){const a=-.35+i/6*(Math.PI/2+.7),d=3.2+r()*2.6,w=(r()-.5)*1.5,at=(k,o,h)=>V(L.x+Math.cos(a)*k-Math.sin(a)*o,h,L.y+Math.sin(a)*k+Math.cos(a)*o);tree.push(add({p:[at(.7,0,.9),at(1.7,w*.4,.75),at(d*.7,w,.1),at(d,w*1.5,-.12)],r0:.36,r1:.05,grow:1,glow:.4,sway:0,kind:'tree',curl:0}));}
 for(let i=0;i<6;i++){const a=-2.4+i*.95,at=(k,h)=>V(L.x+Math.cos(a)*k,h,L.y+Math.sin(a)*k);tree.push(add({p:[at(.4,4.6),at(1.6,6.4),at(3.1,6.2),at(4.2,4.4)],r0:.3,r1:.03,grow:1,glow:.25,sway:.09,kind:'tree',curl:.9}));}
 {const x=L.x+L.front,y=L.y+L.front,h=L.heart;for(let i=0;i<7;i++){const a=i/7*TAU+.3,c=Math.cos(a),s=Math.sin(a),at=(k,f)=>V(x+c*k*.707+f*.707,h+s*k*1.15,y-c*k*.707+f*.707);tree.push(add({p:[at(1.5,-.5),at(1.35,.42),at(.85,.98),at(.18+.12*(i%3),.86)],r0:.2,r1:.025,grow:1,glow:.8,sway:.01,kind:'tree',thorn:.7}));}}
 // 문지기를 묶은 뿌리: 등장에서 끊긴다
 const e=S.e;for(let i=0;i<6;i++){const a=i/6*TAU+.4,c=Math.cos(a),s=Math.sin(a),b=a+2.3;bind.push(add({p:[V(e.x+c*1.9,-.2,e.y+s*1.9),V(e.x+c*1.5,1.5+(i%3)*.4,e.y+s*1.5),V(e.x+Math.cos(b)*.9,.9+(i%2)*.8,e.y+Math.sin(b)*.9),V(e.x-c*.2,1.6+(i%3)*.35,e.y-s*.2)],r0:.2,r1:.09,grow:1,glow:.5,sway:.02,kind:'bind'}));}
 wingSet();stageSet();build();}
const RINGK=[1,.94,.87];
/* 국면이 바뀔 때마다 둘레가 조여 오고 뿌리가 더 붉게 뛴다 */
function stageSet(){const up=S.mode!=='sleep'&&S.mode!=='intro',q=ribs(RINGK[S.stage]);for(let i=0;i<q.length;i++){const o=ring[i];if(!o){ring.push(add({...q[i],grow:up?.98:0,to:up?1:0,glow:.35,kind:'ring',speed:4.2}));continue;}o.p1=q[i].p;o.p0=o.p.map(v=>v.slice());o.shift=0;o.to=up?1:0;}for(const r of ring)r.glow=.35+S.stage*.3;for(const r of tree)r.glow=.35+S.stage*.3;}
function undress(){gashes[0]=gashes[1]=null;roots.length=wings.length=bits.length=0;tree=[];ring=[];bind=[];teth=[];drop();}
function burst(){const e=S.e;rumble(1,1.3);S.wave=[0,1.8];shake(1);thump(1);slowmo(.25,.3);
 for(const r of bind){r.life=r.age+1.5;r.petAt=.35;kick(r,(r.p[0][0]-e.x)*7,6,(r.p[0][2]-e.y)*7);}bind=[];
 ring.forEach((r,i)=>{r.to=1;r.wait=.05+Math.abs(i-5.5)*.055;});spray(e.x,1.5,e.y,'feather',34,4.6);spray(e.x,.8,e.y,'chip',30,6);nameCard();}
function turnArt(n){const e=S.e;rumble(.9,1.1);for(const r of ring)kick(r,(r.p[3][0]-LAYOUT.cx)*1.6,4.5,(r.p[3][2]-LAYOUT.cy)*1.6);for(const f of moult())if(bits.length<CAP)bits.push({kind:'feather',x:e.x+f.x,h:1.7,y:e.y+f.y,vx:f.vx,vy:f.vy,vh:f.vh,r:Math.random()*TAU,w:(Math.random()-.5)*5,age:0,life:2.2+Math.random()*1.4,s:f.s});spray(e.x,.6,e.y,'ember',24,4);
 const k=9,to=S.haul||e;if(S.haul)for(let i=0;i<4;i++){const q=S.haul,o=(i-1.5)*.45,d=Math.hypot(q.x-q.x0,q.y-q.y0)||1,nx=-(q.y-q.y0)/d*o,ny=(q.x-q.x0)/d*o,at=(u,h,w)=>V(mix(q.x,q.x0,u)+nx*w,h,mix(q.y,q.y0,u)+ny*w);add({p:[at(-.1,-.2,1.6),at(.3,.5+i%2*.3,1.3),at(.7,.9,.8),at(1,1.1,.3)],r0:.16,r1:.05,curl:.2,glow:1,speed:9,wait:i*.02,life:.85,kind:'spike'});}
 for(let i=0;i<k;i++){const a=i/k*TAU+n,c=Math.cos(a),s=Math.sin(a);add({p:[V(to.x+c*1.2,-.2,to.y+s*1.2),V(to.x+c*1.5,1.1,to.y+s*1.5),V(to.x+c*2.2,1.7,to.y+s*2.2),V(to.x+c*2.9,.9+(i%3)*.3,to.y+s*2.9)],r0:.2,r1:.03,curl:.8,glow:1,speed:7,wait:.35+i*.02,life:1.7,kind:'spike'});}}
/* 고리 하나가 솟는다: 틈을 뺀 둘레를 따라 뿌리 창이 바깥으로 기울어 뚫고 나온다 */
function ringArt(q){const gapless=[],n=Math.round(q.r*TAU/(low()?.95:.62)),r=rng(q.i*31+7);for(let i=0;i<n;i++){const a=i/n*TAU+(r()-.5)*.06;if(!inGap({...q,gap:q.gap+.06},a))gapless.push(a);}
 for(const a of gapless){const c=Math.cos(a),s=Math.sin(a),h=1.55+r()*1.15,d=q.r-.25+r()*.5,l=.25+r()*.5,x=S.ultX,y=S.ultY,t=(r()-.5)*.5;add({p:[V(x+c*(d-.15),-.3,y+s*(d-.15)),V(x+c*d,h*.4,y+s*d),V(x+c*(d+l*.5)-s*t,h*.8,y+s*(d+l*.5)+c*t),V(x+c*(d+l)-s*t,h,y+s*(d+l)+c*t)],r0:.2+r()*.1,r1:.015,glow:2.1,speed:11,wait:r()*.05,life:.74+r()*.2,sway:0,kind:'spike'});}
 for(let i=0;i<gapless.length;i+=3)spray(S.ultX+Math.cos(gapless[i])*q.r,.2,S.ultY+Math.sin(gapless[i])*q.r,i%2?'chip':'ember',2,3.4);S.wave=[q.r-.6,.8];}
/* 굵은 뿌리: 심장 나무에서 뻗어 나와(1) 베는 자리를 지나 문지기의 등으로(2) 이어진다. 두 조각이 만나는 곳이 베는 자리 */
function tether(){const c=S.cut,e=S.e,L=LAYOUT.tree,x=c.x,y=c.y,h=.95;const dx=x-L.x,dy=y-L.y;
 teth=[add({p:[V(L.x+dx*.12,1.6,L.y+dy*.12),V(L.x+dx*.4,2.9,L.y+dy*.4),V(x-dx*.12,1.5,y-dy*.12),V(x,h,y)],r0:.5,r1:.36,glow:1.3,speed:3.4,sway:.02,kind:'tether'}),
  add({p:[V(x,h,y),V(x+(e.x-x)*.2,.55,y+(e.y-y)*.2),V(x+(e.x-x)*.6,2.3,y+(e.y-y)*.6),V(e.x,1.75,e.y)],r0:.36,r1:.2,glow:1.3,speed:4.5,wait:.28,sway:.03,kind:'tether'})];shake(.35);}
/* 진이 굵은 뿌리를 타고 들어가고, 새 뿌리 넷이 문지기의 몸을 휘감았다 스민다 */
function rewrap(){const e=S.e;for(const r of teth){r.glow=2.6;kick(r,0,2.4,0);}for(let i=0;i<4;i++){const a=i/4*TAU+.6,b=a+2.1,c=Math.cos(a),s=Math.sin(a);add({p:[V(e.x+c*1.3,-.2,e.y+s*1.3),V(e.x+c*1.05,.9,e.y+s*1.05),V(e.x+Math.cos(b)*.75,1.2+i*.18,e.y+Math.sin(b)*.75),V(e.x-c*.45,1.7+i*.12,e.y-s*.45)],r0:.17,r1:.04,glow:1.8,speed:3.2,wait:i*.08,sway:.02,life:2.6,kind:'wrap'});}spray(e.x,1.2,e.y,'ember',16,2.6);}
/* 벤 쪽으로 쏠려 튀는 조각 */
function chips(x,h,y,dx,dy,side,k){const n=Math.round((low()?6:12)*k)+3;for(let i=0;i<n&&bits.length<CAP;i++){const f=i%3===0?'ember':'chip',v=(2.2+Math.random()*3.8)*(.7+k*.6),q=side*(.5+Math.random()*.9);bits.push({kind:f,x:x+(Math.random()-.5)*.3,h:h+(Math.random()-.5)*.5,y:y+(Math.random()-.5)*.3,vx:(dx*.35-dy*q)*v,vy:(dy*.35+dx*q)*v,vh:1.2+Math.random()*2.8,r:Math.random()*TAU,w:(Math.random()-.5)*18,age:0,life:f==='ember'?.35+Math.random()*.4:.55+Math.random()*.5,s:f==='ember'?.09+Math.random()*.07:.12+Math.random()*.15*(1+k)});}}
function chop(h){const c=S.cut;for(const r of teth){kick(r,(Math.random()-.5)*2,3.2,(Math.random()-.5)*2);r.glow=1.3+h*.7;}spray(c.x,.95,c.y,'chip',10,4.4);spray(c.x,.95,c.y,'ember',10,3.6);shake(.22);}
function severed(ok){const c=S.cut;if(!c||c.dead)return;c.dead=1;const[a,b]=teth;teth=[];if(!a)return;if(!ok){for(const r of[a,b]){r.to=0;r.speed=2.4;r.life=r.age+1.2;}return;}
 /* 끊긴 두 끝이 팽팽하던 힘으로 튕겨 나간다 */const L=LAYOUT.tree,dx=c.x-L.x,dy=c.y-L.y,e=S.e;a.free=true;b.free=true;a.rest=[-dx*.45,2.6,-dy*.45];b.rest=[(e.x-c.x)*.5,-.55,(e.y-c.y)*.5];kick(a,-dx*4,16,-dy*4);kick(b,(e.x-c.x)*6,9,(e.y-c.y)*6);a.petAt=.7;a.life=a.age+3.2;/* 보스 쪽 토막은 튕긴 뒤 곧장 땅속으로 끌려 들어간다: 무릎 꿇는 몸을 가리지 않게 */b.kind='stub';b.to=0;b.speed=3.4;b.life=b.age+.8;
 spray(c.x,1,c.y,'chip',34,6.4);spray(c.x,1,c.y,'ember',34,5.2);S.wave=[Math.hypot(c.x-LAYOUT.cx,c.y-LAYOUT.cy),1.2];}
function dieArt(){const e=S.e,L=LAYOUT.tree;S.wave=[0,2.2];S.cut={x:mix(e.x,L.x,.32),y:mix(e.y,L.y,.32),hits:0,dead:0};for(const r of teth)r.life=r.age+.01;teth=[];tether();for(const r of teth){r.grow=1;r.wait=0;}S.fell=false;
 for(const r of roots){if(teth.includes(r))continue;const d=Math.hypot(r.x-e.x,r.y-e.y);if(r.kind==='tree'){r.petAt=1.5+d*.09;r.keep=true;}else{r.petAt=.45+d*.13;r.life=r.age+2.2+d*.13;}}for(const w of wings)w.free=clock.game+1.1+w.i*.012;}
/* 먹 한 획이 걷히면 뿌리가 끊겨 튀고 깃이 쏟아진다. 마지막에는 굳은 나무가 가라앉아 길이 열린다 */
function dieStep(){const e=S.e;if(!S.fell&&paper<=0){S.fell=true;severed(true);rumble(1,1.4);for(const r of roots)if(r.kind!=='tether'&&r.kind!=='stub')kick(r,(r.p[3][0]-e.x)*1.4,5,(r.p[3][2]-e.y)*1.4);spray(e.x,1.6,e.y,'feather',44,5.2);spray(e.x,1,e.y,'ember',20,4);}
 if(!S.sunk&&S.t>4.4){S.sunk=true;shake(.35);for(const r of tree){r.to=0;r.speed=.9;r.life=r.age+3.4;}}}
/* 뿌리에 묶인 날개: 깃 하나하나가 따로 접히고 펴진다 */
function wingSet(){const L=LAYOUT.tree,put=(x,h,y,side,size,ph,lift)=>{const n=low()?12:20;for(const row of[0,1,2])for(let i=0;i<n;i++)wings.push({x,h,y,side,size,ph,lift,k:(i+(row===1?.5:0))/(n-1),row,i:wings.length,free:0,j:((i*37+row*11)%10)/10-.5});};
 put(L.x+1.15,3.1,L.y-.3,1,3.5,0,.25);put(L.x-.3,3.1,L.y+1.15,-1,3.5,.5,.25);put(19.7+AT.x,2.3,8.3+AT.y,1,2.2,1.7,-.35);put(10.4+AT.x,2.1,16.8+AT.y,-1,2.1,2.6,-.35);}
/* 깃 하나의 자리: 팔(어깨→손목)을 따라 뿌리내리고, 바깥 칼깃은 길게 펴지고 안쪽은 아래로 늘어진다 */
function feather(w,t,B){const sh=Math.sin(t*.9+w.ph)*.1+Math.sin(t*2.1+w.ph)*.03+B*.07+(S.mode==='turn'?Math.sin(S.t*13)*.2*(1-ease(S.t/1.7)):0),k=w.k,out1=clamp(1-k/.5),arm=clamp((k-.5)/.5),W=w.size,wx=.36,wy=.44+w.lift*.4+sh*.6;
 const ox=(k<.5?wx+.1*out1:wx*(1-arm))*W,oy=(k<.5?wy+.06*out1:wy*(1-Math.pow(arm,1.5)))*W,ang=(k<.5?mix(-1.12,.62+w.lift,Math.pow(out1,1.15)):mix(-1.12,-1.62,arm))+sh*(.6+out1)+w.j*.05,len=W*(k<.5?mix(.62,.86,Math.sin(Math.PI*.5*Math.min(1,out1*1.5))*(1-.22*Math.pow(out1,4))):mix(.62,.34,arm))*[1,.56,.3][w.row]*(1+w.j*.08);return[ox*w.side,oy,w.side>0?ang:Math.PI-ang,len];}
const CAP=180;function spray(x,h,y,kind,n,v){if(low())n=Math.ceil(n*.45);for(let i=0;i<n&&bits.length<CAP;i++){const a=Math.random()*TAU,s=v*(.35+Math.random()*.65),f=kind==='feather';bits.push({kind,x:x+Math.cos(a)*.2,h,y:y+Math.sin(a)*.2,vx:Math.cos(a)*s*.7,vy:Math.sin(a)*s*.7,vh:s*(f?.95:.75)+1.4,r:Math.random()*TAU,w:(Math.random()-.5)*(f?5:14),age:0,life:f?2.6+Math.random()*1.8:kind==='ember'?.5+Math.random()*.6:.7+Math.random()*.5,s:f?.34+Math.random()*.26:kind==='ember'?.1+Math.random()*.08:.16+Math.random()*.16});}}

// ── 움직임 ── 뿌리는 끝에 달린 용수철로 휘청인다
function darkTo(){return S.mode==='sleep'?.6:S.mode==='intro'?(S.snapped?.42:.2):S.mode==='turn'?.24:S.mode==='ult'?.46:S.mode==='dead'?mix(.3,1,ease((S.t-2.6)/2)):.76-.07*S.stage;}
function animate(dt){clock.game+=dt;if(!S)return;S.dark=S.dark===undefined?1:S.dark+(darkTo()-S.dark)*(1-Math.exp(-dt*5));const t=clock.game;S.flinch*=Math.exp(-dt*6.5);S.punch*=Math.exp(-dt*9);S.wave[0]+=dt*7.5;S.wave[1]*=Math.exp(-dt*.9);
 const want=S.mode==='sleep'?0:S.mode==='intro'?(S.snapped?5.2:1.2*ease(S.t/1.4)):S.mode==='dead'?0:5.2+S.stage*1.4;S.open+=(want-S.open)*(1-Math.exp(-dt*(S.mode==='dead'?.8:3.2)));
 for(let i=roots.length-1;i>=0;i--){const r=roots[i];if(r.wait>0){r.wait-=dt;continue;}r.age+=dt;const end=r.life-r.age;if(end<=0){roots.splice(i,1);continue;}
  const to=r.kind==='spike'&&end<.24?0:r.to,d=to-r.grow;r.grow+=Math.sign(d)*Math.min(Math.abs(d),dt*r.speed*(to<r.grow?.55:1));
  if(r.p1){r.shift=Math.min(1,(r.shift||0)+dt*1.1);const k=ease(r.shift);for(let a=0;a<4;a++)for(let b=0;b<3;b++)r.p[a][b]=mix(r.p0[a][b],r.p1[a][b],k);if(r.shift>=1)r.p1=null;}
  const K=r.free?26:70,C=r.free?3.2:5.5;for(let a=0;a<3;a++){r.v[a]+=((r.rest[a]-r.o[a])*K-r.v[a]*C)*dt;r.o[a]=clamp(r.o[a]+r.v[a]*dt,-5,5);}
  if(r.petAt>0){r.petT=(r.petT||0)+dt;const k=clamp((r.petT-r.petAt)/.7);r.pet=k;if(!r.keep)r.crumb=clamp((r.petT-r.petAt-.55)/1.1);}
  if(r.pet>.2&&r.crumb>0&&r.crumb<1&&bits.length<CAP-20&&Math.random()<dt*5){const q=r.p[1+(Math.random()*3|0)];bits.push({kind:'ash',x:q[0],h:Math.max(.2,q[1]),y:q[2],vx:(Math.random()-.5)*.8,vy:(Math.random()-.5)*.8,vh:.5,r:Math.random()*6,w:2,age:0,life:1.6,s:.16+Math.random()*.16});}}
 for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.age+=dt;if(b.age>=b.life){bits.splice(i,1);continue;}const f=b.kind==='feather'||b.kind==='ash',drag=Math.exp(-dt*(f?2.3:1.1));b.vx*=drag;b.vy*=drag;b.vh=b.vh*(f?drag:1)-dt*(f?1.5:13);if(f){b.x+=Math.sin(b.age*3+b.r)*dt*.5;b.r+=Math.cos(b.age*3+b.r)*dt*1.6;}b.x+=b.vx*dt;b.y+=b.vy*dt;b.h+=b.vh*dt;b.r+=b.w*dt*(b.h>.05?1:0);if(b.h<.05){b.h=.05;b.vh=f?0:-b.vh*.3;b.vx*=.6;b.vy*=.6;if(f)b.w=0;}}}

// ── 메시 ── 뿌리는 관 하나를 정점 셰이더에서 휘어 그린다(인스턴스 묶음 하나 = 그리기 한 번)
const MAX=150,MAXW=260;let X=null;/* {T, back, front, …} */
function rootGeo(T,seg,rad){const pos=[],idx=[],row=rad+1;for(let i=0;i<=seg;i++)for(let j=0;j<=rad;j++)pos.push(i/seg,j/rad*TAU,1);
 for(let i=0;i<seg;i++)for(let j=0;j<rad;j++){const a=i*row+j,b=a+row;idx.push(a,a+1,b,b,a+1,b+1);}
 /* 가시: 겉에서 끝 쪽으로 비스듬히 선 작은 뿔 */
 const r=rng(5);for(let k=0;k<11;k++){const u=.12+k*.074,a=k*2.4+r()*.5,w=.3,n=pos.length/3,du=.018;pos.push(u-du,a-w,.86,u-du,a+w,.86,u+du*1.4,a,.86,u+.055,a,2.25+r()*.7);idx.push(n,n+3,n+1,n+1,n+3,n+2,n+2,n+3,n);}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
 for(const n of['iA','iB','iC','iD','iK','iS']){const a=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);}g.instanceCount=0;return g;}
const ROOT_VS=`attribute vec4 iA,iB,iC,iD,iK,iS;uniform float uT,uLine;varying vec3 vN;varying vec2 vU;varying float vH;varying vec4 vK;varying float vSeed;varying vec3 vP;
vec3 bez(float u){float v=1.-u;vec3 p=v*v*v*iA.xyz+3.*v*v*u*iB.xyz+3.*v*u*u*iC.xyz+u*u*u*iD.xyz;float s=iS.x*40.;p+=vec3(sin(uT*1.1+u*4.+s),.4*sin(uT*.9+u*3.+s*1.7),cos(uT*.8+u*3.5+s))*iS.z*u*u*2.;return p;}
/* 끝이 소용돌이로 말린다 */
vec3 curve(float u,vec3 pn){float c=iS.y;if(c<.01||u<.6)return bez(u);float w=(u-.6)/.4;vec3 q=bez(.6),d=normalize(bez(.61)-bez(.59)),n=normalize(cross(pn,d));float R=.72*c,ang=w*8.2,k=R*(1.-.78*w);return q+n*R-n*k*cos(ang)+d*k*sin(ang)+pn*w*.35*c;}
void main(){float g=iK.x,u=position.x*g;vec3 pn=cross(iB.xyz-iA.xyz,iD.xyz-iA.xyz);float L=length(pn);pn=L>.02?pn/L:vec3(.64,.08,-.76);
 vec3 c=curve(u,pn),t=normalize(curve(min(1.,u+.012),pn)-curve(max(0.,u-.012),pn)),n=normalize(cross(pn,t)+vec3(1e-4)),b=cross(t,n);float s=iS.x*40.;
 float r=mix(iA.w,iD.w,pow(position.x,.8))*min(1.,g*1.6+.15);r*=1.+.16*sin(u*19.+s)+.1*sin(u*41.+s*2.);float a=position.y;
 float ridge=position.z<1.01&&position.z>.99?1.+.17*sin(a*4.+u*11.+s)+.07*sin(a*9.-u*17.+s):mix(1.,position.z,iS.w);r*=1.-smoothstep(.9,1.,position.x)*.96;
 vec3 N=n*cos(a)+b*sin(a),p=c+N*(r*ridge+(r>.004?uLine*(.55+.9*smoothstep(0.,.3,r)):0.));vN=N;vU=vec2(a/6.2832,u*(length(iD.xyz-iA.xyz)+1.));vH=p.y;vK=iK;vSeed=iS.x;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const ROOT_FS=`precision highp float;uniform sampler2D uBark;uniform float uT,uBeat,uLine,uShow;uniform vec3 uHeart,uTone;uniform vec4 uHero;varying vec3 vN;varying vec2 vU;varying float vH;varying vec4 vK;varying float vSeed;varying vec3 vP;
void main(){vec4 b=texture2D(uBark,vec2(vU.x*2.+vSeed,vU.y*.34+vSeed*3.));float pet=vK.y,cr=vK.z;if(cr>0.&&b.b<cr*1.05)discard;
 vec2 sc=(gl_FragCoord.xy-uHero.xy)/uHero.zw;float al=uShow<.5?1.:mix(.24,1.,smoothstep(.55,1.15,length(sc)));
 if(uLine>0.){gl_FragColor=vec4(mix(vec3(.028,.018,.026),vec3(.16),pet*.4),al);return;}
 vec3 N=normalize(vN);float k=dot(N,normalize(vec3(-.5,.78,.38)))+(b.r-.5)*.75;float s1=smoothstep(-.08,.06,k),s2=smoothstep(.46,.62,k),s3=smoothstep(.93,1.02,k);
 vec3 c=mix(vec3(.082,.055,.058),vec3(.204,.137,.112),s1);c=mix(c,vec3(.42,.305,.22),s2);c=mix(c,vec3(.784,.647,.486),s3*.75);c*=.62+.55*b.r;
 /* 심장 쪽 빛과 바닥 틈의 붉은 되비침 */
 float hd=distance(vP,uHeart);vec3 hl=normalize(uHeart-vP);float hb=pow(max(0.,dot(N,hl)*.6+.4),2.)*exp(-hd*.28)*(.35+uBeat);c+=vec3(.95,.13,.09)*hb*.75*(1.-pet);
 float under=max(0.,-N.y*.7+.45)*exp(-max(0.,vH)*.8);c+=vec3(.8,.09,.07)*under*(.25+.7*uBeat)*min(1.4,vK.w)*(1.-pet);
 /* 껍질 틈으로 흐르는 핏줄 */
 float run=.55+.45*sin(vU.y*2.6-uT*3.2+vSeed*20.);float ve=b.g*vK.w*(.28+.72*uBeat)*run*(1.-pet);c+=vec3(1.,.19,.1)*ve*.9+vec3(1.,.62,.35)*ve*ve*.5;
 vec3 ash=mix(vec3(.2,.195,.2),vec3(.66,.64,.62),smoothstep(-.1,.9,k));c=mix(c,ash,pet);if(cr>0.){float e=smoothstep(.09,0.,b.b-cr*1.05);c=mix(c,vec3(1.,.42,.16),e*.8);}
 gl_FragColor=vec4(c*uTone,al);}`;
/* 껍질 무늬: R 결(소용돌이 옹이), G 핏줄, B 부서지는 순서 */
function barkTex(T){const n=256,d=new Uint8Array(n*n*4),r=rng(3),g=[];const grid=(m)=>{const a=new Float32Array(m*m);for(let i=0;i<a.length;i++)a[i]=r();return(x,y)=>{x=(x%1+1)%1*m;y=(y%1+1)%1*m;const i=x|0,j=y|0,u=ease(x-i),v=ease(y-j),q=(a,b)=>g[0][(b%m)*m+a%m];g[0]=a;return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v);};};
 const A=grid(6),B=grid(13),C=grid(41),knots=[[.3,.3,.17],[.78,.68,.2],[.2,.84,.11]];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n;let wx=u+(A(u,v)-.5)*.2+(B(u,v)-.5)*.05,h=.5+.5*Math.sin(wx*TAU*8);for(const[kx,ky,kr]of knots){let dx=u-kx,dy=v-ky;dx-=Math.round(dx);dy-=Math.round(dy);const l=Math.hypot(dx,dy);if(l<kr){const w=ease(1-l/kr);h=mix(h,.5+.5*Math.sin(l*TAU*26-Math.atan2(dy,dx)),ease(w*2));}}
  const o=(y*n+x)*4,ve=1-Math.abs(A(u*1+.3,v+.1)*2-1)*7-(1-B(u,v))*.35;d[o]=clamp(h*.7+C(u,v)*.38-.04)*255;d[o+1]=clamp(ve)*255;d[o+2]=clamp(B(u,v)*.62+C(u,v)*.42)*255;d[o+3]=255;}
 const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;}
/* 바닥 틈: 가운데에서 갈라져 나가는 금(R), 먹으로 번진 가장자리(G), 소용돌이 결(B) */
function crackTex(T){const n=low()?512:1024,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),r=rng(41),m=n/2;g.fillStyle='#000';g.fillRect(0,0,n,n);const lines=[];
 const walk=(x,y,a,w,l,dep)=>{const p=[[x,y,w]];let s=0;while(s<l&&w>.35){a+=(r()-.5)*.62;const d=n*.012*(1+r());x+=Math.cos(a)*d;y+=Math.sin(a)*d;s+=d;w*=.966;p.push([x,y,w]);if(dep<3&&r()<.13)walk(x,y,a+(r()<.5?-1:1)*(.5+r()*.7),w*.66,l*(.25+r()*.3),dep+1);}lines.push(p);};
 for(let i=0;i<13;i++)walk(m+Math.cos(i/13*TAU)*n*.03,m+Math.sin(i/13*TAU)*n*.03,i/13*TAU+(r()-.5)*.3,n*.0085*(.7+r()*.7),n*(.3+r()*.17),0);
 g.lineCap='round';g.globalCompositeOperation='lighter';const draw=(col,k,b)=>{g.strokeStyle=col;g.shadowColor=col;g.shadowBlur=b;for(const p of lines)for(let i=1;i<p.length;i++){g.lineWidth=Math.max(.6,p[i][2]*k);g.beginPath();g.moveTo(p[i-1][0],p[i-1][1]);g.lineTo(p[i][0],p[i][1]);g.stroke();}};
 draw('#003c00',3.1,n*.006);draw('#009000',1.9,0);draw('#ff0000',.8,0);g.shadowBlur=0;
 g.strokeStyle='#0000ff';for(let q=0;q<9;q++){const a0=q/9*TAU;g.beginPath();for(let i=0;i<=90;i++){const k=i/90,a=a0+k*3.1,R=n*.5*k;g.lineTo(m+Math.cos(a)*R,m+Math.sin(a)*R);}g.lineWidth=n*.008;g.stroke();}
 const t=new T.CanvasTexture(c);t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;return t;}
const GROUND_FS=`precision highp float;uniform sampler2D uMap,uBark;uniform float uOpen,uBeat,uT,uDie,uStage;uniform vec2 uWave,uO;uniform vec4 uR[4];uniform vec4 uQ[4];uniform vec3 uCut;uniform vec4 uWho;varying vec2 vP;
/* 문지기와 영웅이 선 자리의 금은 식어 어둡다: 붉은 바닥에 붉은 몸이 묻히지 않게 */
void main(){float d=length(vP),who=max(smoothstep(2.7,1.1,length(vP-uWho.xy)),smoothstep(1.7,.6,length(vP-uWho.zw)));vec4 m=texture2D(uMap,vP/19.+.5);if(m.g<.03&&m.r<.3&&uWave.y<.02&&uCut.z<=0.&&uQ[0].w+uQ[1].w+uQ[2].w+uQ[3].w<=0.)discard;float nz=texture2D(uBark,vP*.11).b;float open=smoothstep(uOpen,uOpen-1.5,d+nz*1.2);
 float core=smoothstep(.35,.8,m.r)*open,rim=smoothstep(.12,.6,m.g)*open;float w=exp(-pow((d-uWave.x)/.55,2.))*uWave.y;
 vec3 c=vec3(.025,.014,.02);float a=rim*.8;float heat=((.25+uBeat*.64)*(1.-.8*who)+w*1.6)*(1.-uDie)*smoothstep(uOpen+.4,uOpen*.25,d);c=mix(c,vec3(1.,.15,.09)*(.55+.45*heat)+vec3(.9,.55,.28)*max(0.,heat-.75)*.8,core*clamp(heat+.1,0.,1.));a=max(a,core*.96);a*=1.-.5*who*(1.-clamp(w*1.4,0.,1.));
 float glow=m.g*open*heat*.5;c+=vec3(.75,.08,.05)*glow*(1.-core);a=max(a,glow*.62);float wv=w*.22*(1.-uDie)*smoothstep(7.5,4.,d);c=mix(c,vec3(.9,.12,.08),wv*(1.-a));a=max(a,wv);
 for(int i=0;i<4;i++){vec4 r=uR[i],q=uQ[i];if(q.w<=0.)continue;vec2 v=vP-uO;float e=length(v),an=atan(v.y,v.x),df=abs(mod(an-r.z+3.14159265,6.2831853)-3.14159265);df=min(df,3.14159265-df);float gp=smoothstep(q.x-.035/r.x*2.,q.x+.035/r.x*2.,df),bd=abs(e-r.x)/r.y;if(bd>1.12)continue;
  float in1=smoothstep(1.,.93,bd)*gp,ed=smoothstep(.8,.94,bd)*in1+smoothstep(q.x+.1/r.x*2.,q.x,df)*in1;float hatch=.55+.45*sin((an*r.x*3.4+(e-r.x)*4.)+nz*5.);float fill=smoothstep(q.y*1.08,q.y*1.08-.16,bd);
  /* 띠 아래 바닥 뿌리는 어둡게 눌러, 붉은 뿌리와 붉은 띠가 섞이지 않게 한다 */c=mix(c,vec3(.05,.02,.03),in1*q.w*.8);a=max(a,in1*q.w*.5);
  float A=in1*(.3+.4*fill*hatch)+ed*.7;A*=q.w;vec3 C=mix(vec3(.72,.03,.05),vec3(1.,.42,.24),clamp(ed*.9+fill*q.y*.6,0.,1.));c=mix(c,C,clamp(A*1.5,0.,1.));a=max(a,min(.72,A));}
 if(uCut.z>0.){float e=length(vP-uCut.xy);float ring=smoothstep(.09,0.,abs(e-1.05-.1*uBeat))*.8;c=mix(c,vec3(1.,.82,.48),ring);a=max(a,ring*uCut.z);}
 if(a<.01)discard;gl_FragColor=vec4(c,a);}`;
const DARK_FS=`precision highp float;uniform vec4 uM0,uM1;uniform vec4 uL[3];uniform vec3 uTint;uniform vec4 uHs;uniform float uDark,uPaper,uBeat;varying vec2 vS;
void main(){vec2 g=uM0.xy+uM0.zw*vS.x+uM1.xy*vS.y;float l=0.;for(int i=0;i<3;i++){float d=distance(g,uL[i].xy);l=max(l,uL[i].w*(1.-smoothstep(uL[i].z*.35,uL[i].z,d)));}
 vec2 h=(vS-uHs.xy)*vec2(uHs.w,1.);float hh=exp(-dot(h,h)*uHs.z);float k=mix(1.,mix(uDark,1.06,l),step(.001,1.-uDark));vec3 add=uTint*(1.-k)*.35+vec3(.52,.05,.04)*hh*(.18+.6*uBeat)*(1.-uDark)*1.6;
 vec3 pp=vec3(.93,.9,.83)*(1.-.12*smoothstep(.5,1.4,length(vS)));gl_FragColor=vec4(mix(add,pp,uPaper),k*(1.-uPaper));}`;
const HEART_VS=`uniform float uBeat,uT;varying vec3 vN,vP;void main(){vec3 p=position;float a=atan(p.z,p.x);float lob=1.+.16*sin(a*2.+p.y*2.4)+.07*sin(p.y*7.+a*3.)+.03*sin(a*9.-p.y*11.);p*=lob*(1.+.15*uBeat);p.y*=1.28;p.x+=.18*p.y;vN=normalize(mat3(modelMatrix)*normalize(p));vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const HEART_FS=`precision highp float;uniform sampler2D uBark;uniform float uBeat,uPet,uLine,uT;varying vec3 vN,vP;void main(){if(uLine>0.){gl_FragColor=vec4(.03,.01,.015,1.);return;}vec3 N=normalize(vN),E=normalize(vec3(.62,.49,.62));float a=atan(vP.z,vP.x)/6.2832;vec4 b=texture2D(uBark,vec2(a*2.+.1,vP.y*.42+.2));vec4 b2=texture2D(uBark,vec2(a*3.+vP.y*.5,vP.y*.8));float k=dot(N,normalize(vec3(-.35,.75,.55)))+(b.r-.5)*.7,f=1.-max(0.,dot(N,E));
 vec3 c=mix(vec3(.13,.006,.02),vec3(.5,.03,.045),smoothstep(-.12,.12,k));c=mix(c,vec3(.86,.16,.11),smoothstep(.42,.6,k));c=mix(c,vec3(1.,.72,.55),smoothstep(.98,1.08,k)*.8);
 float ve=max(smoothstep(.2,.6,b.g),smoothstep(.45,.8,b2.g)*.7);c=mix(c,vec3(.16,.01,.03),ve*.75*(1.-uBeat));c+=vec3(1.,.42,.16)*ve*uBeat*.95;float in1=(1.-f)*(1.-f);c+=vec3(1.,.24,.1)*in1*(.08+.75*uBeat);c*=1.-.62*f*f;c=mix(c,vec3(.42,.41,.41)*(.55+k*.5),uPet);gl_FragColor=vec4(c,1.);}`;
/* 깃: 심·결·먹선·찢긴 끝을 한 장에. 옆 칸은 조각·불티·재 */
function bitTex(T){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),r=rng(77);
 g.save();g.translate(0,0);const top=x=>{const k=x/256;return 26+Math.sin(Math.PI*Math.pow(k,.62))*30*(1-k*.25);};
 g.beginPath();g.moveTo(8,64);for(let x=8;x<=246;x+=6)g.lineTo(x,64-top(x)*.72*(x>232?(250-x)/18:1)-(r()<.18?-7:0));g.lineTo(252,62);for(let x=246;x>=8;x-=6)g.lineTo(x,64+top(x)*.95*(x>226?(250-x)/24:1)-(r()<.2?9:0));g.closePath();
 const q=g.createLinearGradient(0,0,256,0);q.addColorStop(0,'#8f8380');q.addColorStop(.4,'#d9d0c6');q.addColorStop(1,'#f2ebdf');g.fillStyle=q;g.fill();g.save();g.clip();g.lineWidth=1.6;for(let i=0;i<58;i++){const x=10+i*4.3;g.strokeStyle=i%4?'rgba(70,56,60,.34)':'rgba(40,28,34,.6)';g.beginPath();g.moveTo(x,64);g.quadraticCurveTo(x+12,40,x+26,6);g.moveTo(x,64);g.quadraticCurveTo(x+14,94,x+30,126);g.stroke();}
 g.fillStyle='rgba(96,20,26,.5)';for(let i=0;i<7;i++){g.beginPath();g.ellipse(20+r()*70,40+r()*50,10+r()*16,3+r()*5,r(),0,TAU);g.fill();}g.restore();g.lineWidth=5;g.strokeStyle='#120c10';g.stroke();g.lineWidth=4;g.strokeStyle='#3a2a2c';g.beginPath();g.moveTo(2,64);g.quadraticCurveTo(130,58,246,62);g.stroke();g.restore();
 /* 뿌리 조각 */g.save();g.translate(256,0);g.fillStyle='#4b3835';g.strokeStyle='#0d090c';g.lineWidth=7;g.beginPath();g.moveTo(14,70);g.lineTo(70,40);g.lineTo(150,34);g.lineTo(244,58);g.lineTo(168,78);g.lineTo(96,96);g.closePath();g.fill();g.stroke();g.strokeStyle='#8a6f63';g.lineWidth=5;g.beginPath();g.moveTo(48,62);g.lineTo(148,46);g.stroke();g.restore();
 /* 불티 */g.save();g.translate(0,128);g.fillStyle='#ff5a26';g.beginPath();g.moveTo(10,64);g.lineTo(110,40);g.lineTo(246,64);g.lineTo(110,86);g.closePath();g.fill();g.fillStyle='#ffd79a';g.beginPath();g.moveTo(60,64);g.lineTo(116,54);g.lineTo(200,64);g.lineTo(116,73);g.closePath();g.fill();g.restore();
 /* 재 */g.save();g.translate(256,128);g.fillStyle='#8f8b87';g.strokeStyle='#2a2628';g.lineWidth=6;g.beginPath();for(let i=0;i<9;i++){const a=i/9*TAU,R=36+r()*34;g[i?'lineTo':'moveTo'](128+Math.cos(a)*R*1.5,64+Math.sin(a)*R*.8);}g.closePath();g.fill();g.stroke();g.restore();
 const t=new T.CanvasTexture(c);t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=2;return t;}
const QUAD_VS=`attribute vec4 iX,iY,iC;uniform vec3 uR,uU;varying vec2 vU;varying vec4 vC;void main(){vec2 q=position.xy;q.y+=iY.z*q.x*q.x;float c=cos(iY.x),s=sin(iY.x);vec2 o=vec2(q.x*c-q.y*iY.y*s,q.x*s+q.y*iY.y*c)*iX.w;vec3 p=iX.xyz+uR*o.x+uU*o.y;vU=uv*vec2(.5)+vec2(mod(iY.w,2.)*.5,iY.w>1.5?0.:.5);vC=iC;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const QUAD_FS=`precision highp float;uniform sampler2D uMap;varying vec2 vU;varying vec4 vC;void main(){vec4 t=texture2D(uMap,vU);if(t.a<.4)discard;gl_FragColor=vec4(t.rgb*vC.rgb,t.a*vC.a);}`;
function quadGeo(T,max,seg){const p=[],u=[],ix=[];for(let i=0;i<=seg;i++){const k=i/seg;p.push(k,-.15,0,k,.15,0);u.push(k,0,k,1);if(i<seg){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}}const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);for(const n of['iX','iY','iC']){const a=new T.InstancedBufferAttribute(new Float32Array(max*4),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);}g.instanceCount=0;return g;}
/* 깊은 한 칼: 화면을 보는 초승달 먹 획. 먼저 칼끝이 지나가고(.09초) 마른 붓 자국이 남아 갈라지며 사라진다(.3초) */
const CUT_VS=`uniform vec3 uP,uR,uU;uniform vec4 uC;varying vec2 vU;void main(){float t=uv.x,a=(t-.5)*2.5,w=pow(max(0.,sin(3.14159*t)),.8)*.62;vec2 q=vec2(sin(a),cos(a)*.62-.3)*(1.7+uv.y*w*(uv.y>0.?1.:.55))*uC.y;q.x*=uC.z;float c=cos(uC.x),s=sin(uC.x);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(uP+uR*q.x+uU*q.y,1.);}`;
const CUT_FS=`precision highp float;uniform sampler2D uBark;uniform vec4 uC;varying vec2 vU;void main(){float k=uC.w,head=smoothstep(0.,.28,k)*1.12,t=vU.x;if(t>head)discard;float n=texture2D(uBark,vec2(t*.35+.1,vU.y*.9+.3)).b,fine=texture2D(uBark,vec2(t*.6,vU.y*3.1)).r,gone=smoothstep(.3,1.,k);
 float dry=smoothstep(gone*1.25-.18,gone*1.25+.05,.25+.6*n+.25*fine+.2*(1.-abs(vU.y))-.12*t);float e=vU.y,edge=smoothstep(.45,.8,e)*(1.-smoothstep(.86,1.,e)),lead=smoothstep(head-.22,head,t)*(1.-smoothstep(.3,.45,k));
 float hot=1.-smoothstep(.22,.5,k),core=smoothstep(-.75,-.1,e)*(1.-smoothstep(.55,.8,e));vec3 c=mix(vec3(.32,.02,.035),vec3(.86,.1,.09),smoothstep(-.6,.7,e));float hair=texture2D(uBark,vec2(t*.9,e*1.7+.2)).b;c=mix(c,vec3(1.,.95,.88),core*hot*smoothstep(.12,.4,hair+.35*(1.-abs(e))-.25*t));c=mix(c,vec3(.07,.02,.03),(1.-hot)*(1.-edge)*.75);c=mix(c,vec3(1.,.97,.9),lead*.9);
 float a=dry*smoothstep(1.,.8,abs(e))*mix(.92,.62,smoothstep(.1,.4,k));if(a<.02)discard;gl_FragColor=vec4(c,a);}`;
function cutGeo(Tn){const g=new Tn.PlaneGeometry(1,1,30,4),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)*2-1);return g;}
/* R2464 베인 자국: 껍질이 벌어져 진이 비치고 흰 속살 가시가 칼이 민 쪽으로 튄다(시트 qa/r2464/gash.py, 4×3칸, 한 칸 1/30초). 게임 시간으로 넘기므로 멈칫하는 동안 터지는 칸이 머문다 */
const GASH=Object.freeze({src:'assets/r2464/bark-gash.webp',n:12,step:1/30,size:Object.freeze([2.3,2.4,2.5,2.7,3.4]),alpha:.666,h:1.25,off:.3});
const GASH_VS=`uniform vec3 uP,uR,uU;uniform vec4 uC;varying vec2 vU;void main(){vec2 q=position.xy*uC.y;q.y*=uC.z;float c=cos(uC.x),s=sin(uC.x);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);vU=vec2((mod(uC.w,4.)+uv.x)*.25,1.-(floor(uC.w*.25)+1.-uv.y)/3.);gl_Position=projectionMatrix*viewMatrix*vec4(uP+uR*q.x+uU*q.y,1.);}`;
const GASH_FS=`precision highp float;uniform sampler2D uMap;uniform float uA;varying vec2 vU;void main(){vec4 t=texture2D(uMap,vU);if(t.a<.02)discard;gl_FragColor=vec4(t.rgb,t.a*uA);}`;
let gashAt=0;const gashes=[null,null];
/* 화면에서 칼이 민 쪽(오른쪽·위가 +) */
const gashTurn=(dx,dy)=>Math.atan2(-(dx+dy)*.5,dx-dy);
function gash(e,dx,dy,side,k,h){gashes[gashAt]={at:clock.game,x:e.x-dx*GASH.off,y:e.y-dy*GASH.off,h,a:gashTurn(dx,dy)+side*.22,d:side,s:GASH.size[k]};gashAt^=1;}
function stroke(e,side){S.stroke={at:clock.real,x:e.x,y:e.y,h:1.35,a:side*(.35+Math.random()*.35),d:side};}
function build(){const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);if(X||!r?.scene||!r.T?.InstancedBufferGeometry||typeof document==='undefined')return;const Tn=r.T;
 const dead=[],keep=o=>(dead.push(o),o),bark=keep(barkTex(Tn)),crack=keep(crackTex(Tn)),bit=keep(bitTex(Tn)),u={uT:{value:0},uBeat:{value:0},uBark:{value:bark},uHeart:{value:new Tn.Vector3(LAYOUT.tree.x+LAYOUT.tree.front,LAYOUT.tree.heart,LAYOUT.tree.y+LAYOUT.tree.front)},uHero:{value:new Tn.Vector4(0,0,1,1)},uTone:{value:new Tn.Vector3(1,1,1)}};
 const mesh=(g,m,order,name)=>{const q=new Tn.Mesh(keep(g),keep(m));q.name='r2460-'+name;q.frustumCulled=false;q.layers.set(3);q.renderOrder=order;q.userData.r1055Skip=true;q.userData.r451=true;q.matrixAutoUpdate=true;r.scene.add(q);return q;};
 const rm=(line,front)=>new Tn.ShaderMaterial({vertexShader:ROOT_VS,fragmentShader:ROOT_FS,uniforms:{...u,uLine:{value:line},uShow:{value:front?1:0}},side:line?Tn.BackSide:Tn.FrontSide,transparent:true,blending:front?Tn.NormalBlending:Tn.NoBlending,depthTest:true,depthWrite:true,toneMapped:false});
 const gb=rootGeo(Tn,low()?14:20,8),gf=rootGeo(Tn,low()?14:20,8),N=Tn.NormalBlending;X={T:Tn,r,dead,u,gb,gf,meshes:[]};const M=q=>(X.meshes.push(q),q);
 X.dark=M(mesh(new Tn.PlaneGeometry(2,2),new Tn.ShaderMaterial({vertexShader:'varying vec2 vS;void main(){vS=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:DARK_FS,uniforms:{uM0:{value:new Tn.Vector4()},uM1:{value:new Tn.Vector4()},uL:{value:[0,1,2].map(()=>new Tn.Vector4(0,0,1,0))},uTint:{value:new Tn.Vector3(.05,.03,.07)},uHs:{value:new Tn.Vector4(0,0,6,1.8)},uDark:{value:1},uPaper:{value:0},uBeat:u.uBeat},transparent:true,depthTest:false,depthWrite:false,toneMapped:false,blending:Tn.CustomBlending,blendSrc:Tn.OneFactor,blendDst:Tn.SrcAlphaFactor,blendSrcAlpha:Tn.ZeroFactor,blendDstAlpha:Tn.OneFactor}),-90000,'dark'));
 const pg=new Tn.PlaneGeometry(19,19);pg.rotateX(-Math.PI/2);X.ground=M(mesh(pg,new Tn.ShaderMaterial({vertexShader:'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:GROUND_FS,uniforms:{uMap:{value:crack},uBark:{value:bark},uOpen:{value:0},uBeat:u.uBeat,uT:u.uT,uDie:{value:0},uStage:{value:0},uWave:{value:new Tn.Vector2(9,0)},uO:{value:new Tn.Vector2()},uR:{value:[0,1,2,3].map(()=>new Tn.Vector4(1,1,0,0))},uQ:{value:[0,1,2,3].map(()=>new Tn.Vector4())},uCut:{value:new Tn.Vector3()},uWho:{value:new Tn.Vector4(99,99,99,99)}},transparent:true,blending:N,depthTest:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),-89000,'ground'));X.ground.position.set(LAYOUT.cx,.03,LAYOUT.cy);
 M(mesh(gb,rm(.05,false),-88000,'root-ink'));M(mesh(gb,rm(0,false),-87990,'root'));
 const hg=new Tn.IcosahedronGeometry(.7,9),hm=l=>new Tn.ShaderMaterial({vertexShader:HEART_VS,fragmentShader:HEART_FS,uniforms:{uBeat:u.uBeat,uT:u.uT,uBark:{value:bark},uPet:X.pet||(X.pet={value:0}),uLine:{value:l}},side:l?Tn.BackSide:Tn.FrontSide,toneMapped:false,transparent:true,blending:Tn.NoBlending});X.heart=M(mesh(hg,hm(0),-87980,'heart'));X.heart.position.copy(u.uHeart.value);
 const quad=(max,seg,order,name)=>{const g=quadGeo(Tn,max,seg);return M(mesh(g,new Tn.ShaderMaterial({vertexShader:QUAD_VS,fragmentShader:QUAD_FS,uniforms:{uMap:{value:bit},uR:X.uR||(X.uR={value:new Tn.Vector3(Math.SQRT1_2,0,-Math.SQRT1_2)}),uU:X.uU||(X.uU={value:new Tn.Vector3(0,1,0)})},side:Tn.DoubleSide,transparent:true,depthTest:true,depthWrite:true,toneMapped:false}),order,name));};
 X.wing=quad(MAXW,5,-87970,'wing');X.bit=quad(CAP,3,89000,'bit');
 X.cut=M(mesh(cutGeo(Tn),new Tn.ShaderMaterial({vertexShader:CUT_VS,fragmentShader:CUT_FS,uniforms:{uP:{value:new Tn.Vector3()},uR:X.uR,uU:X.uU,uC:{value:new Tn.Vector4(0,1,1,0)},uBark:{value:bark}},side:Tn.DoubleSide,transparent:true,blending:N,depthTest:false,depthWrite:false,toneMapped:false}),89500,'cut'));
 {const tx=keep(new Tn.TextureLoader().load(GASH.src));tx.anisotropy=2;X.gash=gashes.map((_,i)=>{const m=M(mesh(new Tn.PlaneGeometry(1,1),new Tn.ShaderMaterial({vertexShader:GASH_VS,fragmentShader:GASH_FS,uniforms:{uP:{value:new Tn.Vector3()},uR:X.uR,uU:X.uU,uC:{value:new Tn.Vector4(0,1,1,0)},uA:{value:GASH.alpha},uMap:{value:tx}},side:Tn.DoubleSide,transparent:true,blending:N,depthTest:false,depthWrite:false,toneMapped:false}),89400+i,'gash-'+i));m.visible=false;return m;});}
 M(mesh(gf,rm(.045,true),88000,'root-ink-front'));M(mesh(gf,rm(0,true),88010,'root-front'));}
const hushed=new Map();
function drop(){for(const[o,m]of hushed)o.layers.mask=m;hushed.clear();cine(false);nameEl?.remove?.();nameEl=null;inkCss(false);if(!X)return;for(const m of X.meshes)m.removeFromParent();for(const d of X.dead)G(()=>d.dispose());X=null;}
const put4=(a,i,x,y,z,w)=>{const q=a.array,o=i*4;q[o]=x;q[o+1]=y;q[o+2]=z;q[o+3]=w;};
/* 매 장면: 값만 옮겨 담는다 */
let bpm=54;function paint(r){const show=!!S&&here();if(!show){if(X)for(const m of X.meshes)m.visible=false;return;}if(!X)build();if(!X||X.r!==r)return;for(const m of X.meshes){m.visible=true;if(m.parent!==r.scene)r.scene.add(m);}
 hush(r,S.mode,S.dark,hushed);const t=clock.game,e=S.e,p=P(),dead=S.mode==='dead',dk=dead?ease((S.t-1)/2):0;bpm=dead?42:[56,74,98][S.stage];const beat=S.mode==='intro'&&!S.snapped?Math.max(pulse(S.t,mix(60,110,S.t/S.snap))):pulse(t,bpm),B=Math.max(beat,S.flinch)*(1-dk*.6),u=X.u;u.uT.value=t;u.uBeat.value=B;
 const c=r.camera;c.updateMatrixWorld();const V3=X.v||(X.v=new X.T.Vector3()),scr=(x,h,y)=>{V3.set(x,h,y).project(c);return[V3.x,V3.y];};
 X.uR.value.set(1,0,0).applyQuaternion(c.quaternion);X.uU.value.set(0,1,0).applyQuaternion(c.quaternion);
 // 뿌리: 문지기보다 앞에 선 것은 몸들 위에, 영웅 둘레에서는 비켜 그린다
 const size=r.renderer.getDrawingBufferSize(X.sz||(X.sz=new X.T.Vector2())),hs=scr(p.x,.9,p.y),unit=Math.abs(scr(p.x,1.9,p.y)[1]-hs[1])*size.y/2;u.uHero.value.set((hs[0]+1)/2*size.x,(hs[1]+1)/2*size.y,unit*1.25,unit*1.9);
 const cnt=[0,0],gs=[X.gb,X.gf],line=Math.min(e.x+e.y,p.x+p.y)+.2;for(const o of roots){if(o.grow<=.004||o.crumb>=1)continue;const f=o.kind==='tree'||o.kind==='tether'||o.kind==='stub'?0:o.kind==='bind'?(o.x+o.y>e.x+e.y?1:0):o.x+o.y>line?1:0,g=gs[f],i=cnt[f];if(i>=MAX)continue;cnt[f]++;const a=g.attributes,q=o.p,k=o.o;
  put4(a.iA,i,q[0][0],q[0][1],q[0][2],o.r0);put4(a.iB,i,q[1][0]+k[0]*.2,q[1][1]+k[1]*.2,q[1][2]+k[2]*.2,0);put4(a.iC,i,q[2][0]+k[0]*.62,q[2][1]+k[1]*.62,q[2][2]+k[2]*.62,0);put4(a.iD,i,q[3][0]+k[0],q[3][1]+k[1],q[3][2]+k[2],o.r1);put4(a.iK,i,o.grow,o.pet,o.crumb,o.glow);put4(a.iS,i,o.seed,o.curl,o.sway,o.thorn);}
 for(const f of[0,1]){const g=gs[f];g.instanceCount=cnt[f];for(const n of['iA','iB','iC','iD','iK','iS']){const a=g.attributes[n];a.clearUpdateRanges?.();a.addUpdateRange?.(0,cnt[f]*4);a.needsUpdate=true;}for(const m of X.meshes)if(m.geometry===g)m.visible=cnt[f]>0;}
 // 날개
 {const g=X.wing.geometry,a=g.attributes;let n=0;for(const w of wings){if(n>=MAXW)break;const fr=w.free>0&&t>w.free?t-w.free:0;if(fr>3)continue;const[ox,oy,A,len]=feather(w,t,B),ux=X.uR.value,fall=fr*fr*.35,dr=Math.sin(fr*3+w.i)*.4*Math.min(1,fr),dz=w.row*.05+w.k*.02;
   put4(a.iX,n,w.x+ux.x*(ox+dr)+dz,Math.max(.1,w.h+oy-fall),w.y+ux.z*(ox+dr)+dz,len);put4(a.iY,n,A+fr*(w.i%2?1.1:-1.3),w.side*[.92,1.25,1.7][w.row],-.13*w.side,0);const s=[.6,.78,.95][w.row]*mix(1,.8,w.k)*(1+w.j*.16),red=.14*B;put4(a.iC,n,s+red,s*.965,s*.97,clamp(3-fr));n++;}g.instanceCount=n;for(const k of['iX','iY','iC'])a[k].needsUpdate=true;}
 {const g=X.bit.geometry,a=g.attributes;let n=0;for(const b of bits){const k=b.age/b.life,al=clamp((1-k)*3),s=b.kind==='feather'?1:b.kind==='chip'?.9:1;put4(a.iX,n,b.x,b.h,b.y,b.s*(b.kind==='feather'?1.5:2));put4(a.iY,n,b.r,b.kind==='feather'?.8+.5*Math.sin(b.age*4+b.r):1.25,b.kind==='feather'?-.12:0,b.kind==='feather'?0:b.kind==='chip'?1:b.kind==='ember'?2:3);put4(a.iC,n,s,s,s,al);n++;}g.instanceCount=n;X.bit.visible=n>0;for(const k of['iX','iY','iC'])a[k].needsUpdate=true;}
 // 바닥
 {const q=X.ground.material.uniforms;q.uOpen.value=S.open;q.uWave.value.set(S.wave[0],S.wave[1]);q.uDie.value=dk;{const p=P(),e=S.e;q.uWho.value.set(e.x-LAYOUT.cx,e.y-LAYOUT.cy,p?p.x-LAYOUT.cx:99,p?p.y-LAYOUT.cy:99);}for(let i=0;i<4;i++){const z=S.ult?.[i],Q=q.uQ.value[i];if(!z||S.t<z.warn||S.t>z.at+.32){Q.w=0;continue;}q.uO.value.set(S.ultX-LAYOUT.cx,S.ultY-LAYOUT.cy);q.uR.value[i].set(z.r,z.half,z.a,0);Q.set(z.gap,clamp((S.t-z.warn)/(z.at-z.warn)),0,ease((S.t-z.warn)/.18)*(1-ease((S.t-z.at-.05)/.27)));}const cu=S.cut&&!S.cut.dead?S.cut:null;q.uCut.value.set(cu?cu.x-LAYOUT.cx:0,cu?cu.y-LAYOUT.cy:0,cu?.75:0);}
 {const q=S.stroke,k=q?(clock.real-q.at)/.42:9;X.cut.visible=k>=0&&k<1;if(X.cut.visible){const z=X.cut.material.uniforms;z.uP.value.set(q.x,q.h,q.y);z.uC.value.set(q.a,1,q.d,k);}}
 gashes.forEach((q,i)=>{const m=X.gash[i],f=q?Math.floor((clock.game-q.at)/GASH.step+1e-6):-1;if(!(m.visible=f>=0&&f<GASH.n))return;const z=m.material.uniforms;z.uP.value.set(q.x,q.h,q.y);z.uC.value.set(q.a,q.s,q.d,f);});
 // 어둠과 빛 웅덩이, 심장의 붉은 숨
 {const q=X.dark.material.uniforms,inv=(sx,sy)=>{const a=V3.set(sx,sy,-1).unproject(c),x0=a.x,y0=a.y,z0=a.z,b=V3.set(sx,sy,1).unproject(c),k=y0/(y0-b.y);return[x0+(b.x-x0)*k,z0+(b.z-z0)*k];},o=inv(0,0),a=inv(1,0),b=inv(0,1);q.uM0.value.set(o[0],o[1],a[0]-o[0],a[1]-o[1]);q.uM1.value.set(b[0]-o[0],b[1]-o[1],0,0);
  q.uDark.value=S.dark>.995?1:S.dark;const bl=S.mode==='intro'&&!S.snapped?ease((S.t-1.3)/.8):1;q.uL.value[0].set(e.x,e.y,S.mode==='intro'?3.4:6.5,bl*(dead?.9:1));q.uL.value[1].set(p.x,p.y,5,S.mode==='intro'&&!S.snapped?.25:.92);q.uL.value[2].set(LAYOUT.tree.x+1,LAYOUT.tree.y+1,2.8+.7*B,.45+.35*B);const h=scr(u.uHeart.value.x,u.uHeart.value.y,u.uHeart.value.z);q.uHs.value.set(h[0],h[1],4.2/Math.max(.4,(X.heartK=Math.abs(scr(u.uHeart.value.x,u.uHeart.value.y+1,u.uHeart.value.z)[1]-h[1])*9)),size.x/size.y);q.uPaper.value=paper>0?1:0;}
 cine(S.mode==='intro'&&S.t>.05&&S.t<S.end-.9||dead&&S.t<4.9);nameTick();X.pet.value=dk*.45;{const k=[.9,1,1.16][S.stage]*(1-.2*dk)*(dead?1-ease((S.t-4.6)/2):1);X.heart.visible=k>.02;X.heart.scale.setScalar(Math.max(.01,k));}inkCss(paper>0);}

// ── 화면 겹 ── 이름 붓글씨, 처치의 먹 한 획
let inkOn=false,slash=null;let cineOn=false;function cine(v){G(()=>ROOMS().hush(v));if(v===cineOn)return;cineOn=v;css();G(()=>document.body.classList.toggle('r2460Cine',v));}
function inkCss(v){if(v===inkOn)return;inkOn=v;const c=X?.r?.renderer?.domElement;if(c)c.style.filter=v?'grayscale(1) contrast(3.2) brightness(1.05)':'';const st=G(()=>document.getElementById('stage'),null);if(!st)return;if(v){if(!slash){slash=document.createElement('div');slash.id='r2460Slash';slash.setAttribute('aria-hidden','true');slash.innerHTML='<svg viewBox="0 0 1000 560" preserveAspectRatio="none"><filter id="r2460B" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".011 .09" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="R" yChannelSelector="G"/></filter><g fill="#C5162A" filter="url(#r2460B)"><path d="M22 492C210 392 470 262 985 40C760 190 520 322 232 452C150 488 60 512 22 492Z"/><path d="M96 512C300 424 420 372 610 270C470 372 330 440 150 520ZM560 232C690 176 800 122 930 52C820 132 700 192 590 240Z" opacity=".9"/><path d="M700 236l16 9-12 13-15-9ZM742 268l8 5-6 8-8-6ZM330 452l22 8-14 17-20-9ZM288 500l9 5-8 9-9-6ZM842 170l12 5-9 11-10-6Z"/></g></svg>';}st.appendChild(slash);}else slash?.remove?.();}
function css(){if(document.getElementById('r2460Css'))return;const s=document.createElement('style');s.id='r2460Css';s.textContent="#stage::before,#stage::after{content:'';position:absolute;left:0;right:0;height:0;background:#050406;z-index:6;pointer-events:none;transition:height .45s cubic-bezier(.3,0,.2,1)}#stage::before{top:0}#stage::after{bottom:0}body.r2460Cine #stage::before,body.r2460Cine #stage::after{height:10%}body.r2460Cine #stage>*:not(canvas):not(#r2460Name):not(#r2460Slash):not(#vignetteR100):not(#ambienceR100):not(#darkR123):not(#r2130Veil):not(#hurtFlashR101):not(#passiveEnvironmentR62):not(#cinemaR114):not(#r182Cone),body.r2460Cine #hint,body.r2460Cine #r1141Narr.music,body.r2460Cine>header,body.r2460Cine>footer{opacity:0!important;transition:none!important}#r2460Slash{position:absolute;inset:0;z-index:4;pointer-events:none}#r2460Slash svg{width:100%;height:100%;display:block}#r2460Name{position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);z-index:5;pointer-events:none;text-align:center;color:#f3ece0;font-family:'SWInk','Nanum Brush Script','Nanum Myeongjo',serif;line-height:1;white-space:nowrap}#r2460Name b{display:block;font-weight:400;font-size:clamp(44px,11.5vh,118px);text-shadow:0 0 2px #0a0709,0 3px 0 #0a0709,0 0 26px #0a0709,0 0 60px #7d0f18}#r2460Name i{display:block;height:3px;margin:.6em auto 0;width:74%;background:linear-gradient(90deg,transparent,#C5162A 18%,#C5162A 82%,transparent)}";document.head.appendChild(s);}
let nameEl=null;function nameCard(){if(S.named||typeof document==='undefined')return;S.named=true;const st=G(()=>document.getElementById('stage'),null);if(!st)return;css();nameEl?.remove?.();const d=nameEl=document.createElement('div');d.id='r2460Name';d.setAttribute('aria-hidden','true');const b=document.createElement('b');b.textContent=String(S.e.name||'').replace(/\s*\([^)]*\)\s*$/,'')||'뿌리의 문지기';d.appendChild(b);d.appendChild(document.createElement('i'));d.style.opacity='0';st.appendChild(d);d.at=clock.real;}
function nameTick(){const d=nameEl;if(!d)return;const t=clock.real-d.at,k=out(t/.26);if(t>2.1||!S){d.remove();nameEl=null;return;}d.style.opacity=(k*(1-ease((t-1.65)/.45))).toFixed(3);d.style.transform='translate(-50%,-50%) scale('+(mix(1.8,1,k)+t*.012).toFixed(4)+')';}

// ── 엔진에 잇기 ──
const like=(w,b)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;};
function halt(e){if(e.attack)e.attack=null;if(e.rangedWindup>0)e.rangedWindup=0;const a=e.r61Action;if(a&&!a.cancelled){a.cancelled=true;e.r61BusyUntil=0;}if(e.r1210?.mode)e.r1210.mode=null;}
const drawn=new WeakSet();
function wrapRender(){const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);if(!r||drawn.has(r)||typeof r.render!=='function')return;drawn.add(r);const b=r.render;r.render=like(function(...a){if(S||X)try{paint(this);}catch(e){fail(e);}return b.apply(this,a);},b);}
let lastReal=0;
function install(){if(installed||typeof tick!=='function'||typeof tickEnemies!=='function')return installed;installed=true;css1();
 {const b=tick;tick=like(function(dt,...a){let d=dt;if(S&&slow.left>0&&dt>0){const use=Math.min(dt,slow.left);slow.left-=use;if(slow.left<1e-6)slow.left=0;d=dt-use*(1-slow.k);}if(paper>0)paper-=dt;const r=b.call(this,d,...a);try{clock.real+=dt;clock.dt=dt;step(d,dt);animate(d);wrapRender();}catch(e){fail(e);}return r;},b);}
 {const b=tickEnemies;tickEnemies=like(function(...a){const e=S&&S.holdTo>T()&&alive(S.e)?S.e:null;if(!e)return b.apply(this,a);const kept=[[e,e.graceUntil,S.hx,S.hy]];for(const v of S.room.enemies)if(mineOf(v))kept.push([v,v.graceUntil,v.x,v.y]);for(const[v]of kept){halt(v);v.graceUntil=T()+1;}try{return b.apply(this,a);}finally{for(const[v,g,x,y]of kept){v.graceUntil=g;v.x=x;v.y=y;}}},b);}
 if(typeof cameraTick==='function'){const b=cameraTick;cameraTick=like(function(...a){try{return camera(b,this,a,clamp(clock.dt||0,0,.1));}catch(e){fail(e);raw=null;return undefined;}},b);}
 if(typeof hitEnemy==='function'){const b=hitEnemy;hitEnemy=like(function(e,v,src,...a){const h=S&&e===S.e?e.hp:0;if(h>0)S.lastHp=h;const r=b.call(this,e,v,src,...a);if(h>0&&S&&e===S.e&&e.hp>0&&e.hp<h)e.hp=stand(h,e.hp);if(h>0&&e.hp<h&&e.hp>0&&src?.friendly!==false&&S&&(S.mode==='fight'||S.mode==='ult'||S.mode==='turn'&&duel()))try{struck(e,S.mode==='turn');}catch(x){fail(x);}return r;},b);}
 if(typeof hurt==='function'){const b=hurt;hurt=like(function(v,q,...a){const mine=S&&(S.mode==='fight'||S.mode==='ult')&&here()&&byBoss(q),p=mine?P():null,h=p?.hp,r=b.call(this,v,q,...a);if(p&&P()===p&&p.hp<h&&p.hp>0)try{wounded(h-p.hp);}catch(x){fail(x);}return r;},b);}
 if(typeof killEnemy==='function'){const b=killEnemy;killEnemy=like(function(e,...a){if(S&&e===S.e&&!e.deadRecorded){const from=Math.min(S.lastHp,e.maxHp),h=stand(from,Math.min(0,e.hp));if(h>0){e.hp=h;return;}}return b.call(this,e,...a);},b);}
 /* 처치 장면이 끝난 뒤에 다음 이야기로 */
 if(typeof finishEncounter==='function'){const b=finishEncounter;finishEncounter=like(function(...a){if(S&&here()&&!roomKind()&&S.room===R()&&(S.mode==='dead'?S.t<RULE.hold:S.e.hp<=0)&&!calm()){S.later=()=>b.apply(this,a);return;}return b.apply(this,a);},b);}
 GIM()?.on?.(ev=>{try{heard(ev);}catch(e){fail(e);}});
 if(typeof showSettings==='function'){const b=showSettings;showSettings=like(function(...a){const r=b.apply(this,a);G(()=>{const g=document.querySelector('#panel .settings')||document.querySelector('.settings');if(g&&!document.getElementById('r2460Set')){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.id='r2460Set';c.checked=on;c.onchange=()=>set(c.checked);l.appendChild(c);l.appendChild(document.createTextNode(' 첫 보스 무대 연출(뿌리의 문지기)'));g.appendChild(l);}});return r;},b);}
 return true;}
const css1=()=>{};
function set(v){on=typeof v==='object'?v?.on!==false:!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on&&S)leave();return on;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_FIRST_BOSS_R2460__=Object.freeze({revision:REV,pure,install,set,
 /* 이 보스전을 이 무대가 맡고 있나(R1641 등장 카드·전환 그림과 R1640 의 2D 뿌리는 이때 쉰다) */
 owns:e=>!!S&&here()&&(!e||e===S.e),sig,/* 처치 장면이 도는 동안(R3080 의 정산이 기다린다) */ending:()=>!!S&&here()&&!calm()&&(S.mode==='dead'?S.t<RULE.dead:!(S.e.hp>0)),layout:()=>({cx:LAYOUT.cx,cy:LAYOUT.cy,tree:{x:LAYOUT.tree.x,y:LAYOUT.tree.y}}),flinch:()=>S?.flinch||0,tethered:()=>!!X&&!!S?.cut&&!S.cut.dead,
 inspect:()=>({revision:REV,on,installed,mode:S?.mode||null,t:S?.t||0,stage:S?.stage||0,open:S?.open||0,flinch:S?.flinch||0,ult:S?.ult?S.ult.map(q=>({...q})):null,ultAt:S?.ultAt||0,roots:roots.length,bits:bits.length,meshes:X?X.meshes.length:0,cam:{...cam},stubs:roots.filter(r=>r.kind==='stub').map(r=>r.grow),hold:S?.holdTo||0,stats:{...stats},lastError}),
 qa:(k,v)=>{if(!S)return false;if(k==='t')S.t=v;else if(k==='ult')startUlt();else if(k==='again'){S.seen=false;S.t=0;}return true;}});
})();
