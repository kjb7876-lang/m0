// R2510 보스 기믹을 풀어야 이긴다 — 사용자 2026-12-25 "보스기믹하다보면 주로 뭐가 추가로나오고 부셔야하는거잖아 이거 확실하게 효과있도록 기믹 파훼못하면 깨기어렵게해줘 특히 난이도 높은거택할수록".
//  (R1640 의 "못 풀면 12초 뒤 사라진다, 벌은 없다"를 대신한다. 물건·자리·화살표·푸는 방법은 R1640 그대로이고 새 키도 없다.)
//  · 물건이 나와 있는 동안 보스는 그 물건에 묶여 단단하다(받는 피해 × take).
//  · every 초마다 풀지 못하면 벌이 하나 온다. 벌은 보스마다 하나(KIND): ward 더 단단해진다 · mend 상처가 아문다 · rage 공격이 거세진다.
//  · 쉬움은 벌이 한 번 오고 물건이 스스로 사라진다(잠깐이면 회복). 보통부터는 풀 때까지 남는다. 보통은 물건 하나에 벌이 세 번까지, 어려움·악몽은 계속 쌓인다.
//  · 풀면 벌이 모두 걷히고 3초 빈틈 동안 받는 피해가 mul 배다.
//  · 물건에 닿을 수 없게 되면 자리를 옮기고, 둘 곳이 없으면 물건과 단단함을 함께 걷는다(R1640 check) → 진행이 막히지 않는다.
//  · 하지 않는 곳: 영화 모드(R384 가 싸움 길이를 정한다)·사몽 대면(표식을 풀어야 넘어가는 R115 규칙이 이미 있다)·보스 없는 고비. 협동·무한생존·탑에는 R1640 기믹 자체가 없다.
//  끄기: localStorage['storyworld.r2510.must']='{"on":false}'. 점검: window.__STORYWORLD_GIMMICK_MUST_R2510__.inspect()
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_GIMMICK_MUST_R2510__)return;
const REV='R2510-gimmick-must-1',KEY='storyworld.r2510.must',fz=Object.freeze;
// take 물건이 있는 동안 받는 피해 · every 벌 간격(초) · max 물건 하나에 오는 벌 수 · stay 풀 때까지 남는가 · ward 벌마다 더 곱하는 값, floor 그 바닥 · mend 한 번에 아무는 최대 체력 비율 · rage 벌마다 더해지는 보스 피해, rageMax 그 끝 · soft 물건이 사라진 뒤 벌이 남는 초
const RULES=fz({
 easy:fz({take:.85,every:12,max:1,stay:false,ward:.8,floor:.6,mend:.03,rage:.1,rageMax:.1,soft:8,mul:1.5}),
 normal:fz({take:.7,every:12,max:3,stay:true,ward:.9,floor:.5,mend:.04,rage:.15,rageMax:.45,soft:0,mul:1.5}),
 hard:fz({take:.3,every:12,max:Infinity,stay:true,ward:.75,floor:.1,mend:.08,rage:.25,rageMax:1,soft:0,mul:1.5}),
 nightmare:fz({take:.15,every:10,max:Infinity,stay:true,ward:.65,floor:.05,mend:.12,rage:.4,rageMax:1.6,soft:0,mul:1.5}),
 hell:fz({take:.15,every:10,max:Infinity,stay:true,ward:.65,floor:.05,mend:.12,rage:.4,rageMax:1.6,soft:0,mul:1.5})/* R3400 이야기 헬 = 악몽 규칙 */});
const CAP=.8;/* 아물어도 최대 체력의 80% 까지. 가득 차면 싸움이 처음으로 돌아간 것으로 읽힌다(R1640 isFresh) */
// 벌 고르기: 되살아나고 되감기고 약·먹이로 버티는 보스는 아물고(mend), 문·갑옷·규칙·기계로 막는 보스는 단단해지고(ward), 쫓고 불태우고 몰아치는 보스는 거세진다(rage).
const Z=s=>s.split(' '),KIND={};
for(const [k,s] of [
 ['mend','dist00 dist02 dist04 ep1a09 ep1b01 ep1b02 ep1b04 u206 kair04 kair09 kair03 murder03 cult01 cult05 sz115-P-2'],
 ['ward','dist05 ep1a08 ep1a10 ep1b06 ep1b06b ep1b08 ep1b09 u202 u204 u203 last303 kair05 kair06 kair08 kair10 hando02 hando03 murder02 murder04 cult02 cult03 sz115-S06-3'],
 ['rage','dist01 dist03 dist06 ep1a11 ep1b03 ep1b05 ep1b07 u201 u205 last305 last301 last302 kair07 kair02 hando01 murder01 cult06 cult04 sz115-S06-18']])for(const z of Z(s))KIND[z]=k;
fz(KIND);
const SAY=fz({ward:'더 단단해졌다',mend:'상처가 아문다',rage:'공격이 거세진다'}),COST=fz({ward:'더 단단해진다',mend:'상처가 아문다',rage:'공격이 거세진다'});
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={pulses:0,eased:0,raged:0,moves:0,draws:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},T=()=>G(()=>Number.isFinite(time)?time:0,0),has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GIM=()=>window.__STORYWORLD_BOSS_GIMMICK_R1640__,DATA=()=>window.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__;
const tierOf=t=>typeof t==='string'&&has(RULES,t)?t:'normal',kindOf=z=>has(KIND,z)?KIND[z]:null,zoneOf=r=>r?.layer==='DREAM'?r.samongR103?.zone:r?.id;
const cinema=()=>G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
/* 이 기믹에 걸리는 규칙. 없으면 null = 예전 R1640 그대로(12초 뒤 사라지고 벌 없음) */
function ruleOf(a){if(!prefs.on||!a||a.dream||a.row?.crowd||a.row?.steps||cinema())return null;return kindOf(zoneOf(a.room))?RULES[tierOf(a.room.difficultyR63)]:null;}

// ── 숫자(순수) ── n = 지금까지 온 벌의 수
const takeOf=(R,k,n)=>k==='ward'?Math.max(Math.min(R.take,R.floor),R.take*Math.pow(R.ward,n)):R.take;
const rageOf=(R,k,n)=>k==='rage'?1+Math.min(R.rageMax,R.rage*n):1;
// ── R1640 이 부르는 것 ──
let left=null;/* 쉬움: 물건이 사라진 뒤 잠깐 남는 벌 {e,R,k,n,from,until} */
const lingering=e=>{if(!left||left.e!==e)return null;const t=T();if(t>=left.until||t<left.from-.001){left=null;return null;}return left;};
const open=a=>{const R=ruleOf(a);return R?R.mul:0;};
/* 물건이 제 시간을 다 썼다. true 면 그대로 남고, false 면 R1640 이 예전처럼 치운다 */
function due(a){const R=ruleOf(a);if(!R)return false;const t=T(),k=kindOf(zoneOf(a.room)),e=a.e;a.every=R.every;a.until=t+R.every;
 if((a.n||0)<R.max){a.n=(a.n||0)+1;a.pulseAt=t;stats.pulses++;if(k==='mend')mend(e,R.mend);const up=k==='mend'&&a.healed?' +'+Math.round(a.healed*100)+'%':'';say(a,e,SAY[k]+up,HUE[k],1.8,-.4);G(()=>window.__STORYWORLD_BOSS3D_R1590__.act(e,'roar'),null);/* 새 3D 보스(#1795)는 포효한다. 없거나 꺼져 있으면 아무 일 없다 */}
 if(!R.stay&&R.soft>0)left={e,R,k,n:a.n,from:t,until:t+R.soft};return R.stay;
 function mend(q,v){const h=q.hp,to=Math.min(q.maxHp*CAP,h+q.maxHp*v);a.healed=0;if(to>h){q.hp=to;a.healed=(to-h)/q.maxHp;stats.eased+=a.healed;}}}
// ── R2511 무한의 탑 ── 탑 보스가 부른 몹(R1489)이 살아 있는 동안 보스는 단단하고, 모두 쓰러뜨리면 3초 빈틈. 몹의 수·세기·부르는 때는 R1489 그대로. 1~10층은 덜 단단하다.
const TOWER=fz({low:.6,high:.35,from:11,open:3,mul:1.5});let tw=null;/* {r 층, e 보스, n 살아 있는 몹, until 빈틈 끝} */
const towerBoss=e=>!!e&&e.towerR1431===true&&!e.towerAddR1489;
function towerStep(){const r=G(()=>room,null),e=prefs.on&&r?.enemies?r.enemies.find(q=>towerBoss(q)&&q.hp>0&&!q.deadRecorded):null;if(!e){tw=null;return;}
 let n=0;for(const q of r.enemies)if(q&&q.towerAddR1489&&q.hp>0&&!q.deadRecorded)n++;if(!tw||tw.r!==r||tw.e!==e)tw={r,e,n:0,until:-1};
 if(tw.n>0&&!n){tw.until=T()+TOWER.open;tw.saidHard=false;G(()=>floatText('빈틈',e.x,e.y-.4,'#f2cf82'));}tw.n=n;}
const towerTake=()=>G(()=>window.__STORYWORLD_TOWER_R1431__.state().floor,1)<TOWER.from?TOWER.low:TOWER.high;
/* 보스가 받는 피해(hitEnemy 바깥)와 보스가 주는 피해(hurt 바깥) */
function take(a,e,v){if(tw&&tw.e===e){if(G(()=>room,null)!==tw.r)tw=null;else if(tw.n>0){noteHard(tw,e,v);return v*towerTake();}else return T()<tw.until&&T()>=tw.until-TOWER.open?v*TOWER.mul:v;}const R=a&&a.phase==='live'&&a.e===e?ruleOf(a):null;if(R){noteHard(a,e,v);return v*takeOf(R,kindOf(zoneOf(a.room)),a.n||0);}const s=a?null:lingering(e);return s&&s.k==='ward'?v*s.R.ward:v;}
function deal(a,e,v){const R=a&&a.phase==='live'&&a.e===e?ruleOf(a):null,k=R?rageOf(R,kindOf(zoneOf(a.room)),a.n||0):lingering(e)?rageOf(left.R,left.k,left.n):1;if(k!==1)stats.raged++;return typeof v==='number'?v*k:v;}
/* 보스 머리 위 글자: 무대(R1641)가 큰 붓글씨로 그린다. 무대가 꺼졌거나 탑이면 예전처럼 작은 글자. '단단하다'는 물건 하나(탑은 부른 무리 하나)에 한 번만 — 그 뒤로는 체력 줄 안내가 말한다 */
let line=null;const staged=()=>G(()=>window.__STORYWORLD_BOSS_STAGE_R1641__.inspect().prefs.on,false)===true;
function say(a,e,text,ink,sec,dy){line={a,e,text,ink,from:T(),sec};if(!staged()||towerBoss(e))G(()=>floatText(text,e.x,e.y+dy,ink));}
function sign(){if(!line)return null;const t=T(),q=line,e=q.e;if(t<q.from||t>=q.from+q.sec||!(e.hp>0)||e.r1640Open>t||G(()=>room,null)!==q.a.room&&q.a.room){line=null;return null;}if(towerBoss(e))return null;
 const n=notice();return {e,text:q.text,ink:q.ink,bar:q.ink,u:n&&n.left!=null?n.left/n.every:1,age:t-q.from};}
function noteHard(a,e,v){if(!(v>0)||a.saidHard)return;a.saidHard=true;if(line&&T()<line.from+line.sec)return;say(a,e,'단단하다',HUE.ward,1.2,-.7);}
const HUE=fz({ward:'#c9c2b4',mend:'#a9cf9a',rage:'#ef8a6a'});

// ── 보스 체력 줄 안내 ── 무엇을 해야 하고, 못 하면 언제 어떻게 되는지
const verb=row=>row.label+' '+(DATA()?.VERBS[row.verb]||'');
function notice(){if(tw&&tw.n>0&&G(()=>room,null)===tw.r)return {todo:'불려 나온 몹 처치',kind:'ward',cost:'',left:null,every:1,n:tw.n,take:towerTake(),tower:true};const a=G(()=>GIM().peek(),null);if(!a||a.phase!=='live')return null;const R=ruleOf(a);if(!R)return null;const k=kindOf(zoneOf(a.room)),full=(a.n||0)>=R.max;
 return {todo:verb(a.row),kind:k,cost:COST[k],left:full?null:Math.max(0,a.until-T()),every:R.every,n:a.n||0,take:takeOf(R,k,a.n||0)};}
const STYLE='#r2510Must{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:5px;z-index:8;width:max-content;max-width:min(92vw,420px);padding:3px 12px 5px;text-align:center;pointer-events:none;color:#eadcbc;font:700 13px/1.35 "Nanum Myeongjo","Noto Serif KR","Malgun Gothic",serif;text-shadow:0 1px 3px #000,0 0 6px #000;background:linear-gradient(90deg,rgba(14,10,10,0),rgba(14,10,10,.78) 14%,rgba(14,10,10,.78) 86%,rgba(14,10,10,0))}'
 +'#r2510Must b{color:#f6dc98}#r2510Must em{font-style:normal}#r2510Must span{display:block;font-size:12px;font-weight:600}#r2510Must i{display:block;height:3px;margin:3px auto 0;width:150px;background:rgba(8,10,14,.8)}#r2510Must i u{display:block;height:100%;transform-origin:0 50%}'
 /* 휴대폰 가로: 물건을 가리지 않게 한 줄(할 일 · 남은 때)로 줄인다 */
 +['body.mobile-live-r63 ',''].map((b,i)=>{const r=b+'#r2510Must{display:flex;gap:8px;white-space:nowrap;font-size:12px;margin-top:2px;padding:1px 12px 4px}'+b+'#r2510Must em{display:none}'+b+'#r2510Must span{font-size:12px}'+b+'#r2510Must i{position:absolute;left:12px;right:12px;bottom:0;width:auto;height:2px;margin:0}';return i?'@media (max-height:480px){'+r+'}':r;}).join('')
 +'#bossbar.r2510-hard #bossHP{filter:saturate(.35) brightness(.8)}#bossbar.r2510-hard .bar{outline:1px solid #b8ae98;outline-offset:1px}';
let shown='';function hud(){const bar=G(()=>document.getElementById('bossbar'),null);if(!bar||typeof document.createElement!=='function')return;const q=notice();let el=document.getElementById('r2510Must');
 if(!q){if(shown){shown='';el?.remove();bar.classList.remove('r2510-hard');}return;}
 if(!document.getElementById('r2510Css')){const s=document.createElement('style');s.id='r2510Css';s.textContent=STYLE;document.head.appendChild(s);}
 if(!el||el.parentNode&&el.parentNode!==bar){el?.remove();el=document.createElement('div');el.id='r2510Must';bar.appendChild(el);bar.classList.add('r2510-hard');shown='';}
 const sec=q.left===null?null:Math.ceil(q.left),key=[q.todo,q.kind,sec,q.n].join('|');if(key!==shown){shown=key;el.innerHTML='<div><b>'+q.todo+'</b><em> 전에는 보스가 단단하다</em></div><span style="color:'+HUE[q.kind]+'">'+(sec===null?q.tower?q.n+'마리 남음':'이미 '+SAY[q.kind].replace('졌다','져 있다'):sec+'초 뒤 '+q.cost)+'</span><i><u style="background:'+HUE[q.kind]+'"></u></i>';}
 const u=G(()=>el.querySelector('u'),null);if(u)u.style.transform='scaleX('+(q.left===null?0:clamp(q.left/q.every,0,1)).toFixed(3)+')';}

// ── 물건과 보스를 잇는 줄 ── 시트 tether.webp: 칸 256×96, 4열 6행 = 흐르기 0~7 · 벌이 지나가기 8~15 · 끊기기 16~23. 양 끝이 이어지는 무늬라 길이만큼 이어 붙인다.
// 살·나무·종이가 있는 곳은 힘줄(tether), 기계가 나오는 곳은 검은 전선(tether-cable). 칸 짜임은 같다.
const PATH='assets/r2510/tether.webp',WIRE='assets/r2510/tether-cable.webp',WIRED=new Set(Z('ep1b08 u201 u202 u203 u204 u205 u206 kair05 kair06 kair07 kair08 kair10 hando01 murder04 cult01 cult03 cult04 cult06')),pathOf=r=>WIRED.has(zoneOf(r))?WIRE:PATH,CW=256,CH=96,SPAN=2.1,FPS=9;
let asked=-1e9;function sheet(PATH){const r=G(()=>readyImage(PATH),null);if(r?.image)return r.image;const n=G(()=>performance.now(),0);if(n-asked>1500){asked=n;G(()=>Promise.resolve(ensureImages([PATH])).catch(()=>{}));}return null;}
let tip=null;const owned=()=>G(()=>window.__STORYWORLD_FIRST_BOSS_R2460__.owns()===true,false);
/* s = 물건 자리(R1640 spots), a = 지금 기믹(끊기는 동안은 s.tie 에 담아 둔 것). 바닥에 깔아 영웅·보스 뒤로 간다 */
function tether(s,a){try{if(owned())return false;const t=T(),snap=s.broke!=null?t-s.broke:-1;if(!s.tie){if(!a||!ruleOf(a))return false;s.tie={e:a.e,a};}const e=s.tie.e;if(!e||snap>=.8||s.fade!=null)return false;
  /* 떠 있는 보스도 있어 발 자리가 아니라 몸통 높이를 향하고, 몸에 닿는 데서 끝난다(바닥 그림이라 몸 뒤로 가려진다) */const im=sheet(pathOf(s.tie.a.room));if(!im)return false;const A=project(s.x,s.y),F=project(e.x,e.y),U=TILE*zoom,fx=F.x-A.x,fy=F.y-U*.95-A.y,far=Math.hypot(fx,fy)||1,keep=1-Math.min(.3,U*.3/far),B={x:A.x+fx*keep,y:A.y+fy*keep},dx=B.x-A.x,dy=B.y-A.y,len=Math.hypot(dx,dy);tip=B;if(!(len>4))return false;
  const w=SPAN*TILE*zoom*Math.SQRT2,h=w*CH/CW,n=clamp(Math.ceil(len/w),1,9),grow=clamp((t-s.born)/.45,0,1),since=s.tie.a.pulseAt!=null?t-s.tie.a.pulseAt:9,front=since/.7*n;
  const go=()=>{ctx.save();try{ctx.translate(A.x,A.y);ctx.rotate(Math.atan2(dy,dx));for(let i=0;i<n;i++){const x0=i*w,cut=Math.min(1,(len-x0)/w,(len*grow-x0)/w);if(!(cut>.01))break;let f=Math.floor(t*FPS)%8;if(snap>=0)f=16+Math.min(7,Math.floor(snap/.8*8));else if(since<.8&&front>=i&&front<i+1)f=8+Math.min(7,Math.floor((front-i)*8));
     ctx.globalAlpha=snap>=0?.9*(1-snap/.8):.9;ctx.drawImage(im,f%4*CW,Math.floor(f/4)*CH,CW*cut,CH,x0,-h/2,w*cut,h);}}finally{ctx.restore();}};
  if(typeof ctx.scope==='function')ctx.scope({id:'r2510:tie:'+s.prop.id,kind:'ground',x:(s.x+e.x)/2,y:(s.y+e.y)/2,groundAligned:true,presentationOnly:true,lightShadowApproved:true,alive:true},go);else go();stats.draws++;return true;}catch(x){fail(x);return false;}}
if(typeof tick==='function'){const base=tick;let next=0;const w=function(...a){const r=base.apply(this,a);try{const n=G(()=>performance.now(),0);towerStep();if(n>=next||n<next-200){next=n+100;hud();}}catch(e){fail(e);}return r;};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}tick=w;}
window.__STORYWORLD_GIMMICK_MUST_R2510__=fz({revision:REV,RULES,KIND,CAP,PATH,tierOf,kindOf,takeOf,rageOf,ruleOf,open,due,take,deal,tether,notice,moved:()=>{stats.moves++;},TOWER,pathOf,sign,forget:()=>{left=null;line=null;},
 set:v=>{prefs.on=typeof v==='boolean'?v:v?.on!==false;left=null;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};},inspect:()=>({revision:REV,tip:tip?{...tip}:null,prefs:{...prefs},stats:{...stats},left:left?{k:left.k,until:left.until}:null,lastError})});
})();
