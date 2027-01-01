// R3958 쓰러진 뒤 바로 다시 싸우기 — 사용자 2026-12-30 "명작 aaa급게임과 비교후 그들을 넘어한계돌파하여 … 개선적용해줘".
//  · 이름난 액션 게임은 쓰러지면 가까운 자리에서 곧바로 다시 싸운다. 우리 본편은 쉼터로 돌아가 먼 길을 다시 걷거나 옛 저장을 불러오는 길뿐이었다(사몽 단계에는 이미 '이 단계 다시 시작'이 있다).
//  · 쓰러짐 창 맨 앞에 '여기서 다시 일어나기'를 둔다. 쓰러지기 전 마지막으로 안전했던 자리(둘레에 적이 없고 우두머리와 싸우지 않던 자리)에서 일어난다. 그런 자리가 없으면 그 지역 들머리.
//  · 공짜가 아니다: 되돌리는 일은 모두 원래의 returnHome 이 한다(체력 가득, 우두머리는 처음부터, 살아 있던 적은 그대로). 도착하는 곳만 쉼터 대신 이 지역이다 → 쉼터에서 걸어 돌아온 것과 같고 걷는 시간만 없앤다.
//  · 옛 두 길(쉼터·저장 지점)은 그대로 둔다. 길잡이가 켜져 있으면 4초 뒤 쉼터로 가는 것도 그대로(R101).
//  · 넣지 않는 곳: 성문 수비·지도록 정한 싸움·되찾아온 방·사몽 단계·무한생존·탑·함께하기·영화 모드(저마다 제 규칙이 있다).
//  · 끄기: localStorage storyworld.r3958.retry = 'off'. Canonical source; copied by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_DEATH_RETRY_R3958__)return;
const REV='R3958-death-retry-1',ID='deathRetryR3958',G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const on=G(()=>localStorage.getItem('storyworld.r3958.retry'),null)!=='off';
const SIGHT=8,WALL=4,GIVE=14,STEP=3,KEEP=14,EVERY=250;/* 몹이 보고 알아채는 거리(R2680 은 6.5~7.5칸)보다 멀리 · 벽 너머일 때 · 쫓던 몹이 놓는 거리(R2680 은 13칸)보다 멀리 · 자리 사이 · 적어 두는 수 · 밀리초 */
const SKIP=new Set(['hando01','hando02','last301']);
const stats={offered:0,retried:0,entrance:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
let trail={room:null,at:[]},busy=false;
const here=()=>G(()=>started&&player&&room&&room.id===zone&&room.layer===layer&&!regionById[zone]?.safe,false)===true&&!SKIP.has(zone)&&!room.egoVisitId151&&!room.survivalR600&&!room.samongR103
 &&G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),'off')==='off'&&!G(()=>window.__STORYWORLD_SURVIVAL_R600__.active(),false)&&!G(()=>window.__STORYWORLD_TOWER_R1431__.here(),false)&&!G(()=>window.__STORYWORLD_EGO151__.inspect().isVisit===true,false)&&!G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
const chasing=e=>G(()=>window.__STORYWORLD_MOB_RULES_R2680__.mode(e),null)==='chase'||G(()=>window.__STORYWORLD_PRESS_R1672__.squadOf(e)?.awake,false)===true;
const danger=p=>(room.enemies||[]).some(e=>{if(!(e.hp>0)||e.spawnState!==undefined&&e.spawnState!=='active')return false;const d=Math.hypot(e.x-p.x,e.y-p.y);return d<WALL||d<SIGHT&&G(()=>clearLine(e,p,room),true)!==false||d<GIVE&&chasing(e);});
function mark(){try{if(loading||modal||storyScene||!here()||player.hp<=0||room.engaged||room.finalizing)return;if(trail.room!==room)trail={room,at:[]};const{x,y}=player,L=trail.at.at(-1);
 if(L&&Math.hypot(L.x-x,L.y-y)<STEP||danger({x,y})||blocked(x,y,.34,room))return;trail.at.push({x,y});if(trail.at.length>KEEP)trail.at.shift();}catch(e){fail(e);}}
function spot(){if(trail.room!==room)return null;for(let i=trail.at.length-1;i>=0;i--){const p=trail.at[i];if(!danger(p)&&!blocked(p.x,p.y,.34,room))return{x:p.x,y:p.y};}return null;}
const major=()=>room.engaged===true&&(room.enemies||[]).some(e=>(e.boss||e.midboss||e.persona)&&e.hp>0);
/* 눈을 감은 채 갔다가 그 자리에서 뜬다: 같은 지역이라 여행 그림이 스쳐 갈 까닭이 없다. 불러오는 창과 가림막(R1138)을 감추고, 가림막이 걷힐 때까지 눈꺼풀(R1091)이 기다린다.
   그림을 다시 받느라 1.2초 넘게 걸리면 불러오는 창을 다시 보여 준다. */
const RISE='r3958rise',HOLD=5000;let risen=0;const rising=()=>risen>0,cloak=v=>G(()=>document.body.classList[v?'add':'remove'](RISE));
function rise(){if(!/^(shut|closing)$/.test(G(()=>window.__STORYWORLD_EYELID_R1091__.state().phase,'')))return;const id=risen=(risen%1e6)+1,t0=performance.now();cloak(true);setTimeout(()=>{if(risen===id&&loading)cloak(false);},1200);
 const look=()=>{if(risen!==id)return;if(performance.now()-t0<HOLD&&(busy||loading||document.getElementById('r1138Curtain'))){requestAnimationFrame(look);return;}hush();open();};requestAnimationFrame(look);}
/* 가림막이 걷히며 같은 그림을 옅게 지우는 한 장(R2066 .55초)도 눈 뜨는 앞을 가리지 않게 */let hushed=0;function hush(){const id=++hushed;G(()=>{if(document.body.classList.contains?.(RISE)===false)return;document.body.classList.add('r3958hush');setTimeout(()=>{if(id!==hushed)return;G(()=>{for(const e of document.querySelectorAll('.r2066fade'))e.remove();});document.body.classList.remove('r3958hush');/* 느린 기기에서 아직 덜 지워진 한 장이 다시 보이지 않게 함께 치운다 */},800);});}
function open(){risen=0;cloak(false);}
async function retry(){if(busy||loading||player.hp>0||!here())return false;busy=true;const id=zone,boss=major(),position=spot(),base=enterRegion,name=G(()=>banner,null);let hop=null,went=false;rise();
 try{/* returnHome 이 부르는 이동 한 번만 이 지역으로 돌린다 */hop=function(_,__,o){if(enterRegion===hop)enterRegion=base;const q={...o,restore:true,noStory:!room.sceneCheckpoint};if(position)q.position=position;return Promise.resolve(base.call(this,id,null,q)).then(r=>{went=r!==false;return r;});};
  enterRegion=hop;if(name)banner=()=>{};/* 처음 온 곳이 아니니 지역 이름을 크게 띄우지 않는다 */await returnHome();if(!went)return false;stats.retried++;if(!position)stats.entrance++;
  toast(boss?'다시 일어났습니다. 우두머리도 처음 모습으로 돌아갔습니다.':position?'쓰러지기 전 자리에서 다시 일어났습니다.':'이 지역의 들머리에서 다시 일어났습니다.',3);return true;}
 catch(e){fail(e);return false;}finally{if(enterRegion===hop)enterRegion=base;if(name)banner=name;busy=false;if(!went)open();}}
function offer(){const home=document.getElementById('reviveHome');if(!home||document.getElementById(ID)||!(player?.hp<=0)||!here())return;
 const b=document.createElement('button');b.id=ID;b.className=spot()?'primary':'primary r3959gate';/* R3959: 안전했던 자리가 없으면 들머리라고 바르게 적는다 */b.textContent='여기서 다시 일어나기';b.onclick=()=>{retry();};home.classList.remove('primary');home.before(b);stats.offered++;
 const beat=document.getElementById('r450Beat');if(beat)beat.style.opacity='0';/* 시간이 멈춰 거두어지지 않던 싸움 자막이 창 위에 겹쳤다 */
 /* 싸우며 누르던 키가 그대로 눌리지 않게 잠깐 뒤에 고른 채로 둔다(엔터로 바로) */setTimeout(()=>{if(b.isConnected&&(!document.activeElement||document.activeElement===document.body))b.focus({preventScroll:true});},700);}
if(on){
 setInterval(mark,EVERY);
 if(typeof openPanel==='function'){const base=openPanel;openPanel=function(...a){const r=base.apply(this,a);try{if(typeof a[0]==='string'&&a[0].includes('id="reviveHome"'))offer();}catch(e){fail(e);}return r;};}
 const P=':root:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e) #panel:has(#'+ID+')',s=document.createElement('style');s.id='deathRetryStyleR3958';
 s.textContent='body.'+RISE+' :is(#modal:has(#loadFill),#r1138Curtain),body.'+RISE+' .r2066fade,body.r3958hush .r2066fade{display:none!important}'+P+' #'+ID+'{grid-column:1/-1!important;min-height:62px!important;font-size:19px!important}'+P+' #'+ID+'::after{content:"쓰러지기 전 안전했던 자리에서 이어 싸웁니다";display:block;margin-top:3px;font-size:12.5px;font-weight:400;opacity:.82}'+P+' #'+ID+'.r3959gate::after{content:"이 지역의 들머리에서 다시 시작합니다"}'
  +P+' #'+ID+':focus-visible{outline:2px solid #8e1f28!important;outline-offset:3px!important}@media (max-height:480px){'+P+' #'+ID+'{min-height:48px!important;font-size:16px!important}'+P+' #'+ID+'::after{font-size:11.5px}}';
 (document.head||document.documentElement).appendChild(s);}
window.__STORYWORLD_DEATH_RETRY_R3958__=Object.freeze({revision:REV,on,retry,rising,spot:()=>G(spot,null),inspect:()=>({revision:REV,on,busy,trail:trail.at.map(p=>({...p})),stats:{...stats},lastError})});
})();
