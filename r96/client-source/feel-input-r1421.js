/* R1421·R1422 손맛 설정·스킬 선입력 — 사용자 2026-12-02 "참고해서 오류없이 이식개선가능한거 골라봐" → "안전하게 다 개선적용".
 *  참고: awesome-gamedev-agent-skills(Apache-2.0) game-feel 6단계(흔들림 0~100%·번쩍임 줄이기 설정), input-systems 3절(입력 버퍼). 코드는 이 게임에 맞게 새로 씀.
 *
 *  R1421 ① 화면 반동 세기 0~100%: R750 적중 방향 화면 반동(CSS translate)에 곱한다(hit-feel-r750.js 가 shake() 를 읽음).
 *        ② 화면 번쩍임 세기 0~100%: 엔진이 적중·피격 때 화면 전체에 까는 옅은 번쩍임(전역 flash → fillRect(0,0,W,H))에 곱한다.
 *           그리는 동안만 flash 를 줄였다가 되돌린다(줄어드는 속도·판정·다른 오버레이가 읽는 값은 그대로). 그리는 중에 누가 flash 를 새로 정하면 그 값을 남긴다.
 *        기본값 100% = 지금과 같음(아무것도 바꾸지 않음). 설정 창 '화면 밝기'(R420) 아래 두 줄. localStorage storyworld.r1421.feel {"shake":0~100,"flash":0~100,"buffer":bool}.
 *  R1422 스킬 선입력 0.15초: 재사용 대기가 0.15초 이하로 남았을 때 누른 Q(고유기)·S(블링크)·F(EGO)·W·E·R(본편 기술)은 엔진이 그냥 버렸다
 *        → 그 한 번을 기억했다가 대기가 끝나는 순간 한 번 낸다. 재사용 대기·피해·판정은 그대로(더 빨리 쓰게 되지 않음).
 *        · 사람이 누른 것만(키·터치·클릭 이벤트 처리 중 — window.event): 반자동·확률 발동·다른 오버레이가 타이머로 부른 것은 기억하지 않는다.
 *          이 감싸개는 엔진 함수 바로 바깥에 있고, 나중 오버레이들이 그 바깥을 다시 감싼다(누가 막으면 이 감싸개까지 안 와서 기억도 안 함).
 *        · 하나만 기억(새로 누르면 바뀜), 내면 지움(두 번 나가지 않음). 게임 시간으로 센다(히트스톱·느린 프레임에서 먼저 사라지지 않음).
 *        · 창·로딩·쓰러짐·영웅 바뀜·협동이면 버린다. 쓰러진 뒤·창이 열린 뒤에 나가지 않는다. A(기본 공격)는 누르고 있으면 이미 이어서 나가므로 제외. D(방어)는 누르기라 제외.
 *        · 끄기: 설정 창 체크 또는 storyworld.r1421.feel {"buffer":false}.
 */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_FEEL_R1421__)return;
const REV='R1421-feel-1',KEY='storyworld.r1421.feel',WIN=.15,GRACE=.05,LATE=.25;
const stats={wraps:0,draws:0,flashScaled:0,buffered:0,fired:0,dropped:0,expired:0,errors:0};const resent=new WeakSet();// 되보낸 키 표시(이벤트에 속성을 붙이면 실제 엔진에서 시전이 안 됨 — qa/r1421/wer-probe.mjs)
let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const pct=(v,d)=>{const n=Math.round(Number(v));return Number.isFinite(n)?Math.max(0,Math.min(100,n)):d;};
let prefs={shake:100,flash:100,buffer:true};
function load(){try{const s=JSON.parse(localStorage.getItem(KEY)||'{}')||{};prefs={shake:pct(s.shake,100),flash:pct(s.flash,100),buffer:typeof s.buffer==='boolean'?s.buffer:true};}catch(_){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}}
load();
const P=()=>G(()=>typeof player==='object'&&player?player:null,null);
const T=()=>G(()=>Number.isFinite(time)?time:null,null);
const solo=()=>G(()=>{const m=window.__STORYWORLD_COOP_SIM_R62__?.mode?.();return !m||m==='off';},true);
const live=()=>G(()=>!!started&&!modal&&!loading,false)&&!!P()&&P().hp>0&&solo();
// ---------------------------------------------------------------- R1421 번쩍임 세기
if(typeof draw==='function'){const base=draw;draw=function(...a){stats.draws++;const k=prefs.flash/100;let f=null;
 if(k<1)try{if(typeof flash==='number'&&flash>0){f=flash;flash=f*k;stats.flashScaled++;}}catch(e){fail(e);f=null;}
 const set=f===null?null:f*(prefs.flash/100);
 try{return base.apply(this,a);}finally{if(f!==null)try{if(flash===set)flash=f;}catch(e){fail(e);}}};}
// ---------------------------------------------------------------- R1422 스킬 선입력
let userUntil=0,userSeq=0,pend=null;// pend={kind,slot,cd,hero,until}
let userEv=null;const onUser=ev=>{userSeq++;const s=userSeq;userUntil=s;userEv=ev||null;setTimeout(()=>{if(userUntil===s){userUntil=0;userEv=null;}},0);};
/* 터치 회피(R137 두 손가락 등)는 그 누름 동안만 방향을 주므로 나중에 다시 부르면 방향이 바뀜(회귀 검수 12-02) → 터치로 누른 회피는 선입력하지 않음 */
const touchNow=()=>{try{const ev=window.event||userEv;if(!ev)return false;const t=String(ev.type||'');return /^touch/.test(t)||(/^pointer/.test(t)&&ev.pointerType==='touch');}catch(_){return false;}};
// 사람 입력 판정: 지금 처리 중인 이벤트(window.event — 처리기 순서와 무관, 앞선 capture 처리기가 전파를 멈춰도 보임) 또는 이 파일의 capture 표시.
const USER_EV=/^(keydown|keyup|pointerdown|pointerup|touchstart|touchend|mousedown|mouseup|click)$/;
const isUser=()=>{try{const ev=window.event;if(ev&&USER_EV.test(String(ev.type)))return true;}catch(_){}return userUntil!==0;};
for(const t of ['keydown','pointerdown','touchstart','mousedown'])try{window.addEventListener(t,onUser,{capture:true,passive:true});}catch(e){fail(e);}
function remember(kind,cd,slot,keyEv){const t=T(),p=P();if(t===null||!p)return;pend={kind,slot:slot||null,cd,hero:p.hero,until:t+cd+WIN+GRACE,key:keyEv||null};stats.buffered++;kick();}
function drop(why){if(pend){stats[why==='expired'?'expired':'dropped']++;pend=null;}}
const ACT={special:'specialCD',blink:'blinkCD',ego:'egoCD'};
const wrapped={},mine=new WeakSet();
const getAct=name=>G(()=>({special,blink,ego})[name],null);
function setAct(name,f){if(name==='special')special=f;else if(name==='blink')blink=f;else if(name==='ego')ego=f;}
function wrap(name){const base=getAct(name);if(typeof base!=='function'||mine.has(base))return null;
 const fn=function(...a){const p=P(),cd=p?Number(p[ACT[name]]):NaN,user=isUser()&&!fn.firing;const r=base.apply(this,a);
  try{if(user){const after=p?Number(p[ACT[name]]):NaN;
   if(prefs.buffer&&live()&&cd>0&&cd<=WIN+1e-6&&after>0&&Math.abs(after-cd)<1e-9&&!(name==='blink'&&touchNow()))remember(name,cd);// 대기 중이라 엔진이 버린 경우만
   else if(pend&&pend.kind===name&&!(after>0&&Math.abs(after-cd)<1e-9))pend=null;}// 이번 누름이 실제로 나갔으면 기억 지움
  }catch(e){fail(e);}return r;};
 fn.firing=false;mine.add(fn);wrapped[name]=fn;setAct(name,fn);stats.wraps=(stats.wraps||0)+1;return fn;}
for(const n of Object.keys(ACT))try{wrap(n);}catch(e){fail(e);}
// 몇몇 영웅 오버레이(나중 스크립트)는 대기 중이면 안쪽을 부르지 않고 돌아간다 → 모든 스크립트가 붙은 뒤(load) 한 번 더 가장 바깥을 감싼다(같은 누름은 같은 기억 하나).
try{const late=()=>setTimeout(()=>{for(const n of Object.keys(ACT))try{wrap(n);}catch(e){fail(e);}},0);if(document.readyState==='complete')late();else window.addEventListener('load',late,{once:true});}catch(e){fail(e);}
const WER_KEYS={z:'w',x:'e',c:'r'};
window.addEventListener('keydown',ev=>{try{// capture: R663(배우지 않은 칸 막기)·본편 W/E/R 처리기보다 먼저 '누르기 전' 남은 대기를 본다. 실제 키 → 논리 키(z·x·c)는 R291 translate(같은 이벤트는 한 번만 바뀜).
 if(resent.has(ev))return;const physKey=ev.key,physCode=ev.code;// 되풀어 보낸 키(아래)는 다시 기억하지 않음
 /* 논리 키는 R291 logical 로 따로 계산한다 — 이 이벤트를 translate 로 바꾸면 R291 보다 앞(이 파일이 먼저 실림)에서 키가 바뀌어 그 사이 처리기(포탈 C 등)가 깨짐(CI gameplay 스모크) */
 let lk=String(ev.key||'');try{const K=window.__STORYWORLD_KEYS_R291__;if(K?.logical)lk=String(K.logical(ev.key,{code:ev.code,shift:ev.shiftKey,target:ev.target}));}catch(_){}
 if(ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey||!prefs.buffer)return;const slot=WER_KEYS[lk.toLowerCase()];if(!slot)return;
 const tg=ev.target;if(tg&&(['INPUT','TEXTAREA','SELECT'].includes(tg.tagName)||tg.isContentEditable))return;
 const p=P(),t=T();if(!p||t===null||!live())return;const ready=Number(p.storyWER?.ready?.[p.hero+':'+slot]);if(!Number.isFinite(ready))return;
 const rem=ready-t;if(rem>0&&rem<=WIN+1e-6)remember('wer',rem,slot,{key:physKey,code:physCode});}catch(e){fail(e);}},{capture:true});
function due(){const p=P(),t=T();if(!pend||!p||t===null)return false;
 if(pend.kind==='wer'){const r=Number(p.storyWER?.ready?.[p.hero+':'+pend.slot]);return !(r>t);}
 return !(Number(p[ACT[pend.kind]])>0);}
function step(){if(!pend)return;try{const p=P(),t=T();
 if(!prefs.buffer||!p||t===null||p.hero!==pend.hero||!live()){drop('dropped');return;}
 // 먼저 준비됐는지 본다: 느린 한 프레임이 창(0.15+0.05초)을 건너뛰어도, 바로 앞 확인이 창 안이었다면 그 프레임에 쓴다(창 밖에서 준비 안 됨 → 버림). 늦게 터지는 것은 .25초까지만.
 if(!due()){if(t>pend.until)drop('expired');return;}
 if(t>pend.until+LATE){drop('expired');return;}const q=pend;pend=null;
 if(q.kind==='wer'){// 본편 W/E/R 은 영웅마다 키 처리기가 따로 붙어 있어(실제 엔진: API cast 는 false, 키는 나감) 같은 키를 한 번 되풀어 보낸다(사람이 다시 누른 것과 같음).
  const k=p.hero+':'+q.slot,before=Number(p.storyWER?.ready?.[k]);
  try{const mk=t=>{const ev=new KeyboardEvent(t,{key:q.key?.key||q.slot,code:q.key?.code||'',bubbles:true,cancelable:true});resent.add(ev);return ev;};
   const tgt=document.activeElement||document.body||window;/* 사람 키처럼 문서 안 요소에서 보냄(window 에 보내면 document 의 capture 처리기 — R291 W→z 바꾸기 — 를 건너뜀) */tgt.dispatchEvent(mk('keydown'));tgt.dispatchEvent(mk('keyup'));}catch(e){fail(e);}
  const after=Number(p.storyWER?.ready?.[k]);if(after>t&&after!==before)stats.fired++;else stats.dropped++;return;}
 const fn=getAct(q.kind);if(typeof fn!=='function'){stats.dropped++;return;}
 const w=wrapped[q.kind];if(w)w.firing=true;const before=Number(p[ACT[q.kind]]);
 try{fn();}finally{if(w)w.firing=false;}
 if(Number(p[ACT[q.kind]])>0&&!(before>0))stats.fired++;else stats.dropped++;
 }catch(e){fail(e);pend=null;}}
let looping=false;
function kick(){if(looping)return;looping=true;const raf=typeof requestAnimationFrame==='function'?requestAnimationFrame:(f=>setTimeout(f,16));
 const loop=()=>{step();if(pend)raf(loop);else looping=false;};raf(loop);}
// ---------------------------------------------------------------- 설정 창
function sectionHTML(){return '<section id="feelR1421"><div class="r420-row" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:4px 0"><label for="r1421Shake" style="min-width:9em">화면 반동 세기</label><input type="range" id="r1421Shake" min="0" max="100" step="10" style="width:180px;height:32px;margin:0" value="'+prefs.shake+'" aria-label="화면 반동 세기"><span class="r420-val" id="r1421ShakeVal">'+prefs.shake+'%</span></div>'
 +'<div class="r420-row" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:4px 0"><label for="r1421Flash" style="min-width:9em">화면 번쩍임 세기</label><input type="range" id="r1421Flash" min="0" max="100" step="10" style="width:180px;height:32px;margin:0" value="'+prefs.flash+'" aria-label="화면 번쩍임 세기"><span class="r420-val" id="r1421FlashVal">'+prefs.flash+'%</span></div>'
 +'<p class="r420-hint" style="font-size:.86em;margin:2px 0 6px">타격 때 화면이 밀리거나 번쩍이는 것이 불편하면 줄이세요. 기본 100%.</p>'
 +'<label class="r420-row" style="display:flex;align-items:center;gap:10px;margin:4px 0"><input type="checkbox" id="r1421Buffer" style="margin:0" '+(prefs.buffer?'checked':'')+'> 스킬 선입력(대기 끝나기 0.15초 전에 누른 기술을 끝나는 순간 사용)</label></section>';}
function inject(n=99){try{const panel=document.getElementById('panel');if(!panel)return false;if(panel.querySelector('#feelR1421'))return true;
 const after=panel.querySelector('#accessR420');if(!after&&n<6)return false;// R420 '화면 밝기' 가 붙기를 몇 프레임 기다렸다가 그 아래에
 const anchor=after||panel.querySelector('#quickSettingsR114 .r114-volumes')||panel.querySelector('#quickSettingsR114');if(!anchor)return false;
 const box=document.createElement('div');box.innerHTML=sectionHTML();const sec=box.firstElementChild;
 if(after)after.insertAdjacentElement('afterend',sec);else if(anchor.classList.contains('r114-volumes'))anchor.parentNode.insertBefore(sec,anchor);else anchor.appendChild(sec);
 for(const [id,k] of [['r1421Shake','shake'],['r1421Flash','flash']]){const r=sec.querySelector('#'+id),v=sec.querySelector('#'+id+'Val');
  r.addEventListener('input',()=>{prefs[k]=pct(r.value,100);v.textContent=prefs[k]+'%';save();});}
 const b=sec.querySelector('#r1421Buffer');b.addEventListener('change',()=>{prefs.buffer=!!b.checked;if(!prefs.buffer)drop('dropped');save();});
 return true;}catch(e){fail(e);return true;}}
if(typeof openPanel==='function'){const opBase=openPanel;openPanel=function(html,...a){const res=opBase.call(this,html,...a);
 try{if(typeof html==='string'&&/설정/.test(html)){let n=0;const tryIt=()=>{if(!inject(n)&&++n<20)(typeof requestAnimationFrame==='function'?requestAnimationFrame:setTimeout)(tryIt);};tryIt();}}catch(e){fail(e);}return res;};}
window.__STORYWORLD_FEEL_R1421__=Object.freeze({revision:REV,window:WIN,
 shake:()=>prefs.shake/100,flash:()=>prefs.flash/100,
 set(v){if(v&&typeof v==='object'){if('shake' in v)prefs.shake=pct(v.shake,prefs.shake);if('flash' in v)prefs.flash=pct(v.flash,prefs.flash);if(typeof v.buffer==='boolean'){prefs.buffer=v.buffer;if(!v.buffer)drop('dropped');}save();}return {...prefs};},
 step,inspect:()=>({revision:REV,prefs:{...prefs},pending:pend?{...pend}:null,stats:{...stats},lastError})});
})();
