// R1729 길잡이가 매 순간 같은 길을 다시 찾던 것(사용자 12-23 "전 영역 전수 점검", 12-24 "대량작업해").
//  측정(헤드리스, main 3150e5b3, 길잡이 켬): 성문 수비 지역 hando01·hando02 에서 findPath 가 틱마다 약 두 번씩, 틱 시간의 대부분을 썼다.
//  원인: R101 길잡이의 objectiveBlocked() 는 '목표까지 길이 있는가'만 알려고 간격 없이 findPath(player, room.objective) 를 부른다.
//   R272·R360·R979·R1301 은 '길 없음'만 기억하므로, 길이 있으면 매번 미로를 새로 뒤진다. 이야기 준비(storyReady)가 끝난 모든 지역에서
//   제단까지 걸어가는 동안에도 같다.
//  고침: 영웅 자리에서 떠나는 길 찾기가 성공하면 게임 시간 0.5초 동안 기억한다. 같은 목표를 다시 물으면, 지금 자리에서 그 길의 앞 마디로
//   곧게 갈 수 있을 때만(엔진 clearPath3, 같은 반지름) 지나온 마디를 떼고 돌려준다. 곧게 못 가면 새로 찾는다.
//   열쇠 = 방 · 탐색 레이아웃 객체 · 목표 · 반지름 · R74 문 세대 · R78 단계 · 병원 단계 · room.engaged. 하나라도 바뀌면 새로 찾는다.
//   '길 없음'과 몹의 길 찾기는 손대지 않는다. 판정·충돌·진행·난이도·그림은 그대로.
//  끄기: localStorage['storyworld.r1729.path']='{"on":false}'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_PATH_REUSE_R1729__||typeof findPath!=='function'||typeof clearPath3!=='function')return;
const REV='R1729-path-1',KEY='storyworld.r1729.path',TTL=.5,MAX=8;
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={calls:0,reused:0,stored:0,broken:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const get=(f,d)=>{try{const v=f();return v??d;}catch(_){return d;}};
const stateOf=r=>[get(()=>window.__STORYWORLD_WORLD_R74__.generation(),0),get(()=>window.__STORYWORLD_WORLD_COMBAT_R78__.state(r)?.phase,''),get(()=>window.__STORYWORLD_HOSPITAL_MAZE_PROGRESSION__.inspect().state?.phase,''),r.engaged?1:0].join(':');
let owner=null,layout=null,rows=[];/* 지금 방 하나만 기억한다 */
const base=findPath;
findPath=function(from,to,r,radius){
 let hold=null;
 try{const rr=r||(typeof room!=='undefined'?room:null),p=typeof player!=='undefined'?player:null;
  if(on&&rr&&p&&from&&to&&Number.isFinite(from.x+from.y+to.x+to.y)&&(from===p||Math.hypot(from.x-p.x,from.y-p.y)<.05)){
   stats.calls++;if(owner!==rr||layout!==(rr.exploration||null)){owner=rr;layout=rr.exploration||null;rows=[];}
   const rad=radius??.29,state=stateOf(rr);rows=rows.filter(q=>q.state===state&&time>=q.at&&time-q.at<TTL);
   const i=rows.findIndex(q=>q.rad===rad&&Math.hypot(q.to.x-to.x,q.to.y-to.y)<.01);
   if(i>=0){const w=rows[i].path;while(w.length>1&&clearPath3(from,w[1],rad,rr))w.shift();
    if(clearPath3(from,w[0],rad,rr)){stats.reused++;return w.map(v=>({x:v.x,y:v.y}));}
    rows.splice(i,1);stats.broken++;}
   hold={rad,state,at:time,to:{x:to.x,y:to.y}};}}catch(e){fail(e);hold=null;}
 const out=base.apply(this,arguments);
 try{if(hold&&Array.isArray(out)&&out.length&&owner===(r||room)&&out.every(v=>Number.isFinite(v?.x+v?.y))){if(rows.length>=MAX)rows.shift();rows.push({...hold,path:out.map(v=>({x:v.x,y:v.y}))});stats.stored++;}}catch(e){fail(e);}
 return out;};
window.__STORYWORLD_PATH_REUSE_R1729__=Object.freeze({revision:REV,ttl:TTL,on:()=>on,set(v){on=v!==false;rows=[];try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},inspect:()=>({revision:REV,on,held:rows.length,stats:{...stats},lastError})});
})();
