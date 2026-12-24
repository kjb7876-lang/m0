// R1941 바닥에 넓게 뻗은 보스(뿌리·거미·치마)와 영웅의 앞뒤 가리기(Node, GPU 없음). 무대는 r1590 것을 그대로 쓴다.
//  예전: 보스 그림이 늘 영웅 위에 그려져, 앞으로 길게 뻗은 가닥이 다가선 영웅을 통째로 덮었다.
//  지금: 표에 deep 을 적은 진짜 입체 보스는 점마다 실제 깊이를 써서, 영웅보다 뒤에 있는 가닥은 영웅 뒤로, 앞에 있는 가닥은 앞으로 간다.
'use strict';
const {stage}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,ART='assets/r1395/029-fallen-angel-knight/walk_down.webp',SOLID='assets/r1590/l301-boss-fallen-knight.glb',CARD='assets/r1590/dist03-boss-bloodhunter.glb';
const row=o=>({name:'시험 보스',zone:'zz1',glb:SOLID,fit:2.7,size:/029-fallen-angel-knight/,melee:['atk1','atk2'],cast:'cast',box:5.6,mid:.9,tight:4,max:1024,edge:.34,...o});
const open=async o=>{const S=await stage({kid:'zzTest',room:{id:'zz1',layer:'STORY',enemies:[]},storage:ON,kinds:[{zzTest:row(o)}]}),e=S.boss({name:'시험 보스',x:3,y:5});await S.ready(e);for(let i=0;i<12;i++)S.draw(dt,e,{path:ART});return [S,e,S.live()];};
(async()=>{
 {const [S,,L]=await open({deep:.35}),m=L.quad.material;ok(m.depthTest===true&&m.depthWrite===false,'deep 을 적으면 깊이를 보고 그린다(깊이는 남기지 않는다)',[m.depthTest,m.depthWrite]);ok(!!m.defines?.DEEP9&&/gl_FragDepth/.test(m.fragmentShader),'점마다 깊이를 쓰는 셰이더');ok(!!L.rt.depthTexture,'보스 그림판에 깊이가 있음');
  const u=m.uniforms,V=['uDp','uDq'].flatMap(k=>u[k]?u[k].value.toArray():[NaN]);ok(V.length===8&&V.every(Number.isFinite)&&Number(u.uDr?.value)>0,'깊이 셈에 쓰는 값이 멀쩡함',V.map(x=>+x.toFixed(3)));
  // 셰이더의 식을 그대로 떼어 셈해 본다: 보스 몸의 점 P → 그 점이 그려지는 화면 자리 → 식이 준 깊이의 세계 자리 X. X 는 P 와 같은 만큼 카메라에 가까워야 하고(δ 만큼만 뒤), 바닥 밑으로 들어가지 않아야 한다
  const src=(/\/\*DEEP\*\/([\s\S]*?)gl_FragDepth/.exec(m.fragmentShader)||[])[1]||'t9=NaN;',f=new Function('vU','tD','texture2D','uDp','uDq','min','var y9,z9,s9,nP,nS,t9;'+src.replace(/\bfloat\b/g,'var')+';return t9;');
  const T=S.T,cam=S.r.camera,q=L.quad,c=L.cam;cam.updateMatrixWorld();c.updateMatrixWorld(true);q.updateMatrixWorld(true);const fw=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion),toCam=new T.Vector3(-fw.x,0,-fw.z).normalize(),near=p=>p.x*toCam.x+p.z*toCam.z,W=q.scale.x,out=[];
  const at=(P,empty)=>{const v=P.clone().project(c),vU={x:(v.x+1)/2,y:(v.y+1)/2},z01=(v.z+1)/2,g=(a)=>({x:a[0],y:a[1],z:a[2],w:a[3]}),t=f(vU,0,()=>({r:empty?1:z01}),g(u.uDp?.value.toArray()||[]),g(u.uDq?.value.toArray()||[]),Math.min);const s=new T.Vector3((vU.x-.5),(vU.y-.5),0).applyMatrix4(q.matrixWorld);return s.addScaledVector(fw,t);};
  for(const [a,y,b] of [[0,1.2,0],[2,.9,-2],[-2,1.6,2],[1.5,2.4,1.5],[-1,.8,-1]]){const P=new T.Vector3(3+a,y,5+b),X=at(P);out.push([+(near(P)-near(X)).toFixed(3),+X.y.toFixed(3)]);}
  ok(out.every(([d,y])=>y>=.0299&&(Math.abs(d-.35)<.02||y<.05)),'몸의 점마다 제 깊이(δ .35 만큼 뒤)에 놓이고 바닥 위에 남음',out);ok(out.filter(([d])=>Math.abs(d-.35)<.02).length>=3,'대부분은 바닥에 걸리지 않고 제 깊이');
  // 영웅과의 앞뒤: 영웅이 보스 앞쪽(카메라 쪽) 2칸에 있으면 영웅이 앞, 보스 가닥이 영웅보다 카메라 쪽으로 1칸 더 나와 있으면 가닥이 앞
  const hero=new T.Vector3(3,0,5);const strandBack=at(new T.Vector3(3-.6,1.0,5-.6)),strandFront=at(new T.Vector3(3+.9,1.2,5+.9));ok(near(strandBack)<near(hero),'영웅보다 뒤에 있는 가닥은 영웅 뒤');ok(near(strandFront)>near(hero),'영웅보다 앞에 나온 가닥은 영웅 앞');ok(near(at(new T.Vector3(3.05,1.0,5.05)))<near(hero),'거의 같은 자리면 영웅이 앞');
  const E=at(new T.Vector3(3,1.5,5),true);ok(Number.isFinite(E.x+E.y+E.z)&&E.y>=.0299,'몸이 없는 둘레 점(먹선)도 값이 멀쩡함',[+E.y.toFixed(2)]);}
 {const [,,L]=await open({}),m=L.quad.material;ok(m.depthTest===false&&!m.defines?.DEEP9,'안 적은 보스는 예전 그대로(늘 위에)');}
 {const [,,L]=await open({deep:0}),m=L.quad.material;ok(m.depthTest===true&&!!m.defines?.DEEP9,'0 도 적은 것으로 본다');}
 {const [,,L]=await open({deep:'x'}),m=L.quad.material;ok(m.depthTest===false&&!m.defines?.DEEP9,'수가 아니면 없는 것으로 본다');}
 {const [,,L]=await open({deep:.35,edge:0}),m=L.quad.material;ok(!!L.rt.depthTexture&&m.depthTest===true,'안쪽 먹선을 끈 보스도 깊이 그림판이 생김');}
 {const [,,L]=await open({deep:.35,glb:CARD}),m=L.quad.material;ok(!!L.card&&m.depthTest===false&&!m.defines?.DEEP9,'카드 인형(납작한 그림)에는 쓰지 않음');}
 console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
