'use strict';
// R2360: 큰 기술 뒤 멈춘 1.2초(e.r2360Open) 동안 새 3D 보스도 지친 몸을 한다. 같은 보스를 켬·끔 두 무대에서 같은 시각에 그려 뼈 자리를 견준다.
//  node r2360-pose3d-check.cjs [--all]  (--all: 표의 모든 보스. 없으면 몸 종류를 고루 고른 몇)
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{stage,ROOT,ART,KINDS}=require('../r1590/stage.cjs');
let passed=0,failed=0;const check=(m,ok,d)=>{console.log((ok?'PASS ':'FAIL ')+m+(ok?'':' '+JSON.stringify(d)));ok?passed++:failed++;};
const dt=1/60,ON={'storyworld.r1396.mob3d':'on'},CAM=Math.PI/4;
const table=()=>{const W={window:{}};vm.createContext(W);for(const f of KINDS)vm.runInContext(fs.readFileSync(f,'utf8'),W);return Object.assign({},...W.window.__STORYWORLD_BOSS3D_KINDS__);};
const T9=table(),PICK=['smilingmask','stabilizer','messenger','cmdwire','persona','blackpillar','cultseal','stageDirector','corecarrier'].filter(k=>T9[k]);
/** 보스 하나를 세우고 숨이 자리 잡을 때까지 서 있게 한다. 영웅은 (hx,hy)만큼 옆 */
async function stand(k,hx,hy,storage=ON){const row={...T9[k],name:'시험 보스',zone:'zz1',size:/./};delete row.room;delete row.who;
 const S=await stage({kid:k,room:{id:'zz1',layer:'STORY',enemies:[]},storage,kinds:[{[k]:row}]}),e=S.boss({name:'시험 보스'});S.W.player.x=hx;S.W.player.y=hy;
 for(let i=0;i<80&&S.live()?.state!=='ready';i++){S.draw(dt,e,{path:ART});await new Promise(r=>setImmediate(r));}for(let i=0;i<60;i++)S.draw(dt,e,{path:ART});return {S,e,ok:S.live()?.state==='ready'};}
const HEAD=S=>['head','neck','chest2','chest','spine','hips'].find(n=>S.live().A.bones[n]);
/** 두 무대의 머리 자리 차이: 앞으로(보는 쪽) f, 아래로 d. 몸 크기로 나눈 값 */
function gap(a,b){const n=HEAD(a.S),p=a.S.bone(n).sub(b.S.bone(n)),L=b.S.live(),y=L.card?null:L.yaw,f=L.card?p.x*Math.cos(CAM)-p.z*Math.sin(CAM):p.x*Math.sin(y)+p.z*Math.cos(y);return {f:f/L.scale,d:-p.y/L.scale};}
let bodies=0,objects=0;const run=(q,n,f)=>{let m=null;for(let i=0;i<n;i++){for(const x of q)x.S.draw(dt,x.e,{path:ART});if(f)m=f(i,m);}return m;};
(async()=>{
 const list=process.argv.includes('--all')?Object.keys(T9):PICK;check('고른 보스가 표에 있음',list.length>=5,list);
 for(const k of list){const a=await stand(k,2,-2),b=await stand(k,2,-2);if(!a.ok||!b.ok){check(k+' 준비',false);continue;}
  // 허리와 고개가 없거나 무릎 꿇을 몸이 아닌 보스(기계·기둥·문장)는 굽히지 않고 가라앉기만 한다
  const B=a.S.live().A.bones,size=x=>x.S.live().g.scale.x/x.S.live().scale;if(!((B.spine||B.chest||B.chest2)&&B.head&&a.S.W.BOSS_SYN_R1841.kneelAt(k)>0)){objects++;a.e.r2360Open=a.S.W.time+1.2;let lo=1;run([a,b],66,()=>{lo=Math.min(lo,size(a)/size(b));});const end=size(a)/size(b);run([a,b],30);check(k+': 숙일 몸이 아니면 2~5% 가라앉았다가 제자리로',lo<.98&&lo>.95&&end>lo&&Math.abs(size(a)/size(b)-1)<.002&&!a.S.live().A.extra&&a.S.finite(),{lo,end});continue;}bodies++;
  const same=gap(a,b);a.e.r2360Open=a.S.W.time+1.2;a.e.rest=b.e.rest=1.2;let mid=null,step=0,last=0;
  run([a,b],66,i=>{const g=gap(a,b);step=Math.max(step,Math.abs(g.d-last));last=g.d;if(i===42)mid=g;});const end=gap(a,b);run([a,b],30);const off=gap(a,b);
  check(k+': 멈춘 동안 앞으로 숙이고 머리가 내려감(뒤로 젖혀 선 몸은 머리가 앞으로 나옴)',Math.abs(same.d)<1e-6&&mid.f>.03&&(mid.d>.008||mid.f>.06&&mid.d>-.005),{same,mid});
  check(k+': 튀지 않고, 끝나기 전에 몸을 세워 제자리로',step<.03&&Math.hypot(end.d,end.f)<Math.hypot(mid.d,mid.f)*.6&&Math.abs(off.d)<.004&&Math.abs(off.f)<.006&&a.S.finite(),{step,mid,end,off});}
 check('숙이는 몸과 가라앉는 몸을 둘 다 봄',bodies>=4&&objects>=1,{bodies,objects});
 {const k=PICK[1],pair=async()=>[await stand(k,2,-2),await stand(k,2,-2)];
  {const [a,b]=await pair();a.e.r2360Open=a.S.W.time+1.2;for(const x of [a,b])x.e.moving=true,x.e.state='move';run([a,b],40,()=>{for(const x of [a,b])x.e.x+=.02;});const g=gap(a,b);check('걷는 동안에는 숙이지 않음',Math.abs(g.d)<.004&&Math.abs(g.f)<.006,g);}
  {const [a,b]=await pair();a.e.r2360Open=a.S.W.time+1.2;run([a,b],20);for(const x of [a,b])x.e.rangedWindup=.8;let g;run([a,b],40,()=>{for(const x of [a,b])x.e.rangedWindup-=dt;g=gap(a,b);});check('공격을 시작하면 섞이는 시간 뒤 공격 자세만 남음',Math.abs(g.d)<.004&&Math.abs(g.f)<.006,g);}
  {const [a,b]=await pair();for(const x of [a,b])x.e.r1640Open=x.S.W.time+3;a.e.r2360Open=a.S.W.time+1.2;run([a,b],40);const g=gap(a,b);check('기믹 빈틈에는 그쪽 자세가 이김',Math.abs(g.d)<.004&&Math.abs(g.f)<.006,g);}
  // 실제 싸움에서는 시전 동작의 되돌림(터진 뒤 약 1.2초)이 멈춤을 거의 다 덮었다(브라우저 기록 10번 가운데 3번)
  {const [a,b]=await pair(),W=1.08,seen={a:[],b:[]};for(const x of [a,b])x.e.r61Action={start:x.S.W.time,releaseAt:x.S.W.time+W,endAt:x.S.W.time+W+.2,angle:-Math.PI/4};
   run([a,b],Math.round((W+.1)/dt),i=>{if(i===40)a.e.r2360Open=a.S.W.time+1.7;seen.a.push(a.S.live().pose);seen.b.push(b.S.live().pose);});check('터지기 전과 터지는 순간은 자르지 않음',seen.a.every((p,i)=>p===seen.b[i])&&seen.a.at(-1)==='cast',seen.a.at(-1));
   for(const x of [a,b])x.e.r61Action=null;a.e.r2360Open=a.S.W.time+1.2;let at=null,m=0;run([a,b],55,i=>{if(at===null&&a.S.live().pose==='idle')at=i*dt;m=Math.max(m,a.S.live().A.extra?.head||0);});check('시전이 터진 뒤 멈추면 .4초 안에 되돌림을 접고 지친 자세로',at!==null&&at<.4&&m>12&&b.S.live().pose==='cast',{at,m,off:b.S.live().pose});}
  for(const v of [undefined,NaN,Infinity,0,-5]){const [a,b]=await pair();a.e.r2360Open=v;run([a,b],20);const g=gap(a,b);check('이상한 값('+v+')이면 그대로',Math.abs(g.d)<1e-6&&Math.abs(g.f)<1e-6&&a.S.finite(),g);}
  {const [a,b]=await pair();a.e.r2360Open=a.S.W.time+1.2;run([a,b],20);for(const x of [a,b]){x.e.hp=0;}run([a,b],60);const g=gap(a,b);check('쓰러질 때는 쓰러짐만',Math.abs(g.d)<.004&&a.S.finite(),g);}
 }
 console.log(JSON.stringify({passed,failed}));process.exit(failed?1:0);})().catch(e=>{console.error(e);process.exit(1);});
