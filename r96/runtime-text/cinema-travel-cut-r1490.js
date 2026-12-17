// R1490 영화 모드 이동 장면 전환(잠들지 못한 마을·불면귀) — 사용자 2026-12-17 "스토리모드 잠들지못한마을과 불면귀파트쪽 영화모드 모든구간 빡점검해서 디버깅개선해줘
//  영상찍어서홍보해야하니까씹고퀄화".
//  실측(r96/qa/r1490 헤드리스 흘려 보기): last302·last303 은 '길 정리' 서사가 끝나 문 단계(R78 'door')로 넘어가면, 길잡이가 R840 곁일(R1035 맵 왼쪽·오른쪽 끝 조형물 →
//   단서 → R1060 보스 문)을 하러 맵 끝에서 끝까지 걷는다. 그 사이 자막·음성·적이 없어 각 지역마다 게임 시간 약 28~31초 동안 어두운 빈 화면만 이어진다(홍보 영상의 빈 구간).
//  고침: 영화 모드(R461 영화 기록 또는 R370 자막·낭독)에서만, 이 두 지역의 문 단계에서 아래가 모두 맞으면 짧게 검게 닫았다 여는 장면 전환으로 긴 걷기를 건너뛴다.
//   · 낭독·자막이 없음(R370 current·queue 비어 있음), 서사창·창·불러오는 중·영상(R309/R368/R369/R372/R617)·선화 컷씬(R880)·보스 연출(R568) 없음.
//   · 살아 있는 적이 영웅 10칸 안에 없음. 길잡이 길(route)이 남은 길이 14칸 이상.
//   · 전환: 0.42초 동안 검게 → 길 위의 점(목적지까지 5칸 남는 곳)으로 영웅을 옮기고 카메라도 같은 만큼 옮김 → 0.12초 머문 뒤 0.48초 동안 밝게.
//     (5차: 제미나이 리뷰 — 0.28초로 닫히면 영상에서 깜빡임처럼 보임 → 부드러운 검은 디졸브. 검게 닫는 사이 자막·창이 열려 옮기기를 그만두면 머물지 않고 0.16초에 바로 밝힘.
//      착지점 10칸 안에 살아 있는 적이 있어도 옮기지 않음. 카메라는 검은 동안 엔진의 경계 맞춤을 한 번 거친다.)
//     옮기는 자리는 길찾기가 이미 고른 길(선분 포함) 위의 자리이고 blocked 로 한 번 더 본다(막혔으면 길을 따라 물러나 빈 자리).
//     2차: 단서를 얻은 뒤 문으로 되돌아가는 걷기는 길잡이가 점 하나짜리 곧은 길로 걸어서(실측 약 9~10초) 선분 위에서도 자르게 함. 마지막 5칸은 걸어서 다가가므로 조형물·단서·문 앞 동작은 그대로 보인다.
//   · 한 번 전환한 뒤 3.5초(게임 시간)는 다시 하지 않는다(3차 실측: 6초면 단서 뒤 되돌아가는 걷기가 4초 남음). 한 지역 방문에 최대 10번(4차: 4번이면 휴대폰 불면귀에서 단서 뒤 곧은 걷기 10초가 남음, 6차: 6번이면 PC 불면귀에서 길잡이가 문까지 돌아가는 걷기 약 20초가 남음. 실제 빈도는 3.5초 쉬는 시간이 막는다).
//   · 7차: 검게 닫기 시작할 때의 방·영웅·목적지(1칸 안)를 붙들어 두고, 옮길 때 달라졌으면 옮기지 않고 0.16초에 바로 밝힌다(닷츠 합성 재현: 닫는 사이 다른 방·영웅으로 바뀌면 새 영웅이 순간이동).
//  · 8차(제미나이 56): 옮기기를 그만두면 1.5초(게임 시간)는 다시 닫지 않는다(밝아지자마자 또 검게 닫히는 이중 깜빡임 방지).
//    또 같은 방·영웅 객체라도 방 id 가 바뀌었거나, 닫는 사이 영웅이 걸음으로는 갈 수 없는 거리(2칸 + 초당 9칸)를 움직였으면(순간이동·되살아남) 옮기지 않는다.
//  바꾸지 않는 것: 서사 글·순서, 곁일·단서·관문(R840/R1060/R790) 판정, 전투·체력·보상·세이브 형식. 영화 모드가 아니면(직접 조작·길잡이만 켠 경우) 아무것도 하지 않는다.
//  끄기: localStorage['storyworld.r1490.travelCut']='{"on":false}'. 점검: window.__STORYWORLD_CINEMA_TRAVEL_CUT_R1490__.inspect()
(()=>{'use strict';
if(window.__STORYWORLD_CINEMA_TRAVEL_CUT_R1490__)return;
const REV='R1490-cinema-travel-cut-8',KEY='storyworld.r1490.travelCut';
const ZONES=new Set(['last302','last303']),PHASES=new Set(['door']);
const CUT_MIN=14,KEEP=5,ENEMY_NEAR=10,COOLDOWN=3.5,MAX_PER_VISIT=10,FADE_IN=420,HOLD=120,FADE_OUT=480,ABORT_OUT=160,CHECK_MS=250,ABORT_GRACE=1.5,JUMP_SPEED=9;
const VIDEO_ROOTS=['r309v','r368v','r369v','r372v','r617v'];
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={checks:0,cuts:0,aborted:0,swapped:0,skippedBlocked:0,savedTiles:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const T=()=>{try{return typeof time==='number'&&Number.isFinite(time)?time:performance.now()/1000;}catch(_){return performance.now()/1000;}};
const here=()=>{try{return typeof room!=='undefined'?room:null;}catch(_){return null;}};
const hero=()=>{try{return typeof player!=='undefined'?player:null;}catch(_){return null;}};
const pathNow=()=>{try{return typeof route!=='undefined'&&Array.isArray(route)?route:null;}catch(_){return null;}};
// 순수 함수(검사용): 영웅 자리 p 와 길 pts 로 남은 길이, 그리고 '끝까지 keep 칸 남는' 점의 번호
function remaining(p,pts){if(!p||!Array.isArray(pts)||!pts.length)return 0;let L=Math.hypot(pts[0].x-p.x,pts[0].y-p.y);for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);return L;}
// 길(영웅→pts[0]→…)을 따라 끝까지 keep 칸 남는 자리. 점 하나짜리 곧은 길(문으로 되돌아가는 길잡이 걷기)도 선분 위에서 자리를 찾는다.
function cutPoint(p,pts,keep){if(!p||!Array.isArray(pts)||!pts.length)return null;const L=remaining(p,pts),s=L-keep;if(!(s>0))return null;let acc=0,a=p;
 for(let i=0;i<pts.length;i++){const b=pts[i],d=Math.hypot(b.x-a.x,b.y-a.y);if(acc+d>=s){const f=d>0?(s-acc)/d:0;return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,next:f>=.999?i+1:i};}acc+=d;a=b;}return null;}
function cutIndex(pts,keep){if(!Array.isArray(pts)||pts.length<2)return -1;let acc=0;for(let i=pts.length-1;i>0;i--){acc+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);if(acc>=keep)return i-1;}return -1;}
const cinemaOn=()=>{try{if(window.__STORYWORLD_CINEMA_RUN_R461__?.active?.())return true;}catch(_){}try{return !!window.__STORYWORLD_CINEMA_MODE_R370__?.prefs?.()?.on;}catch(_){return false;}};
const narrating=()=>{try{const c=window.__STORYWORLD_CINEMA_MODE_R370__;const i=c?.inspect?.();if(!i)return false;const q=Array.isArray(i.queue)?i.queue.length:(+i.queue||0);return !!i.current||q>0||(+i.reserve||0)>0;}catch(_){return false;}};
const solo=()=>{try{const s=window.__STORYWORLD_COOP_SIM_R62__;return !s?.mode||s.mode()==='off';}catch(_){return true;}};
const shown=id=>{const e=document.getElementById(id);if(!e)return false;try{const s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>.05;}catch(_){return true;}};
const busy=()=>{try{if(typeof loading!=='undefined'&&loading)return true;if(typeof modal!=='undefined'&&modal)return true;if(typeof storyScene!=='undefined'&&storyScene)return true;}catch(_){}
 if(VIDEO_ROOTS.some(shown))return true;if(document.querySelector('#r880.on'))return true;
 try{if(window.__STORYWORLD_BOSS_CINEMATIC_R568__?.inspect?.()?.active)return true;}catch(_){}return false;};
const phaseOf=()=>{try{return window.__STORYWORLD_WORLD_COMBAT_R78__?.state?.()?.phase||null;}catch(_){return null;}};
const enemyNear=(r,p)=>{try{return (r.enemies||[]).some(e=>e&&e.hp>0&&!e.deadRecorded&&Math.hypot(e.x-p.x,e.y-p.y)<ENEMY_NEAR);}catch(_){return true;}};
const free=(x,y,r)=>{try{return typeof blocked!=='function'||!blocked(x,y,.31,r);}catch(_){return false;}};
let visit=null,lastCut=-1e9,veil=null,cutting=false;
function veilEl(){if(veil&&veil.isConnected)return veil;veil=document.createElement('div');veil.id='r1490Veil';veil.setAttribute('aria-hidden','true');
 veil.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:8990;transition:opacity 420ms ease-in';document.body.appendChild(veil);return veil;}
// 지금 전환해도 되는가(이유 문자열 또는 null)
function why(){const r=here(),p=hero();if(!prefs.on)return 'off';if(!r||!p)return 'none';if(!ZONES.has(r.id))return 'zone';if(!cinemaOn())return 'cinema';if(!solo())return 'coop';
 if(!PHASES.has(phaseOf()))return 'phase';if(!(p.hp>0))return 'down';if(busy())return 'busy';if(narrating())return 'narration';if(enemyNear(r,p))return 'enemy';
 if(visit&&visit.room===r&&visit.cuts>=MAX_PER_VISIT)return 'limit';if(T()-lastCut<COOLDOWN)return 'cooldown';
 const pts=pathNow();if(!pts||!pts.length)return 'route';if(remaining(p,pts)<CUT_MIN)return 'short';return null;}
// 남는 자리가 막힌 칸이면 길을 따라 영웅 쪽으로 0.5칸씩 최대 6칸 물러나며 빈 자리를 찾는다. 건너뛰는 길이가 9칸 미만이면 하지 않는다.
function target(r,p,pts){let to=null;for(let back=0;back<=6&&!to;back+=.5){const c=cutPoint(p,pts,KEEP+back);if(!c)break;if(Number.isFinite(c.x+c.y)&&free(c.x,c.y,r)&&!enemyNear(r,c))to=c;}
 if(!to)return null;if(remaining(p,pts)-remaining(to,pts.slice(to.next))<CUT_MIN-KEEP)return null;return to;}
// 7차(닷츠 43·제미나이 44): 검게 닫는 0.42초 사이 방·영웅·목적지가 바뀌면 옮기지 않는다(닫기 시작할 때 붙든 값과 비교).
const goalOf=pts=>Array.isArray(pts)&&pts.length?pts[pts.length-1]:null;
const snapOf=()=>{const g=goalOf(pathNow()),r=here(),p=hero();return{room:r,roomId:r?.id??null,player:p,px:+p?.x,py:+p?.y,t:T(),goal:g?{x:g.x,y:g.y}:null};};
function sameAs(s,r,p,pts){if(!s)return true;if(s.room!==r||s.player!==p)return false;if('roomId' in s&&s.roomId!==(r?.id??null))return false;
 if(Number.isFinite(s.px)&&Number.isFinite(s.py)){const moved=Math.hypot(p.x-s.px,p.y-s.py);if(!(moved<=2+JUMP_SPEED*Math.max(FADE_IN/1000,T()-(s.t||0))))return false;}const g=goalOf(pts);if(!s.goal||!g)return false;return Math.hypot(g.x-s.goal.x,g.y-s.goal.y)<=1;}
const grace=()=>{lastCut=Math.max(lastCut,T()-COOLDOWN+ABORT_GRACE);};
function jump(snap){const r=here(),p=hero(),pts=pathNow();if(why()!==null||!pts){stats.aborted++;grace();return false;}
 if(!sameAs(snap,r,p,pts)){stats.aborted++;stats.swapped++;grace();return false;}
  const to=target(r,p,pts);if(!to){stats.aborted++;grace();return false;}
 const before=remaining(p,pts),dx=to.x-p.x,dy=to.y-p.y;p.x=to.x;p.y=to.y;try{route=pts.slice(to.next);}catch(e){fail(e);}
 try{if(typeof cam!=='undefined'&&cam&&Number.isFinite(cam.x+cam.y)){cam.x+=dx;cam.y+=dy;}}catch(e){fail(e);}
 stats.cuts++;stats.savedTiles+=Math.round(before-remaining(p,pathNow()||[]));lastCut=T();if(!visit||visit.room!==r)visit={room:r,cuts:0};visit.cuts++;return true;}
function cut(){if(cutting)return;cutting=true;const snap=snapOf();const v=veilEl();v.style.transition=`opacity ${FADE_IN}ms ease-in`;void v.offsetWidth;v.style.opacity='1';
 setTimeout(()=>{let done=false;try{done=jump(snap);}catch(e){fail(e);}const out=done?FADE_OUT:ABORT_OUT;
  setTimeout(()=>{v.style.transition=`opacity ${out}ms ease-out`;v.style.opacity='0';setTimeout(()=>{cutting=false;},out);},done?HOLD:0);},FADE_IN);}
function check(){if(cutting)return;try{stats.checks++;const r=here();if(r&&(!visit||visit.room!==r))visit={room:r,cuts:0};if(why()===null){if(target(here(),hero(),pathNow()))cut();else{stats.skippedBlocked++;lastCut=T();}}}catch(e){fail(e);}}
if(typeof setInterval==='function')setInterval(check,CHECK_MS);
function set(o){if(o&&typeof o.on==='boolean')prefs.on=o.on;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
window.__STORYWORLD_CINEMA_TRAVEL_CUT_R1490__=Object.freeze({revision:REV,KEY,ZONES:[...ZONES],set,check,pure:Object.freeze({remaining,cutIndex,cutPoint}),
 inspect:()=>({revision:REV,prefs:{...prefs},why:(()=>{try{return why();}catch(_){return 'error';}})(),cutting,visitCuts:visit?.cuts||0,stats:{...stats},lastError})});
})();
