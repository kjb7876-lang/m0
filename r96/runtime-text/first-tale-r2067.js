// R2067 — 오프닝 위에 프롤로그를 얹는다. 사용자 2026-12-24 "첫30분초고품질작업까지".
//  · 지금까지: 정본에서 '첫 전투 전'인 프롤로그가 실제로는 정원의 적을 다 잡고 보스 문을 열 때(R78 doorStory) 처음 떴다. 새 플레이어는 몇 분 동안
//    누구인지, 왜 싸우는지 모른 채 싸웠고, 오프닝(책장이 넘어가며 천사들의 궁전에 악마화 나무가 자라는 그림)은 말 한마디 없이 지나갔다.
//  · 지금부터: 오프닝(R309 #r309v)이 뜨면 그 그림 위에 프롤로그 원문을 한 문장씩 띄우고, 문장 녹음(R381)을 함께 튼다. 문장마다 맞는 책장까지 영상을 보낸 뒤
//    문장이 끝날 때까지 그 장면에서 기다린다. 첫 네 문장("기억이 거의 남아 있지 않았다…")은 그림을 어둡게 가려 두었다가 "세상은 본래…"에서 밝힌다.
//  · 누르기·Enter·Space 는 다음 문장, Esc 와 '건너뛰기' 단추는 예전처럼 한 번에 닫기. 닫히면 프롤로그를 읽음으로 두고 쪽지 모음에 넣는다 →
//    보스 문에서는 같은 글이 다시 뜨지 않고 정원의 기억만 나온다. 영상이 고장 나 닫히면 읽음으로 두지 않아 예전 자리에서 나온다.
//  · 글은 한 자도 바꾸지 않는다. 영상 파일·R309 모듈도 그대로다(영상 시계만 움직인다).
//  · 그림은 사용자가 만든 책 영상(assets/r372/opening-book.mp4) 그대로 보인다(사용자 2026-12-24 카드 "책 영상으로 되돌리기"). 선 그림(R1080)은 book() 을 보고 오프닝에서만 비킨다.
//    선 그림으로 되돌리기: {"book":false}. 다른 시네마틱은 선 그림 그대로다.
//  · 하지 않는 때: 영화 모드(R370·R384 가 서사를 맡음)·무한생존·협동·'텍스트 항상 끄기'(R1037)·프롤로그를 이미 읽음·첫 몹 맵이 dist00 이 아님.
//  · 이 파일은 intro-video-r309 보다 먼저 읽는다(키를 먼저 받아 Enter 가 건너뛰기로 새지 않게). 끄기: localStorage['storyworld.r2067.tale']='{"on":false}'.
(()=>{'use strict';
if(window.__STORYWORLD_FIRST_TALE_R2067__)return;
const REV='R2067-first-tale-3',KEY='storyworld.r2067.tale',ROOT='r309v',ZONE='dist00',PART='prologue.pre';
// 문장 차례별 [영상에서 멈춰 기다릴 초, 그림을 가리는 정도]. 책장: 0~1.75 천사들 · ~3.2 나무 · ~5.3 타락 · ~6.8 이드의 세상 · ~9.2 멀어짐
const CUES=Object.freeze([[.05,.8],[.1,.58],[.15,.7],[.2,.62],[1.72,0],[3.2,0],[5.28,0],[6.82,0],[8.2,.1],[9.1,.5]]);
const GAP=.45,LAST=.7,NUDGE_MS=3500,NUDGE=.015,SWELL=.35;
let prefs={on:true,book:true};try{const p=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in prefs)if(typeof p?.[k]==='boolean')prefs[k]=p[k];}catch(_){}
const stats={started:0,sentences:0,voiced:0,nexts:0,marked:0,dropped:0,errors:0};let lastError=null,cur=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);},G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const sentences=t=>String(t||'').split(/\n\s*\n/).flatMap(p=>{const q=p.replace(/\s+/g,' ').trim();return q.match(/[^.?!…。]+(?:[.?!…。]+["”’」』)]*|$)/g)||[];}).map(s=>s.trim()).filter(Boolean);
// 녹음이 없거나 음성을 껐을 때 읽을 시간(초): 짧아도 2.4초, 길어도 8초
const readTime=s=>Math.max(2.4,Math.min(8,1.1+String(s||'').length*.115));
// 장면이 문장 수보다 적거나 많아도 끝까지 이어지게(글이 고쳐져도 안전)
const cueAt=(i,n)=>{const m=CUES.length;if(!(n>0))return CUES[0];return CUES[Math.max(0,Math.min(m-1,n<=1?m-1:Math.round(i*(m-1)/(n-1))))];};
// 영상 소리: 멈출 자리(left 초 앞)가 가까우면 잦아들고, 다시 흐르면 SWELL 초에 걸쳐 커진다. 서 있거나 건너뛰는 동안은 0 → 문장마다 뚝 끊기지 않게(R2073)
const swell=(v,dt,left,flow)=>flow?Math.max(0,Math.min(1,left/SWELL,v+dt/SWELL)):0;
const scene=()=>G(()=>window.__STORYWORLD_NARRATIVE_R75__.special(PART,ZONE),null);
function eligible(){if(!prefs.on)return null;if(G(()=>room.id,'')!==ZONE||G(()=>layer,'')!=='STORY')return null;
 if(G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on,false)||G(()=>window.__STORYWORLD_NARRATION_R1037__.storyOff(),false))return null;
 const co=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),'off');if(co&&co!=='off')return null;if(G(()=>window.__STORYWORLD_SURVIVAL_R600__.inspect().active,false))return null;
 const s=scene();if(!s||!s.key||G(()=>readScenes.has(s.key),true)||!sentences(s.text).length)return null;return s;}
// R3400: 오프닝 영상이 꺼져 있을 때 같은 자리(첫 전투 전)에서 프롤로그를 보통 서사 창으로 연다. 읽음은 서사 창이 적고, 닫히면 쪽지 모음에 넣는다
function tell(done){const s=eligible();if(!s||typeof playScenes!=='function')return false;playScenes([s],()=>{try{keep(s);}catch(e){fail(e);}done?.();});return true;}
function keep(s){window.__STORYWORLD_PLAY_R169__?.collect?.({key:'story:'+s.key,title:s.title||'프롤로그',narr:s.narrator||'',text:s.text,place:G(()=>regionById[ZONE].title,'')});}
function css(){if(document.getElementById('r2067Css'))return;const s=document.createElement('style');s.id='r2067Css';s.textContent=
 '@font-face{font-family:SWFace;src:url(./assets/r2066/face.woff2) format("woff2");font-display:swap}'
 +'#r309v.r2067 .x-dim{position:absolute;inset:0;background:#07060a;opacity:.94;transition:opacity 1.6s ease;pointer-events:none}'
 +'#r309v.r2067 .x-low{position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(180deg,rgba(6,5,8,0),rgba(6,5,8,.72) 52%,rgba(6,5,8,.94));pointer-events:none}'
 +'#r309v.r2067 .x-cap{position:absolute;left:0;right:0;bottom:max(7.5vh,34px);display:grid;justify-items:center;align-items:end;pointer-events:none}'
 +'#r309v.r2067 .x-cap p{grid-area:1/1;margin:0;max-width:min(76vw,1180px);box-sizing:border-box;padding:0 2px;font:700 clamp(18px,min(2.15vw,4.6vh),40px)/1.62 SWFace,"Nanum Myeongjo","Noto Serif KR",Batang,serif;letter-spacing:.01em;color:#f4e9d2;text-align:center;text-wrap:balance;word-break:keep-all;text-shadow:0 2px 14px #000,0 0 3px #000;opacity:0;transform:translateY(8px);transition:opacity .55s ease,transform .7s ease}'
 +'#r309v.r2067 .x-cap p.on{opacity:1;transform:none;transition-delay:.28s}#r309v.r2067 .x-cap p.off{opacity:0;transform:translateY(-6px);transition-duration:.35s}'
 +'#r309v.r2067 .skip{right:max(20px,2.4vw);bottom:auto;top:max(18px,2.6vh);padding:9px 14px;font:700 14px/1.2 SWFace,"Nanum Myeongjo",Batang,serif;color:#d9cbb0;background:rgba(8,7,10,.5);border:1px solid rgba(217,190,140,.34);border-radius:2px}#r309v.r2067 .skip:hover,#r309v.r2067 .skip:focus-visible{color:#fff3d6;border-color:#d9b26a;outline:none}'
 +'@media (max-height:480px){#r309v.r2067 .x-cap{bottom:max(24px,env(safe-area-inset-bottom,0px))}#r309v.r2067 .x-cap p{max-width:82vw;line-height:1.5}}'
 +'@media (prefers-reduced-motion:reduce){#r309v.r2067 .x-cap p{transform:none;transition:opacity .2s}#r309v.r2067 .x-dim{transition:none}}';document.head.appendChild(s);}
const counts=()=>G(()=>{const s=window.__STORYWORLD_INTRO_VIDEO_R309__.inspect().stats;return {skips:s.skips,ended:s.ended};},{skips:0,ended:0});
function voiceStop(o){o.token++;const v=o.voice;o.voice=null;if(v)try{v.stop();}catch(e){fail(e);}}
function attach(root){if(cur||!root)return;const s=eligible(),video=root.querySelector('video');if(!s||!video)return;css();root.classList.add('r2067');
 const mk=(t,c)=>{const e=document.createElement(t);e.className=c;return e;},dim=mk('div','x-dim'),low=mk('div','x-low'),cap=mk('div','x-cap'),skip=root.querySelector('.skip');cap.setAttribute('aria-live','polite');
 for(const e of [dim,low,cap])root.insertBefore(e,skip||null);
 cur={root,video,dim,cap,s,list:sentences(s.text),i:-1,token:0,voice:null,timer:0,hold:0,rush:0,at:0,moved:performance.now(),slow:false,started:false,was:counts(),done:false,loud:video.volume,swell:0,tick:0};video.volume=0;stats.started++;requestAnimationFrame(loop);advance(cur);}
function advance(o){if(cur!==o||o.done)return;clearTimeout(o.timer);voiceStop(o);o.i++;const n=o.list.length;if(o.i>=n){finish(o);return;}
 const t=o.list[o.i],[to,dim]=cueAt(o.i,n),from=o.i?cueAt(o.i-1,n)[0]:0,v=o.video;stats.sentences++;
 // 빨리 넘기면 앞 장면을 다 보지 않았어도 이번 문장의 책장부터 보인다
 o.hold=to;o.slow=false;o.dim.style.opacity=String(dim);if(o.started&&v.currentTime<from-.05)jump(o,from);
 for(const p of [...o.cap.children]){if(p.classList.contains('off'))p.remove();else{p.classList.remove('on');p.classList.add('off');}}
 const p=document.createElement('p');p.textContent=t;o.cap.appendChild(p);void p.offsetWidth;p.classList.add('on');
 const my=o.token,after=extra=>{if(cur!==o||my!==o.token)return;clearTimeout(o.timer);o.timer=setTimeout(()=>{if(cur===o&&my===o.token)advance(o);},(o.i===n-1?LAST:extra)*1000);};
 // 음성 규칙(설정·음량)은 서사 창(R1044)과 같다. 녹음이 없거나 못 틀면 읽을 시간만큼 둔다
 const N=G(()=>window.__STORYWORLD_NARRATION_VOICE_R1044__.inspect(),null),R=window.__STORYWORLD_VOICE_R381__;let h=null;
 if(N?.allowed&&G(()=>R.has(t),false))try{h=R.play(t,{rate:1,volume:N.volume,onend:()=>after(GAP),onerror:()=>after(readTime(t)-GAP)});}catch(e){fail(e);h=null;}
 if(h){o.voice=h;stats.voiced++;try{const nx=o.list[o.i+1];if(nx)R.preload?.(nx);}catch(_){}}else after(readTime(t));}
function finish(o){o.done=true;clearTimeout(o.timer);voiceStop(o);o.hold=Infinity;for(const p of o.cap.children)p.classList.add('off');if(o.video.currentTime<8.9)jump(o,9);}
// 앞 장면으로 건너뛰기: 되감기·찾기를 못 하는 서버면 빠르게 돌려서 간다
function jump(o,to){const v=o.video;try{const k=v.seekable;if(k?.length&&k.end(k.length-1)>=to){v.currentTime=to;return;}}catch(e){fail(e);}o.rush=to;}
const rate=(v,r)=>{if(v.playbackRate!==r)v.playbackRate=r;};
// 영상 시계: 멈출 자리에 닿으면 세우고, R309 의 '6초 동안 안 움직이면 닫기'에 걸리지 않게 3.5초마다 한 장면씩만 천천히 흘린다
function loop(){const o=cur;if(!o)return;if(!o.root.isConnected){detach(o);return;}
 try{const v=o.video,t=Number(v.currentTime)||0,now=performance.now();if(t>o.at+.01||t<o.at){o.at=t;o.moved=now;}if(!o.started&&!v.paused&&t>0)o.started=true;
  if(o.rush&&t>=o.rush)o.rush=0;rate(v,o.rush?4:o.slow&&!o.done?.25:1);
  o.swell=swell(o.swell,Math.min(.1,Math.max(0,(now-(o.tick||now))/1000)),o.hold-t,!v.paused&&!o.rush&&!(o.slow&&!o.done));o.tick=now;v.volume=o.loud*o.swell;
  if(o.started&&!o.done&&!o.rush&&t>=o.hold){if(!v.paused)v.pause();o.slow=false;if(now-o.moved>NUDGE_MS){o.hold=t+NUDGE;o.slow=true;}}
  else if(o.started&&v.paused&&!v.ended&&!o.root.querySelector('.fade.on'))v.play()?.catch?.(()=>{});}catch(e){fail(e);}
 requestAnimationFrame(loop);}
function detach(o){if(cur!==o)return;cur=null;clearTimeout(o.timer);voiceStop(o);const c=counts();
 // 다 봤거나 사람이 건너뛴 때만 읽음. 영상 고장·멈춤으로 닫힌 것은 예전 자리(보스 문)에서 다시 보여 준다
 if(!(o.done||c.skips>o.was.skips||c.ended>o.was.ended)){stats.dropped++;return;}
 try{readScenes.add(o.s.key);stats.marked++;keep(o.s);}catch(e){fail(e);}}
// 닫히는 중(.fade.on)에는 받지 않는다
const live=()=>!!cur&&!cur.done&&cur.root.isConnected&&!cur.root.querySelector('.fade.on');
function onKey(e){if(!live()||e.key==='Escape')return;if(e.key==='Enter'||e.key===' '||e.code==='Space'||e.code==='ArrowRight'){if(document.activeElement===cur.root.querySelector('.skip')&&document.activeElement?.matches?.(':focus-visible'))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){stats.nexts++;advance(cur);}}}
function onPoint(e){if(!live()||!cur.root.contains(e.target)||e.target?.closest?.('.skip'))return;if(e.button>0)return;e.preventDefault();e.stopImmediatePropagation();stats.nexts++;advance(cur);}
function install(){if(typeof document==='undefined'||!document.body||typeof MutationObserver!=='function')return;
 new MutationObserver(rs=>{for(const r of rs)for(const x of r.addedNodes)if(x.nodeType===1&&x.id===ROOT)try{attach(x);}catch(e){fail(e);}}).observe(document.body,{childList:true});}
if(typeof addEventListener==='function'){addEventListener('keydown',onKey,true);addEventListener('pointerdown',onPoint,true);}
install();
function set(p){for(const k in prefs)if(typeof p?.[k]==='boolean')prefs[k]=p[k];try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};}
window.__STORYWORLD_FIRST_TALE_R2067__=Object.freeze({revision:REV,cues:CUES,pure:Object.freeze({sentences,readTime,cueAt,swell}),set,book:()=>prefs.book,tell,next:()=>{if(!live())return false;advance(cur);return true;},
 inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},open:!!cur,index:cur?cur.i:-1,total:cur?cur.list.length:0,lastError})});
})();
