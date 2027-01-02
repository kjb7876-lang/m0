// R4167: 영웅이 뒤(화면 위쪽)나 앞에 있을 때, 치는 자세가 정말 영웅 쪽으로 가는지 잰다(Node, GPU 없음).
//  사용자 2026-12-31 05:22Z "보스랑 몹들 공격할때 … 사소한 부자연스러운 버그는 꼭개선해줘"
//  low   내려치기: 당김 끝에 치켜든 손이 닿을 때는 가슴 높이 아래로 내려와 있다(치켜든 채 멈추지 않는다)
//  far   앞으로 뻗기: 닿을 때 손이 옆으로만 뻗지 않고 화면 위쪽(영웅 쪽)으로 간다
//  in    모아 치기: 닿을 때 두 손이 양옆으로 벌어지지 않고 앞으로 모인다
//  drop  머리 위로 든 짐: 닿을 때 이미 내려와 있다
//  rise  채어 올리기: 당김 끝에 손이 가슴 아래, 닿을 때는 가슴 높이를 막 지나는 중(다 올린 뒤에 닿지 않는다)
//  front 앞모습에서 두 팔은 몸보다 앞에 그려진다(내려친 손이 몸 뒤로 사라지지 않는다)
//  node back-strike-cpu-check.cjs     DIR=폴더(이름표.glb 로 잰다)
'use strict';
const fs=require('node:fs'),path=require('node:path');const {modules,RT}=require('../r1590/stage.cjs'),{K}=require('./hands-cpu-check.cjs');
const RULE={goblinchief:{atk1B:{low:'R'},atk2B:{low:'R'}},kitchenOverseer:{atk1B:{low:'R'},atk2B:{low:'R'}},stabilizer:{atk1B:{low:'R'},atk2B:{low:'R'}},slothMan:{atk1B:{drop:.12}},syringewraith:{atk1B:{far:'R',up:.15,side:.12},atk2B:{far:'R',up:.14,side:.12}},fallencomrade:{atk2B:{far:'R',up:.03,side:.3}},beelzebub:{atk2B:{far:'L',up:.12,side:.3}}/* R4466: 치는 순간 옆 그림을 빌려 팬을 쥔 손이 왼손 뼈가 됨(한도는 그대로) */,leviathan:{atk1F:{in:.24},atk2F:{in:.24},atk1B:{in:.24},atk2B:{in:.24}},crackedEcho:{atk2B:{in:.15}},
 // R4168: 당김에서 치켜들고, 닿을 때는 내려와 있다. from 은 당김 끝의 가장 낮은 높이, near 는 치지 않는 손이 옆으로 뻗는 한도
 ...Object.fromEntries(['thornWarden','sealedCore','rooftopcustodian','controller','wrongwaywitness','mammonBoy','hotelChairman','deepsurgeon'].map(k=>[k,{}])),
 ...Object.fromEntries(['memcensor','execcore','nightAuditor'].map(k=>[k,{atk1B:{low:'R'},atk2B:{low:'R'}}])),
 ...Object.fromEntries(['spiritHanSiwoo','spiritBaekTaegang','spiritBaekJaein','spiritDogyeom','spiritDoctorPastor','spiritArin','spiritTaegyeong'].map(k=>[k,Object.fromEntries(['F','B'].flatMap(v=>[['atk1'+v,{low:'R',near:{L:v==='B'?.18:.27},...(v==='F'?{front:1}:{})}],['atk2'+v,{low:'RL'}]]))])),
 // R4169: to 는 닿을 때의 높이 한도(기본 .08). 옆으로 든 채 닿던 것은 가슴 아래(0)까지
 storyteller:{atk1B:{low:['hnR'],from:.1}},whiteguest:{atk1B:{low:'R'},atk2B:{low:'RL'}},mammonAdult:{atk1B:{low:'R'},atk2B:{low:'R'}},warmanager:{atk1B:{low:'R',from:.12},atk2B:{low:'R'}},gateframe:{atk2B:{low:'R'}},reversal:{atk1B:{low:'R',from:.17,to:0},atk2B:{low:'R',from:.17}},blueexecutor:{atk1B:{low:'R'}},nightmareking:{atk1B:{low:'R'}},cultseal:{atk1B:{low:'R'},atk2B:{low:'L',to:0}},gate04:{atk1B:{low:'R'}},
 spiritRyuChan:{atk1B:{low:'R',from:.12},atk2B:{low:'R'}},messenger:{atk1B:{rise:'wpn'}/* R4174: 채어 올리기로 바뀜 */,atk2B:{low:'wpn'}},cyborgChairman:{atk2B:{low:['t1','t2'],tips:[['t1','h1',-.26,-.66,-.11],['t2','h2',.22,-.65,-.11]]}}/* R4473: 낫다리의 무릎이 아니라 실제로 내려찍는 낫 끝을 잰다(기준은 다른 보스와 같은 .2·.08) */,kangjaeheon:{atk1B:{low:'R',to:0},atk2B:{low:'RL',to:0}}};
for(const [k,o] of Object.entries({thornWarden:['R','RL'],sealedCore:['R','RL'],rooftopcustodian:['RL'],controller:[0,'R']/* R4530: atk2 는 오른 낫만 머리 뒤로 끌어올려 그 낫으로 찍는다 */,wrongwaywitness:['L','RL'],mammonBoy:[0,'RL'],hotelChairman:['R','RL'],deepsurgeon:['R','R']}))o.forEach((q,i)=>{if(q)RULE[k][`atk${i+1}B`]={low:q,...(k==='wrongwaywitness'?{to:.02}:{}),...(k==='deepsurgeon'?{from:.1}:k==='controller'?{from:.17}:{})};});
RULE.hotelChairman={atk1B:{rise:'R'},atk2B:{low:'R'}};/* R4471: atk1 은 허리춤에 당겼던 손바닥을 곧게 내지르는 동작, atk2 는 한 손을 뒷짐 진 채 오른손으로만 내려치는 동작으로 바뀜 */
RULE.sealedCore.atk1B={low:'R',hit:'L'};/* R4555: 등에서 치켜든 오른쪽 집게가, 치는 순간 빌린 옆 그림에서는 왼손 뼈다(R4466 과 같은 일). 닿을 때는 그 집게를 잰다, 한도는 그대로 */
RULE.blueexecutor.atk1B={low:'R',hit:'L'};/* R4557: 신호봉을 두 손으로 내지른다. 닿을 때 앞장서는 손은 왼손이라 그 손을 잰다, 한도는 그대로 */
RULE.execcore.atk1B={rise:'R'};/* R4558: 가라앉혔던 망치를 아래에서 곧게 내지르는 동작으로 바뀜 */
RULE.nightmareking.atk1B={low:'L'};/* R4552: 치켜들어 먼저 할퀴는 손이 왼손으로 바뀜(한도는 그대로) */
RULE.wrongwaywitness.atk2B={low:'L',to:.02};/* R4553: 문짝을 왼손 하나로 들어 내려친다. 오른손은 허리 옆에 둔다 */
RULE.mammonBoy.atk1B={rise:'L'};/* R4467: 품에 감췄던 손이 튀어나오는 동작으로 바뀜(치켜들지 않는다) */
RULE.whiteguest={atk1B:{low:'RL'},atk2B:{low:'R',to:0}};/* R4569: atk1 은 두 팔을 벌렸다가 손뼉을 치는 동작, atk2 는 왼손으로 권하며 오른손만 내리치는 동작으로 바뀜(한도는 그대로) */
RULE.kangjaeheon={atk1B:{rise:'R'},atk2B:{low:'R',to:0}};/* R4566: atk1 은 가슴에 움켰던 두 손을 내지르는 동작, atk2 는 왼손으로 끌어당기며 오른손만 내리누르는 동작으로 바뀜(한도는 그대로) */
RULE.cultseal={atk1B:{rise:'R'},atk2B:{low:'R',to:0}};/* R4567: atk1 은 배에 감아 넣었던 주먹을 곧게 풀어 내지르는 동작, atk2 는 사슬로 겨누고 천 주먹만 내리치는 동작으로 바뀜(한도는 그대로) */
(async()=>{const {T,GLTFLoader,MeshoptDecoder}=await modules();let n=0,bad=0;const ok=(v,t,x)=>{n++;if(!v){bad++;console.log('✗',t,x);}};
for(const [id,R] of Object.entries(RULE)){const p=process.env.DIR&&path.join(process.env.DIR,id+'.glb'),b=fs.readFileSync(p&&fs.existsSync(p)?p:path.join(RT,K[id].glb)),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const B={},M=[];let X=null;g.scene.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isSkinnedMesh)M.push(o);if(o.userData?.clips)X=o.userData;});const mx=new T.AnimationMixer(g.scene);let H=0;
 for(const [c,r] of Object.entries(R)){const m=X.clips[c];mx.stopAllAction();mx.clipAction(g.animations.find(a=>a.name===c)).play();
  const at=t=>{mx.setTime(t);g.scene.updateMatrixWorld(true);const w=q=>new T.Vector3().setFromMatrixPosition(B[q].matrixWorld),k=w('chest');if(!H)H=Math.max(.5,(B.head?w('head').y:k.y+.4)+1);const z=q=>B[q]&&w(q).sub(k).divideScalar(H);return {R:z('handR'),L:z('handL'),wpn:z('wpn'),h1:z('h1'),h2:z('h2'),hnR:z('hnR'),hnL:z('hnL'),...Object.fromEntries((R[c].tips||[]).map(([n,b,...p])=>[n,new T.Vector3(...p).applyMatrix4(B[b].matrixWorld).sub(k).divideScalar(H)]))};};
  /** 지금 보이는 그림의 꼭대기 높이 */
  const top=t=>{at(t);const vis=m.vis.filter(v=>v[0]<=t+1e-6).pop()[1],v=new T.Vector3();let y=-9;for(const q of M){const U=q.geometry.attributes.uv1,P=q.geometry.attributes.position;for(let i=0;i<P.count;i+=3){if(U&&!vis.includes(Math.round(U.getX(i)*32)))continue;q.getVertexPosition(i,v).applyMatrix4(q.matrixWorld);y=Math.max(y,v.y);}}return y;};
  const h=at(m.hit),s=at(m.snap-.01),t=`${K[id].name} ${c}`,f=v=>+v.toFixed(2);
  for(const q of Array.isArray(r.low)?r.low:r.low==='wpn'?['wpn']:r.low||''){ok(s[q].y>(r.from??.2),`${t}: 당김 끝에 치켜들지 않음(${q})`,f(s[q].y));{const z=r.hit||q;ok(h[z].y<(r.to??.08),`${t}: 닿을 때 치켜든 채 멈춤(${z})`,f(h[z].y));}}
  for(const [q,v] of Object.entries(r.near||{}))ok(Math.abs(h[q].x)<=v,`${t}: 치지 않는 손이 옆으로 뻗음(${q})`,f(h[q].x));
  if(r.far){ok(h[r.far].y>=r.up,t+': 닿을 때 영웅 쪽(위)으로 가지 않음',f(h[r.far].y));ok(Math.abs(h[r.far].x)<=r.side,t+': 닿을 때 옆으로만 뻗음',f(h[r.far].x));}
  if(r.in)ok(Math.abs(h.R.x-h.L.x)<=r.in,t+': 닿을 때 두 팔을 벌림',f(Math.abs(h.R.x-h.L.x)));
  if(r.front){const vis=m.vis.filter(v=>v[0]<=m.hit+1e-6).pop()[1],v=new T.Vector3();let arm=9,body=-9;for(const q of M){const {uv1:U,position:P,skinIndex:J,skinWeight:W}=q.geometry.attributes;for(let i=0;i<P.count;i++){if(!vis.includes(Math.round(U.getX(i)*32)))continue;let j=0;for(let e=1;e<4;e++)if(W.getComponent(i,e)>W.getComponent(i,j))j=e;v.fromBufferAttribute(P,i);if(/^(arm|fore|hand)[RL]$/.test(q.skeleton.bones[J.getComponent(i,j)].name))arm=Math.min(arm,v.z);else body=Math.max(body,v.z);}}ok(arm>=body,t+': 팔이 몸 뒤에 그려짐',[arm,body]);}
  if(r.rise){const q=r.rise;ok(s[q].y<0,`${t}: 당김 끝에 늘어뜨리지 않음(${q})`,f(s[q].y));ok(h[q].y>s[q].y+.05&&h[q].y<.08,`${t}: 닿을 때 이미 다 올라감(${q})`,f(h[q].y));}
  if(r.drop){let y=-9;for(let q=m.snap-.05;q<m.hit;q+=.03)y=Math.max(y,top(q));ok(top(m.hit)<y*(1-r.drop),t+': 닿을 때 아직 머리 위에 있음',f(top(m.hit)/y));}}}
console.log(`R4167 앞뒤로 치기: ${n-bad}/${n}`+(bad?' 실패 '+bad:' 모두 통과'));process.exit(bad?1:0);})();
