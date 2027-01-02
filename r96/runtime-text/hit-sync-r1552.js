// R1552 3D 영웅 기본 공격: 피해·번쩍임·소리를 무기가 닿는 순간에 맞춤
//  (사용자 2026-12-22 13:08Z "모션들이 … 이미지 부분이나 따로놀고 타격감등이 부족한거 같은데" → 13:25Z "응 개선해줘")
//  헤드리스 실측(qa/r1552/r1552-browser.mjs, 고치기 전): 환도·슬레이어·네온·라우렌은 누른 0초에 피해가 들어가고,
//   3D 칼은 0.25초(R1347 strike .50~.54 × .5초), 손·창은 0.275초(원래 클립 55% 지점) 뒤에야 닿는다. 윤서하·미카엘라·페르소나 탄도 손을 뻗기 전에 나갔다.
//  고침:
//   · 누르는 순간엔 자세만 시작하고, 엔진 기본 공격 전체(피해·콤보·이펙트·소리·확률 패시브)는 닿는 순간 한 번에 부른다 → 안쪽 덧씌우기들이 보는 전후 값은 예전과 같다.
//   · 공격 간격은 누른 때부터 센다(닿은 뒤 남은 대기 = 원래 간격 − 지난 시간) → 초당 피해는 그대로, 첫 타만 늦다.
//   · 닿는 시각 = 칼 .25초, 손·창·탄 .16초(원래 클립의 준비 구간을 .275 → .16초로 줄여 누른 느낌이 처지지 않게). 간격이 짧으면 간격의 60%까지만.
//   · 닿기 전에 걷기·회피·스킬로 넘어가면 그 자리에서 바로 때린다(피해를 잃지 않게). 스킬이 자리를 옮기거나 때리기 '전에' 먼저 때려 순서와 표적이 예전과 같다(SW-0027 A→T 겹침). 방·영웅이 바뀌거나 쓰러지면 버린다.
//   · (R1572) 확률로 나온 군무가 자리를 옮기기 전, 또는 영웅의 다른 피해(출혈·먹빛 등)가 겨눈 적을 죽이기 전, 겨눈 적이 사거리 밖으로 물러나기 직전에도 먼저 때린다. 군무가 도는 중에 누르면 기다리지 않는다.
//   · (R2061) EGO 도 칼 .25초: EGO 는 hero='hwando' 에 형상 표시(R1046)로 서고 3D 몸 이름은 'ego' 라 '환도 몸이 안 보인다'고 읽혀 누른 0초에 때렸다.
//   · (R3586) 점멸 자세가 남은 채(누르기 전 .26초 안에 점멸) 베도 닿는 순간까지 기다린다. 예전엔 '바쁨'으로 읽어 피해만 누른 0초에 들어가고 칼은 .25초 뒤에 닿았다. 누른 뒤 새로 점멸하면 그대로 먼저 때린다.
//  맡지 않는 것: 헌터(R1364 가 놓는 순간에 맞춤)·기억사수(총을 든 채 겨눈 자세라 누른 즉시가 맞음)·2D 영웅·분신·배치 영웅·협동·관측자 EGO(R151 변신).
//  끄기: localStorage['storyworld.r1552.hitSync']='{"on":false}'. 점검: window.__STORYWORLD_HIT_SYNC_R1552__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HIT_SYNC_R1552__)return;
const REV='R1552-hit-sync-5',KEY='storyworld.r1552.hitSync';
const SWORD=.25,CAST=.16,CD_PART=.6,MIN_LEAD=.04,ANIM=.24;
const LEAD=Object.freeze({hwando:SWORD,ego:SWORD,slayer:SWORD,neon:CAST,lauren:CAST,seoha:CAST,michaela:CAST,persona:CAST});
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={started:0,released:0,early:0,dropped:0,rejected:0,warped:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const fin=v=>typeof v==='number'&&Number.isFinite(v);
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const now=()=>G(()=>fin(time)?time:0,0);
// ── 순수 계산 ──
function leadFor(hero,cd){const base=LEAD[hero];if(!base)return 0;const v=Math.min(base,(fin(cd)&&cd>0?cd:.48)*CD_PART);return v>=MIN_LEAD?v:0;}
const restOf=(cd,elapsed)=>fin(cd)?Math.max(.02,cd-Math.max(0,fin(elapsed)?elapsed:0)):.02;
// 클립 시간 접기: 준비 구간 [0,FROM] 을 [0,TO] 로 줄이고 나머지를 늘린다(전체 길이·순서 그대로)
const FROM=.55,TO=CAST/.5;
function warpTime(t,dur){if(!(dur>0)||!fin(t))return t;const u=t/dur;return dur*(u<=FROM?u*TO/FROM:TO+(u-FROM)*(1-TO)/(1-FROM));}
// ── 조종 영웅 본체만 ──
let mainBody=null,depth=0,pend=null,last=null;const cds={};
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';};
const heroKey=p=>p.personaHeroR1113?'persona':p.hero==='hwando'&&p.egoSovereignR1046===true&&G(()=>window.__STORYWORLD_EGO_SOVEREIGN_R1046__.formActive(),true)!==false?'ego':String(p.hero||'');/* 서 있는 3D 몸의 이름(R1302 inspect().hero)과 같은 말로 읽는다 */
const same=(c,p)=>p===c.p&&p.hero===c.hero&&heroKey(p)===c.key;/* 누른 그 몸·그 형상인가 */
function mine(){const p=G(()=>player,null);return !!p&&(!mainBody||p===mainBody)&&p.r720Ally!==true&&!(+p.samong>0)&&solo();}
const shown=hero=>G(()=>{const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.shown===true&&i.hero===hero;},false);
const dancing=p=>G(()=>window.__STORYWORLD_DANCES_R74__.moving(p),false)===true;
const RISE=.06;/* R1574: 제자리에서 앞질러 때릴 때 자세 값을 한 장면(최대 .05초)보다 조금 더 올린다 → R895 가 공격 시작을 '맞은 순간'으로 읽어 R1302 잔상이 빠지지 않는다. 걷기·회피·스킬·군무로 끊긴 때는 그대로 */
const KILL_MARGIN=3;/* 안쪽 덧씌우기가 피해를 키울 수 있어 넉넉히 본다 */
const E=1e-6,val=v=>+v||0;
const busy=p=>!!p.guard||p.ultimateAnim>0||p.skillAnim>0&&!(p.skillAnim<=val(p.dashAnim)+E);/* R3586: 점멸은 기술 자세(.18)를 점멸 자세(.26)와 함께 올리고 늘 그보다 짧다 → 그 남은 자세는 바쁨이 아니다. 기술·기술 돌진은 기술 자세가 더 길다 */
const cut=(c,p)=>!!p.guard||p.ultimateAnim>0||val(p.skillAnim)>c.skill+E||val(p.dashAnim)>c.dash+E;/* 누른 뒤 새로 시작한 막기·필살·기술·점멸(값이 오름)만 끊긴 것이다. 남은 자세는 줄기만 한다 */
// 엔진 basicAttack 과 같은 규칙으로 고른 표적 방향(상태는 쓰지 않음)
function aim(force){const p=player,h=HEROES[p.hero],melee=h.melee||h.type==='blade'||h.type==='heavy';
 let e=null;if(melee){const c=liveEnemies().filter(v=>distance(v,p)<=h.range&&clearLine(p,v));e=c.find(v=>v.id===target)||c.find(v=>v===G(()=>window.__STORYWORLD_TARGET_HOLD_R1295__.foe(),null))/* R4270 이어 베는 적 */||c.sort((a,b)=>distance(a,p)-distance(b,p))[0]||null;}else e=nearestEnemy(h.range)||null;
 if(!e&&!force)return null;const angle=e?Math.atan2(e.y-p.y,e.x-p.x):storyAim22();return fin(angle)?{e,angle}:null;}
function begin(self,args){const p=player,key=heroKey(p);
 if(!prefs.on||!LEAD[key]||!mine()||!started||modal||loading||!(p.hp>0)||p.attackCD>0||p.moving||busy(p)||dancing(p)||!shown(key)||G(()=>window.__STORYWORLD_EGO151__.inspect().state.active,false))return false;
 const a=aim(args[0]===true);if(!a)return false;
 const cd0=cds[key]??HEROES[p.hero].interval,base=leadFor(key,cd0);if(!base)return false;
  /* R4096 마무리 베기: 이 한 번만 준비와 버팀을 늘리고 그만큼 세게. 없으면 null */const heavy=G(()=>window.__STORYWORLD_FINISHER_R4096__.plan(key,a.e,cd0),null),L=base+(heavy?.lead||0);
 pend={p,room,thread:p.threadDanceAtR63,hero:p.hero,key,skill:val(p.skillAnim),dash:val(p.dashAnim),at:now(),due:now()+L,lead:L,heavy,hp:p.hp,self,args,angle:a.angle,e:a.e,d:a.e?distance(a.e,p):0};
 last={hero:key,at:pend.at,lead:L,heavy,angle:a.angle,target:a.e};
 if(typeof facing==='function')p.direction=facing(Math.cos(a.angle),Math.sin(a.angle));
 p.attackAnim=ANIM;p.attackCD=L+.05;stats.started++;return true;}
function release(early){const c=pend;pend=null;if(!c)return;const p=player,combo=p.combo,moving=p.moving,anim=p.attackAnim;
 p.attackCD=0;p.moving=false;depth++;
 const go=()=>current.apply(c.self,[true]);try{if(c.heavy)window.__STORYWORLD_FINISHER_R4096__.strike(c.heavy,go);else go();}catch(e){fail(e);}finally{depth--;p.moving=moving;}
 if(p.combo!==combo||p.attackCD>0){const cd=p.attackCD;if(cd>0){cds[c.key]=cd;p.attackCD=restOf(cd+(c.heavy?c.heavy.lead+c.heavy.rest:0),now()-c.at);}p.attackAnim=Math.max(+anim||0,early?(p.moving||cut(c,p)||dancing(p)?0:Math.min(ANIM,Math.max(.12,(+anim||0)+RISE))):.12);stats.released++;if(early)stats.early++;if(last)last.hitAt=now();}
 else stats.rejected++;}
// 겨눈 적이 다음 틱에 사거리를 벗어날 참인가(물러나거나 밀리는 적)
function leaving(c,p){const e=c.e;if(!e||!(e.hp>0))return false;const d=distance(e,p),v=d-(c.d??d);c.d=d;return v>1e-6&&d+v>=HEROES[p.hero].range;}
function step(){const c=pend;if(!c)return;const p=G(()=>player,null),t=now();
 if(!p||!same(c,p)||room!==c.room||!(p.hp>0)||loading||t<c.at-1e-6){pend=null;stats.dropped++;return;}
 if(modal)return;
 if(p.moving||cut(c,p)||leaving(c,p)){release(true);return;}
 c.skill=val(p.skillAnim);c.dash=val(p.dashAnim);
 if(t>=c.due-1e-6)release(false);}
// 스킬·회피로 넘어간 첫 틱의 맨 앞, 또는 스킬의 첫 피해 직전에 밀린 한 방을 먼저 넣는다
const kills=(c,e,v)=>!!e&&e===c.e&&e.hp>0&&fin(v)&&v*KILL_MARGIN>=e.hp;
function flush(e,v){const c=pend;if(!c||modal||loading)return;const p=G(()=>player,null);if(same(c,p)&&room===c.room&&p.hp>0&&(cut(c,p)||dancing(p)||p.threadDanceAtR63!==c.thread||kills(c,e,v)))release(true);}/* 필살검무(T)는 누른 순간 시각만 적고 자세·피해는 다음 틱이라 따로 본다 */
let current=null,installed=false;
function install(){if(installed||typeof basicAttack!=='function'||typeof tick!=='function')return installed;installed=true;
 current=basicAttack;const base=basicAttack,w=function(...args){if(depth)return base.apply(this,args);
  if(pend&&G(()=>player===pend.p,false))return;
  try{if(begin(this,args))return;}catch(e){fail(e);pend=null;}
  return base.apply(this,args);};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}
 basicAttack=w;
 if(typeof hitEnemy==='function'){const hb=hitEnemy,hw=function(...args){if(pend&&!depth)try{flush(args[0],args[1]);}catch(e){fail(e);pend=null;}return hb.apply(this,args);};for(const k of Object.keys(hb))try{hw[k]=hb[k];}catch(_){}hitEnemy=hw;}
 const tb=tick,tw=function(...args){mainBody=G(()=>player,mainBody);if(pend)try{flush();}catch(e){fail(e);pend=null;}const r=tb.apply(this,args);try{mainBody=G(()=>player,mainBody);step();}catch(e){fail(e);pend=null;}return r;};
 for(const k of Object.keys(tb))try{tw[k]=tb[k];}catch(_){}
 tick=tw;return true;}
// 손·창 클립 접기 — 믹서가 도는 순간 한 번씩(어느 파일이 먼저 불러도 됨)
const CLIP=/^Attack_(EgoCast|HealPulse|LanceThrust)$/,RIG=/^r1305-(neon|lauren|seoha|michaela|persona)-3d/,doneClips=new WeakSet();
function warpClip(clip){if(!clip||doneClips.has(clip))return false;doneClips.add(clip);const dur=clip.duration;
 // 여러 트랙이 같은 시간 배열(또는 같은 버퍼)을 나눠 쓸 수 있으므로 새 배열로 바꾼다
 const made=new Map();for(const tr of clip.tracks||[]){let t=made.get(tr.times);if(!t){t=Float32Array.from(tr.times,v=>warpTime(v,dur));made.set(tr.times,t);}tr.times=t;}
 stats.warped++;return true;}
let mixerDone=false;
function hookMixer(){if(mixerDone)return true;const T=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three.T,null),M=T?.AnimationMixer?.prototype;if(!M||typeof M.clipAction!=='function')return false;mixerDone=true;const base=M.clipAction;
 M.clipAction=function(clip,root,...a){try{if(prefs.on&&clip&&CLIP.test(clip.name||'')){let o=root||this.getRoot?.(),ok=false;for(let i=0;o&&i<6;i++,o=o.parent)if(RIG.test(o.name||''))ok=true;if(ok)warpClip(clip);}}catch(e){fail(e);}return base.call(this,clip,root,...a);};return true;}
if(!hookMixer()&&typeof setInterval==='function'){let n=0;const iv=setInterval(()=>{if(hookMixer()||++n>1200)clearInterval(iv);},50);}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_HIT_SYNC_R1552__=Object.freeze({revision:REV,LEAD,install,
 pending:()=>!!pend,releasing:()=>depth>0,swing:()=>last&&{...last},
 set:v=>{prefs.on=typeof v==='boolean'?v:v?.on!==false;if(!prefs.on)pend=null;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};},
 pure:Object.freeze({leadFor,restOf,warpTime}),
 inspect:()=>({revision:REV,prefs:{...prefs},installed,mixer:mixerDone,pending:pend&&{hero:pend.key,at:pend.at,due:pend.due},stats:{...stats},lastError})});
})();
