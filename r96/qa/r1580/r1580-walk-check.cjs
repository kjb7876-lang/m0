// R1580 새 몸이 기존 걷기(R1310)와 맞물리는지 — 실제 GLB·실제 덧씌우기를 게임 순서로 돌려 장화 꼭짓점으로 잰다(Node, GPU 없음).
//  생긴 일: R1310 은 걷기 클립을 받을 때 장화 꼭짓점을 자기가 만든 발목 뼈(Sole_*)로 옮겨 묶는다. 새 몸에는 같은 이름의 뼈가 이미 있어
//  움직이는 뼈와 꼭짓점이 묶인 뼈가 갈렸다 → 발목이 안 굽고 빠르게 달릴 때 발이 예전 몸보다 더 미끄러졌다.
const path=require('path'),fs=require('fs'),{stage,skate,SRC,FILES}=require('./stage.cjs');
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const OLD=path.join(__dirname,'../../runtime-text/assets/r1302/hwando-3d.glb'),dt=1/60,mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
async function run(opt,speed){const S=await stage(opt);for(let i=0;i<40;i++)S.step(dt,{});const F=[],K=[];
 for(let i=0;i<160;i++)S.step(dt,{move:[speed,0]},s=>{if(i<40)return;F.push(s.soles());K.push(['L','R'].map(k=>{const f=s.bone('Sole_'+k),q=f.quaternion;return 2*Math.acos(Math.min(1,Math.abs(q.w)))*180/Math.PI;}));});
 const r=skate(F,dt);return {S,r,slide:(r.L.mean+r.R.mean)/2,short:[...r.L.runs,...r.R.runs].filter(x=>x===1).length,bend:Math.max(...K.map(k=>k[0]))-Math.min(...K.map(k=>k[0]))};}
(async()=>{
 const A=await run({},6.47),B=await run({},8.74),oa=await run({glb:OLD},6.47),ob=await run({glb:OLD},8.74);
 const err=[A,B,oa,ob].flatMap(x=>['__STORYWORLD_HERO_WALK3D_R1310__','__STORYWORLD_HERO_STANCE_R1320__','__STORYWORLD_SWORD_COMBO_R1347__','__STORYWORLD_HWANDO_BODY_R1580__'].map(k=>x.S.W[k].inspect().errors));ok(err.every(e=>e===0),'덧씌우기 오류 없음',err.reduce((a,b)=>a+b,0));
 const g=A.S.mesh.geometry.attributes;ok(same(g.skinWeight.array,A.S.baked.W)&&same(g.skinIndex.array,A.S.baked.I),'구운 천·장화 무게가 그대로 남음');
 // 이름으로 찾은 발목 뼈(걷기가 움직이는 뼈)에 장화 밑창이 실제로 묶여 있다
 for(const k of 'LR'){const sk=A.S.mesh.skeleton,i=sk.bones.indexOf(A.S.bone('Sole_'+k));let on=0;for(const v of A.S.sole[k]){let w=0;for(let e=0;e<4;e++)if(g.skinIndex.getComponent(v,e)===i)w+=g.skinWeight.getComponent(v,e);if(w>.9)on++;}ok(on/A.S.sole[k].length>.95,'걷기가 움직이는 발목에 장화가 묶임 '+k,+(on/A.S.sole[k].length).toFixed(3));}
 ok(A.bend>=15,'달리는 동안 발목이 굽고 펴짐(도)',+A.bend.toFixed(1));
 // 서 있을 때 밑창이 바닥에 평평(발목 기준 방향을 바꿔도 모양이 안 변함)
 {const S=await stage({});let Y=null;for(let i=0;i<30;i++)S.step(dt,{},s=>{Y=s.soles();});const hi=[...Y.L,...Y.R].map(p=>p[1]);ok(Math.min(...hi)>-.02&&Math.max(...hi)<.09,'서 있을 때 밑창이 바닥에',[+Math.min(...hi).toFixed(3),+Math.max(...hi).toFixed(3)]);}
 ok(A.slide<=oa.slide*1.35,'보통 속도: 디딘 발 미끄러짐이 예전 몸 수준',[+A.slide.toFixed(2),+oa.slide.toFixed(2)]);
 ok(B.slide<=ob.slide*1.5,'777 속도: 디딘 발 미끄러짐이 예전 몸 수준',[+B.slide.toFixed(2),+ob.slide.toFixed(2)]);
 // 예전 몸은 이 고침이 손대지 않는다(R1310 이 하던 대로)
 {const S=oa.S,q=S.mesh.geometry.attributes;ok(!same(q.skinWeight.array,S.baked.W),'예전 몸은 R1310 이 하던 대로 묶음');ok(S.W.__STORYWORLD_HWANDO_BODY_R1580__.inspect().kept===0,'예전 몸에는 끼어들지 않음');}
 // 같은 클립을 다시 걸어도 한 번만, 다른 이름 모델은 그대로
 {const S=A.S,b=S.W.__STORYWORLD_HWANDO_BODY_R1580__,c0=b.inspect().kept;ok(c0===1,'새 몸은 한 번 지킴',c0);const T=S.T,m=new T.AnimationMixer(S.model),clip=new T.AnimationClip('Walk',1,[]);m.clipAction(clip);ok(b.inspect().kept===1,'두 번 걸어도 한 번만');
  const o=new T.Group();o.name='r1305-ego-3d-model';new T.AnimationMixer(o).clipAction(new T.AnimationClip('Walk',1,[]));new T.AnimationMixer(new T.Group()).clipAction(new T.AnimationClip('Idle',1,[]));ok(b.inspect().kept===1&&b.inspect().errors===0,'다른 모델·빈 모델은 그대로');}
 // 끄면(예전 몸 켬) 섞기 함수를 감싸지 않는다
 {const S=await stage({storage:{'storyworld.r1580.body':'off'},glb:OLD});ok(!S.T.AnimationMixer.prototype.__r1580,'끄면 걷기 연결도 안 함');}
 ok(String(fs.readFileSync(path.join(__dirname,'../../../.github/workflows/pages.yml'))).includes('qa/r1580/r1580-walk-check.cjs'),'배포 검사 목록에 있음');
 console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
