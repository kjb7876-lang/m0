// R1466 날개 달린 2D 몹·보스 날갯짓 — 사용자 2026-12-10 "날개있는애들은 재나방처럼 날개를 파닥여 좀더 역동성있게해".
//  재 나방(R1395 048)은 대기 4칸·이동 6칸 그림에 날개 자세가 바뀌어 그려져 있어 늘 파닥인다. 다른 날개 몹(천사·타락천사·발록·나비 수문장 등 12종)은
//  이동 칸에서 다리만 움직이고 날개는 거의 그대로였고, 대기 시트가 없는 몹은 서 있으면 한 장으로 멈춰 있었다.
//  scripts/r1466-wing-flap.py 가 원본 시트에서 날개만 어깨 축 둘레로 칸마다 돌린 새 시트(assets/r1466/, 원본 덮어쓰기 없음)를 만들고,
//  이 파일은 R1377 방향 그림 표(enemies)에서 그 폴더 시트를 쓰는 몹의 walk_side·walk_up·walk_down·idle_side 경로만 새 시트로 바꾼다.
//  대기 시트가 없던 몹에는 idle_side(4칸)를 더한다 → 서 있을 때도 날갯짓. 공격·피격·죽음 시트, 판정·수치·AI·저장은 그대로(그림만).
//  맘몬 지역 몹(사용자 승인 대상)·날개 없는 그림·기준 재 나방은 건드리지 않는다. 끄기: localStorage storyworld.r1466.wingflap='off' / ?wing1466=0.
//  미검증: GPU 실기기·모바일·실제 플레이 손맛(헤드리스 소프트웨어 렌더만 확인).
(()=>{'use strict';
const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__,W=window.__STORYWORLD_WINGFLAP_R1466_DATA__;
const REV='R1466-wingflap-1',KEY='storyworld.r1466.wingflap';
let on=true;try{if(localStorage.getItem(KEY)==='off')on=false;}catch(_){}
try{const q=new URLSearchParams((window.location&&location.search)||'').get('wing1466');if(q==='0')on=false;else if(q==='1')on=true;}catch(_){}
const prev=window.__STORYWORLD_WINGFLAP_R1466__;const stats=prev?prev.inspect().stats:{mobs:0,sheets:0,idleAdded:0,errors:0};let lastError=null;
function folderOf(p){const m=/^assets\/(r\d+[a-z]?\/[^/]+)\//.exec(String(p||''));return m?m[1]:null;}
function apply(){if(!on||!T||!T.enemies||!W||!W.folders)return;
 for(const D of Object.values(T.enemies)){try{const sh=D&&D.sheets;if(!sh||D.r1466)continue;const ws=sh.walk_side||sh.walk_up||sh.walk_down;const f=folderOf(ws&&ws.path);const F=f&&W.folders[f];if(!F)continue;
   for(const v of ['walk_side','walk_up','walk_down','idle_side']){const t=F[v];if(!t)continue;
    if(sh[v]){if(folderOf(sh[v].path)!==f)continue;sh[v]={...sh[v],path:t.path,n:t.n,r1466Orig:sh[v].path};stats.sheets++;}
    else if(v==='idle_side'&&t.synth){const fo=(sh.walk_side&&sh.walk_side.feet&&sh.walk_side.feet[0])||D.foot||488;sh.idle_side={path:t.path,n:t.n,feet:Array(t.n).fill(fo),r1466Synth:1};stats.idleAdded++;stats.sheets++;}}
   D.r1466=1;stats.mobs++;}catch(e){stats.errors++;lastError=String(e&&e.message||e).slice(0,160);}}}
apply();
window.__STORYWORLD_WINGFLAP_R1466__=Object.freeze({revision:REV,apply,inspect:()=>({revision:REV,on,stats:{...stats},lastError})});
})();
