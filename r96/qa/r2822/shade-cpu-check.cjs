// R2822 이미 있는 몹 모델에도 굴곡 그늘: 점마다 한 바이트의 그늘을 모은 파일(assets/r2822/mob-shade.bin)이 모델과 꼭 맞고, 게임이 맞는 것에만 입히는지.
const fs=require('fs'),path=require('path'),assert=require('assert'),RT=path.join(__dirname,'../../runtime-text/');
let n=0;const ok=(v,t)=>{assert(v,t);n++;};
(async()=>{const src=fs.readFileSync(process.env.SRC||RT+'mob-3d-hf-r1410.js','utf8'),B=fs.readFileSync(RT+'assets/r2822/mob-shade.bin'),h=B.readUInt32LE(0),ix=JSON.parse(B.subarray(4,4+h)),D=B.subarray(4+h),rows=[...src.matchAll(/^ ([A-Za-z0-9_]+):\{glb:'(assets\/mob3d\/[^']+)',name:'([^']+)'/gm)];
 const by=new Map(rows.map(r=>[r[2],r[3]]));let end=0;ok(Object.keys(ix).length>=100,'백 종 넘게 담음 '+Object.keys(ix).length);
 for(const [f,[o,c,g]] of Object.entries(ix)){ok(by.has(f),f+' 표에 있는 모델');ok(!['얼굴 없는 학생','쓰러진 수호병','눈가린 신도','거미줄에 묶인 수호병'].includes(by.get(f)),f+' 그대로 두기로 한 몹이 아님');
  const G=fs.readFileSync(RT+f),k=G.readUInt32LE(12),j=JSON.parse(G.subarray(20,20+k)),p=j.meshes[0].primitives[0];ok(j.meshes.length===1&&j.meshes[0].primitives.length===1&&p.attributes.COLOR_0==null,f+' 한 덩이, 점 빛깔 없음');
  ok(j.accessors[p.attributes.POSITION].count===c,f+' 점 수가 맞음');ok(o===end&&o+c<=D.length,f+' 자리가 이어짐');end=o+c;ok(g>=1&&g<=1.32,f+' 밝기 되돌림 '+g);
  const v=[...D.subarray(o,o+c)].sort((a,b)=>a-b),q=u=>v[Math.floor((c-1)*u)]/255;ok(q(.05)>.03&&q(.05)<.62,f+' 깊은 데 '+q(.05).toFixed(2));ok(q(.98)>.7,f+' 드러난 데 '+q(.98).toFixed(2));}
 ok(end===D.length,'남는 바이트 없음');
 const a=src.indexOf('/*r2822:begin*/'),b=src.indexOf('/*r2822:end*/');assert(a>0&&b>a,'그늘 입히는 코드가 없음');
 const make=(fetch,off)=>new Function('fetch','T','localStorage','stats',src.slice(a,b)+'\nreturn shadeModel;')(fetch,{BufferAttribute:class{constructor(a,s,q){Object.assign(this,{array:a,itemSize:s,normalized:q});}}},{getItem:k=>off&&k==='storyworld.r2822.shade'?'off':null},{});
 const buf=B.buffer.slice(B.byteOffset,B.byteOffset+B.length),get=async()=>({ok:true,arrayBuffer:async()=>buf}),[f0,[o0,c0,g0]]=Object.entries(ix)[3];
 const scene=c=>{const m={isMesh:true,geometry:{attributes:{position:{count:c}},setAttribute(k,v){this.attributes[k]=v;}},material:{name:'paint',userData:{},clone(){return{...this,userData:{...this.userData}};}}};return{m,traverse(f){f(m);}};};
 let s=scene(c0),was=s.m.material;await make(get)(s,f0);ok(s.m.geometry.attributes.color?.array.length===c0*3&&s.m.geometry.attributes.color.normalized,'맞는 모델에 그늘을 입힘');ok([0,1,2,c0-1].every(i=>s.m.geometry.attributes.color.array[i*3+1]===D[o0+i]),'점 차례가 그대로');
 ok(s.m.material!==was&&s.m.material.vertexColors===true&&s.m.material.name==='paint-ao'&&s.m.material.userData.r2822Gain===g0&&!was.vertexColors,'재질은 따로 떠서 표시를 붙임');
 for(const [t,sc,f,g,off] of [['점 수가 다르면 그대로',scene(c0+1),f0,get],['담기지 않은 모델은 그대로',scene(c0),'assets/mob3d/none.glb',get],['끄면 그대로',scene(c0),f0,get,true],['파일을 못 받아도 모델은 그대로 나옴',scene(c0),f0,async()=>({ok:false,status:404})],['받다가 끊겨도 그대로',scene(c0),f0,async()=>{throw Error('x');}]]){await make(g,off)(sc,f);ok(!sc.m.geometry.attributes.color&&sc.m.material.name==='paint',t);}
 let hits=0;const one=make(async()=>{hits++;return get();});await Promise.all([one(scene(c0),f0),one(scene(c0),f0)]);ok(hits===1,'파일은 한 번만 받음');
 // 응답이 멈춘 연결: 첫 몹은 3초 안에 그늘 없이 나오고, 그다음 몹은 더 기다리지 않고, 뒤늦게 받으면 그 뒤 몹부터 입힘
 let give;const slow=make(()=>new Promise(r=>{give=r;})),cap=(p,ms)=>Promise.race([p.then(()=>true),new Promise(r=>setTimeout(r,ms,false))]),s1=scene(c0),s2=scene(c0),s3=scene(c0);
 ok(await cap(slow(s1,f0),3000),'응답이 멈춰도 3초 안에 모델이 나옴');ok(!s1.m.geometry.attributes.color&&s1.m.material.name==='paint','그때는 그늘 없이');ok(await cap(slow(s2,f0),100),'다음 몹은 다시 기다리지 않음');
 give(await get());await new Promise(r=>setTimeout(r,20));await slow(s3,f0);ok(s3.m.material.name==='paint-ao','뒤늦게 받으면 그 뒤 몹부터 입힘');
 ok(/await shadeModel\(gltf\.scene,KINDS\[id\]\.glb\)/.test(src),'모델을 부를 때 씀');console.log('R2822 몹 굴곡 그늘 PASS',n);process.exit(0);})().catch(e=>{console.log('FAIL',e.message);process.exit(1);});
