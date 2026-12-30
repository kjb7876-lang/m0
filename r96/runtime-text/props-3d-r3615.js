// R3615 새 3D 소품 — 사용자 2026-12-30 "소품들도 품질업 3d화하고 맵정도만투디로 맵은 3d화하기 어렵잖아?".
//  맵의 바닥·벽은 그대로 두고, 그 위에 선 소품만 입체 모형을 새 재질(돌·나무·쇠의 결, 닳은 모서리, 때)과 또렷한 한쪽 빛으로 다시 구운 그림으로 바꾼다.
//  · 카메라가 늘 같은 각도라 실시간 3D 와 같은 모습을 그림 한 장 값으로 낸다(그리기 횟수·삼각형이 늘지 않는다).
//  · 이 파일은 꾸밈 틀(story-set-r1740.js)이 읽기 전에 자료의 그림 자리만 바꿔 끼운다. 놓는 자리·막힘·등불·앞뒤 가림 기준은 옛 자료 그대로다.
//  · art[12] = 뒤집어 놓을 때 쓰는 그림(모형째 뒤집어 구워 빛이 늘 왼쪽에서 온다), art[13] = [바닥 그림자, 뒤집은 바닥 그림자], atlas[4] = 그림자 묶음.
//  · 같은 그림판을 다른 크기로 읽는 별명(ep1b05s: 극장 의자 1.25배)도 함께 바꾸고, 그림자도 그만큼 키운다.
//  · 한 지역의 자료가 조금이라도 깨져 있으면 그 지역은 통째로 옛 그림을 쓴다. 옛 그림 파일은 지우지 않는다.
//  끄기: localStorage['storyworld.r3615.props3d']='{"on":false}' 뒤 새로고침.
(()=>{'use strict';
if(window.__STORYWORLD_PROPS3D_R3615__)return;
const REV='R3615-props-3d-1',KEY='storyworld.r3615.props3d',stats={zones:0,arts:0,skipped:0};let lastError=null;
let prefs={on:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const nums=(a,n)=>Array.isArray(a)&&a.length>=n&&a.slice(0,n).every(Number.isFinite);
const inside=(q,at)=>nums(q,4)&&q[0]>=0&&q[1]>=0&&q[2]>0&&q[3]>0&&q[0]+q[2]<=at[1]&&q[1]+q[3]<=at[2];
function fit(k,an,d){const at=d?.atlas,sh=d?.cast;if(!k.atlas?.[an]||typeof at?.[0]!=='string'||!nums(at.slice(1),3)||typeof sh?.[0]!=='string'||!nums(sh.slice(1),2))return null;
 const base=k.atlas[an],out={},keep=new Set(d.keep||[]);for(const key of Object.keys(k.art||{})){const a=k.art[key],as=k.atlas[a[0]];if(a[0]!==an&&!(as&&as[0]===base[0]&&key.startsWith(an+'/')))continue;const n=key.slice(key.indexOf('/')+1),q=d.art?.[n],m=d.art?.[n+'~'],s=d.shadow?.[n],t=d.shadow?.[n+'~'],frames=a[9]?.[0]||1;
  if(!nums(q,6)||!inside([q[0],q[1],q[2]*frames,q[3]],at)||m&&!(nums(m,6)&&inside(m,at))||[s,t].some(c=>c&&!(nums(c,8)&&inside(c,sh))))return null;
  const r=a.slice();while(r.length<12)r.push(0);r.splice(1,6,...q);r[12]=m||0;const z=as[3]>0?base[3]/as[3]:1,big=c=>z===1?c:[...c.slice(0,4),...c.slice(4).map(v=>v*z)];r[13]=s&&!keep.has(n)?[big(s),t?big(t):0]:0;out[key]=r;}
 return Object.keys(out).length?out:null;}
function apply(packs,data){for(const set of data||[])for(const[an,d]of Object.entries(set||{}))for(const k of packs||[]){if(!k?.atlas?.[an])continue;let out=null;try{out=fit(k,an,d);}catch(e){lastError=String(e?.stack||e).slice(0,400);}
 if(!out){stats.skipped++;continue;}const file=k.atlas[an][0];Object.assign(k.art,out);for(const id of Object.keys(k.atlas))if(k.atlas[id][0]===file)k.atlas[id]=[...d.atlas.slice(0,3),id===an?d.atlas[3]:k.atlas[id][3],d.cast];stats.zones++;stats.arts+=Object.keys(out).length;}}
if(prefs.on)apply(window.__STORYWORLD_STORY_SET_PACKS_R1740__,window.__STORYWORLD_PROPS3D_DATA_R3615__);
function set(o){if(o&&typeof o.on==='boolean')prefs.on=o.on;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
window.__STORYWORLD_PROPS3D_R3615__=Object.freeze({revision:REV,fit,set,inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},lastError})});
})();
