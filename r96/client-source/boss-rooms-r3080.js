// R3080 이야기의 문·무한의 탑 쿼터뷰에서도 이야기 모드의 보스 연출 — 사용자 2026-12-26 "이야기방과 무한의탑쿼터뷰도 보스연출및 보스전투스킬사용 스토리모드처럼 개성있게 적용해줘"
//  · 두 방은 이야기의 그 지역 id 와 보스를 그대로 쓴다 → 장면(R2951~)·장면 공격(R3050~)·타격감(R2950)·이름 카드(R1641)·첫 보스 무대(R2460)가 여기에 '지금 그 방인가'만 묻는다.
//    새 장면을 R2951 의 add 로 더하면 이 두 방에도 저절로 나온다.
//  · kind(): 'door' 이야기의 문(무한생존 동쪽 일기토) · 'tower' 무한의 탑 쿼터뷰 · null 그 밖. 본진·남·서 문(사몽)·완전 3D·함께하기·영화 모드에서는 null.
//  · seat(): 무대 가운데. 이야기 방은 null(장면마다 적힌 제 자리를 쓴다). lift(): 바닥 그림을 들 높이(탑의 결투단).
//  · wait(쓰러진 시각): 처치 장면이 도는 동안 참(최대 8초). 일기토 정산과 탑의 문이 이것을 기다린다. 보상·기록은 쓰러진 순간 그대로 남는다.
//  · 피해·체력·재사용 시간·서사는 바꾸지 않는다.
//  끄기: localStorage['storyworld.r3080.rooms']='off'. 점검: window.__STORYWORLD_BOSS_ROOMS_R3080__.inspect()
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_ROOMS_R3080__)return;
const KEY='storyworld.r3080.rooms',MAX=8,/* 결투단 윗면(R1431 drawH .04) */DAIS=.045,REACH=7;
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},R=()=>G(()=>room,null),T=()=>G(()=>time,0);
let on=G(()=>localStorage.getItem(KEY),null)!=='off';
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),null);return !m||m==='off';};
/* 완전 3D 상태는 묻는 값이 커서 게임 시각이 같은 동안은 한 번만 묻는다 */
let fullT=NaN,fullV=false;const full=()=>{const t=T();if(t!==fullT){fullT=t;fullV=G(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active===true,false);}return fullV;};
function kind(){const r=R();if(!on||!r||r.layer!=='STORY'||!solo()||G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false))return null;
 if(r.survivalR600)return r.survivalR600.duelR1430===true&&G(()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__.duelSide(),null)==='E'?'door':null;
 return r.towerR1431===true&&G(()=>window.__STORYWORLD_TOWER_R1431__.here(),false)&&!full()?'tower':null;}
/* 일기토 방은 보스가 위쪽에 선다 → 무대를 보스 쪽으로 당기되 둘레의 물건이 방 밖으로 나가지 않게 */
const seats=new WeakMap();
function seat(){const k=kind(),r=R();if(!k)return null;let s=seats.get(r);if(s)return s;
 if(k==='tower'){const c=r.exploration?.towerR1431?.centre;s=c?{x:c.x,y:c.y}:null;}
 else{const q=r.survivalR600,A=q.arena,c=q.centre,put=(v,a,b,m)=>b-a>=REACH*2?Math.max(a+REACH,Math.min(b-REACH,v)):m;s=c?A?{x:put(c.x,A.x0,A.x1,c.x),y:put(c.y-4,A.y0,A.y1,c.y)}:{x:c.x,y:c.y}:null;}
 if(s)seats.set(r,Object.freeze(s));return s;}
const lift=()=>kind()==='tower'?DAIS:0;
const ending=()=>G(()=>window.__STORYWORLD_BOSS_SCENES_R2951__.ending()===true,false)||G(()=>window.__STORYWORLD_FIRST_BOSS_R2460__.ending()===true,false);
const wait=since=>!!kind()&&T()-(+since||0)<MAX&&ending();
function set(v){on=v!==false;G(()=>localStorage.setItem(KEY,on?'on':'off'));return on;}
/* 처치·등장 장면 동안 본진 상태 막대·회상 글·알림·귀환 단추도 함께 물러난다(누르기는 그대로) */
G(()=>{const s=document.createElement('style');s.id='r3080Css';s.textContent=['r2951Cine','r2460Cine'].flatMap(c=>['#r1430Base','#r1430Dir','#r600Hud','#r600Subs','#r1477Return','#towerNoticeR1431','#r1487Btn'].map(q=>'body.'+c+' '+q).concat('body.r3080Room.'+c+' #toast')).join(',')+'{opacity:0!important}';document.head.appendChild(s);});
/* 장면이 매 순간 부른다: 두 방에서는 안내 줄(층·일기토 알림)도 장면 뒤로 미루고, 그동안 알림 시간은 흐르지 않게 한다. 이야기의 알림은 그대로 */
let hushed=false;function hush(v){v=!!v&&!!kind();if(v!==hushed){hushed=v;G(()=>document.body.classList.toggle('r3080Room',v));}if(v)G(()=>{if(toastUntil>T())toastUntil=Math.max(toastUntil,T()+2.7);});}
window.__STORYWORLD_BOSS_ROOMS_R3080__=Object.freeze({revision:'R3080',kind,seat,lift,wait,hush,set,inspect:()=>({on,kind:kind(),seat:seat(),ending:ending()})});
})();
