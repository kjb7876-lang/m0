// R1560 누적식 화면 흔들림 · R1561 방향 있는 타격 파편 (사용자 2026-12-22 14:26Z "이거 바탕으로 극한개선")
//  R1560 — 흔들림을 '충격량'(0~1)으로 쌓고 그 제곱만큼만 흔든다: 약한 타격은 거의 안 보이는 미세 진동, 겹치면 커지고 빠르게 가라앉는다. 세 가지로 나눈다.
//   ① 보통 타격: 1px 안팎 미세 진동(충격량 .35 에서 멈춤, 연타해도 커지지 않음)
//   ② 강한 타격(스킬·궁극기·평소의 2.2배 넘는 한 방·처치한 보스): 때린 방향으로 먼저 튀었다가 돌아오는 펀치
//   ③ 보스 광역기·영웅이 맞음: 6Hz 안팎의 묵직한 저주파. 영웅이 맞을 때는 잃은 체력만큼 세진다.
//   R1553 의 센 타격 흔들림(camAt)을 대신한다(이 파일이 없으면 R1553 것이 그대로 돈다). 흔드는 동안 화면을 그만큼만 키워 가장자리 빈틈을 막는다.
//   설정 '화면 반동 세기'(R1421)·동작 줄이기를 따르고, 협동·창이 열린 동안은 쉰다.
//  R1561 — 맞은 자리(R259 실제 몸 가운데와 영웅 사이)에서 때린 방향으로 조각이 튄다. 그림은 이미 게임에 있는 Dots 시트에서 떼어 낸 조각(영웅마다 다른 시트)(scripts/r1561-impact-shards.py).
//   한 조각은 5칸 그림이다: 떨어짐 → 날림 → 가늘어짐 → 부서짐 → 티끌. 돌면서 1 → .4배로 작아지고 셋 중 하나는 무겁게 떨어진다.
//   칸 사이 변화도 Dots 가 칸마다 그린 흩어짐을 조각별로 따라가 자른 것이다(스크립트는 자르기·눕히기·색 옮기기만). 타격 전용으로 새로 그린 시트(SW-2D-R1561)가 오면 같은 자리(SHEET)에서 바꾼다.
//   조각 64개를 처음에 만들어 두고 돌려 쓴다(전투 중 새로 만들지 않음). 먹 조각은 보통 겹침, 영웅 고유색 빛 조각은 가산 혼합. 투명도는 R1369 적중 규칙(.6 → .25)을 따른다.
//  끄기: localStorage['storyworld.r1560.juice']='{"on":false}' (부분: camera·shards). 점검: window.__STORYWORLD_HIT_JUICE_R1560__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HIT_JUICE_R1560__)return;
const REV='R1560-hit-juice-1',KEY='storyworld.r1560.juice',SHEET='assets/r1561/impact-shards.webp',CELL=64,COLS=8,STEPS=5,POOL=64;
const RULE=Object.freeze({max:8,light:.22,lightCap:.35,heavy:.5,decay:2.2,lowDecay:1.5,lowGap:.3,punch:4.5,punchTime:.16,few:5,many:9});
const DEF=Object.freeze({on:true,camera:true,shards:true});
let prefs={...DEF};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');for(const k in DEF)if(typeof s?.[k]==='boolean')prefs[k]=s[k];}catch(_){}
const stats={hits:0,heavies:0,lows:0,spawned:0,drawn:0,errors:0};let lastError=null,installed=false;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';};
const now=()=>G(()=>fin(time)?time:0,0),on=k=>prefs.on&&prefs[k];
const FEEL=k=>{const v=G(()=>window.__STORYWORLD_STORY_TONE_R1671__.hit()[k],1);return fin(v)?clamp(v,.85,1.15):1;};// R1671: 부마다 흔들림(shake)·조각이 남는 시간(fade)의 결. 없으면 1
const reduced=()=>G(()=>!!settings.reducedMotion,false);
const level=()=>{const v=G(()=>window.__STORYWORLD_FEEL_R1421__.shake(),1);return fin(v)?clamp(v,0,3)/* 1을 넘는 것은 R4310 조절판에서만 */:1;};
// ── 순수 계산 ──
const add=(t,v,cap=1)=>{t=fin(t)?t:0;v=fin(v)?v:0;return v<=0||t>=cap?clamp(t,0,1):clamp(Math.min(cap,t+v),0,1);};
const power=t=>{t=clamp(fin(t)?t:0,0,1);return t*t;};
const punchAt=age=>age>=0&&age<RULE.punchTime?RULE.punch*Math.cos(age/RULE.punchTime*Math.PI*1.5)*(1-age/RULE.punchTime):0;// 때린 쪽 → 반대쪽으로 조금 → 제자리
const alphaAt=(age,life)=>{if(!(age>=0)||age>=life)return 0;const a=age<=.1?.6:Math.max(.25,.6-(age-.1)*3.5);return a*clamp((life-age)/.08,0,1);};
// ── 화면 흔들림 ──
const st={tr:0,low:0,lowAt:-9,punchAt:-9,px:0,py:0};
function boss(v){if(!on('camera'))return;const t=now();if(t>=st.lowAt&&t-st.lowAt<RULE.lowGap&&st.low>=v)return;st.low=Math.max(st.low,clamp(v,0,1));st.lowAt=t;stats.lows++;}
function camera(h,v){if(!on('camera'))return;if(h.heavy){st.tr=add(st.tr,RULE.heavy);const t=now();if(t<st.punchAt||t-st.punchAt>.12){st.punchAt=t;st.px=v[0];st.py=v[1];}stats.heavies++;}else st.tr=add(st.tr,RULE.light,RULE.lightCap);}
const LAYERS=['game','phase1-webgl','combat-hud-r51'],mine=new Map();
function offset(){if(!on('camera')||reduced()||!solo()||G(()=>modal||loading||!started,true))return null;const g=level()*clamp(G(()=>W,960)/960,.7,1.5)*FEEL('shake');if(!(g>0))return null;
 const t=now(),a=RULE.max*power(st.tr),l=RULE.max*power(st.low),p=punchAt(t-st.punchAt);
 const x=(st.px*p+a*.8*Math.sin(t*151)*Math.cos(t*43)+l*.75*Math.sin((t-st.lowAt)*38+1))*g,y=(st.py*p+a*.6*Math.sin(t*127+2)+l*.6*Math.sin((t-st.lowAt)*31))*g;
 return Math.hypot(x,y)>.05?[x,y,(a+l+(p?RULE.punch*(1-(t-st.punchAt)/RULE.punchTime):0))*g]:null;}
function apply(){const o=offset();if(!o&&!mine.size)return;
 for(const id of LAYERS){const el=document.getElementById(id);if(!el?.style)continue;let base=el.style.translate||'';const m=mine.get(id);if(m&&m.set===base)base=m.base;
  if(!o){el.style.translate=base;el.style.scale='';mine.delete(id);continue;}
  const q=base.split(/\s+/).map(parseFloat);el.style.translate=((q[0]||0)+o[0]).toFixed(2)+'px '+((q[1]||0)+o[1]).toFixed(2)+'px';el.style.scale=(1+2*o[2]/Math.max(320,G(()=>H,540))).toFixed(4);mine.set(id,{set:el.style.translate,base});}}
// ── 파편 ──
const SHARP=[0,1,2];// 영웅 줄은 앞 세 칸이 조각이다. 줄마다 그 영웅의 Dots 시트에서 자른 다른 모양·원래 색(scripts/r1561-impact-shards.py LIGHT)
const ROW={hwando:1,ego:1,slayer:2,michaela:3,neon:4,seoha:5,lauren:6,hunter:7,persona:8,gunner:9},SOLID=new Set([2,8]);// 검붉은 조각(슬레이어·페르소나)은 가산으로 섞으면 사라져 보통 겹침
const pool=Array.from({length:POOL},()=>({on:false,x:0,y:0,ox:0,oy:0,vx:0,vy:0,age:0,life:0,size:0,cell:0,row:0,spin:0,fall:0}));
const fx={type:'r1561Shards',r720Shared:true,x:0,y:0,age:0,life:1,alpha:1},OWNER=Object.freeze({id:'r1561:impact-shards',kind:'effect',sourcePath:SHEET,groundAligned:false});
let sheetFor=null,next=0,live=0,seed=1,home=null,asked=false;const lastBurst=new WeakMap();
const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};// 게임 난수(전리품·치명타)를 건드리지 않는 제 난수
const lean=()=>reduced()||G(()=>!!lowFx,false)||G(()=>!!settings.lowFx,false);
function burst(e,h,v){if(!on('shards'))return;const t=now(),l=lastBurst.get(e);if(!h.heavy&&fin(l)&&t>=l&&t-l<.1)return;lastBurst.set(e,t);
 const art=window.__STORYWORLD_SHARD_ART_R3791__;/* R3791: 몹의 재질에 맞는 Dots 조각. 시트가 와 있으면 그쪽이 맡고, 아니면 예전 조각 */
 if(!asked&&!art?.ready()){asked=true;if(typeof addImage==='function')addImage(SHEET,'fx');}
 const k=G(()=>window.__STORYWORLD_HIT_IMPACT_R1553__.inspect().zoom,1)||1,unit=TILE*Math.max(.05,zoom)*k,q=project(e.x,e.y),foot=H*.52+(q.y-H*.52)*k/* 영화 모드 당겨 보기 중에도 그려진 몸 기준 */,c=G(()=>window.__STORYWORLD_HIT_CENTER_R259__.centreOf(e),null),lift=c&&fin(c.cy)?clamp((foot-c.cy)/unit,.3,2.4):.9,wide=c&&fin(c.w)?clamp(c.w/unit*.5,.25,1.1):.45;
 const fade=FEEL('fade'),ally=window.__STORYWORLD_ACTING_ALLY_R720__||null,row=ROW[ally||player.hero]||1,base=Math.atan2(v[1],v[0]);let n=h.heavy?RULE.many:RULE.few;if(lean())n=Math.ceil(n/2);
 if(art?.burst(e,h,v,{lift,wide,fade,ally,lean:lean()})){stats.handed=(stats.handed||0)+1;return;}
 for(let i=0;i<n;i++){const p=pool[next];next=(next+1)%POOL;if(!p.on)live++;const near=i%3===1,/* 셋 중 하나는 칼이 닿은 쪽에서 비껴 튀고, 나머지는 몸을 지나 뒤로 빠져나간다(몸 위에서는 R1369 가 옅게 한다) */a=base+(near?(rnd()<.5?-1:1)*(1+.7*rnd()):(rnd()-.5)*1.2),s=(h.heavy?12:9.5)*(.7+.6*rnd());
  p.on=true;p.ally=ally;p.x=e.x;p.y=e.y;const side=near?-1.15:1.1;/* 몸 위에 곧은 줄이 그어지지 않게 몸 가장자리에서 시작 */p.ox=v[0]*wide*side+(rnd()-.5)*.1;p.oy=-lift+v[1]*wide*side*.5+(rnd()-.5)*.6;p.vx=Math.cos(a)*s;p.vy=Math.sin(a)*s*.8-3.2*rnd();
  p.age=0;p.life=(.28+.2*rnd())*fade;p.row=i===1||i===2?row:0;/* 빛 조각은 두 개까지, 나머지는 먹(3차 심사: 몸 위 흰 줄이 흠집처럼 보임) */p.spin=(rnd()<.5?-1:1)*(3+7*rnd());p.fall=i%3===2?26:9;p.cell=p.row?SHARP[Math.floor(rnd()*SHARP.length)]:Math.floor(rnd()*COLS);p.size=(h.heavy?2.1:1.75)*(near?.65:1)*(p.row?.62:1)*(.65+.55*rnd());stats.spawned++;}
 fx.x=e.x;fx.y=e.y;fx.age=0;home=room;if(!effects.includes(fx))effects.push(fx);}
function step(dt){if(sheetFor!==room){sheetFor=room;if(typeof addImage==='function'&&!window.__STORYWORLD_SHARD_ART_R3791__?.on()&&!readyImage(SHEET))addImage(SHEET,'fx');}/* 첫 타격 전에 미리 */st.tr=Math.max(0,st.tr-RULE.decay*dt);st.low=Math.max(0,st.low-RULE.lowDecay*dt);if(!live)return;
 if(home!==room){for(const p of pool)p.on=false;live=0;fx.age=9;return;}
 const drag=Math.exp(-4.5*dt);for(const p of pool){if(!p.on)continue;p.age+=dt;if(p.age>=p.life){p.on=false;live--;continue;}p.vx*=drag;p.vy=p.vy*drag+p.fall*dt;p.ox+=p.vx*dt;p.oy+=p.vy*dt;}
 fx.age=live?0:9;if(live&&!effects.includes(fx))effects.push(fx);}
// 배치 영웅(R720)이 낸 조각은 그 영웅 이름으로 묶어 그린다(조종 영웅의 먹빛이 번지지 않게)
const allyOwner=new Map(),ownerFor=id=>{let o=allyOwner.get(id);if(!o)allyOwner.set(id,o=Object.freeze({...OWNER,r720Hero:id}));return o;};
function paintAll(){if(typeof ctx.scope!=='function')return paint();const ids=new Set();for(const p of pool)if(p.on)ids.add(p.ally||null);for(const id of ids)ctx.scope(id?ownerFor(id):OWNER,()=>paint(id));}
function paint(only){const im=readyImage(SHEET)?.image,g=ctx;if(!im||!g)return;const unit=TILE*zoom;
 for(const p of pool){if(!p.on||only!==undefined&&(p.ally||null)!==only)continue;const a=alphaAt(p.age,p.life);if(!(a>.01))continue;const q=project(p.x,p.y),u=p.age/p.life,f=Math.min(STEPS-1,Math.floor(u*STEPS)),s=p.size*unit*(1-.6*u);
  g.save();g.globalCompositeOperation=p.row&&!SOLID.has(p.row)&&f<3?'lighter':'source-over';g.globalAlpha=a;g.translate(q.x+p.ox*unit,q.y+p.oy*unit);const k=Math.min(1,Math.hypot(p.vx,p.vy)/9)*(1-u);g.rotate(Math.atan2(p.vy,p.vx)+p.spin*p.age);g.drawImage(im,p.cell*CELL,(p.row*STEPS+f)*CELL,CELL,CELL,-s*(.5+.3*k),-s*(.5-.15*k),s*(1+.6*k),s*(1-.3*k));/* 빠를수록 길고 얇게 */g.restore();stats.drawn++;}}
// R1553 이 실제 피해가 들어간 적마다 부른다. h={heavy,killed,own,dx,dy}
function onHit(e,h){try{if(!prefs.on||!e||!h||!fin(h.dx+h.dy))return;stats.hits++;const x=h.dx-h.dy,y=(h.dx+h.dy)*.5,n=Math.hypot(x,y)||1,v=[x/n,y/n];if(h.own){camera(h,v);window.__STORYWORLD_HIT_SPLASH_R1561B__?.hit(e,h);}burst(e,h,v);}catch(err){fail(err);}}
function install(){if(installed||typeof tick!=='function'||typeof draw!=='function'||typeof drawEffect!=='function')return installed;installed=true;
 const tb=tick,tw=function(...a){const s0=G(()=>shake,0),t0=now(),p=G(()=>player,null),h0=p?.hp,r=tb.apply(this,a);
  try{if(prefs.on){step(clamp(now()-t0,0,.1));const s1=G(()=>shake,0);if(s1>s0+.2){const lost=p===player&&fin(h0)&&p.hp<h0?(h0-p.hp)/Math.max(1,+p.maxHp||h0):0;boss(lost>0?clamp(.3+2*lost,.3,.8):clamp(s1*.62,.3,.85));}}}catch(e){fail(e);}return r;};
 for(const k of Object.keys(tb))try{tw[k]=tb[k];}catch(_){}tick=tw;
 const eb=drawEffect,ew=function(f,...a){if(f!==fx)return eb.call(this,f,...a);try{if(live&&on('shards')&&home===room)paintAll();}catch(e){fail(e);}};
 for(const k of Object.keys(eb))try{ew[k]=eb[k];}catch(_){}drawEffect=ew;
 const db=draw,dw=function(...a){try{return db.apply(this,a);}finally{try{apply();}catch(e){fail(e);}}};
 for(const k of Object.keys(db))try{dw[k]=db[k];}catch(_){}draw=dw;return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_HIT_JUICE_R1560__=Object.freeze({revision:REV,RULE,install,onHit,boss,camera:()=>on('camera'),
 set:(v={})=>{if(typeof v==='boolean')v={on:v};for(const k in DEF)if(typeof v[k]==='boolean')prefs[k]=v[k];try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};},
 pure:Object.freeze({add,power,punchAt,alphaAt}),
 inspect:()=>({revision:REV,prefs:{...prefs},installed,trauma:st.tr,low:st.low,pool:pool.length,live,allocs:pool.length-POOL,stats:{...stats},lastError})});
})();
