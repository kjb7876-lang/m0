// R1563 걸음 시계 — 사용자 2026-12-22 14:26Z "발 미끄러짐(Foot Sliding) 해결: 실제 이동 속도에 비례해 걷기 재생 속도를 동기화"
//  원인: 여러 장짜리 몹 걷기 그림(R161·R200·R208·R248·R374·R375·R380)이 걷는 속도와 상관없이 늘 초당 7~9장으로 돌았다.
//        실측 걸음은 초당 약 .54칸(한 걸음 .42칸, R613 기준)이라 4장 그림은 발이 약 3배, 8장 그림은 약 1.6배 헛돌았다.
//  고침: 그림 번호를 '지나간 거리'에서 만든다. 한 바퀴(두 걸음) = .84칸 × 몸 크기. 4장 그림은 딱 맞추면 초당 2.6장이라 끊겨 보여 걷는 동안은 초당 3.1장 아래로 내리지 않는다(남는 미끄럼 약 1.2배, 1512 심사 지적). 칸 사이 들썩임은 R613 걸음이 매 프레임 이어 준다.
//        막혀서 제자리면 거의 멈추고, 순간 이동은 걸음으로 세지 않는다. 나는 몹은 예전처럼 시간으로 날갯짓한다. 3D 영웅은 R1310 이 이미 맞춘다.
//  끄기: localStorage['storyworld.r1563.step']='{"on":false}'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_STEP_CLOCK_R1563__)return;
const REV='R1563-step-clock-1',KEY='storyworld.r1563.step',CYCLE=.84,FLOOR=3.1,CEIL=14,IDLE=1.2,TAU=.15,JUMP=.6;
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const T=()=>typeof time==='number'?time:0,fin=v=>typeof v==='number'&&Number.isFinite(v),S=new WeakMap();
const FLOATY=/나방|박쥐|망령|유령|영혼|잔영|환영|그림자|눈알|원반|막익|날개|혼령|안개/;
function floats(e){if(e.r613Float||e.flying||e.fly||e.hover||e.levitate)return true;try{const k=window.__STORYWORLD_MOBS_R109__?.trackFor?.(e)?.kind;if(k==='fly'||k==='hover')return true;if(k==='walk')return false;}catch(_){}return FLOATY.test(String(e.name||''));}
// 초당 몇 장: v 칸/초, n 한 바퀴 장수, size 몸 크기 배율
function rate(v,n,size){const k=Math.min(1,Math.max(0,(v-.05)/.2));return IDLE+(Math.min(CEIL,Math.max(FLOOR,v/(CYCLE*size)*n))-IDLE)*k;}
// 지금까지 넘어간 장수(소수, 줄지 않음)
function frame(e,n,fps){const t=T();if(!on||!e||!(n>0))return t*fps;
 let s=S.get(e);if(!s){s={at:t,x:e.x,y:e.y,v:null,f:t*fps,fly:floats(e)};S.set(e,s);return s.f;}
 const dt=t-s.at;if(dt===0)return s.f;s.at=t;const d=Math.hypot(e.x-s.x,e.y-s.y);s.x=e.x;s.y=e.y;if(!(dt>0))return s.f;
 if(s.fly){s.f+=dt*fps;return s.f;}
 const step=Math.min(dt,.1);if(fin(d)&&d<JUMP&&dt<.5){const v=d/dt;s.v=s.v===null?v:s.v+(v-s.v)*(1-Math.exp(-step/TAU));}
 const size=fin(e.defScale)&&e.defScale>0?Math.min(2,Math.max(.7,e.defScale)):1;s.f+=step*rate(s.v||0,n,size);return s.f;}
window.__STORYWORLD_STEP_CLOCK_R1563__=Object.freeze({revision:REV,frame,rate,set:v=>{on=v!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},inspect:()=>({revision:REV,on})});
})();
