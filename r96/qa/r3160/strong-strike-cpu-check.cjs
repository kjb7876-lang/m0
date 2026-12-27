// R3160 보스의 기본 공격은 크게 당겼다가 크게 친다(Node, GPU 없음). 사용자 2026-12-26 00:47Z "타격감과 모션정밀도 허우적거리는느낌".
//  게임이 부르는 그대로 공격을 틀고, 화면에 보이는 몸의 꼭짓점으로 두 가지를 잰다.
//   당김 = 선 자세에서 당겨 버티는 자세(닿기 .14초 전)까지 새로 나간 거리, 침 = 당긴 자세에서 닿는 자세까지 새로 나간 거리(보스 자로 m, 많이 움직인 3 %).
//  세기 = 침 + 당김의 절반. 모든 보스가 .80 을 넘어야 한다(처음 스물은 R3160~R3179, 남은 서른일곱은 R3046~R3049·R3180~R3204). 겨눈 채 쏘는 셋은 재지 않는다.
//  기본은 다시 지은 공격만, ALL=1 이면 모든 보스. PART=0/3 으로 나눠 돌릴 수 있고 PROBE=1 이면 값만 본다.
'use strict';
const {stage}=require('../r1590/stage.cjs'),fs=require('fs'),path=require('path');let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;if(!c||process.env.V)console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const Q=path.resolve(__dirname,'../r1591'),B={},main=fs.readFileSync(path.join(Q,'r1591-cpu-check.cjs'),'utf8');
Object.assign(B,Function('return ({'+main.slice(main.indexOf('const B={')+9,main.indexOf('\n};',main.indexOf('const B={')))+'});')());
for(const f of fs.readdirSync(path.join(Q,'kinds')).filter(f=>f.endsWith('.cjs')).sort())Object.assign(B,require(path.join(Q,'kinds',f)));
// 다시 지은 공격: 0 = 첫째, 1 = 둘째
const NEW={cyborgChairman:[0,1],computeCore:[0,1],nightAuditor:[0,1],hotelChairman:[0,1],puppetmist:[0],hierarch:[0,1],wrongwaywitness:[0],paperking:[0],mercy:[0],thornWarden:[0],goblinchief:[0],restharvest:[0,1],corpseBodyguard:[0,1],bioman:[0,1],gate72:[0],beelzebub:[1],spiritArin:[1],gate02:[0],deepsurgeon:[0,1],bulmyeongwi:[0,1],michaela:[0],personaMichaela:[0],personaNeon:[0,1],personaLauren:[0,1],personaSeoha:[1],persona:[0,1],personaSlayer:[1],personaGunner:[1],warmanager:[0],fallencomrade:[0],blueexecutor:[0,1],sealedCore:[0],violetangel:[0],seoyun:[0,1],core:[0,1],gateframe:[0,1],ruincore:[0],upper60:[1],wrathEar:[0],rian:[0],reversal:[1]};
const AIM={personaHunter:[0],personaGunner:[0],whiteshooter:[0,1]};
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),[pa,pb]=(process.env.PART||'0/1').split('/').map(Number),dt=1/60,A=.8,LIM=.8,ON={'storyworld.r1396.mob3d':'on'};
const far=(p,q)=>{p=p.filter(Boolean);const d=q.filter(Boolean).map(b=>{let m=99;for(const a of p){const x=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);if(x<m)m=x;}return m;}).sort((a,b)=>b-a);return d[Math.floor(d.length*.03)]||0;};
(async()=>{const L9=Object.entries(B).filter(([k])=>ONLY.length?ONLY.includes(k):process.env.ALL||NEW[k]).filter((_,i)=>i%pb===pa);if(!ONLY.length&&pb===1)ok(L9.length>=(process.env.ALL?110:41),'보스 표를 읽음',L9.length);
 for(const [kid,k] of L9){
  const S=await stage({kid,room:{id:k.zones[0],layer:'STORY',enemies:[],...(k.dream?{samongR103:typeof k.dream==='string'?{zone:k.dream}:{}}:{})},storage:ON}),P=S.W.player;P.hero=k.hero||'hwando';const e=S.boss({name:k.name});P.x=e.x+1;P.y=e.y-1;
  const draw=()=>S.draw(dt,e,{path:k.art});draw();await S.ready(e);const run=(c,f)=>{for(let i=0;i<c;i++){draw();f?.();}};run(40);const L=S.live();if(!L?.A){ok(false,kid+': 3D 로 뜸');continue;}
  let M=null;L.scene.traverse(o=>{if(o.isSkinnedMesh&&(!M||o.geometry.attributes.position.count>M.geometry.attributes.position.count))M=o;});const g=M.geometry.attributes,V=new S.T.Vector3(),step=Math.max(1,Math.floor(g.position.count/700));
  const body=()=>{M.updateMatrixWorld(true);M.skeleton.update();const o=[];for(let i=0;i<g.position.count;i+=step){if(g.uv1&&L.A.vis&&Math.abs(L.A.vis[Math.round(g.uv1.getX(i)*32)]||0)<=.01)continue;M.getVertexPosition(i,V).applyMatrix4(M.matrixWorld);o.push([(V.x-L.x)/L.scale,V.y/L.scale,(V.z-L.y)/L.scale]);}return o;};
  for(const num of [0,1]){if(AIM[kid]?.includes(num)||!process.env.ALL&&!ONLY.length&&!NEW[kid].includes(num))continue;
   run(110);const idle=body();L.alt=num;const at=e.attack={angle:-Math.PI/4,elapsed:0,windup:A,duration:A+1,castWindup150:A},r={};run(Math.round((A+.05)/dt),()=>{const t=at.elapsed-A;if(!r.w&&t>-.14)r.w=body();if(!r.h&&t>=-.001)r.h=body();at.elapsed+=dt;});e.attack=null;
   const w=+far(idle,r.w).toFixed(2),h=+far(r.w,r.h).toFixed(2),s=+(h+w/2).toFixed(2),lim=LIM;if(process.env.PROBE){console.log(kid,num+1,'당김',w,'침',h,'세기',s);continue;}
   ok(s>=lim,`${k.name}: ${num?'둘째':'첫째'} 공격을 크게 침 (당김 ${w}, 침 ${h}, 세기 ${s}, 기준 ${lim})`);}}
 console.log(`\nR3160 크게 치는 기본 공격: ${n-fail}/${n}${fail?' 실패 '+fail:' 모두 통과'}`);process.exit(fail?1:0);})();
