// R2907 흰 천과 먹 획: 화면은 그리지 않는다
//  ① 네온의 흰 앞치마가 이어 치거나 달릴 때 칼날처럼 뻗어 서지 않는지(끝 마디가 땅으로 드리운 선에서 기운 각), 그러면서 굳지 않고 흔들리는지, 제 다리에 파묻히지 않는지
//  ② 라우렌의 먹 획이 창을 휘두르기 시작할 때부터 이어지는지(획이 서는 때, 창끝이 가장 빠른 때와의 사이)
//  ③ 기억사수의 흰 외투에서 테두리 껍데기가 점으로 새지 않는지(셰이더와 같은 셈: 1.35칸 부풀리고 뒤로 물림), 바깥 테에 먹이 덮이지 않는지
//  ⑤ 기억사수의 두 손이 선택 창 초상처럼 손끝까지 장갑인지
//  ④ 손대지 않은 영웅의 뼈·획·먹선 값은 한 값도 안 바뀌었는지(was.json, 고치기 전에 적음)
//  고치기 전: SRC=<예전 client-source> GLB=<예전 모델 폴더> node … → fail-first.txt.  WAS=1 이면 was.json 을 적는다
//  12-26 R2911·R2912: 달려 나갈 때 밑단이 한 박자 늦게 휘고(coat.lag) 꽁지머리가 정수리 위로 솟지 않게 해(mane.rise) bones 가운데 윤서하·미카엘라·라우렌·헌터의 줄만 다시 적음. 서서 치고 기술을 쓸 때는 비트까지 같은 것을 qa/r2911·r2912 의 ③ 이 본다
//  12-26 R2909: 달리거나 도는 동안 외투 자락의 기울기를 묶어(coat.hem) was.json 의 bones 가운데 일곱 영웅의 줄만 다시 적음. 서서 치고 기술을 쓸 때는 비트까지 같은 것을 qa/r2909 ③ 이 본다
//  R2917(12-26, 사용자가 시킨 새 총 드는 자세): bones 의 기억사수 값만 다시 적음(달리기 자세와 멈출 때 몸을 거두는 빠르기)
//  R3350·R3351(12-28, 사용자가 시킨 새 베기 자국): look 의 ego·slayer·lauren 값만 다시 적음
const fs=require('fs'),path=require('path'),vm=require('vm'),{load:body,S}=require('../r2902/body.cjs'),F=path.join(__dirname,'was.json'),{PI,sin,cos,min,max,abs,ceil,hypot,round}=Math,D=180/PI;let n=0,bad=0;
const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,v===undefined?'':JSON.stringify(v));},r1=x=>round(x*10)/10,mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const g={console,Math,Object,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,JSON,Number,String,Error,Map,Set,WeakMap,WeakSet,Symbol,Reflect,Promise,Proxy,isFinite,performance,Date,document:{querySelector:()=>null,addEventListener(){}},addEventListener(){},location:{search:''}};g.window=g;vm.runInNewContext(fs.readFileSync(S.SRC+'/hero-look-r1600.js','utf8'),g);const LOOK=g.__STORYWORLD_HERO_LOOK_R1600__,HE=LOOK.HEROES;
const chain=(k,cd)=>[[0,{calm:false}],...Array.from({length:k},(_,i)=>[.5+i*cd,{attack:{id:i+1,lead:.16,cd}}])],skill=s=>[[0,{calm:false}],[.5,{skill:{id:1,name:s}}]],span=(a,b)=>Array.from({length:round((b-a)*30)},(_,i)=>+(a+i/30).toFixed(4));
const fnv=(h,v)=>Math.imul(h^v,16777619)>>>0,bones=id=>{const m=S.load(id),rig=S.RIG.create(m.def,m,S.HE[id].body||{}),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0],view:[.612,.5,.612]},ev=[[.3,{moving:true,vel:[0,1]}],[1.1,{moving:false,vel:[0,0]}],[1.4,{attack:{id:1,lead:.2,cd:.5}}],[1.9,{attack:{id:2,lead:.2,cd:.5}}],[2.5,{skill:{id:1,name:'W'}}]];let k=0,h=2166136261;for(let i=0;i<210;i++){while(k<ev.length&&ev[k][0]<=i/60+1e-9)Object.assign(I,ev[k++][1]);if(I.moving)I.z+=m.speed/60;rig.step(1/60,I);if(i%3===0)for(let j=0;j<rig.GP.length;j++)h=fnv(h,round(rig.GP[j]*1e5));}return h;};
const IDS=Object.keys(S.HE),INKED=IDS.filter(id=>HE[id].trail?.ink),sweeps=id=>{const k=HE[id].trail.ink;return Array.from(LOOK.sweepOf(S.RIG,S.load(id),k.r0,k.r1,k.back),w=>w&&Array.from(w,x=>+x.toFixed(4)));};
const plain=id=>JSON.stringify(HE[id],(k,v)=>k==='body'||k==='back'||k==='inkIn'?undefined:v);
const now={bones:Object.fromEntries(IDS.map(id=>[id,bones(id)])),sweeps:Object.fromEntries(INKED.map(id=>[id,sweeps(id)])),inkIn:Object.fromEntries(IDS.map(id=>[id,HE[id].inkIn??null])),look:Object.fromEntries(IDS.map(id=>[id,[...plain(id)].reduce((h,c)=>fnv(h,c.charCodeAt(0)),2166136261)]))};
(async()=>{if(process.env.WAS){fs.writeFileSync(F,JSON.stringify(now)+'\n');console.log('적음');return;}const was=JSON.parse(fs.readFileSync(F));
 // ① 네온의 앞치마
 {const b=await body('neon'),ix=q=>b.nm.indexOf(q),C=[0,1,2,3].map(i=>ix('Skirt_F0_'+i)),SHOW=[['서기',[],[.5,1.5],8],['이어 치기',chain(5,.42),[.5,3],27],['느린 이어 치기',chain(5,.6),[.5,3.6],27],['달리기',[[.4,{moving:true}]],[.9,2.4],34],...['Q','W','E','R'].map(s=>[s,skill(s),[.53,.5+S.load('neon').clips[s].T],38])];
  for(const [what,ev,[a,z],lim] of SHOW){const tilt=[],in_=[],low=[];b.pose(ev,span(a,z),(V,rig)=>{const P=i=>[0,1,2].map(k=>rig.GP[i*3+k]),p=C.map(P),d=p[3].map((v,k)=>v-p[2][k]),L=hypot(...d);tilt.push(Math.acos(max(-1,min(1,-d[1]/L)))*D);low.push(p[3][1]);
    // 앞치마 마디와 두 허벅지·정강이 축 사이(cm)
    let q=9;for(const s of ['L','R'])for(const [u,w] of [['Thigh_','Shin_'],['Shin_','Foot_']]){const A=P(ix(u+s)),B=P(ix(w+s)),e=B.map((v,k)=>v-A[k]),E=e.reduce((x,v)=>x+v*v,0);for(const c of p.slice(1)){const t=max(0,min(1,e.reduce((x,v,k)=>x+v*(c[k]-A[k]),0)/E));q=min(q,hypot(...c.map((v,k)=>v-A[k]-e[k]*t)));}}in_.push(q*100);});
   ok(mean(tilt)<=lim,`① 네온 ${what}: 앞치마 끝이 드리운 선에서 고르게 ${lim}도 안(평균, 가장 큼)`,[r1(mean(tilt)),r1(max(...tilt))]);
   if(/치기/.test(what))ok(tilt.filter(x=>x>35).length/tilt.length<=.15,`① 네온 ${what}: 35도 넘게 뻗어 선 장면이 일곱에 하나 아래`,[tilt.filter(x=>x>35).length,tilt.length]);
   if(what!=='서기')ok(max(...tilt)-min(...tilt)>=12,`① 네온 ${what}: 굳은 판이 아니라 흔들린다(가장 큰 각과 작은 각의 차)`,r1(max(...tilt)-min(...tilt)));
   ok(min(...in_)>=4&&min(...low)>=.03,`① 네온 ${what}: 다리 축에서 4cm 밖, 끝이 땅 위`,[r1(min(...in_)),r1(min(...low)*100)]);}}
 // ② 먹 획
 {const w=now.sweeps.lauren;ok(w[1]&&w[1][0]<=-.10,'② 라우렌 둘째 타의 획이 닿기 0.1초 전에는 서 있다(시작, 끝)',w[1]);ok(w.slice(0,4).every(x=>x&&x[0]<=-.08&&x[1]>=.04),'② 라우렌 네 베기 모두 닿기 .08초 앞부터 닿은 뒤까지 이어진다(다섯째는 찌르기라 따로)',w);ok(JSON.stringify(w.filter((_,i)=>i!==1))===JSON.stringify(was.sweeps.lauren.filter((_,i)=>i!==1)),'② 라우렌 나머지 네 타의 획은 그대로');}
 // ③ 기억사수의 껍데기
 {const c=HE.gunner,b=await body('gunner',process.env.GLB),{I,T,X,NV}=b,G=.0046,PX=(c.line?.px??1.35)*.0092,LOW=c.line?.ink??.024,IN=c.inkIn,NX=460,NY=520,ss=(a,z,x)=>{x=min(1,max(0,(x-a)/(z-a)));return x*x*(3-2*x);},id=new Map(),rep=new Int32Array(NV);for(let i=0;i<NV;i++){const k=X[i*3]+','+X[i*3+1]+','+X[i*3+2];if(!id.has(k))id.set(k,id.size);rep[i]=id.get(k);}
  const jobs=[];b.pose([[.5,{moving:true}]],[.45,1.1,1.25],(V,rig)=>jobs.push([V,[0,1,2].map(k=>rig.GP[rig.ix.Pelvis*3+k])]));let dots=0,line=0,k=0;
  for(const [V,o] of jobs){const N=new Float64Array(id.size*3);for(let t=0;t<T;t++){const [a,p,q]=[0,1,2].map(v=>I[t*3+v]*3),u=[0,1,2].map(e=>V[p+e]-V[a+e]),w=[0,1,2].map(e=>V[q+e]-V[a+e]),m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(let v=0;v<3;v++)for(let e=0;e<3;e++)N[rep[I[t*3+v]]*3+e]+=m[e];}
   for(const yaw of [0,PI/2,PI,-PI/2]){const e=35/D,sy=sin(yaw),cy=cos(yaw),se=sin(e),ce=cos(e),P=new Float64Array(NV*3),Q=new Float64Array(NV*3);for(let i=0;i<NV;i++){const x=V[i*3]-o[0],y=V[i*3+1]-o[1],z=V[i*3+2]-o[2],d=x*sy+z*cy,h=x*cy-z*sy,v=y*ce-d*se,f=-(d*ce+y*se),j=rep[i]*3,L=hypot(N[j],N[j+1],N[j+2])||1,nx=N[j]/L,ny=N[j+1]/L,nz=N[j+2]/L,nd=nx*sy+nz*cy,ux=nx*cy-nz*sy,uy=ny*ce-nd*se,l=hypot(ux,uy)||1;
     P.set([h/G+NX/2,(v+1.1)/G,f+.02*ss(.05,.35,-(nd*ce+ny*se))],i*3);Q.set([(h+ux/l*PX)/G+NX/2,(v+uy/l*PX+1.1)/G,f+LOW+(IN-LOW)*ss(.14,.60,V[i*3+1])],i*3);}
    const Z=new Float32Array(NX*NY).fill(9),B=new Float32Array(NX*NY).fill(9),draw=(A,back,z)=>{for(let t=0;t<T;t++){const a=I[t*3]*3,p=I[t*3+1]*3,q=I[t*3+2]*3,x0=A[a],y0=A[a+1],x1=A[p],y1=A[p+1],x2=A[q],y2=A[q+1],R=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if((R<0)!==back||abs(R)<1e-12)continue;for(let y=max(0,ceil(min(y0,y1,y2)));y<=min(NY-1,max(y0,y1,y2));y++)for(let x=max(0,ceil(min(x0,x1,x2)));x<=min(NX-1,max(x0,x1,x2));x++){const u=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/R,v=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/R;if(u<0||v<0||u+v>1)continue;const d=A[a+2]*(1-u-v)+A[p+2]*u+A[q+2]*v,c=y*NX+x;if(d<z[c])z[c]=d;}}};draw(P,false,Z);draw(Q,true,B);
    for(let y=2;y<NY-2;y++)for(let x=2;x<NX-2;x++){const c=y*NX+x;if(B[c]>=Z[c])continue;if(Z[c]>8){line++;continue;}let m=0;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++)if(B[c+j*NX+i]<Z[c+j*NX+i])m++;if(m<=4)dots++;}k++;}}
  // 선택 창 초상처럼 손끝까지 짙은 장갑: 손가락 세모만 네 방향에서 보고 살색인 칸의 몫을 센다. 얼굴은 살색 그대로
  {const tie=b.tie(/^(Index|Middle|Ring|Pinky|Thumb)/),head=b.tie(/^Head/),skin=use=>{let q=0,m=0;for(const yaw of [0,PI/2,PI,-PI/2]){const w=b.view(X,yaw,10,[0,0,0],.004,400,520,use),cell=[];for(let o=0;o<w.F.length;o++)if(w.F[o]>=0)cell.push(o);for(const c of b.colours(w,cell)){m++;if(c[0]-c[2]>.08)q++;}}return[q/m,m];},f=skin(t=>tie[t]>.5),h=skin(t=>head[t]>.9);ok(f[1]>300&&f[0]<=.02,'⑤ 기억사수의 두 손은 손끝까지 장갑이다(살색인 칸의 몫, 본 칸)',[+f[0].toFixed(3),f[1]]);ok(h[0]>.02,'⑤ 얼굴의 살색은 그대로',+h[0].toFixed(3));}
  ok(dots/k<=10,'③ 기억사수 외투 위에 외톨이로 새는 먹점이 한 장면에 열 아래(서기·달리기, 네 방향. 남는 것은 팔과 몸처럼 정말 떨어진 윤곽의 끝)',r1(dots/k));ok(line/k>=1500,'③ 기억사수의 바깥 윤곽선은 그대로 선다(한 장면의 칸 수)',round(line/k));ok(c.paleIn-c.inkIn>=.10,'③ 먹선이 바깥 테보다 10cm 넘게 앞이라 테가 먹선을 덮지 않는다',[c.inkIn,c.paleIn]);}
 // ④ 그 밖은 그대로
 {const d=(k,skip)=>Object.keys(was[k]).filter(id=>!skip.includes(id)&&JSON.stringify(was[k][id])!==JSON.stringify(now[k][id]));ok(IDS.length>=9&&!d('bones',['neon']).length,'④ 네온 말고 모든 영웅의 뼈 자리는 달리기·멈춤·두 타·W 동안 한 값도 안 바뀜',d('bones',['neon']));ok(!d('sweeps',['lauren']).length,'④ 라우렌 말고 먹 획이 있는 영웅의 획은 그대로',[INKED.length,d('sweeps',['lauren'])]);ok(!d('inkIn',['gunner']).length&&!d('look',[]).length,'④ 그 밖의 겉모습 값은 모두 그대로',[d('inkIn',['gunner']),d('look',[])]);}
 console.log(bad?`FAIL ${bad}/${n}`:`PASS ${n}/${n}`);process.exit(bad?1:0);})();
