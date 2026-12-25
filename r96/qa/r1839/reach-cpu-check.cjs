// R1839 때리는 순간 닿기(Node, GPU 없음): 보스마다 표에 적은 '무기가 영웅 몸통에 닿아 보이는 거리'(reach, 모델 m)와 영웅까지의 거리를 맞춰, 그림만 영웅 쪽으로 파고들었다가 제자리로 돌아온다.
//  사용자 2026-12-25 "타격감이랑조작감 전투연출등". 판정 자리(e.x, e.y)·피해·때는 그대로다.
'use strict';
const {stage}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,near=(a,b,e=.02)=>Math.abs(a-b)<=e;
const start=async(kid,q,o={})=>{const S=await stage({kid,room:{id:q.zone,layer:'STORY',enemies:[]},storage:ON,...o}),e=S.boss({name:q.name});S.W.player.x=e.x+2;S.W.player.y=e.y;await S.ready(e);S.run=(m,f)=>{for(let i=0;i<m;i++){S.draw(dt,e);if(f&&f(i)===false)return i;}return m;};S.run(40);return [S,e,S.live()];};
/** 영웅을 d(모델 m) 떨어진 곳(각 a)에 두고 한 번 때리게 한다. 닿는 순간 몸이 옮겨 간 만큼(모델 m, 영웅 쪽 +)과 끝난 뒤의 어긋남 */
const blow=(S,e,L,d,a=0,f)=>{const W=.8,P=S.W.player,k=L.scale;P.x=e.x+Math.cos(a)*d*k;P.y=e.y+Math.sin(a)*d*k;S.run(30);const ax=Math.cos(a),ay=Math.sin(a);let at=null,side=0,jump=0,p=null,hi=0;e.attack={angle:a,elapsed:0,windup:W,duration:W+.9,castWindup150:W};
 S.run(170,()=>{if(e.attack)e.attack.elapsed+=dt;const el=e.attack?.elapsed??9,q=((L.x-e.x)*ax+(L.y-e.y)*ay)/k,s=Math.abs((L.y-e.y)*ax-(L.x-e.x)*ay)/k;if(at===null&&el>=W-1e-6)at=q;hi=Math.max(hi,q);if(el<W-.2||el>W+.1)side=Math.max(side,s);if(p!==null)jump=Math.max(jump,Math.abs(q-p));p=q;if(f)f(el);if(el>1.75)e.attack=null;});
 return {at,side,jump,hi,clip:L.playing?.clip,left:Math.hypot(L.x-e.x,L.y-e.y)/k};};
(async()=>{
 // ① 걸음 고르기: 멀면 모자란 만큼, 안이면 살짝, 너무 붙으면 조금 물러남, 이미 피한 영웅은 쫓지 않음
 const [S0]=await start('goblinchief',{name:'고블린 추장',zone:'last305'}),Y=S0.W.BOSS_SYN_R1841,step=Y?.step;
 if(typeof step!=='function'){ok(false,'걸음 고르는 함수가 있음');console.log('\nR1839 닿기: 실패');process.exit(1);}
 const R=[.5,1.2];ok(near(step(R,1.5),.3),'멀면 모자란 만큼',step(R,1.5));ok(near(step(R,1.2),step(R,1.2001),.002),'경계에서 튀지 않음');ok(step(R,1)>=0&&step(R,1)<=.13,'닿는 거리 안이면 살짝만',step(R,1));ok(step(R,.5)<=.001&&step(R,.5)>-.01,'가까운 끝에서는 그대로',step(R,.5));ok(step(R,.4)<0&&step(R,0)>=-.23,'너무 붙으면 조금 물러남',[step(R,.4),step(R,0)]);ok(step(R,1.79)<=.601&&step(R,1.79)>.5,'한 번에 파고드는 거리의 위',step(R,1.79));ok(step(R,3)<=.31&&step(R,3)>0,'피한 영웅은 쫓지 않음',step(R,3));ok(step(undefined,1.5)===.17&&step([1],1)===.17&&step([NaN,1],1)===.17&&step(R,NaN)===.17,'표가 없거나 망가지면 예전 값');
 {let j=0,p=null;for(let d=0;d<4;d+=.01){const v=step(R,d);if(p!==null)j=Math.max(j,Math.abs(v-p));p=v;}ok(j<.05,'거리가 조금 바뀔 때 걸음도 조금만 바뀜',j);}
 // ② 무게: 준비 때 물러나고, 닿는 순간 그 걸음, 끝에는 0
 {const m={snap:.7,hit:.86};ok(near(Y.weight(m,.86,.4).fwd,.4,.001),'닿는 순간 걸음 전부',Y.weight(m,.86,.4).fwd);ok(Y.weight(m,.6,.4).fwd<-.03,'준비 때 물러남');ok(near(Y.weight(m,.86).fwd,.17,.001),'걸음을 주지 않으면 예전 값');ok(near(Y.weight(m,2,.4).fwd,0,.001),'끝나면 제자리');ok(Y.weight(m,.98,.4).fwd>.36,'닿은 자세로 머묾',Y.weight(m,.98,.4).fwd);}
 // ③ 실제 흐름: 거리마다 닿는 순간 영웅이 닿는 거리 안에 들어온다
 for(const [kid,q] of [['goblinchief',{name:'고블린 추장',zone:'last305'}],['rootkeeper',{name:'뿌리의 문지기',zone:'dist00'}],['lucifer',{name:'루시퍼 · 가면 벗은 초천사',zone:'ep1a11'}]]){const [S,e,L]=await start(kid,q),T=S.api.reach?.(kid);if(!T){ok(false,kid+': 표에 닿는 거리가 있음');continue;}
  const x0=e.x,y0=e.y;for(const a of [0,Math.PI,.7,-2])for(const pad of [.35,.1,-.1]){let clip=null;const nx=L.alt??0,names=Object.keys(T);const probe=blow(S,e,L,Math.min(...names.map(c=>T[c][1]))+pad,a,()=>{if(L.act)clip=L.act.clip;});const w=T[clip];if(!w){ok(false,kid+': 쓴 동작이 표에 있음',[clip,nx]);continue;}const d=Math.min(...names.map(c=>T[c][1]))+pad,left=d-probe.at;ok(left<=w[1]+.03||probe.at>=.55,`${kid} ${a.toFixed(1)} ${pad}: 닿는 순간 영웅이 무기 안`,[clip,+d.toFixed(2),+probe.at.toFixed(2),w]);ok(probe.jump<.12,kid+': 순간이동하지 않음',+probe.jump.toFixed(3));ok(probe.left<.01,kid+': 끝나면 제자리',probe.left);}
  ok(e.x===x0&&e.y===y0,kid+': 판정 자리는 그대로');
  // 닿은 뒤에 영웅이 달아나도 따라가지 않는다
  {const P=S.W.player,k=L.scale,r=blow(S,e,L,1.2,0,el=>{if(el>.85){P.x=e.x+6*k;}});ok(r.hi<.62&&r.left<.01,kid+': 닿은 뒤 달아난 영웅은 쫓지 않음',[r.hi,r.left]);}
  // 준비하는 동안 멀리 피하면 헛친다(따라붙어 맞은 것처럼 보이지 않는다)
  {const P=S.W.player,k=L.scale,r=blow(S,e,L,1.2,0,el=>{if(el>.3)P.x=e.x+4.5*k;});ok(r.at<.34,kid+': 피한 영웅에게는 달려들지 않음',r.at);}
  ok(S.finite()&&!S.api.inspect().lastError,kid+': 오류 없음',S.api.inspect().lastError);}
 // ④ 표: 모든 새 3D 보스의 가까운 공격마다 닿는 거리가 적혀 있다
 {const B=S0.api,bad=[];let c=0;for(const kid in B.kinds){const T=B.reach?.(kid),u=B.melee?.(kid)||[];for(const k of u){c++;const w=T?.[k];if(!(Array.isArray(w)&&w.length===2&&w.every(Number.isFinite)&&w[0]>=.15&&w[1]-w[0]>=.03&&w[1]<=2.6))bad.push(kid+'.'+k+':'+JSON.stringify(w));}}ok(c>200&&!bad.length,`보스 공격 ${c}가지에 닿는 거리`,bad.slice(0,20));}
 console.log(`\nR1839 닿기: ${n-fail}/${n}${fail?' 실패 '+fail:' 모두 통과'}`);process.exit(fail?1:0);
})().catch(e=>{console.log(String(e?.stack||e));process.exit(1);});
