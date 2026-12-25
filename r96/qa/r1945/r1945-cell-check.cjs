// R1945~R1949 사몽 후반 보스의 그림 칸 검사(Node, GPU 없음).
//  덧씌우기는 보스를 네모난 그림 칸 하나에 그려 화면에 얹는다. 칸 폭은 몸에서 뻗은 뼈(모델 extras 의 blade·tails·reach)로 정하므로,
//  몸을 떠나 날아가는 조각(지폐·신문지)의 뼈가 빠지면 그 조각이 칸 가장자리에서 칼로 자른 듯 끊긴다(총지배인 지폐 벽, 1차 심사 2026-12-24).
//  실제 게임과 같은 순서로 공격·기술·피격·죽음을 네 방향에서 돌리며, 보이는 모든 꼭짓점이 칸 안에 있는지 본다.
//  칼자국(모델 extras 의 blade)도 함께 본다: 공용 코드는 깃(feathers)이나 불(hot)이 있는 보스에서만 칼자국을 갱신하므로,
//  둘 다 없는 모델은 미리보기에서만 보이고 게임에서는 한 번도 그려지지 않는다(상대 초인의 붉은 자국, 2026-12-24).
//  백색 손님은 1차 심사(8.29)에서 고치라 한 세 가지도 숫자로 본다: 흰 몸 둘레의 먹선이 가늘고 갈색인지, 걷고 덮칠 때 외투 뒷자락이 뒤로 길게 날리는지,
//  앞에서 움켜쥘 때 두 손이 영웅 머리의 양쪽으로 내려오는지.
'use strict';
const {stage}=require('../r1590/stage.cjs'),B=require('../r1591/kinds/e.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const MINE=['kangjaeheon','cultseal','rivalsuper','grandmanager','whiteguest'],ONLY=(process.env.ONLY||'').split(',').filter(Boolean),KIDS=ONLY.length?MINE.filter(k=>ONLY.includes(k)):MINE,dt=1/60,DIRS=[['오른쪽',90],['왼쪽',-90],['앞',0],['뒤',180]],EVERY=3;
/** 지금 장면에서 보이는 꼭짓점이 그림 칸 가운데에서 가장 멀리 간 정도(1 = 칸 가장자리). 접어 둔 조각(크기 0)과 보이지 않는 묶음은 뺀다 */
function far(S){const L=S.live(),T=S.T,m=L.mesh,g=m.geometry,P=g.attributes.position,U=g.attributes.uv1,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight,vis=[...L.A.vis],v=new T.Vector3(),q=new T.Vector3();L.scene.updateMatrixWorld(true);
 const small=m.skeleton.bones.map(b=>b.getWorldScale(q).x<L.scale*.05);let best=0,who='';
 for(let i=0;i<P.count;i++){if(!(vis[Math.floor(U.getX(i)*32+.5)]>.5))continue;let k=0;for(let j=1;j<4;j++)if(SW.getComponent(i,j)>SW.getComponent(i,k))k=j;const b=SI.getComponent(i,k);if(small[b])continue;
  v.fromBufferAttribute(P,i);m.applyBoneTransform(i,v);v.applyMatrix4(m.matrixWorld).project(L.cam);const d=Math.max(Math.abs(v.x),Math.abs(v.y));if(d>best){best=d;who=m.skeleton.bones[b].name;}}
 return [best,who];}
/** 뼈 끝이 엉덩이에서 화면 오른쪽(x)·위쪽(y)으로 떨어진 거리(m). tip 은 모델 extras 에 적힌 뼈 끝 */
function reachOf(S,name,tip){const L=S.live(),T=S.T,m=L.mesh;L.scene.updateMatrixWorld(true);const b=n=>m.skeleton.bones.find(q=>q.name===n),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3();L.cam.matrixWorld.extractBasis(X,Y,Z);const d=new T.Vector3(...tip).applyMatrix4(b(name).matrixWorld).sub(b('hips').getWorldPosition(new T.Vector3()));return [d.dot(X)/L.scale,d.dot(Y)/L.scale];}
(async()=>{for(const kid of KIDS){const k=B[kid],name=k.name.split(' ')[0],rows={},ink={},coat={},grab={};let edge=null,ring=null;
 /** 백색 손님: 외투 뒷자락 끝이 몸 뒤로 간 거리와, 앞에서 움켜쥐는 두 손끝의 자리 */
 const wear=(S,act,dn,sec)=>{if(kid!=='whiteguest')return;const L=S.live(),X=L.X,u=L.quad?.material.uniforms;if(u)ring=[u.uR.value,u.uInk.value.x,u.uInk.value.x-u.uInk.value.z];const c=X.chains[0].b.at(-1);   // 뼈대는 늘 오른쪽을 보고, 왼쪽은 다 그린 그림을 뒤집는다
  if((dn==='오른쪽'||dn==='왼쪽')&&(act==='walk'||act===k.melee[0]&&sec>.80&&sec<1.05)){const q=-reachOf(S,c,X.tails[c])[0];coat[act+' '+dn]=Math.max(coat[act+' '+dn]??-9,q);}
  if(dn==='앞'&&act===k.melee[0]&&sec>.77&&sec<.93)for(const h of ['handR','handL'])(grab[h]??=[]).push(reachOf(S,h,X.reach[h]));};
 /** 칼자국이 보인 화면 가운데 가장 진한 값 */
 const smear=(S,act)=>{const L=S.live();edge=!!L.X?.blade;const m=L.sm?.mesh;ink[act]=Math.max(ink[act]||0,m?.visible?Math.max(...m.geometry.attributes.aA.array):0);};
 for(const [dn,deg] of DIRS){const S=await stage({kid,room:{id:k.zones[0],layer:'STORY',enemies:[],samongR103:{}},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name:k.name});if(!await S.ready(e)){ok(false,name+': 모델을 못 읽음');continue;}
  const r=(45-deg)*Math.PI/180,see=(act,time,step)=>{let w=[0,'',0];for(let i=0,t=0;t<time;i++,t+=dt){step?.();S.draw(dt,e);smear(S,act+' '+dn);wear(S,act,dn,t);if(i%EVERY)continue;const f=far(S);if(f[0]>w[0])w=[+f[0].toFixed(3),f[1],+t.toFixed(2)];}rows[act+' '+dn]=w;},still=()=>{for(let i=0;i<150;i++){S.draw(dt,e);if(i>60)smear(S,'서 있음 '+dn);}};
  S.W.player.x=e.x+Math.cos(r)*3;S.W.player.y=e.y+Math.sin(r)*3;still();
  if(kid==='whiteguest'){e.moving=true;e.state='chase';for(let i=0;i<150;i++){e.x+=e.moveDX=Math.cos(r)*1.4*dt;e.y+=e.moveDY=Math.sin(r)*1.4*dt;S.W.player.x=e.x+Math.cos(r)*3;S.W.player.y=e.y+Math.sin(r)*3;S.draw(dt,e);if(i>40&&S.live().pose==='walk')wear(S,'walk',dn,0);}e.moving=false;e.state='idle';e.moveDX=e.moveDY=0;still();}
  for(const c of [0,1]){S.live().alt=c;const a={elapsed:0,angle:r,shape154:{windup:.8}};e.attack=a;see(k.melee[c],1.9,()=>{a.elapsed+=dt;if(a.elapsed>1.3)e.attack=null;});still();}
  e.r61Action={start:S.W.time,releaseAt:S.W.time+.95,endAt:S.W.time+1.7,angle:r};see('cast',2.,()=>{if(e.r61Action&&S.W.time>e.r61Action.endAt)e.r61Action=null;});still();
  e.hp=900;e.flash=.14;see('hit',.9,()=>{if(S.live().pose==='hit')e.flash=0;});still();
  e.hp=0;e.deadAt=S.W.time;see('death',2.35);}
 const bad=Object.entries(rows).filter(([,w])=>w[0]>1),top=Object.entries(rows).sort((a,b)=>b[1][0]-a[1][0])[0];
 ok(Object.keys(rows).length===20,name+': 다섯 동작을 네 방향에서 봄',Object.keys(rows).length);ok(!bad.length,name+': 어느 조각도 그림 칸 밖에서 잘리지 않음',bad.length?Object.fromEntries(bad):top);
 if(edge){const hit=Object.entries(ink).filter(([a])=>a.startsWith(k.melee[1]+' ')),calm=Object.entries(ink).filter(([a])=>/^(서 있음|death) /.test(a));ok(hit.length===4&&hit.every(([,v])=>v>.3),name+': 내려베는 칼자국이 게임에서 네 방향 모두 그려짐',Object.fromEntries(hit.map(([a,v])=>[a,+v.toFixed(2)])));ok(calm.length===8&&calm.every(([,v])=>v<.05),name+': 서 있을 때와 쓰러질 때는 칼자국이 없음',Math.max(...calm.map(q=>q[1])));}
 else ok(Object.values(ink).every(v=>v===0),name+': 칼이 없는 보스에는 칼자국이 없음');
 ok(Object.entries(rows).every(([,w])=>w[0]>.2),name+': 모든 장면에서 몸이 실제로 보임');
 if(kid==='whiteguest'){const f2=v=>+v.toFixed(2),mid=h=>grab[h]?.reduce((a,b)=>[a[0]+b[0]/grab[h].length,a[1]+b[1]/grab[h].length],[0,0])||[0,0],R=mid('handR'),L=mid('handL');
  ok(ring&&ring[0]<=2.35*.65&&ring[1]>.12&&ring[2]>.04,name+': 몸 둘레 먹선이 다른 보스의 0.65배보다 가늘고 갈색',ring?.map(f2));
  ok(Object.keys(coat).length===4&&Object.values(coat).every(v=>v>.45),name+': 걷고 덮칠 때 외투 뒷자락 끝이 엉덩이보다 0.45 m 넘게 뒤로 날림',Object.fromEntries(Object.entries(coat).map(([a,v])=>[a,f2(v)])));
  ok(R[0]*L[0]<0&&[R,L].every(q=>Math.abs(q[0])>.06&&Math.abs(q[0])<.42&&q[1]<-.05),name+': 앞에서 움켜쥘 때 두 손이 영웅 머리 양쪽으로 내려옴',{오른손:R.map(f2),왼손:L.map(f2)});}}
console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
