// R2120 — 15세 등급 겨냥: 피·상처가 가장 진한 그림 일곱 장을 낮춘 판으로 바꿔 끼운다
//  (사용자 2026-12-24 13:19Z "위험한 장면만 찾아 표현을 조금 누그러뜨리기 … 15세겨냥해서").
//  · 그림만 바뀐다. 판정·피해·위치·시간·이야기는 그대로이고 원본 파일도 그대로 둔다.
//  · 15세 정책(age15-r1054.js)이 켜져 있을 때만 바꾼다. 따로 끄는 설정은 두지 않는다.
//  · 낮춘 판: scripts/r2120-age15-tone.py → assets/r2120/(index.json 에 원본·해시).
//  · 고른 이유와 그대로 둔 장면: docs/age15-audit-r2120.md. 검사 qa/r2120.
(()=>{'use strict';
if(window.__STORYWORLD_AGE15_VISUAL_R2120__||window.__STORYWORLD_AGE15_R1054__?.on!==true||typeof urlFor!=='function')return;
const MAP=Object.freeze({
 'assets/r299/blood-dragged.webp':'assets/r2120/blood-dragged.webp',
 'assets/r299/blood-dried.webp':'assets/r2120/blood-dried.webp',
 'assets/r1642/blood-footprint.webp':'assets/r2120/blood-footprint.webp',
 'assets/r1642/surgeon-scalpel.webp':'assets/r2120/surgeon-scalpel.webp',
 'assets/r1345/gut-fold12.webp':'assets/r2120/gut-fold12.webp',
 'assets/r1345/gut-wall12.webp':'assets/r2120/gut-wall12.webp',
 'assets/r411/fx/boss-corpse-explosion.webp':'assets/r2120/boss-corpse-explosion.webp'});
const base=urlFor;let swapped=0;
urlFor=function(path,...a){
 const to=typeof path==='string'?MAP[path.replace(/^\.?\//,'')]:null;
 if(to)swapped++;
 return base.call(this,to||path,...a);};
window.__STORYWORLD_AGE15_VISUAL_R2120__=Object.freeze({revision:'R2120-age15-visual-1',MAP,inspect:()=>({swapped})});
})();
