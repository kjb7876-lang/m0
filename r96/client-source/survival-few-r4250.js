/* R4250 무한생존 '적고 강한 싸움' — 하데스의 방 싸움처럼.
 * 사용자 2026-12-31 06:35Z "몹의 자체스펙을 크게 높이고 몹수를 줄이고 몹크기를 조금 키워서 화면 채우고 몹도 강화해서 스킬사용하게하고", 06:37Z "다크소울이나 하데스쪽느낌으로 가자 무한생존도".
 *   ① 수: 예전 열세 마리를 몸 넷(강한 몹 4몫·약한 몹 1몫·강한 몹 4몫·정예 4몫)이 대신한다. 한꺼번에 나와 있는 몸은 PC 11·저사양 7까지. 물결의 몫 합과 보상(경험치·정화 결정·코어 회복·폭주 게이지) 합은 예전과 같다.
 *   ② 몸: 강한 몹과 정예는 크게 버티고 크게 그린다. 약한 몹은 한 방이고 코어로 걷는다.
 *   ③ 차례: 이야기 모드의 일기토(R1685)를 여기서도 연다. 한 번에 하나~셋만 나서고 나머지는 둘러선다. 빗나가면 틈이 열린다.
 *   ④ 예고: 강한 몹의 준비가 길고, 짧은 박자와 긴 박자가 섞인다. 크게 맞으면 준비가 끊긴다.
 *   ⑤ 스킬: 쏘는 몹은 있던 원거리 공격(R1210, 함께 둘까지), 근접 몹은 돌진 베기. 몸을 뒤로 물리며 젖혔다가 겨눈 쪽으로 곧게 달린다(순간이동 아님, 하나씩). 바닥 예고는 쓰지 않는다: 몸만 보고 피한다.
 *   바꾸지 않는 것: 보스·정예 물결의 중간보스·둥지·사냥터·문 안의 일기토·탑·협동. 처음부터 켜져 있다(사용자 2026-12-31 08:07Z "무한생존을 이 '적고 강한 싸움'으로 기본 전환"). 끄기 'storyworld.r4250.few' {"on":false} 또는 난이도 창의 칸. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SURVIVAL_FEW_R4250__)return;
const REV='R4250-survival-few-1',KEY='storyworld.r4250.few',prefs={on:true};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.on===false)prefs.on=false;}catch(_){}
const stats={bodies:0,stood:0,runs:0,runHits:0,runMisses:0,cancels:0,staggers:0,punished:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,400);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const T=()=>typeof time==='number'&&fin(time)?time:0,here=()=>G(()=>room,null)||null,hero=()=>G(()=>player&&player.hp>0?player:null,null),SV=()=>window.__STORYWORLD_SURVIVAL_R600__?.wings,HD=()=>window.__STORYWORLD_HERO_DEFENSE_R720__;

// ── 규칙(순수) ── hp 는 예전 몹·정예 체력의 배수, hits 는 영웅 평타 몇 대 몫(약한 몹)
const RULE=Object.freeze({
 strong:Object.freeze({n:4,hp:1.8,damage:1.5,scale:1.25,body:1.12,beats:Object.freeze([1.3,1.15,1.75])}),
 elite:Object.freeze({n:4,hp:1.15,damage:1.3,scale:1.3,body:1.12,beats:Object.freeze([1.2,1.9])}),
 weak:Object.freeze({n:1,hits:.8,damage:1,scale:1,body:1,beats:Object.freeze([1])}),
 lead:Object.freeze({n:4,damage:1,scale:1,body:1,beats:Object.freeze([1])})});
const CYCLE=Object.freeze(['strong','weak','strong','elite']);
const rankAt=k=>CYCLE[((Math.floor(k)||0)%4+4)%4];
function lineup(total,k0){const out=[];let left=fin(+total)?Math.floor(+total):0;for(let k=k0||0;left>0;k++){const rank=rankAt(k),n=Math.min(RULE[rank].n,left);out.push({rank,n});left-=n;}return out;}
const capOf=(c,low)=>{const v=fin(+c)?+c:30;return low?clamp(Math.round(v*.27),5,7):clamp(Math.round(v*.23),8,11);};
const leadsOf=d=>d==='easy'?1:d==='hard'||d==='nightmare'?3:2;
const beat=(rank,i)=>{const L=(RULE[rank]||RULE.weak).beats;return L[i%L.length];};
/* 돌진 베기: min·max 시작 거리(칸), windup 예고(초), back 준비하며 물러나는 거리, run 달리는 시간, trails 달린 길에 남는 먹 자취, past 빗나가면 지나치는 거리, short 맞히면 영웅 앞에서 멈추는 거리, wide 길의 반너비, reach 멈춘 자리에서 더 닿는 거리, gap 시작 사이 간격, cd 같은 몹의 쉬는 시간 */
const SKILL=Object.freeze({min:2.3,max:4.6,windup:.85,back:.4,run:.44,trails:3,past:.6,wide:.7,reach:.95,short:.45,gap:1.6,cd:7,dmg:1.25,open:1,openHit:.4});
const runLen=d=>Math.max(1,(+d||0)+SKILL.past),stopLen=d=>Math.max(1,(+d||0)-SKILL.short),runAt=(t,len)=>len*clamp(t/SKILL.run,0,1);
function sweeps(ox,oy,a,len,px,py){if(![ox,oy,a,len,px,py].every(fin))return false;const c=Math.cos(a),s=Math.sin(a),x=px-ox,y=py-oy,t=x*c+y*s;return t>=-.2&&t<=len+SKILL.reach&&Math.abs(y*c-x*s)<=SKILL.wide;}
/* 준비 동안 물러난 거리(칸): 앞 70%에 거의 다 물러나고 버틴다 */const ease=u=>{u=clamp(fin(u)?u:0,0,1);return u*(2-u);},backAt=t=>SKILL.back*ease(t/(SKILL.windup*.7));
/* 몸 휨(키의 비율, + 는 겨눈 쪽): 준비 = 뒤로 젖힘, 돌진 = 앞으로 쏠림, 틈 = 앞으로 무너졌다 흔들리며 바로 섬 */
const LEAN=Object.freeze({back:-.3,fwd:.32,slump:.34});
function lean(mode,t,dur){t=fin(t)?Math.max(0,t):0;if(mode==='windup')return LEAN.back*ease(t/(SKILL.windup*.6));if(mode==='fire')return LEAN.back+(LEAN.fwd-LEAN.back)*ease(t/SKILL.run*2.2);if(mode==='open'){const u=clamp(t/(dur>0?dur:1),0,1);return LEAN.slump*(1-u*u*u)*(.75+.25*Math.cos(t*15));}return 0;}
/* 길 g/len 까지 달렸을 때 남긴 자취 수 */const trailCount=(g,len)=>{let n=0;if(fin(g)&&len>0)for(let i=0;i<SKILL.trails;i++)if(g/len>=(i+.25)/SKILL.trails)n++;return n;};
/* 정화 구슬 막대가 그 위에서 싸우는 몸을 가리지 않게: 구슬이 성하고(75% 위) 싸움이 곁이면 옅게 */const barAlpha=(hp,d)=>!(hp>=.75)||!fin(d)?1:clamp(.28+(d-3)*.48,.28,1);
const mayRun=o=>o.busy<1&&o.since>=SKILL.gap&&!(o.cd>0)&&o.dist>=SKILL.min&&o.dist<=SKILL.max&&o.sees===true;
const STAGGER=Object.freeze({share:.24,within:1.2,open:.8,again:3.4});
/* 틈이 열린 적은 더 아프다 */const PUNISH=1.5;
const staggers=o=>o.winding===true&&o.share>=STAGGER.share&&o.since>=STAGGER.again;

// ── 어디서 ──
const base=()=>{const r=here(),q=r&&r.survivalR600;return !!q&&!q.duelR1430&&!r.towerR1431&&Array.isArray(r.enemies);};
const on=()=>prefs.on&&base()&&G(()=>window.__STORYWORLD_SURVIVAL_SURGE_R2990__.on(),false)===true&&!G(()=>SV().multi(),false)&&!G(()=>SV().S().guest,false);
const mine=r=>on()&&r===here();
const cap=(c,low)=>on()?capOf(c,low):c;
const rankOf=e=>e?.r4250?.rank||null,weight=e=>e?.r4250?.n>0?e.r4250.n:1,scale=e=>RULE[e?.r4250?.rank]?.scale||1;
let serial=0;
const wantsElite=()=>rankAt(serial)==='elite';
/* 방금 나온 몹에게 몫과 몸을 준다. left = 이 물결에 남은 몫. 돌려주는 값 = 이 몸이 가져간 몫 */
function take(e,left,lead){if(!e||!on())return 1;const rank=lead?'lead':e.r600Elite?'elite':rankAt(serial)==='elite'?'strong':rankAt(serial);if(!lead)serial++;const R=RULE[rank],n=Math.max(1,Math.min(R.n,Math.floor(+left)||1));
 e.r4250={rank,n};stats.bodies+=1;stats.stood+=n;
 if(rank==='weak')e.maxHp=e.hp=Math.max(1,Math.round(G(()=>SV().baseAtk(),40)*R.hits/1.66));/* 1.66 = 근접 몹 체력 보정(SW-0035)이 뒤에 곱해지는 몫 */
 else if(R.hp)e.maxHp=e.hp=Math.max(1,Math.round(e.maxHp*R.hp*(n/R.n)**.5));
 if(e.damage>0)e.damage*=R.damage;
 if(rank!=='lead')e.r600Core=rank!=='strong';/* 약한 몹과 정예는 코어로, 강한 몹은 영웅에게 */
 const c=e.combatProfile;if(R.body!==1&&c)e.combatProfile={...c,...(c.bodyBlock?.r>0?{bodyBlock:{...c.bodyBlock,r:c.bodyBlock.r*R.body}}:{}),...(c.attackShape?.range>0?{attackShape:{...c.attackShape,range:c.attackShape.range*R.body}}:{})};
 return n;}

// ── 보상 ── 몫만큼
/* 경험치 조각의 크기는 R600 이 e.r4250.n 을 보고 곱한다 */
if(typeof killEnemy==='function'){const b=killEnemy;killEnemy=function(e,...a){const n=e&&!e.deadRecorded?weight(e):1;const out=b.call(this,e,...a);if(n<=1)return out;
 try{if(e.deadRecorded&&here()?.survivalR600){HD()?.give?.(n-1);const S=SV().S(),st=SV().coreStats();S.core.hp=Math.min(st.max,S.core.hp+st.heal*(n-1));}}catch(x){fail(x);}return out;};}

// ── 틈·휘청 ──
const M=new WeakMap(),mem=e=>{let m=M.get(e);if(!m)M.set(e,m={from:-9,sum:0,last:-99,open:0,beat:0,atk:null,cd:0});return m;};
const open=e=>{const m=e&&typeof e==='object'?M.get(e):null;return m&&e.hp>0?Math.max(0,m.open-T()):0;};
const gapOf=e=>Math.max(open(e),G(()=>+window.__STORYWORLD_DUEL_R1685__.open(e),0)||0);
/* a = 무너지는 쪽 */function gapFor(e,sec,a){const t=T(),m=mem(e);if(fin(a)){m.tilt=a;m.from2=t;m.dur=sec;m.big=true;}m.open=Math.max(m.open,t+sec);e.cd=Math.max(+e.cd||0,sec+.35);}
const windOf=a=>fin(a?.castWindup150)?a.castWindup150:+a?.shape154?.windup||0;
const winding=e=>{const a=e.attack;return own(e)?e.r1210.mode==='windup':!!a&&!a.storyWorldPose5&&!a.committed&&a.elapsed<windOf(a);};
/* 틈에 들어간 피해는 늘 숫자로 보인다(엔진은 세 대에 한 번만 띄운다). 틈마다 첫 대는 큰 숫자와 짧은 멈춤 */
const STOP=.07,digits=f=>f?.type==='text'&&/^\d+$/.test(String(f.text)),numbers=()=>new Map(effects.filter(digits).map(f=>[f,f.text]));let stop=0;
function answer(e,dealt,had){/* 새로 떴거나 R119 가 더해 불어난 숫자 */const m=mem(e),find=()=>effects.filter(f=>digits(f)&&had.get(f)!==f.text).pop();let n=find();if(!n){floatText(Math.round(dealt),e.x,e.y);n=find();}if(!m.big)return;m.big=false;if(n){n.r4250Big=true;/* 숫자 옷(R1693)이 '센 한 방' 크기로 그린다 */n.life=Math.max(n.life,.95);}
 if(!G(()=>settings.reducedMotion,false))stop=STOP;const h=hero(),d=h?Math.hypot(e.x-h.x,e.y-h.y)||1:1;if(h)G(()=>window.__STORYWORLD_HIT_JUICE_R1560__.onHit(e,{heavy:true,killed:e.hp<=0,own:true,dx:(e.x-h.x)/d,dy:(e.y-h.y)/d}),0);}
if(typeof hitEnemy==='function'){const b=hitEnemy;hitEnemy=function(e,v,s,...a){const hp=e?.r4250?e.hp:0,core=!!s?.r600Core;const gap=hp>0&&!core&&+v>0&&gapOf(e)>0,had=gap?numbers():null;if(gap){v*=PUNISH;stats.punished++;}const out=b.call(this,e,v,s,...a);if(gap&&hp>e.hp)try{answer(e,hp-e.hp,had);}catch(x){fail(x);}if(hp>0&&!core/* 코어의 빛줄기는 준비를 끊지 않는다 */&&e.hp>0&&e.hp<hp)try{const t=T(),m=mem(e);if(t-m.from>STAGGER.within||t<m.from){m.from=t;m.sum=0;}m.sum+=hp-e.hp;
  if(staggers({share:m.sum/e.maxHp,since:t<m.last?99:t-m.last,winding:winding(e)})){m.last=t;m.sum=0;if(own(e))finish(e);e.attack=null;e.state='idle';{const h=hero();gapFor(e,STAGGER.open,h?Math.atan2(e.y-h.y,e.x-h.x):NaN);}stats.staggers++;}}catch(x){fail(x);}return out;};for(const k of Object.keys(b))try{hitEnemy[k]=b[k];}catch(_){}}
{const A=window.__STORYWORLD_ACTION_R2130__;if(typeof A?.opening==='function')window.__STORYWORLD_ACTION_R2130__=Object.freeze({...A,opening(e){return Math.max(+A.opening(e)||0,open(e));}});}

// ── 돌진 베기 ── 겨누기 상태는 원거리 공격(R1210)과 같은 칸(e.r1210)에 적어 3D 몸이 그 자세를 그대로 쓴다
const own=e=>!!e?.r1210?.r4250,plain=e=>!!e?.r4250&&e.hp>0&&!e.deadRecorded&&(e.spawnState===undefined||e.spawnState==='active')&&!e.midboss&&!e.boss;
const kindOf=e=>G(()=>window.__STORYWORLD_DYS_RANGED_R1210__.roleFor(e.name),null);
const runner=e=>plain(e)&&(e.r4250.rank==='strong'||e.r4250.rank==='elite')&&!(e.r600Core&&!e.r600Chase)/* 코어로 걷는 정예는 영웅에게 붙은 뒤에만 */&&kindOf(e)!=='ranged';
const held=e=>e.stunned>0||e.frozen>0||e.r1231Bound>0;
const strayed=(e,s)=>Math.hypot(e.x-s.hx,e.y-s.hy)>1;
let startAt=-99,fxs=[];
function begin(e,h,t){const a=Math.atan2(h.y-e.y,h.x-e.x),d=Math.hypot(h.x-e.x,h.y-e.y);let len=runLen(d);for(let k=.25;k<=len;k+=.25)if(G(()=>blocked(e.x+Math.cos(a)*k,e.y+Math.sin(a)*k,.3,room),false)){len=k-.25;break;}if(len<.75)return false;
 e.r1210={r4250:true,prev:e.r1210||null,mode:'windup',kind:null,name:e.name,t0:t,windup:SKILL.windup,aim:{a,x:h.x,y:h.y},hx:e.x,hy:e.y,b:0,len,stop:Math.min(len,stopLen(d)),hit:false,count:e.r1210?.count||0,next:1e9};e.nav=[];e.moving=false;e.r600Core=false;/* 한 번 덤빈 정예는 끝까지 영웅을 쫓는다 */startAt=t;stats.runs++;return true;}
function finish(e){const s=e.r1210;e.rest=0;e.r1210=s.prev;if(!e.r1210)delete e.r1210;mem(e).cd=T()+SKILL.cd+(e.id?String(e.id).length%3:0);}
const reeling=e=>{const m=M.get(e),t=T();return !!m&&e.hp>0&&fin(m.tilt)&&m.open>t&&t>=m.from2&&t-m.from2<m.dur;};
function skillTick(){const r=here(),t=T(),h=hero();let busy=0,prep=0;fxs=fxs.filter(f=>t>=f.at&&t-f.at<LIFE);if(startAt>t)startAt=-99;
 for(const e of r.enemies){if(!own(e)){if(e.r4250&&reeling(e))e.rest=Math.max(+e.rest||0,.05);/* 휘청이는 동안은 선 자리에 있다 */if(plain(e)&&(winding(e)||e.r1210?.mode==='windup'))prep++;continue;}const s=e.r1210;
  if(!(e.hp>0)||e.deadRecorded||!h||held(e)||strayed(e,s)){finish(e);stats.cancels++;continue;}busy++;
  if(t<s.t0)s.t0=t;const age=t-s.t0,c=Math.cos(s.aim.a),q=Math.sin(s.aim.a);e.attack=null;e.nav=[];e.rest=.12;/* 엔진과 다른 규칙의 걸음을 쉬게 한다: 이 동안은 여기서만 옮긴다 */e.state='idle';
  /* 맞아서 밀린 만큼 길도 함께 옮긴다. 제자리로 되돌리면 한 장면에 한 칸씩 튄다 */const px=e.x-s.hx,py=e.y-s.hy;s.hx=e.x;s.hy=e.y;if(s.ox!==undefined){s.ox+=px;s.oy+=py;}
  if(s.mode==='windup'){e.moving=false;const nb=backAt(age),x=e.x-c*(nb-s.b),y=e.y-q*(nb-s.b);if(nb>s.b&&!G(()=>blocked(x,y,.3,room),true)){e.x=s.hx=x;e.y=s.hy=y;s.b=nb;}/* 뒤가 막혔으면 제자리에서 젖히기만 */
   if(age>=s.windup){s.mode='fire';s.t0=t;s.len+=s.b;s.stop+=s.b;s.full=s.len;s.trail=0;s.ox=e.x;s.oy=e.y;G(()=>sound('swing'),0);}}
  else{let g=Math.min(runAt(age,s.len),s.full),x=s.ox+c*g,y=s.oy+q*g;if((px||py||s.off)&&(s.off=true)&&G(()=>blocked(x,y,.3,room),false)){x=e.x;y=e.y;g=Math.max(0,(x-s.ox)*c+(y-s.oy)*q);}/* 밀려난 길이 벽에 닿으면 멈춘다 */e.x=s.hx=x;e.y=s.hy=y;e.moving=true;
   for(const n=trailCount(g,s.len);s.trail<n;s.trail++)fxs.push({at:t,x:x-c*.5,y:y-q*.5,a:s.aim.a});
   if(!s.hit&&sweeps(s.ox,s.oy,s.aim.a,g,h.x,h.y)){s.hit=true;const v=G(()=>hurt((+e.damage||8)*SKILL.dmg,{x,y,owner:e.id,r4250:'run'}),null);s.landed=v!=='parried'&&v!=='invulnerable';if(s.landed)s.full=Math.min(s.len,Math.max(g,s.stop));}
   if(age>=SKILL.run||s.full<s.len&&g>=s.full){e.moving=false;if(s.landed)stats.runHits++;else stats.runMisses++;finish(e);gapFor(e,s.landed?SKILL.openHit:SKILL.open,s.aim.a);}}}
 if(!h||!on())return;let best=null,far=0;for(const e of r.enemies){if(!runner(e)||own(e)||e.attack||e.rangedWindup>0||e.rest>0||e.hitTimer>0||held(e)||open(e)>0||t<(+e.graceUntil||0))continue;const m=mem(e);if(m.cd>t+SKILL.cd+9)m.cd=0;const d=Math.hypot(e.x-h.x,e.y-h.y);if(!mayRun({busy,since:t-startAt,cd:m.cd-t,dist:d,sees:true}))continue;if(d>far&&G(()=>clearLine(e,h,r),false)){far=d;best=e;}}
 if(best&&prep<leadsOf(G(()=>SV().S().diff,'normal')))begin(best,h,t);}
/* 준비 박자 */
function rhythm(){for(const e of here().enemies){if(!plain(e))continue;const a=e.attack,m=mem(e);if(!a){m.atk=null;continue;}if(m.atk===a||a.storyWorldPose5||a.r1210Fake||a.committed||!(a.shape154?.windup>0))continue;m.atk=a;const k=beat(e.r4250.rank,m.beat++);if(k!==1&&!fin(a.castWindup150))a.castWindup150=Math.max(.42,a.shape154.windup)*k;}}
if(typeof tickEnemies==='function'){const b=tickEnemies;tickEnemies=function(...a){const out=b.apply(this,a);try{if(base()){rhythm();skillTick();}}catch(x){fail(x);}return out;};for(const k of Object.keys(b))try{tickEnemies[k]=b[k];}catch(_){}}
/* 달려오던 강한 몹이 영웅 곁에서는 무겁게 걷는다 */
if(typeof moveAI3==='function'){const b=moveAI3;moveAI3=function(e,goal,dt,...a){if(e?.r4250){if(own(e))return;const h=e.r4250.rank!=='weak'&&hero();if(h){const d=Math.hypot(e.x-h.x,e.y-h.y);if(d<4.5)dt*=.78;else if(d>9)dt*=1.7;/* 화면 밖에서 오는 동안은 서둘러 기다림을 줄인다 */}}return b.call(this,e,goal,dt,...a);};}

// ── 그림 ── 있던 시트 하나: 먹 꼬리(R2700, 여덟 칸). 달려든 몸 뒤에 몸통 높이로 남는다
const TRAIL='assets/r2700/t_ink.webp',asked=new Map();
function image(p){const im=G(()=>readyImage(p)?.image,null);if(im)return im;const t=T();if(!(t-(asked.get(p)??-9)<2&&t>=asked.get(p))){asked.set(p,t);G(()=>addImage(p),0);}return null;}
const LIFE=.42,fx={type:'r4250-fx',x:0,y:0,age:0,life:Infinity,enemy:true,pxfSide:'enemy'};
function paint(){const t=T(),im=fxs.length&&image(TRAIL);if(im)for(const f of fxs){const k=(t-f.at)/LIFE;if(!(k>=0&&k<1))continue;const q=project(f.x,f.y),e=project(f.x+Math.cos(f.a),f.y+Math.sin(f.a)),H=G(()=>actorHeight(),60),w=(im.naturalWidth||im.width)/8,h=im.naturalHeight||im.height,L=H*(1.9+.5*k),B=H*.95*(1-.35*k),go=()=>{ctx.save();try{ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.9*(1-k*k);ctx.translate(q.x,q.y-H*.55);ctx.rotate(Math.atan2(e.y-q.y,e.x-q.x));ctx.drawImage(im,Math.floor(k*7.99)*w,0,w,h,-L*.8,-B/2,L,B);}finally{ctx.restore();}};/* 달려든 몸 바로 뒤 깊이 */if(typeof ctx.scope==='function'&&Array.isArray(ctx.commands))ctx.scope({id:'r4250-trail',kind:'effect',enemy:true,pxfSide:'enemy',x:f.x-.2,y:f.y-.2},go);else go();}}
if(typeof drawEffect==='function'){const b=drawEffect;drawEffect=function(f,...a){if(f===fx){try{paint();}catch(x){fail(x);}return;}return b.call(this,f,...a);};}
if(typeof tick==='function'){const b=tick;tick=function(...a){if(stop>0&&a[0]>0){const d=+a[0];stop-=d;a[0]=d*.12;}const out=b.apply(this,a);try{if(base()&&(prefs.on||fxs.length)){if(prefs.on)image(TRAIL);const h=hero();if(h&&fxs.length){fx.x=h.x+.6;fx.y=h.y+.6;fx.age=0;if(!effects.includes(fx))effects.push(fx);}}}catch(x){fail(x);}return out;};}

// ── 고르는 칸 ── 난이도 창(R600)이 부른다
function optionHtml(){return '<label class="r4250Opt" style="display:flex;gap:10px;align-items:flex-start;margin-top:12px;padding:10px 12px;border-radius:8px;border:1px solid rgba(201,184,140,.45);background:linear-gradient(180deg,rgba(32,26,30,.92),rgba(16,13,16,.95));color:#efe6d6;text-align:left;cursor:pointer"><input type="checkbox" id="r4250Few" style="width:22px;height:22px;margin-top:2px;flex:0 0 auto"'+(prefs.on?' checked':'')+'><span><b style="display:block;font-size:15px">적고 강한 싸움</b><span style="display:block;font-size:12px;line-height:1.45;opacity:.88">적이 3분의 1로 줄고 하나하나가 크고 튼튼합니다. 자세를 크게 잡으면 피하고, 빗나간 틈에 치세요. 얻는 경험치와 정화 결정의 합은 같습니다. 끄면 예전처럼 많은 적이 몰려옵니다.</span></span></label>';}
function optionBind(){const i=document.getElementById('r4250Few');if(i)i.onchange=()=>set(i.checked===true);}
function set(v){prefs.on=(typeof v==='object'&&v?v.on:v)===true;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return prefs.on;}

/* 검사용: 코어 밖 빈터에 강한 근접 몹 하나를 거리 d 에 세우고 돌진을 시킨다. d 없이 부르면 그 몹 */
let pitted=null;
function pit(d){if(d===undefined)return pitted;const R=here().survivalR600.roster.normal,h=hero(),src=R.find(q=>kindOf({name:q.name})!=='ranged')||R[0];for(let k=0;k<16;k++){const a=k*Math.PI/8,p={x:h.x+Math.cos(a)*d,y:h.y+Math.sin(a)*d};if(G(()=>blocked(p.x,p.y,.4,room),true)||!G(()=>clearLine(p,h,room),false))continue;const e=SV().spawn(src,p);if(!e)return null;SV().swarm(e,false);e.r1430Wave=true;serial=0;take(e,4);e.maxHp=e.hp=1e7;/* 코어의 빛줄기에 끊기지 않게 */e.graceUntil=0;fxs=[];pitted=e;return begin(e,h,T())?e:null;}return null;}
/* 3D 몸(R2550)이 묻는 휨. 땅 위 두 축, 키의 비율. 없으면 null */
function leanOf(e){if(!e?.r4250||!(e.hp>0))return null;const t=T();let a,v;if(own(e)){a=e.r1210.aim.a;v=lean(e.r1210.mode,t-e.r1210.t0);}else{const m=M.get(e);if(!m||!fin(m.tilt)||!(m.open>t)||t<m.from2||t-m.from2>=m.dur)return null;a=m.tilt;v=lean('open',t-m.from2,m.dur);}return {x:Math.cos(a)*v,y:Math.sin(a)*v};}
function barDim(core,hp){if(!on()||!core)return 1;let d=1/0;const near=e=>{const v=Math.hypot(e.x-core.x,e.y-core.y);if(v<d)d=v;};const h=hero();if(h)near(h);for(const e of here().enemies)if(plain(e)&&e.r4250.rank!=='weak')near(e);return fin(d)?barAlpha(hp,d):1;}
/* 무리가 나오는 자리를 가운데에서 AWAY 칸 더 뒤로. 터 밖이거나 막혔으면 그대로 */const AWAY=2.5;
function farther(q,c,A){const x=q.x-c.x,y=q.y-c.y,d=Math.hypot(x,y);if(!(d>.5))return q;const p={...q,x:q.x+x/d*AWAY,y:q.y+y/d*AWAY};return p.x>A.x0+1&&p.x<A.x1-1&&p.y>A.y0+1&&p.y<A.y1-1&&!G(()=>blocked(p.x,p.y,.45,room),false)?p:q;}
/* 몸빛(R3580)이 묻는, 달려들기까지 남은 초 */const leftOf=e=>own(e)&&e.r1210.mode==='windup'?Math.max(0,e.r1210.windup-(T()-e.r1210.t0)):null;
window.__STORYWORLD_SURVIVAL_FEW_R4250__=Object.freeze({leanOf,leftOf,barDim,farther,revision:REV,KEY,prefs:()=>({...prefs}),set,on,mine,cap,take,wantsElite,weight,rankOf,scale,open,own,leads:()=>leadsOf(G(()=>SV().S().diff,'normal')),group:Object.freeze({size:5,rest:.9,alive:3,wait:2.8}),shots:()=>on()?2:3,optionHtml,optionBind,
 pure:Object.freeze({RULE,CYCLE,SKILL,STAGGER,PUNISH,lineup,capOf,leadsOf,beat,runLen,stopLen,runAt,backAt,lean,barAlpha,trailCount,sweeps,mayRun,staggers}),qa:Object.freeze({pit}),inspect:()=>({revision:REV,on:on(),prefs:{...prefs},trails:fxs.length,stop,stats:{...stats},lastError})});
})();
