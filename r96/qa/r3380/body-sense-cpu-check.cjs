// R3380: 7대죄 보스의 몸이 인형이 아니라 사람처럼 움직이는지 잰다(Node, GPU 없음). 사용자 2026-12-28 11:45Z "특히 질투보스 너무 인형처럼 움직이던데 … 뭔가 뼈대나 중심점이 잘못된거아니야?"
//  모델 속 뼈와 동작을 그대로 틀어 재며, 그림은 보지 않는다.
//  ① 중심점: 골반이 고관절 가까이, 목이 키의 .76~.90 높이(가슴 한가운데서 꺾이지 않음)
//  ② 몸통: 걸을 때 골반과 가슴이 서로 반대로 돌고, 두 근접 공격에서 가슴이 크게 돈다(0도 = 판자)
//  ③ 힘의 차례: 공격에서 골반, 가슴, 손 순서로 가장 빨라진다(모두 같은 순간이면 인형)
//  ④ 발: 디딘 발이 땅을 따라가고(미끄러짐), 앞에서 보면 골반이 디딘 발 쪽으로 옮겨 간다
//  ⑤ 숨: 서 있을 때 가슴과 골반이 멈춰 있지 않고, 되풀이하는 이음매와 공격의 처음과 끝이 튀지 않는다
//  node body-sense-cpu-check.cjs     ONLY=이름표     PROBE=1 이면 값만 본다     GLB=파일 이면 그 모델로 잰다
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const {modules,RT,ROOT}=require('../r1590/stage.cjs');
/** 이 라운드에서 다시 지은 보스. tip = 손과 함께 치는 것, end = 그 공격에서 손 대신 치는 것(나태의 첫 공격은 등의 더미를 어깨 너머로 메친다), float = 다리 없이 떠다녀 발과 고관절은 재지 않음(제72문) */
const BODY={leviathan:{tip:['snk3']},slothMan:{tip:['bag'],end:{atk1S:['loadT']}},mammonAdult:{},mammonBoy:{},wrathEar:{},seoyun:{},beelzebub:{tip:['pan']},gate72:{float:true}};
const W0={};W0.window=W0;for(const p of 'abcde')vm.runInNewContext(fs.readFileSync(path.join(ROOT,`r96/client-source/boss3d-kinds-${p}.js`),'utf8'),W0);const K=Object.assign({},...W0.__STORYWORLD_BOSS3D_KINDS__);
const deg=180/Math.PI,ptp=a=>Math.max(...a)-Math.min(...a),avg=a=>a.reduce((x,y)=>x+y,0)/a.length,r2=v=>+v.toFixed(3);
const corr=(a,b)=>{const x=avg(a),y=avg(b);let p=0,q=0,s=0;a.forEach((v,i)=>{p+=(v-x)*(b[i]-y);q+=(v-x)**2;s+=(b[i]-y)**2;});return p/Math.sqrt(q*s||1);};
async function rig(file){const {T,GLTFLoader,MeshoptDecoder}=await modules(),b=fs.readFileSync(file),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const B={};let X=null;g.scene.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.userData?.clips)X=o.userData;});const mx=new T.AnimationMixer(g.scene);let now='';
 const at=(c,t)=>{if(now!==c){mx.stopAllAction();const cl=g.animations.find(a=>a.name===c);if(!cl)throw Error('동작 없음 '+c);mx.clipAction(cl).play();now=c;}mx.setTime(t);g.scene.updateMatrixWorld(true);};
 const pos=n=>new T.Vector3().setFromMatrixPosition(B[n].matrixWorld),quat=n=>B[n].getWorldQuaternion(new T.Quaternion());
 /** 세로축을 도는 각(비틀림) */const yaw=n=>{const x=new T.Vector3(1,0,0).applyQuaternion(quat(n));return Math.atan2(-x.z,x.x)*deg;};
 const long=c=>g.animations.find(a=>a.name===c).duration,head=()=>new T.Vector3().fromArray(X.reach?.head||[0,.25,0]).applyMatrix4(B.head.matrixWorld);
 return {B,X,at,pos,quat,yaw,long,head};}
function measure(R,{tip=[],end={},float=false}={}){const o={},{B,X,at,pos,quat,yaw,long,head}=R,times=(c,n)=>Array.from({length:n},(_,i)=>i*long(c)/n);
 const run=(c,n,f)=>times(c,n).map(t=>{at(c,t);return f(t);});
 at('idleF',0);const foot=float?0:Math.min(pos('ftR').y,pos('ftL').y)-.06,H=head().y-foot,h=n=>(pos(n).y-foot)/H;
 o.H=H;o.neck=h('neck');o.pelvis=float?0:h('hips')-(h('thR')+h('thL'))/2;
 const hy=run('walkS',36,()=>yaw('hips')),cy=run('walkS',36,()=>yaw('chest'));o.walkHips=ptp(hy);o.walkChest=ptp(cy);o.walkCounter=corr(hy,cy);
 for(const a of ['atk1S','atk2S','atk1F','atk2F']){o['twist_'+a]=ptp(run(a,60,()=>yaw('chest')));
  /* 골반, 가슴은 도는 빠르기, 손은 골반에 견준 빠르기가 가장 큰 때. 그림을 갈아 끼우는 한 칸은 뼈가 새 그림의 자리로 옮겨 가는 것이라 빼고 잰다 */const swap=X.clips[a].vis.slice(1).map(v=>v[0]);const hit=X.clips[a].hit,dt=1/120,at0=[],q=['hips','chest'],hand=(end[a]||['handR','handL',...tip]).filter(n=>B[n]);
  for(let t=hit-.36;t<hit+.10;t+=dt){at(a,t);at0.push({t,q:q.map(quat),p:hand.map(n=>pos(n).sub(pos('hips')))});}
  const top=f=>{let m=0,k=0;for(let i=1;i<at0.length;i++){if(swap.some(s=>at0[i].t>s-.035&&at0[i-1].t<s+.035))continue;const v=f(at0[i],at0[i-1]);if(v>m){m=v;k=at0[i].t;}}return k;};
  o['order_'+a]=[top((x,y)=>x.q[0].angleTo(y.q[0])),top((x,y)=>x.q[1].angleTo(y.q[1])),top((x,y)=>Math.max(...x.p.map((v,i)=>v.distanceTo(y.p[i]))))].map(t=>Math.round((t-hit)*1000));}
 if(!float){const n=60,sp=X.clips.walkS.speed,dt=long('walkS')/n,F=run('walkS',n,()=>[pos('ftR'),pos('ftL')]),sl=[];for(const s of [0,1]){const lo=Math.min(...F.map(f=>f[s].y));for(let i=0;i<n;i++){const a=F[(i+n-1)%n][s],b=F[(i+1)%n][s];if(F[i][s].y<lo+.02)sl.push(Math.abs((b.x-a.x)/(2*dt)+sp)/sp);}}o.slide=avg(sl);}
 if(!float){const n=36,W=run('walkF',n,()=>({x:pos('hips').x,r:pos('ftR'),l:pos('ftL')})),lr=Math.min(...W.map(w=>w.r.y)),ll=Math.min(...W.map(w=>w.l.y)),R=W.filter(w=>w.l.y-ll>.04),L=W.filter(w=>w.r.y-lr>.04),gap=avg(W.map(w=>w.r.x))-avg(W.map(w=>w.l.x));o.shift=R.length&&L.length?(avg(R.map(w=>w.x))-avg(L.map(w=>w.x)))/gap:0;}
 {const c=run('idleS',48,()=>quat('chest')),p=run('idleS',48,()=>pos('hips'));o.breath=Math.max(...c.map(q=>q.angleTo(c[0])))*deg;o.sway=Math.max(...p.map(v=>v.distanceTo(p[0])));}
 {const N=['hips','chest','head','handR','handL','ftR','ftL'].filter(n=>B[n]);let w=0,k='';const cmp=(a,ta,b,tb)=>{at(a,ta);const p=N.map(pos);at(b,tb);N.forEach((n,i)=>{const d=p[i].distanceTo(pos(n));if(d>w){w=d;k=a+' '+n;}});};
  for(const v of 'SFB'){for(const c of ['idle','walk'])cmp(c+v,0,c+v,long(c+v)-1e-4);for(const c of ['atk1','atk2','cast'])for(const t of [0,long(c+v)-1e-4])cmp(c+v,t,'idle'+v,0);}o.seam=w;o.seamAt=k;}
 return o;}
(async()=>{let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+' '+JSON.stringify(x));};
 for(const id of process.env.ONLY?process.env.ONLY.split(','):Object.keys(BODY)){const o=measure(await rig(process.env.GLB||path.join(RT,K[id].glb)),BODY[id]);
  if(process.env.PROBE){console.log(id,JSON.stringify(o,(k,v)=>typeof v==='number'?r2(v):v));continue;}
  ok(o.neck>.76&&o.neck<.90,id+' ① 목이 키의 .76~.90 높이에서 꺾임',r2(o.neck));const fl=BODY[id].float;if(!fl)ok(Math.abs(o.pelvis)<.045,id+' ① 골반 중심이 고관절 가까이(키의 .045 안)',r2(o.pelvis));
  ok(o.walkHips>6&&o.walkChest>4&&o.walkCounter<-.3,id+' ② 걸을 때 골반과 가슴이 서로 반대로 돎',[r2(o.walkHips),r2(o.walkChest),r2(o.walkCounter)]);
  for(const a of ['atk1S','atk2S','atk1F','atk2F']){ok(o['twist_'+a]>18,`${id} ② ${a} 가슴이 18도 넘게 돎`,r2(o['twist_'+a]));const q=o['order_'+a];ok(q[0]<q[1]&&q[1]<q[2]&&q[2]-q[0]>=30,`${id} ③ ${a} 골반, 가슴, 손 차례로 빨라짐(닿는 순간에서 ms)`,q);}
  if(!fl){ok(o.slide<.12,id+' ④ 디딘 발이 걷는 빠르기의 12% 안에서만 미끄러짐',r2(o.slide));ok(o.shift>.12,id+' ④ 앞에서 볼 때 골반이 디딘 발 쪽으로 옮겨 감(두 발 사이의 .12 넘게)',r2(o.shift));}
  ok(o.breath>1.5&&o.sway>.008,id+' ⑤ 서 있을 때 가슴과 골반이 살아 움직임',[r2(o.breath),r2(o.sway)]);ok(o.seam<.02,id+' ⑤ 이음매가 튀지 않음(2 cm 안)',[r2(o.seam),o.seamAt]);}
 console.log(JSON.stringify({검사:n,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
