// R4201 1부 일반 몹의 공격 예고와 피격이 전투 시야에서 읽히나 — 진짜 three.js 로 모델을 움직여 72화소 실루엣으로 재는 검사(화면 검증 아님)
// 완료 조건
//  1 예고(닿기 전 65% 자세)와 피격(.1초)의 실루엣이 서 있는 모습과 뚜렷이 다르다. 양쪽 옆에서 본 평균으로 잰다.
//  2 친 뒤 .1초에 무기나 몸이 더 나아가 '끝까지 휘두른' 자세가 있다(닿은 자세와 다르다).
//  3 발은 땅에 붙어 있다(원래 동작에서 키의 3% 안), 땅 밑으로 더 꺼지지 않는다(키의 3% 안), 닿는 순간 치는 끝이 원래보다 덜 나가지 않는다(키의 6% 안).
//  4 동작의 처음과 끝은 원래 그대로라 이어질 때 튀지 않고, 이웃한 장면 사이에 갑자기 튀지 않는다.
//  5 표에 없는 몹과 꺼 둔 때는 한 값도 안 바뀐다. 셈은 읽을 때 한 번뿐이고 몹 하나에 짧다.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import os from 'node:os';import {fileURLToPath,pathToFileURL} from 'node:url';import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
const HERE=path.dirname(fileURLToPath(import.meta.url)),R=path.join(HERE,'..','..'),RT=path.join(R,'runtime-text'),SRC=process.env.R4201_SRC||path.join(R,'client-source'),read=f=>{try{return fs.readFileSync(path.join(SRC,f),'utf8');}catch(_){return '';}};
const main=read('mob-3d-hf-r1410.js'),glb={};for(const re of [/^\s*(\w+):\{glb:'([^']+)'/gm,/^\s*(\w+):\['(assets\/[^']+\.glb)'/gm,/TABLE\.(\w+)=\['(assets\/[^']+\.glb)'/g])for(const m of main.matchAll(re))glb[m[1]]=m[2];
// 1부(정원~천사의 가면) 방에 서는 일반 몹
const KEYS='rootTracker,erosionSentry,rootRetainer,ashMoth,eggKeeper,webBoundGuard,mudSpider,memoryCarrier,ramDemon,swampSpirit,bogMage,swampTracker,scentTracker,pursuerAngel,homeSexton,bucklerComrade,namelessComrade,stitchedHerald,wardenKnight,pilgrimDemon,pillarCaster,pillarGargoyle,hellgateSentry,homeBrazier,circleAngel,coatRestrainer,corridorScream,infectedMedic,stabilizer,lampAngel,clothWatcher,vialCarrier,prideMask,glassWraith2,fallenGuard,denialRemnant,marketSuspect,drugCraver,ruinCore,sentryAngel,refusalMask,superegoEroded'.split(',');
// 떠 있는 몸은 발을 땅에 대지 않는다
const FLOAT='ashMoth,swampSpirit,circleAngel,clothWatcher,prideMask,glassWraith2,denialRemnant,ruinCore,refusalMask,superegoEroded'.split(',');
const NEED={aim:.40,hit:.34,over:.16};
const boot=()=>{const c={console,Math,Object,Map,Set,WeakMap,Number,Array,Float32Array,Infinity,Promise,performance,setTimeout,localStorage:{getItem:()=>null,setItem(){}}};c.window=c;vm.createContext(c);for(const f of ['mob-strike-hand-r4200.js','mob-bold-r4201.js'])vm.runInContext(read(f),c);return c;};
if(!isMainThread){
 const T=await import(pathToFileURL(path.join(R,'../docs/vendor/three/build/three.module.js')).href);globalThis.self??=globalThis;
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'r4201-'));fs.mkdirSync(tmp+'/build');fs.writeFileSync(tmp+'/package.json','{"type":"module"}');fs.writeFileSync(tmp+'/build/three.module.js',`export * from ${JSON.stringify(pathToFileURL(path.join(R,'../docs/vendor/three/build/three.module.js')).href)};`);fs.cpSync(path.join(RT,'vendor/three/examples'),tmp+'/examples',{recursive:true});
 const {GLTFLoader}=await import(pathToFileURL(tmp+'/examples/jsm/loaders/GLTFLoader.js').href),{MeshoptDecoder}=await import(pathToFileURL(tmp+'/examples/jsm/libs/meshopt_decoder.module.js').href);await MeshoptDecoder.ready;fs.rmSync(tmp,{recursive:true,force:true});
 const bare=b=>{const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n));for(const m of j.materials||[])for(const k of Object.keys(m))if(k!=='name')delete m[k];delete j.textures;delete j.images;let s=Buffer.from(JSON.stringify(j));s=Buffer.concat([s,Buffer.alloc((4-s.length%4)%4,32)]);const h=Buffer.alloc(20);b.copy(h,0,0,20);h.writeUInt32LE(s.length,12);const o=Buffer.concat([h,s,b.subarray(20+n)]);o.writeUInt32LE(o.length,8);return o.buffer.slice(o.byteOffset,o.byteOffset+o.length);};
 const c=boot(),hand=c.__STORYWORLD_STRIKE_HAND_R4200__,bold=c.__STORYWORLD_MOB_BOLD_R4201__,v=new T.Vector3(),FEET=/^(ft|foot|toe|cR|cL|ftf|fth)\d?[LR]?\d?$/;
 for(const {k,f} of workerData){const o={k};try{const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bare(fs.readFileSync(f)),''),S=g.scene,pick=re=>g.animations.find(a=>re.test(a.name)),idle=pick(/^idle/i),attack=pick(/^attack/i),hit=pick(/^hit/i),at=attack.duration*.5;
  const h=hand?.tune({scene:S,attack,idle,T,at})||null,ms=[],by={};S.traverse(b=>{if(b.isSkinnedMesh)ms.push(b);by[b.name]??=b;});const feet=Object.values(by).filter(b=>b.isBone&&FEET.test(b.name));
  const vs=ms.map(e=>({e,n:e.geometry.attributes.position.count,ix:e.geometry.index?.array||Uint32Array.from({length:e.geometry.attributes.position.count},(_,i)=>i)}));
  const shot=(clip,t)=>{const m=new T.AnimationMixer(S);const a=m.clipAction(clip);a.reset().play();a.time=Math.min(clip.duration*.9999,t);m.update(0);S.updateMatrixWorld(true);const P=vs.map(q=>{const p=new Float32Array(q.n*3);for(let i=0;i<q.n;i++){q.e.getVertexPosition(i,v);v.applyMatrix4(q.e.matrixWorld);p.set([v.x,v.y,v.z],i*3);}return p;}),F=feet.map(b=>v.setFromMatrixPosition(b.matrixWorld).toArray()),tip=(h?.grip||[]).map(q=>v.fromArray(q.local).applyMatrix4(by[q.bone].matrixWorld).toArray());m.stopAllAction();m.uncacheRoot(S);return {P,F,tip,lo:Math.min(...P.map(p=>{let y=9e9;for(let i=1;i<p.length;i+=3)y=Math.min(y,p[i]);return y;}))};};
  const I=shot(idle,0);let hi=-9e9;for(const p of I.P)for(let i=1;i<p.length;i+=3)hi=Math.max(hi,p[i]);const H=hi-I.lo;
  // 눈높이 18도, 화면 왼쪽을 보는 몸과 오른쪽을 보는 몸
  const N=150,U=72/H,mask=(P,yaw)=>{const M=new Uint8Array(N*N),cy=Math.cos(yaw),sy=Math.sin(yaw),ce=Math.cos(.314),se=Math.sin(.314);P.forEach((p,j)=>{const ix=vs[j].ix,X=new Float32Array(p.length/3),Y=new Float32Array(p.length/3);for(let i=0;i<X.length;i++){const x=p[i*3]*cy-p[i*3+2]*sy,z=p[i*3]*sy+p[i*3+2]*cy;X[i]=N/2+x*U;Y[i]=N*.78-((p[i*3+1]-I.lo)*ce-z*se)*U;}
    for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],d=ix[i+2],x0=Math.max(0,Math.floor(Math.min(X[a],X[b],X[d]))),x1=Math.min(N-1,Math.ceil(Math.max(X[a],X[b],X[d]))),y0=Math.max(0,Math.floor(Math.min(Y[a],Y[b],Y[d]))),y1=Math.min(N-1,Math.ceil(Math.max(Y[a],Y[b],Y[d]))),D=(X[b]-X[a])*(Y[d]-Y[a])-(X[d]-X[a])*(Y[b]-Y[a]);if(Math.abs(D)<1e-9)continue;
     for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const s=((x-X[a])*(Y[d]-Y[a])-(X[d]-X[a])*(y-Y[a]))/D,t=((X[b]-X[a])*(y-Y[a])-(x-X[a])*(Y[b]-Y[a]))/D;if(s>=-.02&&t>=-.02&&s+t<=1.02)M[y*N+x]=1;}}});return M;};
  const YAW=[.95,-.95],far=(A,B)=>YAW.reduce((s,y)=>{const a=mask(A.P,y),b=mask(B.P,y);let n=0,u=0;for(let i=0;i<a.length;i++){n+=a[i]&b[i];u+=a[i]|b[i];}return s+(1-n/u)/2;},0);
  const TS=Array.from({length:21},(_,i)=>attack.duration*i/20),HS=Array.from({length:12},(_,i)=>hit.duration*i/11),A0=TS.map(t=>shot(attack,t)),H0=HS.map(t=>shot(hit,t)),C0=shot(attack,at),raw=JSON.stringify([attack,hit].map(q=>q.tracks.map(t=>[t.name,t.values.length])));
  const t0=performance.now();o.done=bold?.tune(k,{scene:S,attack,hit,T,at,hand:h,height:H})||false;o.ms=performance.now()-t0;o.same=raw===JSON.stringify([attack,hit].map(q=>q.tracks.map(t=>[t.name,t.values.length])));
  const A1=TS.map(t=>shot(attack,t)),H1=HS.map(t=>shot(hit,t)),C1=shot(attack,at),gap=(a,b)=>{let m=0;a.P.forEach((p,j)=>{for(let i=0;i<p.length;i+=3)m=Math.max(m,Math.hypot(p[i]-b.P[j][i],p[i+1]-b.P[j][i+1],p[i+2]-b.P[j][i+2]));});return m/H;};
  o.aim=far(I,shot(attack,at*.65));o.hit=far(I,shot(hit,.1));o.over=far(C1,shot(attack,at+.1));o.legs=feet.length;
  o.slip=Math.max(0,...[...A0.map((q,i)=>[q,A1[i]]),...H0.map((q,i)=>[q,H1[i]])].flatMap(([a,b])=>a.F.map((p,i)=>Math.hypot(p[0]-b.F[i][0],p[1]-b.F[i][1],p[2]-b.F[i][2]))))/H;
  /* 땅 = 원래 세 동작에서 가장 낮은 곳 */const floor=Math.min(0,I.lo,...A0.map(q=>q.lo),...H0.map(q=>q.lo));o.sink=(floor-Math.min(...A1.map(q=>q.lo),...H1.map(q=>q.lo)))/H;o.reach=C0.tip.length?Math.max(...C0.tip.map(p=>p[2]))/H-Math.max(...C1.tip.map(p=>p[2]))/H:0;
  o.ends=Math.max(gap(A0[0],A1[0]),gap(A0[20],A1[20]),gap(H0[0],H1[0]),gap(H0[11],H1[11]));
  /* 튐: 이웃한 두 칸 사이의 가장 큰 움직임이 원래 동작의 가장 빠른 칸보다 지나치게 크지 않다 */
  const fast=L=>Math.max(...L.slice(1).map((q,i)=>gap(L[i],q)));o.jump=fast(A1);o.jump0=fast(A0);
 }catch(e){o.err=String(e?.stack||e).slice(0,300);}parentPort.postMessage(o);}
}else{
 let good=0,n=0;const ok=(t,r)=>{n++;const p=r===true;good+=p;console.log((p?'ok   ':'FAIL ')+t+(p?'':'  '+JSON.stringify(r)?.slice(0,1800)));},none=l=>!l.length||l,F=x=>+x.toFixed(2);
 const only=process.env.ONLY?.split(',')||[...KEYS,'mercyJar'],todo=only.map(k=>({k,f:path.join(RT,glb[k]||'')})),W=Math.min(4,os.cpus().length),got=[];
 await Promise.all(Array.from({length:W},(_,i)=>new Promise((res,rej)=>{const w=new Worker(fileURLToPath(import.meta.url),{workerData:todo.filter((_,j)=>j%W===i)});w.on('message',m=>got.push(m));w.on('error',rej);w.on('exit',res);})));if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(got));
 const L=got.filter(q=>KEYS.includes(q.k)&&!q.err),bad=(key,f)=>none(L.filter(q=>!f(q)).sort((a,b)=>a[key]-b[key]).map(q=>q.k+' '+F(q[key])));
 ok('모델 '+got.length+'종을 모두 읽고 쟀다',got.length===todo.length&&none(got.filter(q=>q.err)));
 ok('예고 자세가 서 있는 모습과 뚜렷이 다르다(실루엣 '+NEED.aim*100+'% 넘게)',bad('aim',q=>q.aim>=NEED.aim));
 ok('맞은 자세가 서 있는 모습과 뚜렷이 다르다(실루엣 '+NEED.hit*100+'% 넘게)',bad('hit',q=>q.hit>=NEED.hit));
 ok('친 뒤에도 끝까지 휘두른다(실루엣 '+NEED.over*100+'% 넘게)',bad('over',q=>q.over>=NEED.over));
 ok('발이 땅에 붙어 있다(키의 3% 안)',bad('slip',q=>!q.legs||FLOAT.includes(q.k)||q.slip<=.03));ok('땅 밑으로 더 꺼지지 않는다(키의 3% 안)',bad('sink',q=>q.sink<=.03));ok('닿는 순간 치는 끝이 원래만큼 나간다(키의 6% 안)',bad('reach',q=>q.reach<=.06));
 ok('동작의 처음과 끝은 그대로(키의 1% 안)',bad('ends',q=>q.ends<=.01));ok('갑자기 튀는 장면이 없다(가장 빠른 칸이 원래의 2.2배 또는 키의 1.1배 안)',bad('jump',q=>q.jump<=Math.max(1.1,q.jump0*2.2)));
 ok('몹 하나에 걸리는 셈이 짧다(중간값 25ms 안)',L.map(q=>q.ms).sort((a,b)=>a-b)[L.length>>1]<25||L.map(q=>F(q.ms)));
 ok('표에 있는 몹은 모두 손봤다',none(L.filter(q=>!q.done).map(q=>q.k)));ok('표에 없는 몹은 그대로',none(got.filter(q=>!KEYS.includes(q.k)&&(q.done||!q.same)).map(q=>q.k)));
 {const c=boot(),B=c.__STORYWORLD_MOB_BOLD_R4201__;B?.set(false);ok('꺼 두면 아무것도 안 한다',B?.tune('erosionSentry',{scene:{},T:{},attack:{},hit:{},at:.5})===false&&B.inspect().stats.errors===0);}
 ok('R1410 이 모델을 읽을 때 부른다',/MOB_BOLD_R4201__\?\.tune/.test(main));ok('게임이 새 파일을 읽는다',/<script src="\.\/mob-bold-r4201\.js"><\/script>/.test(fs.readFileSync(path.join(RT,'index.html'),'utf8')));
 console.log(good+'/'+n);process.exitCode=good===n?0:1;}
