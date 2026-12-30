// R2860 계산 검사: 영웅이 부르는 영물 열 마리가 3D 모델로 나온다(적중 그림은 그대로 2D, 모델이 아직 없으면 예전 2D)
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),SRC=path.join(R,'client-source'),AS=path.join(R,'runtime-text');
let n=0,bad=0;const ok=(v,l,i)=>{n++;if(!v)bad++;console.log(v?'PASS':'FAIL',l,v?'':JSON.stringify(i??'').slice(0,300));};const read=f=>{try{return fs.readFileSync(f);}catch(_){return null;}},text=f=>(read(f)||'').toString();
const IDS=['phoenix','goshawk','drone','dart-frog','lamb','mammoth','clock-rabbit','tiger','chameleon','thunderbird'],near=(a,b,e)=>Math.abs(a-b)<=e;
// ── 1. 모델 ──
function glb(b){if(!b||b.length<20||b.readUInt32LE(0)!==0x46546C67)return null;const l=b.readUInt32LE(12),j=JSON.parse(b.slice(20,20+l)),bin=b.slice(28+l);const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],N={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],s={5126:4,5123:2,5122:2,5121:1,5120:1,5125:4}[a.componentType],st=v.byteStride||N*s,o=(v.byteOffset||0)+(a.byteOffset||0),f={5126:'readFloatLE',5123:'readUInt16LE',5122:'readInt16LE',5121:'readUInt8',5120:'readInt8',5125:'readUInt32LE'}[a.componentType],out=[];for(let k=0;k<a.count;k++){const r=[];for(let c=0;c<N;c++)r.push(bin[f](o+k*st+c*s));out.push(r);}return out;};return{j,acc};}
for(const id of IDS){const b=read(path.join(AS,'assets/r2860',id+'.glb')),g=glb(b);if(!g){ok(false,id+' 모델 파일',b?'깨짐':'없음');continue;}const {j,acc}=g;if(id==='lamb'||id==='mammoth'){/* R2865: 숙인 얼굴이 털 뭉치에 묻히던 둘은 고개를 15도쯤 들고 다닌다(머리를 드는 쪽이 -) */const up=['idle','run'].map(k=>{const a=j.animations.find(q=>q.name===k);let s=0;for(const c of a.channels)if(c.target.path==='rotation'&&['neck','head'].includes(j.nodes[c.target.node].name)){const Q=acc(a.samplers[c.sampler].output);let m=0;for(const q of Q)m+=2*Math.atan2(q[0],q[3])*180/Math.PI;s+=m/Q.length;}return s;});ok(up.every(v=>v<=-11&&v>=-20),id+' 고개를 15도쯤 들고 있음(쉬기·달리기)',up);}
 const pr=j.meshes[0].primitives[0],P=acc(pr.attributes.POSITION),W=acc(pr.attributes.WEIGHTS_0),J=acc(pr.attributes.JOINTS_0),I=acc(pr.indices),B=j.skins[0].joints.length;
 const lo=P.reduce((m,p)=>Math.min(m,p[1]),9),hi=P.reduce((m,p)=>Math.max(m,p[1]),-9),wide=P.reduce((m,p)=>Math.max(m,p[0]),-9)-P.reduce((m,p)=>Math.min(m,p[0]),9);
 ok(I.length/3>=4000&&I.length/3<=14000&&b.length<=420000,id+' 크기가 알맞음(삼각형 4천~1만4천, 420KB 아래)',[I.length/3,b.length]);
 ok(B>=5&&W.every((w,i)=>w[0]+w[1]+w[2]+w[3]===255&&J[i].every(k=>k<B)),id+' 뼈 무게 합과 번호가 맞음',B);
 ok(near(lo,0,.06)&&hi<.95&&wide>.14,id+' 발이 바닥, 옆에서만 보이는 판이 아님(두께)',{lo,hi,wide});
 const at=nm=>{let i=j.nodes.findIndex(q=>q.name===nm),z=0;while(i>=0){z+=(j.nodes[i].translation||[0,0,0])[2];i=j.nodes.findIndex(q=>(q.children||[]).includes(i));}return z;};ok(at(id==='drone'?'nose':'head')>at('hips')+.1,id+' 앞이 +Z');
 const A=Object.fromEntries((j.animations||[]).map(a=>[a.name,a]));ok(['idle','run','shot','leap'].every(k=>A[k]),id+' 동작 넷',Object.keys(A));if(!A.idle||!A.run)continue;
 for(const k of ['idle','run']){const gap=A[k].samplers.reduce((m,s)=>{const o=acc(s.output),q=o[0],z=o[o.length-1],un=q.length===4?32767:1;const d=Math.min(Math.hypot(...q.map((v,i)=>(v-z[i])/un)),Math.hypot(...q.map((v,i)=>(v+z[i])/un)));return Math.max(m,d);},0);ok(gap<.004,id+' '+k+' 은 끝과 처음이 이어짐',gap);}
 const mv=A.leap.samplers.reduce((m,s)=>{const o=acc(s.output);if(o[0].length!==4)return m;return Math.max(m,...o.map(q=>1-Math.abs(q.reduce((a,v,i)=>a+v*o[0][i],0))/32767**2));},0);ok(mv>.02,id+' 고유 스킬에서 몸이 크게 움직임',mv);}
// ── 2. 붙이는 파일 ──
const F='spirit-beast-3d-r2860.js',src=text(path.join(SRC,F)),w={performance:{now:()=>0},setInterval:()=>0,setTimeout:()=>0,location:{search:''},localStorage:{getItem:()=>null,setItem(){}},console,document:{baseURI:'http://x/'}};w.window=w;vm.createContext(w);let B3=null;try{vm.runInContext(src,w);B3=w.__STORYWORLD_BEAST3D_R2860__||null;}catch(e){console.log(String(e).slice(0,200));}
ok(!!B3,'새 파일이 열림');const pu=B3?.pure;
if(pu){const D=Math.PI/180,C=45*D,rel=y=>{let a=(y-C)%(2*Math.PI);if(a>Math.PI)a-=2*Math.PI;if(a<=-Math.PI)a+=2*Math.PI;return a/D;};
 ok(near(rel(pu.face(1,-1,C,1)),90,.01)&&near(rel(pu.face(-1,1,C,1)),-90,.01),'오른쪽·왼쪽으로 가면 그쪽 옆모습');
 ok(Math.abs(rel(pu.face(1,1,C,1)))>=25&&Math.abs(rel(pu.face(-1,-1,C,-1)))<=150,'정면·정뒤로는 돌지 않아 늘 생김새가 읽힘',[rel(pu.face(1,1,C,1)),rel(pu.face(-1,-1,C,-1))]);
 {const R=[];for(let k=0;k<24;k++){const t=k*Math.PI/12;R.push(Math.abs(rel(pu.face(Math.sin(t),Math.cos(t),C,1))));}ok(R.every(v=>v<=150),'온전한 뒷모습으로는 돌지 않음(R3900 사용자 "적이나 진행방향을 바라보면서": 위쪽 적을 볼 때는 뒤로도 돈다, 전에는 96도까지)',R.map(v=>+v.toFixed(0)));ok(R.every(v=>v>=25&&v<=150),'어느 쪽으로 가도 몸 길이가 읽히는 옆모습(2D 보다 짧은 덩어리로 안 보이게)',R.map(v=>+v.toFixed(0)));}
 {/* R2865: 날개 큰 영물이 영웅 몸에 붙어 한 덩어리로 보이지 않게 화면 옆으로 비켜 선다. 화면 가로 = x-y */const O={x:10,y:10},A=(id,x,y)=>{const p=pu.aside?.(id,{x,y,owner:O});return p?[p.x,p.y]:[NaN,NaN];},w=p=>(p[0]-p[1])/Math.SQRT2;
  const L=A('phoenix',9.02,10.1),Rr=A('phoenix',10.98,9.9),l0=(9.02-10.1)/Math.SQRT2;ok(near(w(L)-l0,-.4,.02)&&near(w(Rr)+l0,.4,.02),'영웅 곁의 불사조는 바깥쪽으로 0.4칸 더 비켜 선다',[w(L)-l0,w(Rr)+l0]);
  ok(near(L[0]+L[1],19.12,1e-6),'앞뒤 자리는 그대로');ok(JSON.stringify(A('phoenix',13,10))==='[13,10]','영웅에게서 떨어져 싸울 때는 제자리');ok(['tiger','clock-rabbit','dart-frog'].every(i=>JSON.stringify(A(i,9.02,10.1))==='[9.02,10.1]'),'몸이 작거나 긴 영물은 제자리');
  {let q=null,big=0;for(let d=.2;d<4;d+=.02){const p=A('phoenix',10-d/Math.SQRT2,10+d/Math.SQRT2),s=w(p)+d;if(q!==null)big=Math.max(big,Math.abs(s-q));q=s;}ok(big<.03,'멀어지며 제자리로 돌아올 때 튀지 않음',big);}
  ok((()=>{const p=pu.aside?.('phoenix',{x:1,y:2});return p&&p.x===1&&p.y===2;})(),'주인을 몰라도 제자리');}
 ok(rel(pu.face(1,1,C,1))>0&&rel(pu.face(1,1,C,-1))<0,'똑바로 앞이면 보던 쪽을 지킴');ok(Number.isFinite(pu.face(0,0,C,1))&&Number.isFinite(pu.face(NaN,1,C,1)),'방향이 비어도 값이 나옴');
 const L=(s,u)=>pu.leap({stage:s,u,t:u*.3});ok(L('wind',0)===0&&near(L('wind',1),.4,1e-6)&&near(L('dash',0),.4,1e-6)&&L('dash',1)>.54&&L('dash',1)<=.68&&L('leave',1)<=1&&L('leave',0)>=L('strike',1)-1e-6,'고유 스킬: 웅크림, 덮침, 내려찍음, 가라앉음이 판정 차례와 맞음');
 let up=true,p=-1;for(const [s,m] of [['wind',10],['dash',10],['strike',10],['leave',10]])for(let i=0;i<=m;i++){const v=L(s,i/m);if(v<p-1e-9)up=false;p=v;}ok(up,'되감기지 않음');
 const f=pu.foot({size:100,unit:50,lift:0},100/50);ok(near(f.k,2,1e-9)&&f.h===0,'2D 한 칸과 같은 크기, 발은 바닥',f);ok(pu.foot({size:100,unit:50,lift:.9}).h>.85,'나는 영물은 떠 있음');ok(pu.foot({size:0,unit:50,lift:0})===null&&pu.foot({size:NaN,unit:50,lift:0})===null,'크기가 비면 세우지 않음');}
{/* 영웅 3D 를 끈 사람에게는 영물도 예전 그림이고 모델 파일을 받지 않는다(CI r1305 가 잡음: 2D 로 보는 화면에서 영물 GLB 를 하나 받았다) */
 const set=v=>{w.__STORYWORLD_HWANDO3D_R1302__=v===null?undefined:{on:()=>v};},loads=()=>B3?.inspect().loads;w.__STORYWORLD_PHASE1__={controller:{state:{three:{scene:{},T:{},projection:{},renderer:{}}}}};
 set(false);B3?.preload('tiger');ok(B3?.on()===false&&loads()===0,'영웅 3D 를 끄면 영물 3D 도 꺼지고 파일을 받지 않음',[B3?.on(),loads()]);
 set(null);ok(B3?.on()===true,'영웅 3D 를 아직 모르면 켜진 것으로 봄');set(true);B3?.preload('tiger');ok(B3?.on()===true&&loads()===1,'영웅 3D 를 켜면 영물도 3D',[B3?.on(),loads()]);
 B3?.set(false);ok(B3?.on()===false,'영물 3D 만 따로 끌 수도 있음');B3?.set(true);delete w.__STORYWORLD_PHASE1__;set(null);}
// ── 3. 그리는 파일이 3D 에 맡기는가 ──
function paint(three,cast){const draws=[],calls=[],c={window:null,performance:{now:()=>0},document:{getElementById:()=>null},location:{protocol:'http:'},W:800,H:450,TILE:32,zoom:1.4,time:5,modal:null,loading:false,started:true,settings:{},actorHeight:()=>90,project:(x,y)=>({x:400+(x-y)*40,y:200+(x+y)*20}),console,
  Image:class{constructor(){this.naturalWidth=1024;this.naturalHeight=512;}set src(v){setImmediate(()=>this.onload?.());}decode(){return Promise.resolve();}},ctx:{save(){},restore(){},translate(){},scale(){},rotate(){},drawImage(i,x,y){draws.push(y);},scope(o,f){f();}}};c.window=c;c.SpiritBeastPassive={visuals:()=>[cast]};if(three)c.__STORYWORLD_BEAST3D_R2860__={preload:id=>calls.push('load:'+id),begin:()=>calls.push('begin'),body:(k,q)=>{calls.push(['body',q]);return three.ok;},echo:(k,i,q)=>{calls.push(['echo',i,q]);return three.ok;}};
 vm.createContext(c);vm.runInContext(text(path.join(SRC,'spirit-beast-render.js')),c);return c.SpiritBeastRender.preload(cast.id).then(()=>{draws.length=0;c.SpiritBeastRender.draw();c.SpiritBeastRender.draw();return{draws,calls};});}
const cast=o=>({id:'tiger',name:'호랑이',serial:3,phase:'companion',x:1,y:1,dx:1,dy:0,age:2,lastShot:1,lift:0,progress:.3,radius:1,scene:{enemies:[]},owner:{x:0,y:0,hp:1},target:null,blink:null,finish:null,...o});
(async()=>{let r=await paint({ok:true},cast());ok(r.draws.length===0&&r.calls.some(c=>c[0]==='body')&&r.calls.includes('load:tiger')&&r.calls.includes('begin'),'3D 가 맡으면 2D 몸을 안 그림',r);
 r=await paint({ok:false},cast());ok(r.draws.length===2&&r.draws.every(y=>y===0),'모델이 아직이면 2D 몸',r.draws);r=await paint(null,cast());ok(r.draws.length===2,'새 파일이 없어도 예전 그대로',r.draws);
 r=await paint({ok:true},cast({phase:'travel'}));ok(r.draws.length===0,'덤벼드는 잔상도 3D',r.draws);r=await paint({ok:true},cast({phase:'impact',progress:.2,age:.05}));ok(r.draws.length===2&&r.draws.every(y=>y===256)&&!r.calls.some(c=>c[0]==='body'),'적중 그림은 그대로',r);
 r=await paint({ok:true},cast({blink:{at:1.92,x:0,y:0,lift:0,tx:1,ty:1}}));ok(r.calls.filter(c=>c[0]==='echo').length>=2&&!r.draws.includes(0),'순간이동 잔상도 3D',r.draws);
 r=await paint({ok:true},cast({phase:'finish',finish:{stage:'dash',u:.5,t:.1,move:{rise:1,arc:1}}}));const q=r.calls.find(c=>c[0]==='body')?.[1];ok(r.draws.length===0&&q&&q.size>0&&q.opacity>.9&&q.unit>0,'고유 스킬도 3D',q);
 // ── 4. 실려 나가는가 ──
 const idx=text(path.join(AS,'index.html')),ver=text(path.join(R,'..','scripts/verify-r96-public.py')),man=text(path.join(R,'runtime-manifest.json'))+text(path.join(R,'runtime-inputs.json')),ci=text(path.join(R,'..','.github/workflows/pages.yml'));
 ok(idx.includes('./'+F)&&ver.includes(F)&&man.includes(F)&&ci.includes('r2860-cpu-check'),'화면·공개 점검·목록·CI 에 모두 들어감',[idx.includes('./'+F),ver.includes(F),man.includes(F),ci.includes('r2860-cpu-check')]);ok(IDS.every(i=>man.includes('assets/r2860/'+i+'.glb')),'모델 열 개가 목록에 있음');
 console.log(JSON.stringify({total:n,failed:bad}));process.exit(bad?1:0);})();
