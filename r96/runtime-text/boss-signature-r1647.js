// R1647 보스 고유 스킬 그림 다듬기 — 사용자 2026-12-24 "영웅이랑 보스몹은 맥스 … 고품질", 2026-12-23 "자산들마다 각 객체는 깔끔해야함 품질높고 군더더기없고"
//  보스 고유 스킬 시트를 다시 재 보니 많은 그림이 터지는 순간 거의 비어 있거나, 닿은 뒤 굳은 채 흐려지기만 했다. 게임에서는 닿은 뒤 여섯 칸이 가장 잘 보인다.
//  보스마다 정본 장면을 입체로 만들어 24칸을 새로 그렸다. 솟고, 닿고, 부서지고, 무너지는 모양이 칸마다 실제로 달라진다.
//   바꾸는 것은 그림뿐이다. 모양·스킬 이름·재사용 시간·피해·예고 길이는 그 보스의 지금 줄을 그대로 이어받는다.
//   새 그림을 못 받았으면 지금 그림(alt)으로 그린다. 근거 장면은 qa/r1647/README.md 에 있다.
//   강재헌은 예전 물결 고리가 새로 그린 것보다 잘 읽혀 그대로 두었다.
//  끄기: localStorage['storyworld.r1647.signature']='{"on":false}'. 점검: window.__STORYWORLD_BOSS_SIGNATURE_R1647__.inspect()
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_SIGNATURE_R1647__)return;
const REV='R1647-boss-signature-1',KEY='storyworld.r1647.signature',D='sm1464:';
let on=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')on=s.on;}catch(_){}
// 보스 → 새 그림. scale 은 닿은 뒤의 그림 폭을 판정 원(지름 1.9칸)에 맞춘 값, tall 은 닿는 순간 바닥 위로 솟은 키(화면 한 칸 단위, R1642 와 같은 뜻)
//  keep:.5 는 세 겹 고리로 마흔 곳 가까이 솟는 첫 번째 나팔만: 하나씩 걸러 그림이 뭉치지 않고 사이에 설 틈이 보인다(한 번 피해·상한·재사용은 그대로). 이야기 보스는 R1642 의 자리 수를 이어받는다
const ART=Object.freeze({
 [D+'코어 아래의 검은 뿌리']:{art:'core-root',scale:1.35,tall:1.6},[D+'봉합부인']:{art:'stitched-bouquet',scale:1.35,tall:1.7},[D+'순찰자']:{art:'watchman-step',scale:1.55,tall:1.9},
 [D+'검은 고리']:{art:'rewind-gear',scale:1.35,tall:1.9},[D+'교주의 인장']:{art:'rose-seal',scale:1.5,tall:2.0},
 [D+'상대 초인']:{art:'phase-blade',scale:1.75,tall:1.65},[D+'검은 명령선']:{art:'command-wire',scale:1.3,tall:1.7},[D+'페르소나']:{art:'mirror-twins',scale:1.45,tall:1.8},
 [D+'총지배인']:{art:'choice-shutter',scale:1.45,tall:1.8},[D+'백색 손님']:{art:'frozen-clap',scale:1.6,tall:2.1},[D+'재판관']:{art:'ruler-gavel',scale:1.35,tall:1.6},
 [D+'종이 왕']:{art:'paper-castle',scale:1.6,tall:1.7},[D+'첫 번째 나팔']:{art:'first-horn',scale:1.3,tall:1.6,keep:.5},[D+'백색 사수']:{art:'white-shell',scale:1.35,tall:1.9},
 [D+'스토리텔러']:{art:'ink-hook',scale:1.5,tall:1.7},[D+'일곱 번째 나팔']:{art:'name-sleeve',scale:1.7,tall:1.8},[D+'미카엘라']:{art:'closing-rampart',scale:1.7,tall:1.9},
 // 이야기 보스
 'l303-boss':{art:'sleepless-eye',scale:2.15,tall:2.15},'u203-boss':{art:'white-gate',scale:1.6,tall:1.7},'kair-elite-55':{art:'black-sundial',scale:1.6,tall:1.65}});
let drawn=0,lastError=null,missing=Object.keys(ART);
// 지금 걸린 줄을 읽어 그림만 바꾼 줄로 다시 건다. 사몽 줄은 R1464 가 첫 틱에 거므로 여기서 먼저 부른다(한 번만 걸린다)
function put(){const A=window.__STORYWORLD_BOSS_IDENTITY_R1346__;if(!A?.addSheet||!A.register||!A.table)return;window.__STORYWORLD_SAMONG_BOSS_OWN_R1464__?.registerAll?.();
 const now=Object.fromEntries(A.table().map(r=>[r.id,r])),left=[];
 for(const id of missing){const v=ART[id],cur=now[id],old=cur?.sig&&A.sheetOf(cur.sig.sheet);if(!old){left.push(id);continue;}
  const key='r1647-'+v.art,{temp,req,...sig}=cur.sig;if(!A.sheetOf(key))A.addSheet(key,{path:'assets/r1647/'+v.art+'.webp',cell:256,n:24,cols:6,fps:16,py:200,scale:v.scale,tall:v.tall,tail:12,alt:cur.sig.sheet,...(v.keep||old.keep?{keep:v.keep||old.keep}:{}),...(old.clear?{clear:old.clear}:{})});
  if(A.sheetOf(key)&&A.register(id,{burst:cur.burst,r411:cur.r411,disaster:cur.disaster,own:cur.own,sig:{...sig,sheet:key}}))drawn++;else left.push(id);}
 missing=left;}
if(on)try{put();}catch(e){lastError=String(e?.stack||e).slice(0,240);}
window.__STORYWORLD_BOSS_SIGNATURE_R1647__=Object.freeze({revision:REV,ART,set:v=>{on=typeof v==='boolean'?v:v?.on!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return {on};},inspect:()=>({revision:REV,on,drawn,missing:[...missing],lastError})});
})();
