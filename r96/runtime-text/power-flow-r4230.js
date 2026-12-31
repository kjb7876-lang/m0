// R4230 기세 흐름 — 사용자 2026-12-31 "보스전때 영웅이 갑자기 강해지고 공격이 빨라지는 현상은 뭐지 밸런스가 뭔가 안맞는느낌".
//  까닭: R274 손플레이 보상은 EGO 가 켜질 때마다(R1292 가 공명 30 이면 저절로 켬) 7초 동안 모든 능력치를 한순간에 +77% 했고, 표시는 10px 글씨뿐이었다.
//  ① 겹의 크기(+77%)와 양(7초)은 그대로 두고, 게임 시간으로 서서히 차오르고 서서히 빠진다(TAU). 프레임 수와 상관없다.
//  ② 같은 힘을 공격 속도에서 한 방 피해 쪽으로 옮긴다: 속도 = S^HASTE, 피해 = S^POWER (S = R274 의 능력치 배수). 이동·받는 피해는 S 그대로.
//  ③ 알아보기: 기세가 도는 동안 영웅 몸에 불꽃과 발밑 고리(R3910 EGO 시트), EGO 단추 위에 세기, 켜진 순간 영웅 곁에 글.
//  ④ R4232 하드·헬 본편에서만 손전투 피해 배수를 누른다(temper). 이동·공격 속도·받는 피해 줄이기는 그대로. 쉬움·보통·사몽·무한생존·탑은 바뀌지 않는다.
//  숫자는 R274·R286 이 물어 간다. 끄기: localStorage['storyworld.r4230.flow']='{"on":false}' (그림만: "show":false).
(()=>{'use strict';
if(window.__STORYWORLD_POWER_FLOW_R4230__)return;
const REV='R4230-flow-1',KEY='storyworld.r4230.flow',RULES=Object.freeze({tau:3,haste:.4,power:1.5,snap:.004,say:14,/* R4232: 하드·헬 본편에서 손전투 피해 배수 k → k^γ. 하드 보스가 직접 조작으로 12초에 끝나던 까닭 */temper:Object.freeze({hard:.35,hell:.7}),/* 하드 본편에서 적이 주는 피해에 더 곱하는 값(엔진 1.2 위에) */bite:Object.freeze({hard:1.6})});
const prefs={on:true,show:true};try{Object.assign(prefs,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(_){}
const stats={draws:0,says:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let x=0,raw=0,at=null;/* x = 지금 도는 겹(소수), raw = R274 가 센 겹 */
function reset(){x=0;raw=0;at=null;}
function step(t,n){if(!prefs.on)return;if(at===null||t<at-.5||t>at+30){x=0;at=t;}const dt=clamp(t-at,0,1);at=Math.max(t,0);
 if(n>raw&&x<.35){lit=t;say();}raw=n;x=n+(x-n)*Math.exp(-dt/RULES.tau);if(!n&&x<RULES.snap)x=0;}
const stacks=n=>prefs.on?x:n,haste=S=>prefs.on&&S>1?Math.pow(S,RULES.haste):S,power=S=>prefs.on&&S>1?Math.pow(S,RULES.power):S;
const tierNow=()=>{if(!prefs.on)return '';const r=G(()=>room,null);if(!r||r.layer==='DREAM'||G(()=>layer,'STORY')==='DREAM'||r.samongR103||r.survivalR600||r.towerR1431)return '';if(r.id==='dist00'&&r.engaged&&G(()=>window.__STORYWORLD_BOSS_DUEL_R4093__.inspect().on,false))return '';/* 문지기 기준 싸움은 제 배수가 있다 */return r.difficultyR63||'';},gamma=()=>RULES.temper[tierNow()]||1,temper=k=>{const g=gamma();return g!==1&&k>1?Math.pow(k,g):k;},percent=k=>Math.round((temper(k)-1)*100);
if(typeof hurt==='function'){const b=hurt,w=function(v,s,...a){try{const k=RULES.bite[tierNow()];if(k&&Number.isFinite(v)&&v>0&&window.__STORYWORLD_CAMPAIGN_R63R1__?.incomingDamageFactor(s,'hard')>1)v*=k;}catch(e){fail(e);}return b.call(this,v,s,...a);};for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}hurt=w;}
const cue=()=>({level:prefs.on?clamp(x,0,1):0,stacks:prefs.on?raw:0});

// ---- 알아보기 ----
let said=-1e9;function say(){const t=G(()=>time,0);if(!prefs.show||t-said<RULES.say&&t>=said)return;said=t;G(()=>{floatText('EGO 기세',player.x,player.y-1.1,'#f3dfa8');stats.says++;});}
/* EGO 의 색은 붉은 먹 하나로 맞춘다(R3910 의 EGO 시트): 어느 영웅이든 붉은 불꽃과 발밑 고리면 EGO 기세다 */
const AURA='assets/r3910/aura-ego.webp',BURST='assets/r3910/burst-ego.webp',asked=new Map();let lit=-1e9;
function img(p){const r=G(()=>readyImage(p),null)?.image;if(r&&(r.naturalWidth||r.width)>0)return r;const t=performance.now();if(!(t-(asked.get(p)??-1e9)<1500)){asked.set(p,t);G(()=>Promise.resolve(ensureImages([p])).catch(()=>{}));}return null;}
function aura(p,side){const L=clamp(x,0,1.3);if(L<.03||p.samong>0||!(p.hp>0))return;const im=img(AURA),B=img(BURST),q=project(p.x,p.y),h=G(()=>actorHeight(),66*G(()=>zoom,1)),y=q.y-clamp(Number(p.visualLiftPx)||0,0,h*.65),t=G(()=>time,0),m=Math.min(1,L),k=h*1.75/160*(.7+.25*m),own=clamp(G(()=>window.__STORYWORLD_HIT_TRANSLUCENT_R1271__.level(),.666)/.666,.05,1.2),back=side==='back';
 const put=(id,o,go)=>{const run=()=>{ctx.save();try{ctx.globalCompositeOperation='source-over';go();}finally{ctx.restore();}};if(typeof ctx.scope==='function')ctx.scope({id:'r4230:'+id,kind:'effect',x:p.x,y:p.y,groundAligned:false,...o},run);else run();stats.draws++;},BEHIND=n=>({r350:true,r1369edge:true,r3910behind:n});
 if(back){if(B){const u=t-lit,first=u>=0&&u<.6,n=first?Math.min(11,Math.floor(u*18)):8+Math.floor(t*5)%4,w=h*(first?3.6:2.5);put('ring',{...BEHIND(-13.4),groundAligned:true},()=>{ctx.globalAlpha*=Math.min(.85,(first?.85:.41*m)*own);ctx.drawImage(B,n%4*320,1280+(n>>2)*160,320,160,q.x-w/2,q.y-w*81/320,w,w/2);});}
  if(im){const n=Math.floor(t*11)%20;put('back',BEHIND(-13.2),()=>{ctx.globalAlpha*=Math.min(.9,(.35+.6*m)*own);ctx.drawImage(im,n%8*192,(n>>3)*192,192,192,q.x-96*k,y-168*k,192*k,192*k);});}}
 else if(im){const n=(Math.floor(t*10)+7)%20;put('front',{},()=>{ctx.globalAlpha*=.55*m;ctx.drawImage(im,n%8*192,576+(n>>3)*96,192,96,q.x-96*k,y-80*k,192*k,96*k);});}}
let depth=0;if(typeof drawHero==='function'){const b=drawHero,w=function(...a){const p=G(()=>player,null),on=prefs.on&&prefs.show&&x>0&&p&&!depth;if(on)try{aura(p,'back');}catch(e){fail(e);}let r;depth++;try{r=b.apply(this,a);}finally{depth--;}if(on)try{aura(p,'front');}catch(e){fail(e);}return r;};for(const k of Object.keys(b))w[k]=b[k];drawHero=w;}
let el=null,shown='';
/* EGO 단추 위 한 줄. 사몽 각성의 남은 시간(R177)과 같은 자리라 각성 중에는 비킨다 */
function hud(dmg,spd){if(typeof document==='undefined'||typeof document.createElement!=='function')return;const live=prefs.on&&prefs.show&&x>=.05&&!(G(()=>player.samong,0)>0),text=live?'기세 ×'+dmg.toFixed(1):'',key=text+Math.round(x*20);if(key===shown)return;shown=key;let b=document.getElementById('egoBtn');if(!b)return;/* 휴대폰 화면에는 EGO 단추가 없다: 공명 구슬 오른쪽에 붙인다(구슬 아래는 "받는 피해" 글 자리) */const low=G(()=>b.getClientRects().length===0&&document.querySelector('div.r93-orbs'),null);if(low)b=low;if(el&&el.parentNode!==b){G(()=>el.parentNode.classList.remove('r4230-on'));G(()=>el.remove());el=null;}
 if(!el||!el.isConnected){if(!document.getElementById('r4230Css')){const s=document.createElement('style');s.id='r4230Css';s.textContent='#r4230Ego{position:absolute;left:-14px;right:-14px;top:-17px;text-align:center;font:700 12px/1 "Nanum Myeongjo","Noto Serif KR","Malgun Gothic",serif;color:#f6dc98;text-shadow:0 1px 2px #000,0 0 5px #000;white-space:nowrap;pointer-events:none}#egoBtn.r4230-on{box-shadow:0 0 0 1px #e9c777,0 0 calc(4px + 12px*var(--r4230,0)) rgba(233,199,119,.75)!important;overflow:visible!important}#r4230Ego i{display:block;height:2px;margin:2px 12px 0;background:#e9c777;transform-origin:50% 50%}div.r93-orbs>#r4230Ego{left:136px;right:auto;width:62px;top:24px}';document.head.appendChild(s);}
  el=document.createElement('span');el.id='r4230Ego';el.setAttribute('aria-hidden','true');b.appendChild(el);}
 el.style.display=live?'':'none';b.classList.toggle('r4230-on',live);if(live){el.innerHTML=text+'<i></i>';el.firstElementChild.style.transform='scaleX('+clamp(x,0,1).toFixed(2)+')';b.style.setProperty('--r4230',clamp(x,0,1).toFixed(2));b.title='직접 싸우다 EGO 를 켜면 7초어치의 기세가 차오른다. 피해 ×'+dmg.toFixed(2)+' · 공격 속도 ×'+spd.toFixed(2);}else b.removeAttribute('title');}
window.__STORYWORLD_POWER_FLOW_R4230__=Object.freeze({revision:REV,RULES,step,reset,stacks,haste,power,temper,shown:percent,cue,hud,
 set:v=>{Object.assign(prefs,typeof v==='boolean'?{on:v}:v||{});reset();try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};},inspect:()=>({revision:REV,prefs:{...prefs},x,raw,stats:{...stats},lastError})});
})();
