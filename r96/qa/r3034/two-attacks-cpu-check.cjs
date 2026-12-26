// R3034 보스의 두 공격은 서로 다른 동작이다(Node, GPU 없음). 사용자 2026-12-26 11:33Z "… 무기로 공격하게하고 … 보스개성있게".
//  게임이 부르는 그대로 두 공격을 틀고, 당겨 버티는 자세(닿기 .15초 전)와 닿는 자세에서 화면에 보이는 몸의 꼭짓점을 견준다.
//  두 공격의 당긴 자세가 .065 m 넘게 다르거나 닿는 자세가 .11 m 넘게 달라야 한다(가까운 점까지 거리의 평균, 옆에서 본 모습).
//  보스 이름과 지역은 r1591 의 표를 그대로 쓴다. PART=0/2 처럼 나눠 돌릴 수 있고 PROBE=1 이면 값만 본다.
'use strict';
const {stage}=require('../r1590/stage.cjs'),fs=require('fs'),path=require('path');let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;if(!c||process.env.V)console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const Q=path.resolve(__dirname,'../r1591'),B={},main=fs.readFileSync(path.join(Q,'r1591-cpu-check.cjs'),'utf8');
Object.assign(B,Function('return ({'+main.slice(main.indexOf('const B={')+9,main.indexOf('\n};',main.indexOf('const B={')))+'});')());
for(const f of fs.readdirSync(path.join(Q,'kinds')).filter(f=>f.endsWith('.cjs')).sort())Object.assign(B,require(path.join(Q,'kinds',f)));
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),[pa,pb]=(process.env.PART||'0/1').split('/').map(Number),dt=1/60,ON={'storyworld.r1396.mob3d':'on'},A=.8;
const near=(p,q)=>{let s=0;for(const a of p){let m=99;for(const b of q){const d=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);if(d<m)m=d;}s+=m;}return s/p.length;},gap=(p,q)=>+((near(p,q)+near(q,p))/2).toFixed(3);
(async()=>{const T={},L9=Object.entries(B).filter(([k],i)=>ONLY.length?ONLY.includes(k):i%pb===pa);if(!ONLY.length&&pb===1)ok(L9.length>=110,'보스 표를 읽음',L9.length);
 for(const [kid,k] of L9){
  const S=await stage({kid,room:{id:k.zones[0],layer:'STORY',enemies:[],...(k.dream?{samongR103:typeof k.dream==='string'?{zone:k.dream}:{}}:{})},storage:ON}),P=S.W.player;P.hero=k.hero||'hwando';const e=S.boss({name:k.name});P.x=e.x+1;P.y=e.y-1;
  const draw=()=>S.draw(dt,e,{path:k.art});draw();await S.ready(e);const run=(c,f)=>{for(let i=0;i<c;i++){draw();f?.();}};run(40);const L=S.live();if(!L?.A){ok(false,kid+': 3D 로 뜸');continue;}
  let M=null;L.scene.traverse(o=>{if(o.isSkinnedMesh&&(!M||o.geometry.attributes.position.count>M.geometry.attributes.position.count))M=o;});const g=M.geometry.attributes,V=new S.T.Vector3(),step=Math.max(1,Math.floor(g.position.count/900));
  const body=()=>{M.updateMatrixWorld(true);M.skeleton.update();const o=[];for(let i=0;i<g.position.count;i+=step){if(g.uv1&&L.A.vis&&Math.abs(L.A.vis[Math.round(g.uv1.getX(i)*32)]||0)<=.01)continue;M.getVertexPosition(i,V).applyMatrix4(M.matrixWorld);o.push([(V.x-L.x)/L.scale,V.y/L.scale,(V.z-L.y)/L.scale]);}return o;};
  const R=[];for(const num of [0,1]){run(110);L.alt=num;const at=e.attack={angle:-Math.PI/4,elapsed:0,windup:A,duration:A+1,castWindup150:A},r={};run(Math.round((A+.12)/dt),()=>{const t=at.elapsed-A;if(!r.w&&t>-.16){r.w=body();r.n=L.A.cur?.name;}if(!r.h&&t>.03)r.h=body();at.elapsed+=dt;});e.attack=null;R.push(r);}
  const w=gap(R[0].w,R[1].w),h=gap(R[0].h,R[1].h);T[kid]=[R[0].n,R[1].n,w,h];if(process.env.PROBE){console.log(kid,JSON.stringify(T[kid]));continue;}
  ok(R[0].n!==R[1].n&&(w>=.065||h>=.11),`${k.name}: 두 공격이 서로 다른 동작 (당긴 자세 ${w}, 닿는 자세 ${h})`);}
 if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(T));console.log(`\nR3034 서로 다른 두 공격: ${n-fail}/${n}${fail?' 실패 '+fail:' 모두 통과'}`);process.exit(fail?1:0);})();
