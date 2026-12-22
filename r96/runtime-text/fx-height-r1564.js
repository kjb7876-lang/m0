// R1564 기본 공격 섬광을 손 높이로 — 사용자 2026-12-22 14:26Z "검기·타격 이펙트가 캐릭터 중심이 아닌 무기 끝에서"
//  실측(헤드리스, 영웅 8명 기본 공격): R292 기본 공격 띠의 기준점이 영웅 키의 .3(정강이)이라 손·무기보다 약 18px 아래로 지나갔다 → .6(손 높이)로 올린다.
//  환도는 R1353 이 3D 칼날을 따라 그리므로 그대로, 블링크·대시·스킬 띠도 그대로. 공용 적중 섬광(F246)의 몸 높이는 vfx-r98 drawSpark0 에 있다.
//  R292 파일은 두고, 그 표지 효과를 그리는 동안만 ctx.scope 를 바꿔 끼웠다가 되돌린다. 끄기: localStorage['storyworld.r1564.fxHeight']='{"on":false}'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_FX_HEIGHT_R1564__)return;
const REV='R1564-fx-height-1',KEY='storyworld.r1564.fxHeight',BASE=.3,HAND=.6,RE=/^r292:(\w+):basic:/;
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={raised:0,errors:0};let lastError=null;
// 영웅 키 h 일 때 더 올릴 px (올리지 않을 그림이면 0)
function raise(id,h){return on&&typeof h==='number'&&Number.isFinite(h)&&h>0&&RE.test(String(id||''))?(HAND-BASE)*h:0;}
let installed=false;
// 로드가 끝난 뒤 맨 바깥에 건다: 일찍 감싸면 뒤에 설치되는 오버레이가 옛 drawEffect 를 되살려 빠진다(브라우저에서 확인)
function install(){if(installed||typeof drawEffect!=='function')return installed;installed=true;const base=drawEffect;drawEffect=function(e,...a){
 if(!on||e?.type!=='r292-skill-fx'||typeof ctx==='undefined'||typeof ctx?.scope!=='function')return base.call(this,e,...a);
 const c=ctx,own=Object.prototype.hasOwnProperty.call(c,'scope'),prev=c.scope;
 c.scope=function(meta,run,...r){const up=raise(meta?.id,typeof actorHeight==='function'?actorHeight():60);if(!up)return prev.call(this,meta,run,...r);
  stats.raised++;c.save();try{c.translate(0,-up);return prev.call(this,meta,run,...r);}finally{c.restore();}};
 try{return base.call(this,e,...a);}catch(x){stats.errors++;lastError=String(x?.message||x).slice(0,200);throw x;}finally{if(own)c.scope=prev;else delete c.scope;}};return true;}
if(typeof document==='undefined'||document.readyState==='complete')install();else addEventListener('load',()=>install(),{once:true});
window.__STORYWORLD_FX_HEIGHT_R1564__=Object.freeze({revision:REV,pure:Object.freeze({raise}),set:v=>{on=v!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},inspect:()=>({revision:REV,on,installed,stats:{...stats},lastError})});
})();
