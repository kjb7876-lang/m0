// R1611 새 3D 영웅의 쓰러짐 — 완료 조건 검사(Node, 그래픽 없음). 실제 뼈대 코드·실제 동작 파일·실제 모델로 잰다.
//  쓰러짐: 무엇을 하다 쓰러지든 무릎이 꺾이고, 1초 안에 바라보던 쪽 앞으로 무너져 머리가 땅 가까이 눕는다(탑 화면 검사 r1503 ⑤ 와 같은 조건). 무릎에서 멈추지 않는다.
//  땅속으로 들어가지 않고, 무릎·팔꿈치가 거꾸로 꺾이지 않고, 무기는 땅에 놓이고, 2.2초 뒤에는 멎는다. 되살아나면 튀지 않고 선다.
//  탑의 총: 연타 1·2·3 이 한 발씩 쏘는 서로 다른 획이다(r1503 ⑭).
//  쓰기: node r96/qa/r1611/r1611-cpu-check.cjs [영웅…]    고치기 전과 견주기: SRC=<예전 hero-*-r1600.js 폴더> BIN=<예전 *-motion.bin 폴더>
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url'),R=path.join(__dirname,'../..'),SRC=process.env.SRC||R+'/client-source',BIN=process.env.BIN||R+'/runtime-text/assets/r1600',GLB=R+'/runtime-text/assets/r1600';
const {hypot,abs,max,min,PI,sin,cos,acos,atan2,round}=Math,D=180/PI,r2=v=>+(+v).toFixed(2),r3=v=>+(+v).toFixed(3),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),len=a=>hypot(...a);
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const box=()=>{const g={console,Math,Object,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,JSON,Number,String,Error,Map,Set,WeakMap,WeakSet,Symbol,Reflect,Promise,Proxy,Date,isFinite,parseInt,parseFloat,performance,setTimeout:()=>0,setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,localStorage:{getItem:()=>null,setItem(){}},location:{search:''},fetch:async()=>({ok:false})};g.window=g;return g;};
const g=box();for(const f of ['hero-rig-r1600.js','hero-look-r1600.js','hero-motion-r1600.js'])vm.runInNewContext(fs.readFileSync(SRC+'/'+f,'utf8'),g,{filename:f});
const RIG=g.__STORYWORLD_HERO_RIG_R1600__,HE=g.__STORYWORLD_HERO_LOOK_R1600__.HEROES,ab=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length),load=id=>RIG.readMotion(ab(fs.readFileSync(BIN+'/'+id+'-motion.bin')));
const LEAD={slayer:.25,hunter:.12,ego:.25,gunner:.012},NAME={gunner:'기억사수',seoha:'윤서하',neon:'네온',michaela:'미카엘라',lauren:'라우렌',hunter:'헌터',persona:'페르소나',slayer:'슬레이어',ego:'EGO'},FALLS=Object.keys(NAME),want=process.argv.slice(2).filter(a=>FALLS.includes(a)),IDS=want.length?want:FALLS;
// 한 장면씩 돌리며 뼈 자리를 적는다. at = 쓰러지는 때, up = 되살아나는 때(없으면 그대로)
function film(id,m,ev,at,T,fps,up){const rig=RIG.create(m.def,m,HE[id].body||{}),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0],view:[.612,.5,.612]},rows=[],q=[...ev,[at,{dead:true,moving:false}],...(up?[[up,{dead:false}]]:[])].sort((a,b)=>a[0]-b[0]);let k=0;
 const P=nm=>[...rig.GP.slice(rig.ix[nm]*3,rig.ix[nm]*3+3)];
 for(let i=0;i<=round(T*fps);i++){const t=i/fps;while(k<q.length&&q[k][0]<=t+1e-9){const c=q[k++][1];for(const x in c)I[x]=c[x];}if(I.moving){I.x+=I.vel[0]*m.speed/fps;I.z+=I.vel[1]*m.speed/fps;}rig.step(1/fps,I);
  const j={};for(const nm of ['Pelvis','Spine_Chest','Head','Thigh_L','Thigh_R','Shin_L','Shin_R','Foot_L','Foot_R','Arm_L','Arm_R','Forearm_L','Forearm_R','Weapon_Socket_L','Weapon_Socket_R'])j[nm]=P(nm);const f=[0,0,0];RIG.math.rot(f,0,rig.GQ,rig.ix.Pelvis*4,[0,0,1],0);
  rows.push({t:t-at,j,front:f,ball:rig.feet.map(f=>{const w=[0,0,0];rig.at(f.i,f.ball,w);return w;}),miss:max(...rig.arms.map(a=>a.miss||0)),kind:rig.state.kind});}
 return{rows,rig};}
// 앞뒤 장면보다 더 간 거리(cm): 한 장면만 튄 양
function pop(R0,from,to=9){let w=[0,'',0];for(const k of Object.keys(R0[0].j)){const d=i=>len(sub(R0[i].j[k],R0[i-1].j[k]));for(let i=2;i<R0.length-1;i++){if(R0[i].t<from-1e-6||R0[i].t>to)continue;const v=(d(i)-max(d(i-1),d(i+1)))*100;if(v>w[0])w=[r2(v),k,r3(R0[i].t)];}}return w;}
function moments(id,m){const L=LEAD[id]||.16,cd=m.stroke,A=(i,x)=>({attack:{id:i,lead:L,cd,...x}}),out=[['서 있다가',[],.5],['쉬다가',[[0,{calm:true}]],1.5],['막다가',[[.3,{guard:true}]],.8],['맞고',[[.4,{hurt:{id:1,dx:.3,dz:-1,k:1}}]],.5],['점멸하다가',[[.4,{skill:{id:9,name:'Dash'}}]],.55]];
 for(let i=0;i<4;i++)out.push(['달리다가 '+(i+1)+'/4 걸음',[[.1,{moving:true,vel:[0,1]}]],.9+i*m.clips.run.T/4]);for(let k=0;k<m.strokes;k++)for(const u of [.3,.7])out.push([(k+1)+'획 '+u,[...Array(k+1).keys()].map(i=>[.4+i*cd,A(i+1)]),.4+(k+u)*cd]);
 for(const s of ['Q','W','E','R','F'].filter(s=>m.clips[s]))for(const u of [.25,.6])out.push([s+' '+u,[[.4,{skill:{id:9,name:s}}]],.4+u*m.clips[s].T]);return out;}
const worst=(L,f)=>L.reduce((a,b)=>f(b)>f(a)?b:a);
(async()=>{
for(const id of IDS){const nm=NAME[id],m=load(id),M=moments(id,m);
 for(const fps of [60,30,20]){const S=M.map(([name,ev,at])=>{const {rows}=film(id,m,ev,at,at+2.6,fps),R0=rows.filter(r=>r.t>=-1e-6),A=x=>R0.reduce((a,b)=>abs(b.t-x)<abs(a.t-x)?b:a),root=R0[0],yaw=[0,0,1];
   const h=A(1),o=[h.j.Head[0]-rootX(rows,at),h.j.Head[1],h.j.Head[2]-rootZ(rows,at)],l=len(o);
   /* 무릎은 배 쪽으로만 꺾인다: 엉덩이~발목을 잇는 선에서 무릎이 몸 앞쪽으로 나온 거리 */const bend=r=>min(...['L','R'].map(s=>{const a=r.j['Thigh_'+s],b=r.j['Foot_'+s],k=r.j['Shin_'+s],d=sub(b,a),u=max(0,min(1,dot(sub(k,a),d)/dot(d,d)));return dot(sub(k,a.map((v,i)=>v+d[i]*u)),r.front);}));
   const lay=R0.filter(r=>r.t>=1.05),still=R0.filter(r=>r.t>=2.2);
   return{name,knee:A(.5).j.Pelvis[1],fwd:dot(o,yaw)/l,up:o[1]/l,pel:A(1.5).j.Pelvis[1],head:A(1.5).j.Head[1],back:-min(...lay.map(bend)),
    low:-min(...R0.map(r=>min(r.j.Shin_L[1]-.05,r.j.Shin_R[1]-.05,r.j.Foot_L[1]-.05,r.j.Foot_R[1]-.05,r.j.Forearm_L[1]-.04,r.j.Forearm_R[1]-.04,r.j.Head[1]-.10,r.j.Pelvis[1]-.10,...r.ball.map(b=>b[1])))),
    rest:max(...still.map((r,i)=>i?max(...Object.keys(r.j).map(k=>len(sub(r.j[k],still[i-1].j[k]))))*1000:0)),pop:pop(rows,at?0:0),miss:max(...lay.map(r=>r.miss))};}),p=nm+' '+fps+'장면 '+S.length+'가지: ',say=(k,lim,t,f=s=>s[k])=>{const w=worst(S,f);ok(f(w)<=lim,p+t+' (한도 '+lim+')',[w.name,Array.isArray(w[k])?w[k]:r3(w[k])]);};
  say('knee',.56,'.5초에는 무릎이 꺾여 있다, 골반 높이 m');{const w=worst(S,s=>-s.fwd),v=worst(S,s=>s.up);ok(w.fwd>.6&&v.up<.5,p+'1초에는 머리가 바라보던 쪽 앞으로 낮게 가 있다(앞 > .6, 위 < .5)',[w.name,r3(w.fwd),v.name,r3(v.up)]);}
  say('pel',.22,'1.5초에는 누워 있다, 골반 높이 m');say('head',.32,'1.5초에는 누워 있다, 머리 높이 m');say('low',.03,'무릎·발·팔꿈치·머리·골반이 땅속으로 들어가지 않는다, 들어간 깊이 m');say('back',.012,'누운 무릎이 거꾸로 꺾이지 않는다, 등 쪽으로 나온 거리 m');
  say('rest',60/fps*.5,'2.2초 뒤에는 멎어 있다, 한 장면에 움직인 거리 mm');say('pop',fps>=60?7:fps>=30?14:24,'한 장면만 튀지 않는다 cm',s=>s.pop[0]);say('miss',.03,'누워서도 손이 무기를 쥐고 있다, 벌어진 거리 m');}
 // 되살아나기
 for(const [name,a] of [['무릎 꿇는 중(.4초)',.4],['무너지는 중(.8초)',.8],['막 누운 때(1.2초)',1.2],['누운 뒤(3초)',3]])for(const fps of [60,30]){const {rows}=film(id,m,[],.5,.5+a+1.6,fps,.5+a),st=rows[2].j.Pelvis[1],e=rows[rows.length-1],up=rows.filter(r=>r.t>=a),t=up.find((r,i)=>up.slice(i).every(x=>x.j.Pelvis[1]>=st-.09)),low=min(...up.map(r=>min(r.j.Shin_L[1],r.j.Shin_R[1],r.j.Foot_L[1],r.j.Foot_R[1],r.j.Forearm_L[1],r.j.Forearm_R[1]))),w=pop(rows,a);
  ok(e.j.Pelvis[1]>=st-.05&&!!t&&t.t-a<=1.1&&low>=.02&&w[0]<=(fps>=60?9:18),nm+' '+fps+'장면 '+name+' 되살아남: 1.1초 안에 서고, 땅속으로 안 들어가고, 튀지 않는다 [선 때 초, 골반 m, 가장 낮은 관절 m, 튄 것]',[t?r2(t.t-a):null,r3(e.j.Pelvis[1]),r3(low),w]);}
 // 살갗·옷·무기까지: 실제 모델의 꼭짓점으로 누운 몸의 가장 낮은 점
 {const three=path.join(R,'hospital-three-pc/site/vendor/three/build/three.module.js');ok(fs.existsSync(three),'빌드된 three 가 있음(없으면 먼저 python3 scripts/build-r96.py)');const {MeshoptDecoder}=await import(pathToFileURL(path.join(R,'runtime-text/vendor/three/examples/jsm/libs/meshopt_decoder.module.js')).href);await MeshoptDecoder.ready;const s=mesh(id,MeshoptDecoder),{rig}=film(id,m,[],.5,3,60);let lo=9,hi=-9,wp=9,deep=0;
  const inv=s.inv,mt=s.joints.map(n=>rig.ix[n]);const v=[0,0,0],w=[0,0,0];for(const part of s.parts){let l=9;for(let i=0;i<part.n;i++){let y=0;for(let e=0;e<4;e++){const k=part.W[i*4+e]/255;if(!k)continue;const J=part.J[i*4+e],o=J*16,b=mt[J],x=part.X[i*3],yy=part.X[i*3+1],z=part.X[i*3+2];for(let c=0;c<3;c++)v[c]=inv[o+c]*x+inv[o+4+c]*yy+inv[o+8+c]*z+inv[o+12+c];RIG.math.rot(w,0,rig.GQ,b*4,v,0);y+=k*(w[1]+rig.GP[b*3+1]);}l=min(l,y);hi=max(hi,y);if(y<-.03)deep++;}if(part.weapon)wp=l;lo=min(lo,l);}
  ok(lo>=-.06&&hi<=.62&&deep<=s.count*.01,nm+' 누운 몸 전체: 땅속으로 6cm 넘게 안 들어가고 3cm 넘게 들어간 점이 1% 이하, 선 채로 남은 것이 없다 [가장 낮은 점, 가장 높은 점, 3cm 넘게 들어간 비율%]',[r3(lo),r3(hi),r2(deep/s.count*100)]);if(wp<9)ok(abs(wp)<=.03,nm+' 무기가 땅에 놓여 있다(가장 낮은 점 m)',r3(wp));}}
// 탑의 총: 연타마다 다른 획
if(IDS.includes('gunner')){const w=box();w.__STORYWORLD_HERO_R1600__={on:()=>true};w.__STORYWORLD_HERO_RIG_R1600__=RIG;w.__STORYWORLD_HERO_LOOK_R1600__=g.__STORYWORLD_HERO_LOOK_R1600__;vm.runInNewContext(fs.readFileSync(SRC+'/hero-tower-r1600.js','utf8'),w);const {signal,memory}=w.__STORYWORLD_HERO_TOWER_R1600__.pure,M=memory(),m=load('gunner'),k=['combo1','combo2','combo3'].map(c=>signal(M,c,{gun:true,cd:.5}).stroke);
 ok(new Set(k).size===3&&k.every(x=>x>=0&&x<m.strokes&&m.echo[x]===undefined),'탑의 총: 연타 1·2·3 이 서로 다른 획이고 모두 한 발만 쏜다(메아리 없는 획)',k);const other=memory();ok(signal(other,'combo2',{cd:.69}).stroke===undefined,'총이 아닌 영웅은 예전처럼 이어지는 획');
 // 쉬다가 누른 연타 셋의 몸짓(골반·가슴이 돈 각)을 같은 때끼리 견준다. r1503 ⑭ 와 같은 셈
 const run=x=>{const rig=RIG.create(m.def,m,HE.gunner.body||{}),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]},o=[];for(let i=0;i<60;i++)rig.step(1/60,I);I.attack={id:1,lead:.10,cd:.5,stroke:x};for(let i=0;i<27;i++){rig.step(1/60,I);o.push(['Spine_Chest','Pelvis'].map(b=>[...rig.GQ.slice(rig.ix[b]*4,rig.ix[b]*4+4)]));}return o;},an=(a,b)=>2*acos(min(1,abs(dot(a,b)))),F=k.map(x=>run(x??0)),dist=(a,b)=>max(...a.map((q,i)=>an(q[0],b[i][0])*.7+an(q[1],b[i][1])*.5)),d=[[0,1],[1,2],[0,2]].map(([a,b])=>r3(dist(F[a],F[b])));ok(min(...d)>=.2,'탑의 총: 연타 셋의 몸짓이 서로 다르다(화면 검사 한도 .15 rad 보다 넉넉히)',d);}
console.log('R1611 검사 '+(n-fail)+' 통과, 실패 '+fail+' / 모두 '+n);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
// 쓰러진 자리(뿌리): 쓰러지는 순간 몸이 서 있던 자리
function rootX(rows,at){const r=rows.find(r=>r.t>=-1e-6);return(r.j.Foot_L[0]+r.j.Foot_R[0])/2*0+rootOf(r)[0];}function rootZ(rows,at){return rootOf(rows.find(r=>r.t>=-1e-6))[1];}function rootOf(r){return[r.j.Pelvis[0],r.j.Pelvis[2]];}
// GLB 의 살갗 메시(몸, 손에 든 무기) → 꼭짓점과 뼈 무게
function mesh(id,dec){const b=fs.readFileSync(GLB+'/'+id+'-3d.glb'),jl=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+jl)),body=b.subarray(28+jl),acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],e=v.extensions?.EXT_meshopt_compression;let q,st;if(e){q=new Uint8Array(e.count*e.byteStride);dec.decodeGltfBuffer(q,e.count,e.byteStride,body.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength),e.mode,e.filter);st=e.mode==='ATTRIBUTES'?e.byteStride:0;}else{q=new Uint8Array(body.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength));st=v.byteStride;}
  const K={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType],k={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],B=K.BYTES_PER_ELEMENT,S=st?st/B:k,all=new K(q.buffer.slice(0,q.byteLength-q.byteLength%B)),o=new K(a.count*k),f=(a.byteOffset||0)/B;for(let x=0;x<a.count;x++)for(let y=0;y<k;y++)o[x*k+y]=all[f+x*S+y];return o;},skin=j.skins[0],joints=skin.joints.map(i=>j.nodes[i].name),inv=Array.from(acc(skin.inverseBindMatrices)),parts=[];
 for(const nd of j.nodes.filter(x=>x.mesh!==undefined&&/-r1600$/.test(x.name))){const pr=j.meshes[nd.mesh].primitives[0],s=nd.scale||[1,1,1],t=nd.translation||[0,0,0],P=acc(pr.attributes.POSITION),N=P.length/3,X=Float64Array.from(P,(v,i)=>v*s[i%3]+t[i%3]);if(nd.skin!==undefined)parts.push({n:N,X:P/* 되돌림 행렬이 저장된 점의 눈금까지 품고 있다 */,W:acc(pr.attributes.WEIGHTS_0),J:acc(pr.attributes.JOINTS_0)});else{/* 손에 붙은 무기: 무기 뼈에 온통 매인 것과 같다. 뼈 기준 점이라 되돌림 행렬 없이 쓴다 */const J=joints.indexOf('Weapon'),W=new Uint8Array(N*4),Q=new Uint8Array(N*4);for(let i=0;i<N;i++){W[i*4]=255;Q[i*4]=J;}parts.push({n:N,X:un(X,inv,J),W,J:Q,weapon:true});}}
 return{joints,inv,parts,count:parts.reduce((a,p)=>a+p.n,0)};}
// 뼈 기준 점 → 묶을 때의 자리(되돌림 행렬의 역)
function un(X,inv,J){const o=J*16,m=inv.slice(o,o+16),out=new Float64Array(X.length),[a,b,c]=[[m[0],m[1],m[2]],[m[4],m[5],m[6]],[m[8],m[9],m[10]]],l=a[0]*a[0]+a[1]*a[1]+a[2]*a[2];for(let i=0;i<X.length;i+=3){const v=[X[i]-m[12],X[i+1]-m[13],X[i+2]-m[14]];out[i]=dot(v,a)/l;out[i+1]=dot(v,b)/l;out[i+2]=dot(v,c)/l;}return out;}
