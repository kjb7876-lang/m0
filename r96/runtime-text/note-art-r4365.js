// R4365 바닥의 쪽지 그림 — 사용자 2026-12-31 "쪽지가 그냥 픽셀모형으로 나오는 버그 전수조사후 개선".
//  서사 수집물(R177 쪽지·진료기록·기억 조각·보고서), 기억 쪽지(R169), 단서조각(R162)은 그림을 못 받은 것이 아니라 처음부터 코드로 네모를 칠하고 줄을 그은 임시 그림이었다.
//  · Blender 로 지은 여섯 가지 모형(손글씨 쪽지·클립보드 진료기록·깨진 기억 유리·끈으로 묶은 보고서·찢긴 단서 쪽·밀랍 봉인 편지)을 살랑이는 열두 칸으로 구운 그림 한 장을 쓴다(r96/tools/r4365).
//  · 자리·줍는 거리·글은 그대로이고 보이는 것만 바뀐다. 그림을 아직 못 받았으면 네모 대신 빛만 둔다.
//  끄기: localStorage['storyworld.r4365.noteart']='{"on":false}' → 예전 모양.
(()=>{'use strict';
if(window.__STORYWORLD_NOTE_ART_R4365__)return;
const REV='R4365-note-art-1',KEY='storyworld.r4365.noteart',PATH='assets/r4365/notes.webp',C=112,N=12,FPS=8,ROW={note:0,chart:1,shard:2,report:3,clue:4,memo:5},SHADE=6,SIZE=.66;
const GLOW={note:[[170,130,80],[255,235,190]],chart:[[110,140,170],[225,240,255]],shard:[[150,20,36],[255,120,110]],report:[[150,120,80],[245,225,185]],clue:[[150,60,44],[255,205,170]],memo:[[190,130,80],[255,232,195]]};
for(const k in GLOW)GLOW[k]={a:GLOW[k][0],b:GLOW[k][1]};
let prefs={on:true},asked=-1e9,lastError=null;try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const stats={draws:0,waits:0,errors:0};
function sheet(){const row=typeof readyImage==='function'?readyImage(PATH):null;if(row?.image)return row.image;const t=Date.now();if(t-asked>1500){asked=t;try{addImage(PATH,'R4365 note art');}catch(e){lastError=String(e?.message||e).slice(0,160);}}return null;}
/** 쪽지 하나를 그린다. 거짓이면(끔) 부른 쪽이 예전 모양을 그린다. */
function draw(kind,p){if(!prefs.on)return false;const q=project(p.x,p.y);if(!Number.isFinite(q.x+q.y))return true;
 const k=kind in ROW?kind:'note',h=typeof actorHeight==='function'?actorHeight():60,t=typeof time==='number'?time:0,seed=Math.abs(p.x*3.7+p.y*5.3),s=h*SIZE,bob=Math.sin(t*2.1+seed)*h*.03,im=sheet(),S=window.__STORYWORLD_FX_SPRITES_R106__;
 ctx.save();try{
  if(S?.on?.())S.draw('glow',GLOW[k],q.x,q.y-h*.34+bob,h*.95,h*.95,{alpha:im?.34:.55});
  if(!im){stats.waits++;return true;}
  const w=s*(.74-bob/h);ctx.drawImage(im,0,SHADE*C,C,C,q.x-w/2,q.y-w/2,w,w);
  ctx.drawImage(im,Math.floor(t*FPS+seed)%N*C,ROW[k]*C,C,C,q.x-s/2,q.y-h*.36+bob-s/2,s,s);stats.draws++;
 }catch(e){stats.errors++;lastError=String(e?.message||e).slice(0,160);}finally{ctx.restore();}return true;}
function set(o){if(o&&typeof o.on==='boolean')prefs.on=o.on;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
window.__STORYWORLD_NOTE_ART_R4365__=Object.freeze({revision:REV,draw,set,kinds:Object.keys(ROW),inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},lastError})});
})();
