// 부조 인형 몹(표의 card:true, R1988~)의 공용 검사. 원화의 옆·앞·뒤와 공격 그림을 볼록한 판으로 세우고 격자 뼈로 움직이는 몹이라 입체 몸 검사(lib·flo·gate)와 재는 것이 다르다.
//  ① 판정: 켬이면 새 모델 하나, 끔·자동 검사·보스·다른 이름은 2D 그대로, 쓰러질 때도 새 모델.
//  ② 그리는 규칙: 방향 고르기(앞·옆·뒤, 왼쪽은 거울, 경계에서 떨지 않음), 공격 그림을 쓰는 때, 먹선 껍질 없음, 크기.
//  ③ 파일: 그물 여섯·뼈대 하나·동작 열다섯, 닿는 순간 .50, 그림을 바꿀 때 어긋남, 걷기 이음·폭, 바닥, 쓰러짐, 그물 접힘.
//  화면은 따로(헤드리스), GPU 실기기는 미검증.
const {spawnSync}=require('child_process'),fs=require('fs'),assert=require('assert');
const {world,run,spy,settle,room0,read,siblings,ROOT,CS,RT}=require('./lib.cjs').tools,VIEWS=['S','F','B'],CLIPS=['Idle','Walk','Attack','Hit','Death'];
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;},eq=(a,b,m)=>{assert.strictEqual(a,b,m);n++;};
/** GLB 를 읽어 (그물, 동작, 시각)의 꼭짓점 자리를 셈한다. 뼈는 옮기기만 한다 */
function open(file){const b=fs.readFileSync(file),jl=b.readUInt32LE(12),g=JSON.parse(b.slice(20,20+jl).toString('utf8')),bin=b.slice(20+jl+8),T={5120:['readInt8',1,127],5121:['readUInt8',1,255],5122:['readInt16LE',2,32767],5123:['readUInt16LE',2,65535],5126:['readFloatLE',4,1]},C={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
 const acc=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],[f,z,q]=T[a.componentType],k=C[a.type],st=v.byteStride||z*k,o=[];for(let r=0;r<a.count;r++){const w=[];for(let c=0;c<k;c++){const x=bin[f]((v.byteOffset||0)+(a.byteOffset||0)+r*st+c*z);w.push(a.normalized?Math.max(-1,x/q):x);}o.push(w);}return o;};
 const skin=g.skins[0],ibm=acc(skin.inverseBindMatrices),mesh={};for(const nd of g.nodes)if(nd.mesh!=null){const p=g.meshes[nd.mesh].primitives[0];mesh[nd.name]={P:acc(p.attributes.POSITION),J:acc(p.attributes.JOINTS_0),W:acc(p.attributes.WEIGHTS_0),I:acc(p.indices).map(x=>x[0]),skin:nd.skin};}
 const clip={};for(const a of g.animations)clip[a.name]=a.channels.map(c=>({n:c.target.node,p:c.target.path,t:acc(a.samplers[c.sampler].input).map(x=>x[0]),v:acc(a.samplers[c.sampler].output)}));
 const dur=Object.fromEntries(Object.entries(clip).map(([k,c])=>[k,Math.max(...c.map(q=>q.t[q.t.length-1]))])),at=(c,t)=>{let i=0;while(i<c.t.length-2&&c.t[i+1]<=t)i++;const f=Math.max(0,Math.min(1,(t-c.t[i])/(c.t[i+1]-c.t[i]||1)));return c.v[i].map((x,k)=>x*(1-f)+c.v[i+1][k]*f);};
 const pose=(m,name,t)=>{const M=mesh[m],pos={};for(const c of clip[name])pos[c.n]=at(c,t);const B=skin.joints.map((nd,i)=>{const p=pos[nd]||g.nodes[nd].translation||[0,0,0],q=ibm[i];return [q[0],p[0]+q[12],p[1]+q[13],p[2]+q[14]];});return M.P.map((p,i)=>{const r=[0,0,0];for(let k=0;k<4;k++){const w=M.W[i][k];if(!w)continue;const b=B[M.J[i][k]];for(let c=0;c<3;c++)r[c]+=w*(b[0]*p[c]+b[c+1]);}return r;});};
 return {g,mesh,clip,dur,pose,bytes:b.length,card:g.nodes[0].extras?.card};}
const mm=(P,a)=>{let lo=1e9,hi=-1e9;for(const p of P){lo=Math.min(lo,p[a]);hi=Math.max(hi,p[a]);}return [lo,hi];},mid=(P,a)=>P.reduce((s,p)=>s+p[a],0)/P.length;
const area=(P,I,k)=>{const [a,b,c]=[P[I[k]],P[I[k+1]],P[I[k+2]]];return ((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;};
/** m = {kind, name, zone, glb, art, others, reach?, quick?, steps?(걷는 그림을 쓰는 몹)} */
async function one(m){const home=x=>room0(m.zone,x),ART=m.art+'walk_side6.webp',SRC=[ART,m.art+'atk_side6.webp','r409:o:1'];
 // ① 판정
 for(const src of SRC){const q=await run({room:home()},{name:m.name},src);eq(q.kind,m.kind,'종류 '+src);eq(q.neu,1,'새 모델 하나 '+src);eq(q.asked.filter(x=>x!=='r1410:'+m.kind).length,0,'다른 모델과 겹치지 않음 '+q.asked);}
 for(const nm of [m.name+' · 짙은 형상',m.name+' 증원','중간보스 · '+m.name])eq((await run({room:home()},{name:nm},ART)).kind,m.kind,nm);
 {const q=await run({mode:'off',room:home()},{name:m.name},ART);eq(q.asked.length+q.neu,0,'끔 2D 그대로');}
 eq((await run({mode:null,webdriver:true,room:home()},{name:m.name},ART)).neu,0,'단추를 안 고른 자동 검사 화면은 2D');eq((await run({room:home()},{name:m.name,boss:true},ART)).neu,0,'보스 표시는 건드리지 않음');
 for(const nm of m.others||[])ok((await run({room:home()},{name:nm},'assets/m/other.webp')).kind!==m.kind,'다른 이름 '+nm);
 {const w=world({room:home()}),asked=spy(w),e={id:'t1',hp:9,name:m.name};w.draw(e,ART);await settle();asked.length=0;w.gone(e,ART);ok(asked.includes('r1410:'+m.kind),'쓰러질 때도 새 모델');}
 const A=(await run({room:home()},{name:m.name},ART)).api,sib=siblings();eq(sib[m.kind]?.[0],m.glb,'표의 파일');eq(sib[m.kind]?.[1],m.name,'표의 이름');ok(A.isCard(m.kind),'표의 card');eq(A.shells(m.kind).length,0,'먹선과 테는 그림에 구워 있어 껍질을 덧대지 않음');eq(A.turn(m.kind,1),0,'돌려세우기 없음');
 for(const f of ['walk_side6','walk_down4','walk_up4','atk_side6','atk_down6','atk_up6'])ok(fs.existsSync(RT+m.art+f+'.webp'),'원화 보존 '+f);
 // ③ 파일
 const M=open(RT+m.glb),{g,mesh,dur,pose,card}=M;ok(M.bytes<9.5e5,'0.95MB 아래 '+M.bytes);const NOW=(c,v,t)=>{let k='0';for(const [t0,a] of card.art[c+v]||[])if(t>=t0)k=a;return v+k;};for(const v of VIEWS)for(const k of '01')ok(mesh[v+k],'그물 '+v+k);for(const [c,l] of Object.entries(card.art)){ok(dur[c]!=null,'있는 동작 '+c);for(const [t,a] of l)ok(mesh[c.slice(-1)+a]&&t>=0&&t<dur[c],'있는 그림 '+c+' '+a);}for(const k of Object.keys(mesh))ok(/0$/.test(k)||Object.entries(card.art).some(([c,l])=>l.some(q=>c.slice(-1)+q[1]===k)),'쓰지 않는 그물 없음 '+k);eq(g.skins.length,1,'뼈대 하나');ok(g.skins[0].joints.length<=40,'뼈 '+g.skins[0].joints.length);eq(g.images.length,1,'그림 한 장');eq(Object.keys(dur).sort().join(),CLIPS.flatMap(c=>VIEWS.map(v=>c+v)).sort().join(),'동작 열다섯');
 const tri=Object.values(mesh).map(q=>q.I.length/3);ok(Math.max(...tri)<4500&&tri.reduce((a,b)=>a+b)<20000,'삼각형 '+tri);for(const v of VIEWS){const l=card.art['Attack'+v];eq(l.length,3,'공격 그림 한 번 '+v);ok(l[0][0]===0&&l[0][1]==='0'&&l[2][1]==='0'&&l[1][1]==='1'&&l[1][0]>.36&&l[1][0]<.5&&l[2][0]>.56&&l[2][0]<.9,'공격 그림을 쓰는 때 '+l);}ok(card.h>.8&&card.h<2.6&&card.px>=card.h-.02&&card.px<card.h+.4,'키 '+card.h+' 2D 로 잰 키 '+card.px);
 for(const v of VIEWS){const [,[s0],[s1]]=card.art['Attack'+v],at=(c,t)=>pose(NOW(c,v,t),c+v,t),D=c=>dur[c+v],rest=at('Idle',0),h=mm(rest,1)[1]-mm(rest,1)[0],N=20,all=c=>Array.from({length:N+1},(_,i)=>at(c,D(c)*i/N*.9999));
  ok(D('Attack')>.99&&D('Attack')<1.01&&D('Hit')<=.5&&D('Death')<=1.6&&D('Walk')>=.6&&D('Walk')<=1.4&&D('Idle')>=1.6,v+' 동작 길이');
  for(const c of ['Idle','Walk']){const Q=all(c);let j=0;Q[0].forEach((p,i)=>{j=Math.max(j,Math.hypot(p[0]-Q[N][i][0],p[1]-Q[N][i][1]));});ok(j<.02,v+' '+c+' 이음 '+j.toFixed(3));let mv=0;Q[0].forEach((p,i)=>{let a=1e9,b=-1e9,e=1e9,f=-1e9;for(const q of (m.steps&&c==='Walk'?[Q[0],Q[N]]:Q)){a=Math.min(a,q[i][0]);b=Math.max(b,q[i][0]);e=Math.min(e,q[i][1]);f=Math.max(f,q[i][1]);}mv=Math.max(mv,b-a,f-e);});if(m.steps&&c==='Walk'){/* 그림이 바뀌므로 꼭짓점 대신 발치(아래 1/4)의 너비와 온몸의 높이가 얼마나 달라지는지 본다 */const R=q=>{let a=0,b=1e9;for(const P of Q){const y0=mm(P,1),x=mm(P.filter(p=>p[1]<y0[0]+h*.25),0),r=q?y0[1]:x[1]-x[0];a=Math.max(a,r);b=Math.min(b,r);}return a-b;};mv=Math.max(R(0),R(1));}
   ok(mv>h*(c==='Walk'?.09:.03),v+' '+c+' 움직임 '+(mv/h).toFixed(3));for(const P of Q)ok(mm(P,1)[0]>-.05,v+' '+c+' 바닥 위 '+mm(P,1)[0].toFixed(3));}
  // 다리로 걷는 몹(m.steps): 걷는 그림을 차례로 끼운다. 옆 여섯·앞뒤 넷이 모두 나오고, 바뀔 때 몸이 튀지 않아야 한다
  if(m.steps){const l=card.art['Walk'+v]||[],T=dur['Walk'+v],K=v==='S'?6:4;eq(new Set(l.map(q=>q[1])).size,K,v+' 걷는 그림 '+K+'장');eq(l[0]?.[1],'0',v+' 걷기는 선 그림에서 시작');eq(l[l.length-1]?.[1],'0',v+' 걷기는 선 그림으로 돌아옴');
   for(let i=1;i<l.length;i++){const p=pose(v+l[i-1][1],'Walk'+v,l[i][0]-2e-4),q=pose(v+l[i][1],'Walk'+v,l[i][0]+2e-4);for(const k of [0,1]){const x=mid(p,k)-mid(q,k);ok(Math.abs(x)<h*.05,v+' 걷는 그림 '+i+' 바꿀 때 자리 '+(x/h).toFixed(3));}ok(l[i][0]-l[i-1][0]<T/K*1.05,v+' 걷는 그림이 고르게 바뀜');}}
  {const a=pose(v+'0','Attack'+v,s0-2e-4),b=pose(v+'1','Attack'+v,s0+1e-4),c=pose(v+'1','Attack'+v,s1-2e-4),d=pose(v+'0','Attack'+v,s1+1e-4);for(const [p,q,t] of [[a,b,'넣을 때'],[c,d,'뺄 때']])for(const k of [0,1]){const x=mid(p,k)-mid(q,k);/* 몸 한가운데로 잰다: 새로 뻗는 칼날·잎이 있으면 바깥 상자는 늘 달라진다 */ok(Math.abs(x)<h*.11,v+' 그림을 '+t+' 자리 '+(x/h).toFixed(3));}}
  {const z=at('Attack',0),hit=at('Attack',.5),pre=at('Attack',.34),end=at('Attack',.9999);if(v==='S'){const F=t=>mm(at('Attack',t),0)[1],best=Math.max(...Array.from({length:41},(_,i)=>F(i/40)));ok(F(.5)>best-.05,'닿는 순간(.50)에 가장 앞 '+F(.5).toFixed(2)+'/'+best.toFixed(2));ok(F(.5)-F(0)>(m.reach??.34),'앞으로 뻗음 '+(F(.5)-F(0)).toFixed(2));ok(F(.5)-F(.4)>(m.quick??.25),'마지막 .1초에 빠르게 '+(F(.5)-F(.4)).toFixed(2));ok(mid(pre,0)<mid(z,0)-.04*h,'먼저 뒤로 물러 겨눔 '+(mid(pre,0)-mid(z,0)).toFixed(2));}
   else if(v==='F')ok(mm(hit,1)[0]<mm(z,1)[0]-.10,'앞 공격은 우리 쪽(아래)으로 '+(mm(hit,1)[0]-mm(z,1)[0]).toFixed(2));else ok(mm(hit,1)[0]>mm(z,1)[0]+.08,'뒤 공격은 저쪽(위)으로 '+(mm(hit,1)[0]-mm(z,1)[0]).toFixed(2));
   let j=0;z.forEach((p,i)=>{j=Math.max(j,Math.hypot(p[0]-end[i][0],p[1]-end[i][1]));});ok(j<.05,v+' 제자리로 돌아옴 '+j.toFixed(3));}
  {const Q=all('Death'),E=Q[N],w=mm(E,0),y=mm(E,1);ok(y[0]>-.09&&y[0]<.08,v+' 쓰러진 몸이 바닥에 '+y[0].toFixed(3));ok(y[1]-y[0]<h*.62,v+' 낮게 쓰러짐 '+((y[1]-y[0])/h).toFixed(2));ok(w[1]-w[0]>(y[1]-y[0])*1.25,v+' 옆으로 퍼짐');const e=at('Death',D('Death')*.86);let j=0;E.forEach((p,i)=>{j=Math.max(j,Math.hypot(p[0]-e[i][0],p[1]-e[i][1]));});ok(j<.12*h,v+' 끝에서 멎음 '+j.toFixed(3));for(const P of Q)ok(mm(P,1)[0]>-.10,v+' 쓰러지며 바닥을 뚫지 않음');}
  // 그물 접힘: 어느 순간에도 뒤집힌 세모가 거의 없어야 그림이 구겨지지 않는다
  for(const c of CLIPS)for(const t of [0,.25,.34,.5,.62,.8,1].map(x=>x*D(c)*.9999)){const k=NOW(c,v,t),I=mesh[k].I,P=pose(k,c+v,t);let bad=0;for(let i=0;i<I.length;i+=3)if(area(P,I,i)<=0)bad++;ok(bad/(I.length/3)<.006,v+' '+c+' '+t.toFixed(2)+' 접힌 세모 '+(bad/(I.length/3)*100).toFixed(2)+'%');}}
 return tri.reduce((a,b)=>a+b);}
/** 그리는 규칙(순수 함수): 라운드마다 한 번 */
async function rules(zone,name,kind,art){const A=(await run({room:room0(zone)},{name},art)).api,V=A.cardView,D=Math.PI/180,C=Math.PI/4,at=(d,p)=>V(C+d*D,p||null);
 for(const [d,v,s] of [[0,'F',1],[20,'F',1],[-20,'F',1],[24,'S',1],[45,'S',1],[90,'S',1],[-45,'S',-1],[-90,'S',-1],[130,'S',1],[-130,'S',-1],[156,'S',1],[160,'B',1],[180,'B',1],[-160,'B',1],[450,'S',1],[-450,'S',-1]]){const q=at(d);eq(q.v,v,'방향 '+d);if(v==='S')eq(q.m,s,'거울 '+d);else eq(q.m,1,'앞·뒤는 뒤집지 않음 '+d);}
 for(let d=-720;d<=720;d+=3)ok(Math.abs(at(d).off)<=10.01*D,'판을 많이 돌리지 않음 '+d);
 for(const [d,v,p] of [[30,'F','F'],[34,'S','F'],[24,'S','S'],[20,'F','S'],[150,'B','B'],[146,'S','B'],[156,'S','S'],[-30,'F','F'],[-150,'B','B']])eq(at(d,{v:p,m:1,off:0}).v,v,'2D 그림(R1377)과 같은 문턱: '+p+' 에서 '+d);for(const e of [22,32,148,158,-22,-32,-148,-158]){let p=at(e-6),c=0;for(let i=0;i<40;i++){const q=at(e+(i%2?1.5:-1.5),p);if(q.v!==p.v)c++;p=q;}ok(c<=1,'경계에서 떨지 않음 '+e+' '+c);}
 {let p=at(178),c=0;for(let i=0;i<20;i++){const q=at(i%2?179:-179,p);if(q.v!==p.v||q.m!==p.m)c++;p=q;}eq(c,0,'바로 뒤에서 떨지 않음');}
 {const q=V(NaN,null);eq(q.v,'F','깨진 방향은 앞');ok(Number.isFinite(q.off),'깨진 방향의 돌림');}
 const O=A.cardArt,Q=[[0,'0'],[.44,'1'],[.76,'0']];eq(O(Q,.43),'0','준비는 선 그림');eq(O(Q,.44),'1','닿기 직전부터 공격 그림');eq(O(Q,.5),'1','닿는 순간');eq(O(Q,.76),'0','되돌아옴');eq(O(Q,0),'0','처음');eq(O(Q,-1),'0','처음보다 앞');eq(O(Q,9),'0','끝난 뒤');eq(O([[0,'0'],[.2,'a'],[.4,'b']],.3),'a','걷기 그림');for(const x of [null,undefined,[]])eq(O(x,.5),'0','값이 없으면 선 그림');
 // 멀리서 쏘기(R1210)와 남은 준비 시간(rangedWindup)은 닿는 순간 상태가 사라진다 → 뻗은 자세를 끊지 않고 끝까지 잇는다. 근접 공격·준비 중 끊김·죽음·다른 몹은 그대로
 {const W=(await run({room:room0(zone)},{name},art)),P=W.api.choosePose,S=W.api.strikeTime,I=(x={})=>({kind,card:{},flash:0,hitAt:NaN,deadAt:NaN,strikeT:0,strikeRw:0,actions:{hit:{clip:{duration:.34}},attack:{clip:{duration:1}}},w:{},poseT:0,...x}),E=x=>({id:'c1',hp:9,x:0,y:0,state:'idle',flash:0,...x});
  const go=(i,e,t)=>{const p=P(i,e,false,t);if(p!==i.pose){i.pose=p;i.strikeT=0;i.strikeRw=0;}if(p==='attack')S(i,e,1,.5,.05);return p;};
  {const i=I(),e=E({state:'attack',rangedWindup:.6});let t=0;for(;e.rangedWindup>1e-6;e.rangedWindup=Math.max(0,e.rangedWindup-.05),t+=.05)eq(go(i,e,t),'attack','겨누는 동안');ok(i.strikeT>.4,'준비가 거의 끝남 '+i.strikeT);e.state='idle';e.rangedWindup=0;let seen=0,last=0,k=0;while(go(i,e,t+=.05)==='attack'&&k++<40){ok(i.strikeT>=last,'되감지 않음');last=i.strikeT;if(last>=.5&&last<.76)seen++;}ok(seen>=3,'쏜 뒤 뻗은 자세가 보임 '+seen);ok(k>=7&&k<=12,'짧게 잇고 끝남 '+k);eq(go(i,e,t+=.05),'idle','그 뒤 서기');}
  {const i=I(),e=E({state:'attack',rangedWindup:.6});go(i,e,0);e.rangedWindup=.4;go(i,e,.2);e.state='idle';e.rangedWindup=0;eq(go(i,e,.25),'idle','겨누다 끊기면 바로 서기');}
  {const i=I(),e=E({state:'attack',rangedWindup:.1});go(i,e,0);e.rangedWindup=.02;go(i,e,.1);e.state='idle';e.rangedWindup=0;eq(P(i,e,true,.15),'death','쏜 뒤라도 쓰러지면 쓰러짐');e.flash=.2;eq(P(i,e,false,.15),'hit','쏜 뒤 맞으면 피격');}
  {const i=I(),e=E({state:'attack',attack:{elapsed:.9,shape154:{windup:.5,active:.1,recovery:.3}}});go(i,e,0);e.attack=null;e.state='idle';eq(go(i,e,.05),'idle','근접 공격은 끝나면 바로 서기');}
  {const i=I({card:null,kind:'clothWatcher'}),e=E({state:'attack',rangedWindup:.05});go(i,e,0);e.rangedWindup=0;e.state='idle';eq(go(i,e,.05),'idle','입체 몹은 그대로');}}
 // 다른 몹은 그대로
 ok(!A.isCard('rootTracker')&&!A.isCard('없는것'),'입체 몹은 card 아님');eq(A.shells('rootTracker').length,2,'입체 몹의 먹선과 테 그대로');ok(Math.abs(A.turn('gate01',C+Math.PI/2)+28*D)<1e-6,'입체 몹의 돌려세우기 그대로');eq(read(CS+'mob-3d-hf-r1410.js'),read(RT+'mob-3d-hf-r1410.js'),'사본 같음');eq(read(CS+'mob3d-master-r1396.js'),read(RT+'mob3d-master-r1396.js'),'사본 같음 단추');}
module.exports=(round,file,L)=>{const only=process.argv[2];
 if(only){const m=L.find(q=>q.kind===only);if(!m){console.error('모르는 몹 '+only);process.exit(1);}(async()=>{if(m===L[0])await rules(m.zone,m.name,m.kind,m.art+'walk_side6.webp');const t=await one(m);console.log(round+' '+m.name+' cpu-check PASS '+n+' (세모 '+t+')');})().catch(e=>{console.error('FAIL '+m.name+' after '+n+': '+e.message);process.exit(1);});return;}
 for(const m of L){const r=spawnSync(process.execPath,[file,m.kind],{encoding:'utf8'});process.stdout.write(r.stdout);if(r.status){process.stderr.write(r.stderr);process.exit(1);}}
 console.log(round+' cpu-check PASS '+L.length+'종');};
module.exports.open=open;
