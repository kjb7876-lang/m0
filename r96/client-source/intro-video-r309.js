// R1311(사용자 2026-11-25 "맨처음몹있는맵들어갈때 나오게해줘 즉 지금보다 하나 늦게 나오는거지"): 새 게임 직후 피난 거점(hub, 몹 0)에서 틀던 오프닝을
//  '살아 있는 몹이 있는 첫 맵'(지금 캠페인에선 악마화 나무의 정원 dist00)에 들어갈 때 튼다. 영상 파일·경로·건너뛰기·한 번만은 그대로.
//  · 새 게임 때 대기(pending)만 걸고, 몹 없는 맵·이미 깬 맵은 넘긴다. 영상이 닫힌 뒤 그 맵의 입장 서사창을 연다(영상 뒤에서 글·낭독이 흐르지 않게).
//  · 대기 상태는 저장(introPendingR1311)에 넣어 거점에서 껐다 켜도 이어진다. 옛 저장·다른 저장을 불러오면 대기는 풀린다(다시 안 나옴).
//  · 무한생존(newGame 뒤 skip, 진행 중)·설정 꺼짐·자동 검사에서는 틀지 않는다(예전과 같음).
// R376(사용자 2026-11-06 "맨처음영상에 합일 나오는 글자 지워주고"): 오프닝 영상 위에 띄우던 제목 글자 '합일(合一)'을 없앴다(SHOW_TITLE=false). 영상 파일·길이·건너뛰기는 그대로, 게임 제목 상수 TITLE 은 API 용으로 남긴다.
// R372(사용자 2026-11-06 "책나오는 영상은 그대로 맨처음 나오게 하고 그다음에 나오는 실사풍 도망쳐영상은 뿌리나무보스 문이랑 상호작용할때"): 오프닝은 책 부분만(assets/r372/opening-book.mp4, 9.45초),
//  제목은 웃는 악마 나무 펼침면(6.6초~) 위. 실사 부분은 root-gate-video-r372.js 가 dist00 보스 문에서 튼다. 아래 R327 의 19.5초 연결본은 남겨 두되 쓰지 않는다.
// R327 교체(사용자 2026-11-05 "기존 오프닝영상 삭제하고 오프닝 이 둘 중 하나로 개선해서 대체 아니면 둘 다 적절한 때에"): 고서 책장 영상(앞) → 실사 타락 영상(뒤)을 0.5초 페이드로 이은 19.5초 opening-hapil.mp4, 제목은 마지막 번개 치는 나무 장면(17.6초~) 위. 아래 R309 설명의 7초 영상은 삭제됐다.
// R309 — 새 게임 오프닝 영상(사용자 2026-11-04 직접 만든 opening.mp4, "이거 오프닝으로 7초까지만 적용해줘 그이후는 잘라버려서 안나오게하고 그리고 게임제목은 합일(合一) 이거야").
//  · 영상 파일 자체를 7초 직전 장면 전환(6.958초)에서 잘랐다(assets/r309/intro/opening-7s.mp4, 1.8MB). 원본의 타락 천사 클로즈업·옛 제목 화면·게임 화면은 파일에 없다.
//  · 마지막 장면(5.5초~, 검은 날개가 나무를 에워싸는 궁전) 위에 제목 '합일(合一)'을 띄운다. 영상이 끝나면 마지막 프레임에 멈춘 채 제목을 1초 더 보여 주고 어둡게 닫는다(7초 뒤 영상 내용은 없음).
//  · 새 게임을 시작할 때 한 번(첫 장면 hub 진입 뒤 그 위에). 세이브 불러오기·지역 이동에는 띄우지 않는다.
//  · 건너뛰기: 오른쪽 아래 단추 · 화면 누르기 · Esc/Enter/Space. 재생 중 게임 키는 막는다.
//  · 재생하는 동안 게임 BGM 음량만 0으로 내렸다가 닫을 때 그대로 되돌린다(설정값을 저장하지 않음).
//  · 소리 있는 자동재생이 막히면 소리 없이 다시 튼다. 영상을 아예 못 틀면(코덱·파일 오류) 코드 애니메이션(intro-tree-r309)을 대신 튼다.
//    시작 전·재생 후 모두 6초간 영상 시간이 진전되지 않으면 닫고 게임으로 간다.
//  · 자동 검사(navigator.webdriver)에서는 띄우지 않는다(?intro309=1 또는 play({force:true}) 로 강제). 설정 '오프닝 영상(새 게임)' / storyworld.r309.opening {on:false}.
(()=>{'use strict';
if(window.__STORYWORLD_INTRO_VIDEO_R309__)return;
const REV='R309-intro-video-3-R1311',SHOW_TITLE=false,KEY='storyworld.r309.opening',SRC='assets/r372/opening-book.mp4',POSTER='assets/r309/intro/poster-hapil.jpg',TITLE='합일(合一)',CUT=9.4,TITLE_AT=6.6,HOLD_MS=1000,STALL_MS=6000;
let prefs={on:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
if(window.__STORYWORLD_VIDEO_SWITCH_R3400__?.off('opening'))prefs.on=false;/* R3400 */
const stats={plays:0,skips:0,ended:0,errors:0,muted:0,stalled:0,fallback:0};let lastError=null,open=null,pending=false;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}}
const url=p=>{try{return typeof urlFor==='function'?urlFor(p):p;}catch(_){return p;}};
const forced=()=>{try{return /[?&]intro309=1\b/.test(location.search);}catch(_){return false;}};
// BGM 잠깐 내리기: 설정 객체 값만 바꾸고, 닫을 때 우리가 바꾼 값 그대로면 되돌린다
function duck(){try{if(typeof settings==='object'&&settings&&typeof settings.bgm==='number'){const owner=settings,was=settings.bgm;settings.bgm=0;return{owner,was,restore(){try{if(settings===owner){if(settings.bgm===0)settings.bgm=was;}}catch(_){}}};}}catch(_){}return{restore(){}};}
function css(){if(document.getElementById('r309vCss'))return;const s=document.createElement('style');s.id='r309vCss';
 s.textContent='#r309v{position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .35s;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}'
 +'#r309v video{width:100%;height:100%;object-fit:contain;background:#000}'
 +'#r309v .ttl{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);color:#f3e2c4;font:700 clamp(40px,8vw,96px)/1.1 "Gowun Batang","Noto Serif KR",serif;letter-spacing:.12em;text-shadow:0 0 22px #5a0a08,0 0 6px #000,0 4px 16px #000;opacity:0;transition:opacity .6s;pointer-events:none;white-space:nowrap}#r309v .ttl.on{opacity:1}'
 +'#r309v .skip{position:absolute;right:max(16px,3vw);bottom:max(16px,4vh);padding:8px 16px;font:14px "Malgun Gothic",sans-serif;color:#efe6da;background:rgba(20,12,12,.66);border:1px solid #7b5a55;border-radius:6px;cursor:pointer}'
 +'#r309v .fade{position:absolute;inset:0;background:#000;opacity:0;transition:opacity .45s;pointer-events:none}#r309v .fade.on{opacity:1}';document.head.appendChild(s);}
function fallback(){try{const t=window.__STORYWORLD_INTRO_TREE_R309__;if(t&&typeof t.play==='function'){stats.fallback++;t.play({force:true});return true;}}catch(e){fail(e);}return false;}
const current=o=>open===o&&!o.closed;
function close(o,reason){if(!current(o))return;o.closed=true;clearTimeout(o.stall);clearTimeout(o.hold);
 for(const [type,fn]of o.events)o.video.removeEventListener(type,fn);o.events.length=0;
 try{o.video.pause();}catch(_){}o.audio.restore();
 if(reason==='skip')stats.skips++;else if(reason==='ended')stats.ended++;else if(reason==='stall')stats.stalled++;
 const quick=reason==='error';o.fade.classList.add('on');setTimeout(()=>{try{o.video.removeAttribute('src');o.video.load();}catch(_){}o.root.remove();if(open===o)open=null;if(reason==='error')fallback();if(typeof o.after==='function')try{o.after();}catch(e){fail(e);}},quick?0:460);}
// Register before the later capture-phase skill handlers, not when playback starts.
// Keep blocking through the closing fade; outside the intro the key order is unchanged.
// 다른 영상 장면(R368·R369 등)은 늦게 실려 capture 순서가 스킬 키(michaela-r247 등)보다 뒤다 → 여기(먼저 실림)에서 대신 막아 준다.
const guard=e=>{const gs=window.__STORYWORLD_CINEMA_GUARDS__;if(!Array.isArray(gs))return false;for(const g of gs){try{if(g(e))return true;}catch(_){}}return false;};
function key(e){if(!open){guard(e);return;}e.preventDefault();e.stopImmediatePropagation();if(e.type==='keydown'&&(e.key==='Escape'||e.key==='Enter'||e.key===' '||e.code==='Space'))close(open,'skip');}
function keyUp(e){if(open)e.stopImmediatePropagation();else guard(e);}
if(typeof addEventListener==='function'){addEventListener('keydown',key,true);addEventListener('keyup',keyUp,true);}
function atEnd(o){if(!current(o)||o.ending)return;o.ending=true;clearTimeout(o.stall);try{o.video.pause();}catch(_){}o.ttl.classList.add('on');o.hold=setTimeout(()=>close(o,'ended'),HOLD_MS);}
function watch(o){clearTimeout(o.stall);o.stall=setTimeout(()=>{if(!current(o)||o.ending)return;const t=Number(o.video.currentTime)||0;if(t>=CUT){atEnd(o);return;}if(t>o.lastTime+.01){o.lastTime=t;watch(o);return;}close(o,'stall');},STALL_MS);}
function progress(o){if(!current(o)||o.ending)return;const t=Number(o.video.currentTime)||0;if(t>=TITLE_AT)o.ttl.classList.add('on');if(t>=CUT){atEnd(o);return;}if(t>o.lastTime+.01){o.lastTime=t;watch(o);}}
// R1037: 효과음·배경음·서사 음성 설정을 따른다 — 모두 끄면 음소거, 아니면 켜진 것 중 가장 큰 음량(R368·R372 영상과 같은 규칙)
const audioLevel=()=>{try{const s=typeof settings!=='undefined'?settings:null;if(!s)return 1;const c=x=>Math.max(0,Math.min(1,Number(x)||0));
 return Math.max(s.sound?c(s.volume):0,s.music?c(s.bgm??s.volume):0,s.narration?c(s.voice??s.volume):0);}catch(_){return 1;}};
function play(opt={}){if(open)return false;if(typeof document==='undefined')return false;if(!opt.force&&(!prefs.on||(navigator.webdriver&&!forced())))return false;
 css();const root=document.createElement('div');root.id='r309v';root.setAttribute('role','dialog');root.setAttribute('aria-label','오프닝 영상');
 const video=document.createElement('video');video.src=url(SRC);video.poster=url(POSTER);video.playsInline=true;video.setAttribute('playsinline','');video.preload='auto';video.autoplay=true;
 const lv=audioLevel();if(opt.muted||lv<=0)video.muted=true;else video.volume=lv;/* R1037: 소리 설정을 따른다(R368 과 같게) */
 root.innerHTML='<div class="ttl">'+(SHOW_TITLE?TITLE:'')+'</div><button type="button" class="skip">건너뛰기 ▸</button><div class="fade"></div>';root.insertBefore(video,root.firstChild);
 document.body.appendChild(root);requestAnimationFrame(()=>{root.style.opacity='1';});
 const ttl=root.querySelector('.ttl'),fade=root.querySelector('.fade'),skip=root.querySelector('.skip');
 open={root,video,fade,ttl,after:typeof opt.after==='function'?opt.after:null,audio:duck(),stall:0,hold:0,events:[],closed:false,ending:false,started:false,lastTime:0};const o=open;stats.plays++;
 const on=(type,fn)=>{const own=e=>{if(current(o))fn(e);};o.events.push([type,own]);video.addEventListener(type,own);};
 try{if(typeof keys!=='undefined'&&keys?.clear)keys.clear();}catch(_){}
 root.addEventListener('pointerdown',e=>{if(e.target===skip)return;e.preventDefault();close(o,'skip');});skip.addEventListener('click',e=>{e.stopPropagation();close(o,'skip');});
 watch(o);
 on('playing',()=>{if(!o.started){o.started=true;o.lastTime=Number(video.currentTime)||0;watch(o);}progress(o);});
 on('timeupdate',()=>progress(o));on('ended',()=>atEnd(o));on('abort',()=>close(o,'stall'));
 on('error',()=>{fail('video error '+(video.error?.code||''));close(o,'error');});
 const p=video.play?.();if(p&&typeof p.catch==='function')p.catch(()=>{if(!current(o))return;video.muted=true;stats.muted++;video.play().catch(e=>{if(!current(o))return;fail(e);close(o,'error');});});
 return true;}
// R1311: 새 게임 때는 대기만 걸고, 살아 있는 몹이 있는 첫 맵에 들어갈 때 한 번 튼다(전에는 첫 장면 hub 진입 뒤 바로)
if(typeof newGame==='function'){const base=newGame;newGame=async function(...a){pending=true;let r;try{r=await base.apply(this,a);}catch(e){pending=false;throw e;}if(r===false)pending=false;return r;};}
const survivalOn=()=>{try{return !!window.__STORYWORLD_SURVIVAL_R600__?.inspect?.()?.active;}catch(_){return false;}};
const aliveMobs=()=>{try{return typeof room!=='undefined'&&Array.isArray(room?.enemies)&&room.enemies.some(e=>e&&e.hp>0);}catch(_){return false;}};
if(typeof enterRegion==='function'){const base=enterRegion;enterRegion=async function(id,from,options,...rest){
 if(!pending||survivalOn())return base.call(this,id,from,options,...rest);
 const wantStory=!(options&&options.noStory),opt={...(options||{}),noStory:true};const ok=await base.call(this,id,from,opt,...rest);
 const story=()=>{try{const def=typeof regionById!=='undefined'?regionById?.[id]:null;if(wantStory&&def&&typeof enterNarrative==='function'&&room&&(room.id===undefined||room.id===id))enterNarrative(def);}catch(e){fail(e);}};
 if(!ok)return ok;if(!pending||!aliveMobs()){story();return ok;}
 pending=false;let shown=false;try{shown=play({after:story});}catch(e){fail(e);}
 if(!shown&&!(wantStory&&!navigator.webdriver&&window.__STORYWORLD_FIRST_TALE_R2067__?.tell?.(story)))story();/* R3400: 오프닝이 꺼져 있으면 그 위에 얹던 프롤로그를 서사 창으로 먼저 */return ok;};}
if(typeof restoreSave==='function'){const base=restoreSave;restoreSave=async function(raw,...a){pending=false;const r=await base.call(this,raw,...a);pending=raw?.introPendingR1311===true;return r;};}
// The new-game autosave can run while the video is open. Save the user's BGM
// preference, never the temporary duck value; no save-schema or audio-toggle change.
if(typeof serializeSave==='function'){const base=serializeSave;serializeSave=function(...a){const d=base.apply(this,a),audio=open?.audio;if(pending&&d&&typeof d==='object')d.introPendingR1311=true;if(audio?.owner&&audio.owner===settings&&settings.bgm===0&&d?.settings)d.settings={...d.settings,bgm:audio.was};return d;};}
try{if(typeof showSettings==='function'){const base=showSettings;showSettings=function(...a){const r=base.apply(this,a);try{const grid=document.querySelector('#panel .settings');if(grid&&!document.getElementById('r309On')){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.id='r309On';c.checked=prefs.on!==false;c.onchange=()=>{prefs.on=c.checked;save();window.__STORYWORLD_VIDEO_SWITCH_R3400__?.set({opening:c.checked});};l.appendChild(c);l.appendChild(document.createTextNode(' 오프닝 영상(새 게임)'));grid.appendChild(l);}}catch(e){fail(e);}return r;};}}catch(e){fail(e);}
function set(p){if(typeof p?.on==='boolean'){prefs.on=p.on;save();}return{on:prefs.on};}
window.__STORYWORLD_INTRO_VIDEO_R309__=Object.freeze({revision:REV,src:SRC,title:TITLE,showTitle:SHOW_TITLE,cut:CUT,play,skip:()=>{const had=pending;pending=false;if(open&&!open.closed){close(open,'skip');return true;}return had;},set,inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},open:!!open,pending,time:open?open.video.currentTime:null,muted:open?open.video.muted:null,lastError})});
})();
