// R1941 바닥에 넓게 뻗은 보스(뿌리·거미·치마)와 영웅의 앞뒤 가리기(Node, GPU 없음). 무대는 r1590 것을 그대로 쓴다.
//  예전: 보스 그림이 늘 영웅 위에 그려져, 앞으로 길게 뻗은 가닥이 다가선 영웅을 통째로 덮었다.
//  지금: 표에 deep 을 적은 진짜 입체 보스는 점마다 실제 깊이를 써서, 영웅보다 뒤에 있는 가닥은 영웅 뒤로, 앞에 있는 가닥은 앞으로 간다.
'use strict';
const {stage}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,ART='assets/r1395/029-fallen-angel-knight/walk_down.webp',SOLID='assets/r1590/l301-boss-fallen-knight.glb',CARD='assets/r1590/dist03-boss-bloodhunter.glb';
const row=o=>({name:'시험 보스',zone:'zz1',glb:SOLID,fit:2.7,size:/029-fallen-angel-knight/,melee:['atk1','atk2'],cast:'cast',box:5.6,mid:.9,tight:4,max:1024,edge:.34,...o});
const open=async o=>{const S=await stage({kid:'zzTest',room:{id:'zz1',layer:'STORY',enemies:[]},storage:ON,kinds:[{zzTest:row(o)}]}),e=S.boss({name:'시험 보스',x:3,y:5});await S.ready(e);for(let i=0;i<12;i++)S.draw(dt,e,{path:ART});return [S,e,S.live()];};
// R1821: 영웅이 보스 앞이나 옆에 서면 deep 을 안 적은 보스도 영웅에게 가려지도록 깊이를 쓴다. '늘 위에'는 영웅이 보스 뒤에 있을 때의 규칙이라 그 자리에서 잰다
const put9=(S,e,x,y)=>{S.W.player=Object.assign(S.W.player||{},{x,y,hp:100});for(let i=0;i<3;i++)S.draw(dt,e,{path:ART});},BEHIND=[2.2,4.2],AHEAD=[3.7,5.7];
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
 // 영웅 둘레 창(심사 지적: 쓸고 난 뒤 영웅이 뿌리에 묻힌다): 영웅보다 앞에 나온 가닥이 영웅 몸을 덮으면 그 둘레만 옅게 한다
 {const [S,e,L]=await open({deep:.35}),m=L.quad.material,u=m.uniforms,T=S.T,cam=S.r.camera,q=L.quad;const src=(/\/\*HERO\*\/([\s\S]*?)\/\*HEROEND\*\//.exec(m.fragmentShader)||[])[1]||'';ok(/gl_FragColor\*=/.test(src)&&m.fragmentShader.indexOf('/*HERO*/')>m.fragmentShader.indexOf('gl_FragDepth'),'영웅 둘레를 옅게 하는 셈이 깊이 셈 뒤에 있음');
  const f=new Function('vU','y9','t9','uHr','uHd','vec2','length','smoothstep','var K=1;'+src.replace(/\bfloat\b/g,'var').replace(/gl_FragColor/g,'K')+';return K;'),g=v=>v?{x:v.x,y:v.y,z:v.z,w:v.w}:{x:NaN,y:NaN,z:NaN,w:NaN},ss=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  const K=(vU,t)=>f(vU,(vU.y-.5)*u.uDp.value.x,t,g(u.uHr?.value),g(u.uHd?.value),(a,b)=>[a,b],a=>Math.hypot(...a),ss);
  /** 영웅 몸의 한 점(발에서 h 칸 위, 옆으로 dx 칸)이 보스 그림판의 어디에 얼마나 깊이 있나(게임 카메라로) */
  const spot=(h,dx=0)=>{cam.updateMatrixWorld();const P=new T.Vector3(S.W.player.x,h,S.W.player.y).sub(q.position),ax=v=>new T.Vector3(...v).applyQuaternion(cam.quaternion),W=q.scale.x;return [{x:(P.dot(ax([1,0,0]))+dx)/W+.5,y:P.dot(ax([0,1,0]))/W+.5},P.dot(ax([0,0,-1]))];},put=(x,y,hp=100)=>{S.W.player=Object.assign(S.W.player||{},{x,y,hp});S.draw(dt,e,{path:ART});};
  const all=[];for(const [x,y,w] of [[3.7,5.7,'보스 앞'],[4.6,3.4,'보스 옆'],[2.2,4.2,'보스 뒤'],[3,5,'보스와 같은 자리']]){put(x,y);const [a,d]=spot(.65),front=K(a,d-.6),back=K(a,d+.3);all.push([w,+front.toFixed(2),back]);}
  ok(all.every(([,a,b])=>a<=.35&&a>=.1),'영웅 몸을 덮은 앞 가닥은 옅어짐(다 지우지는 않음)',all);ok(all.every(([,a,b])=>b===1),'영웅보다 뒤에 있는 가닥은 그대로 진하게');
  put(3.7,5.7);{const ht=[.12,.65,1.18].map(h=>{const [a,d]=spot(h);return +K(a,d-.6).toFixed(2);}),sd=[-.28,.28].map(x=>{const [a,d]=spot(.65,x);return +K(a,d-.6).toFixed(2);});ok([...ht,...sd].every(v=>v<=.45),'발끝에서 머리까지, 두 어깨까지 다 보임',[...ht,...sd]);}
  {const [,d]=spot(.65),r=[];for(let x=0;x<=2.4;x+=.05)r.push(K(spot(.65,x)[0],d-.6));ok(r[r.length-1]===1&&K(spot(.65,-1.6)[0],d-.6)===1,'영웅에서 한 걸음 넘게 떨어진 가닥은 그대로');ok(r.every((v,i)=>!i||v>=r[i-1]-1e-9&&v-r[i-1]<=.16),'가장자리는 층 없이 부드럽게',+Math.max(...r.map((v,i)=>i?v-r[i-1]:0)).toFixed(3));}
  {const [a,d]=spot(.65),r=[];for(let k=-.4;k<=1.2;k+=.02)r.push(K(a,d-k));ok(r.every((v,i)=>!i||v<=r[i-1]+1e-9&&r[i-1]-v<=.12),'앞뒤로 지나갈 때도 갑자기 바뀌지 않음',+Math.max(...r.map((v,i)=>i?r[i-1]-v:0)).toFixed(3));}
  const grid=()=>{let lo=1;for(let i=0;i<=20;i++)for(let j=0;j<=20;j++)for(const t of [-3,-1,0,1,3])lo=Math.min(lo,K({x:i/20,y:j/20},t));return lo;},fin=()=>['uHr','uHd'].every(k=>u[k]&&u[k].value.toArray().every(Number.isFinite));
  put(40,-20);ok(grid()===1&&fin(),'멀리 있으면 아무것도 바뀌지 않음');put(3.7,5.7,0);ok(grid()===1&&fin(),'쓰러진 영웅에게는 쓰지 않음');put(NaN,5.7);ok(grid()===1&&fin(),'영웅 자리 값이 깨지면 쓰지 않음');put(3.7,5.7);ok(grid()<.4,'값이 돌아오면 다시 옅게');const P0=S.W.player;S.W.player=null;let err=0;try{const a=S.api.inspect().stats.errors;S.draw(dt,e,{path:ART});err=S.api.inspect().stats.errors-a;}catch(x){err=-1;}S.W.player=P0;ok(err===0&&grid()===1,'영웅이 아직 없는 순간에도 멈추지 않음',err);}
 // veil: 사람만 한 보스는 영웅 둘레 창이 몸 전체를 지워 버린다(엔진도 이미 옅게 한다). 0~1 로 창의 세기를 정하고, 안 적거나 값이 깨지면 예전 그대로 .8
 for(const [r,want,l] of [[{veil:0},0,'0 이면 창 없이'],[{veil:.2},.2,'.2 면 조금만'],[{veil:1},1,'1 이면 다'],[{},.8,'안 적으면 예전 그대로'],[{veil:'x'},.8,'수가 아니면 예전 그대로'],[{veil:NaN},.8,'값이 깨지면 예전 그대로'],[{veil:-1},.8,'음수면 예전 그대로'],[{veil:2},.8,'1 을 넘으면 예전 그대로']]){const [S,e,L]=await open({deep:.35,...r});S.W.player=Object.assign(S.W.player||{},{x:3.7,y:5.7,hp:100});S.draw(1/60,e,{path:ART});const w=L.quad.material.uniforms.uHd.value.w;ok(Math.abs(w-want)<1e-6,'veil 을 '+l,w);}
 {const [,,L]=await open({}),m=L.quad.material;ok(!m.uniforms.uHr&&!m.defines?.DEEP9,'안 적은 보스에는 영웅 둘레 창이 없음');}
 {const [S,e,L]=await open({}),m=L.quad.material;put9(S,e,...BEHIND);ok(m.depthTest===false&&!m.defines?.DEEP9,'안 적은 보스는 예전 그대로(늘 위에)');put9(S,e,...AHEAD);ok(m.depthTest===true&&!m.defines?.DEEP9,'안 적은 보스도 영웅이 앞에 서면 영웅이 앞에 보임');}
 {const [,,L]=await open({deep:0}),m=L.quad.material;ok(m.depthTest===true&&!!m.defines?.DEEP9,'0 도 적은 것으로 본다');}
 {const [S,e,L]=await open({deep:'x'}),m=L.quad.material;put9(S,e,...BEHIND);ok(m.depthTest===false&&!m.defines?.DEEP9,'수가 아니면 없는 것으로 본다');}
 // deepBack: 몸을 뒤로 젖히는 보스의 목이나 머리가, 바로 뒤에 선 조형물(찻잔 따위) 뒤로 들어가 구멍처럼 뚫려 보이지 않게 한다. 몸 가운데보다 적은 칸 수 넘게는 뒤로 밀지 않는다
 {const [S,,L]=await open({deep:.35,deepBack:0}),m=L.quad.material,u=m.uniforms,T=S.T,cam=S.r.camera,q=L.quad,c=L.cam;cam.updateMatrixWorld();c.updateMatrixWorld(true);q.updateMatrixWorld(true);
  const s1=(/\/\*DEEP\*\/([\s\S]*?)gl_FragDepth/.exec(m.fragmentShader)||[])[1]||'t9=NaN;',s2=(/#ifdef DBACK9\s*([\s\S]*?)gl_FragDepth/.exec(m.fragmentShader)||[])[1]||'t9=NaN;';
  const g=a=>({x:a[0],y:a[1],z:a[2],w:a[3]}),run=(b)=>{const f=new Function('vU','tD','texture2D','uDp','uDq','min','DBACK9','var y9,z9,s9,nP,nS,t9;'+(s1+s2).replace(/\bfloat\b(?!\()/g,'var').replace(/\bfloat\(/g,'(')+';return t9;');const fw=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion),tc=new T.Vector3(-fw.x,0,-fw.z).normalize(),near=p=>p.x*tc.x+p.z*tc.z,o=near(new T.Vector3(3,0,5));
   return (d,y)=>{const P=new T.Vector3(3,y,5).addScaledVector(tc,d),v=P.clone().project(c),vU={x:(v.x+1)/2,y:(v.y+1)/2},t=f(vU,0,()=>({r:(v.z+1)/2}),g(u.uDp.value.toArray()),g(u.uDq.value.toArray()),Math.min,b);return +(near(new T.Vector3(vU.x-.5,vU.y-.5,0).applyMatrix4(q.matrixWorld).addScaledVector(fw,t))-o).toFixed(3);};};
  ok(m.defines?.DBACK9!==undefined&&Number(m.defines.DBACK9)===0&&/\./.test(String(m.defines.DBACK9)),'deepBack 을 적으면 뒤로 미는 한계가 셰이더에 들어감(소수점까지)',m.defines);
  const N=run(0);ok(Math.abs(N(-1,1.6)+.35)<.03&&Math.abs(N(-.4,2.2)+.35)<.03,'몸 뒤로 젖힌 목·머리는 몸 가운데 자리(δ 만 뒤)에 남음',[N(-1,1.6),N(-.4,2.2)]);
  ok(Math.abs(N(.8,1.2)-.45)<.03&&Math.abs(N(0,1.2)+.35)<.03,'몸 앞쪽은 제 깊이 그대로',[N(.8,1.2),N(0,1.2)]);
  const M=run(.5);ok(Math.abs(M(-1,1.6)+.85)<.03&&Math.abs(M(-.3,1.6)+.65)<.03,'한계를 .5 로 적으면 그만큼까지는 뒤로 감',[M(-1,1.6),M(-.3,1.6)]);}
 for(const [r,l] of [[{deep:.35},'안 적으면'],[{deep:.35,deepBack:'x'},'수가 아니면'],[{deep:.35,deepBack:NaN},'값이 깨지면'],[{deep:.35,deepBack:-1},'음수면'],[{deepBack:0},'deep 이 없으면']]){const [,,L]=await open(r),d=L.quad.material.defines||{};ok(d.DBACK9===undefined&&(r.deep!==undefined)===!!d.DEEP9,'deepBack 을 '+l+' 예전 그대로',d);}
 {const [,,L]=await open({deep:.35,edge:0}),m=L.quad.material;ok(!!L.rt.depthTexture&&m.depthTest===true,'안쪽 먹선을 끈 보스도 깊이 그림판이 생김');}
 {const [S,e,L]=await open({deep:.35,glb:CARD}),m=L.quad.material;put9(S,e,...BEHIND);ok(!!L.card&&m.depthTest===false&&!m.defines?.DEEP9,'카드 인형(납작한 그림)에는 쓰지 않음');}
 console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
