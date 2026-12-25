// R2073 — 첫 화면과 오프닝의 소리. 사용자 2026-12-24 "첫30분초고품질작업까지".
//  · 지금까지: 배경음은 게임이 시작된 뒤에만 나서 첫 화면·칸 고르기·불러오는 화면이 완전히 조용했다. 메뉴를 옮겨 다녀도 아무 소리가 없었다.
//    오프닝은 배경음을 0 으로 잠그고 영상 소리만 냈는데, 문장마다 영상이 서면서 그 소리도 뚝뚝 끊겼다(영상 소리는 R2067 의 swell 이 맡아 고침).
//  · 지금부터: 첫 화면에서 한 번 누르면(브라우저 규칙) 쇼팽 녹턴 Op.27-1(CC0, 게임에 이미 있는 녹음)이 낮게 흐르고, 게임이 시작되면 서서히 사라진다.
//    프롤로그가 얹힌 오프닝에서는 같은 곡이 듣던 곳부터 녹음 밑에 더 낮게 이어지고, 닫히면 사라져 정원의 곡에 자리를 넘긴다.
//    첫 화면 메뉴와 난이도 카드에서 고른 줄이 바뀌면 누르는 소리보다 훨씬 작은 소리가 난다.
//  · 음악 켜기·배경음 음량·효과음 켜기·음량·창 숨김을 그대로 따른다. 지역 곡(R195·R308)과 그 설정은 건드리지 않는다.
//  · 끄기: localStorage['storyworld.r2073.sound']='off'. 자동 검사 브라우저에서는 쉰다.
(()=>{'use strict';
if(window.__STORYWORLD_FIRST_SOUND_R2073__)return;
const REV='R2073-first-sound-1',SONG='assets/r308/bgm/chopin-nocturne-27-1.ogg',NAV='delivery/additional-audio13-20261005/processed/sfx-candidate/Short_game_menu_navi__4-1791000546558-2a2600cc.ogg';
const GAIN=.6,TALE=.42,UP=2.6,DOWN=1.8,STEP=50,PICK=.14,PICK_MS=70;/* 곡의 정한 크기 · 오프닝에서의 몫 · 다 커지는 데/다 사라지는 데 걸리는 초 */
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},clamp=v=>Math.max(0,Math.min(1,Number(v)||0));
const on=G(()=>localStorage.getItem('storyworld.r2073.sound'),null)!=='off'&&!G(()=>navigator.webdriver,false);
const stats={plays:0,blocked:0,picks:0,errors:0};let lastError=null,song=null,dead=false,seen=false,level=0,bgm=0,last=0,retry=0,nav=null,row=null,pickAt=-1e9;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const active=()=>G(()=>navigator.userActivation.hasBeenActive,true),intro=()=>document.getElementById('r309v');
// 지금 이 곡이 차지할 몫: 첫 화면~불러오기 1, 프롤로그 오프닝 TALE, 그 밖 0
function share(){if(dead||!G(()=>settings.music,false))return 0;const o=intro();if(o)return seen&&o.classList.contains('r2067')?TALE:0;return seen&&!G(()=>started,true)?1:0;}
function play(){if(!song){song=new Audio(G(()=>urlFor(SONG),SONG));song.loop=true;song.preload='auto';song.volume=0;song.addEventListener('error',()=>{dead=true;fail('song');song.pause();});}
 stats.plays++;song.play().catch(e=>{if(e?.name==='AbortError')return;stats.blocked++;retry=performance.now()+1000;});}
function step(){try{const now=performance.now(),dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now;
  if(!seen&&!G(()=>started,true)&&document.getElementById('campaignNew54'))seen=true;
  if(!intro())bgm=clamp(G(()=>settings.bgm,0));/* 오프닝은 열려 있는 동안 배경음을 0 으로 잠근다(R309) → 열리기 전 값을 쓴다 */
  if(document.hidden){hush();return;}
  const to=share()*bgm*GAIN;
  if(to>0&&(!song||song.paused)&&now>=retry&&active()){level=0;play();}
  if(!song||song.paused)return;
  const v=to>level?Math.min(to,level+dt*GAIN/UP):Math.max(to,level-dt*GAIN/DOWN);level=v;song.volume=clamp(v);if(v<=0&&to<=0)song.pause();}catch(e){fail(e);}}
function hush(){if(song&&!song.paused)song.pause();level=0;}
// 고른 줄이 바뀌는 소리: 같은 줄이거나 너무 빠르면 내지 않는다
function pick(el){const now=performance.now();if(!el||el===row)return false;row=el;if(now-pickAt<PICK_MS||!active()||!G(()=>settings.sound,false)||!(G(()=>settings.volume,0)>0))return false;pickAt=now;
 try{if(!nav){nav=new Audio(G(()=>urlFor(NAV),NAV));nav.preload='auto';}nav.volume=clamp(settings.volume*PICK);nav.currentTime=0;stats.picks++;nav.play()?.catch?.(()=>{});return true;}catch(e){fail(e);return false;}}
const line=t=>t?.closest?.('#panel.r2066T .hospitalStartButtons50>button:not(:disabled),#panel.r2066D .r71-difficulty-card');
if(on){last=performance.now();setInterval(step,STEP);for(const k of ['pointerdown','keydown'])addEventListener(k,step,{capture:true,passive:true});
 addEventListener('focusin',e=>{const l=line(e.target);if(l&&l.matches(':focus-visible'))pick(l);},true);
 addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){const l=line(e.target);if(l)pick(l);}},{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();});}
window.__STORYWORLD_FIRST_SOUND_R2073__=Object.freeze({revision:REV,song:SONG,pick,inspect:()=>({revision:REV,on,seen,dead,level,playing:!!song&&!song.paused,stats:{...stats},lastError})});
})();
