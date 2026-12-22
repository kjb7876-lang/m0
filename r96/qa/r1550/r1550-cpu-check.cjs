// R1550 환도 3D 얼굴(두건 앞자락 걷기 + 칠한 눈·눈썹·입 + 깜빡임·공격 표정) — 정적·동작 회귀(Node). 실제 환도 GLB 꼭짓점에 광선을 쏴 '얼굴이 보이는가'를 잰다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),{pathToFileURL}=require('url');const R=path.join(__dirname,'..','..');
let fail=0,n=0;const ok=(c,m)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++;};const rd=p=>{try{return fs.readFileSync(path.join(R,p));}catch(_){return null;}};
const F='hero-face-r1550.js',HOOD='assets/r1550/hwando-hood.bin',ATLAS='assets/r1550/hwando-face.webp',GLB='assets/r1302/hwando-3d.glb';
(async()=>{
const src=rd('client-source/'+F),rt=rd('runtime-text/'+F),s=String(src||'');
ok(!!src,'오버레이 원본 있음');ok(!!src&&!!rt&&src.equals(rt),'runtime-text 사본이 원본과 같음');
const html=String(rd('runtime-text/index.html'));ok(html.split('src="./'+F+'"').length===2,'index.html 에 태그 한 번');ok(html.indexOf(F)>html.indexOf('tower-motion-r1503.js')&&html.indexOf(F)>html.indexOf('hero-polish-3d-r1320.js'),'탑 모션·영웅 보정 뒤에 실림');
ok(String(fs.readFileSync(path.join(R,'../scripts/verify-r96-public.py'))).includes(F),'공개 확인 목록에 있음');
ok(!/new (T|THREE)\.WebGLRenderer|getContext\(/.test(s),'새 렌더러·새 캔버스 문맥 없음');ok(!/setInterval/.test(s),'setInterval 없음');
const hood=rd('runtime-text/'+HOOD),atlas=rd('runtime-text/'+ATLAS),glb=rd('runtime-text/'+GLB);
ok(!!hood&&hood.length<=260000,'두건 꼭짓점 파일 260KB 이하 '+(hood&&hood.length));ok(!!atlas&&atlas.length<=260000&&atlas.slice(8,12).toString()==='WEBP','얼굴 그림 WebP 260KB 이하 '+(atlas&&atlas.length));
ok(crypto.createHash('sha256').update(glb).digest('hex')==='c2c1c4c40d7a3a55e78aef213bc4de1741196ed3d8fbf31ee688c2bb58877732','원본 환도 GLB 는 그대로(덮어쓰지 않음)');
if(!src||!hood){console.log(JSON.stringify({n,fail}));process.exitCode=1;return;}
const win={localStorage:{m:{},getItem(k){return k in this.m?this.m[k]:null;},setItem(k,v){this.m[k]=String(v);}},requestAnimationFrame(){return 0;},location:{search:''}};win.window=win;
vm.runInNewContext(s,Object.assign(win,{console,Math,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,Uint8Array,Uint16Array,Uint32Array,Int8Array,Float32Array,DataView,ArrayBuffer,JSON,Promise}));
const A=win.__STORYWORLD_HERO_FACE_R1550__,P=A&&A.pure;ok(!!A&&A.on()===true,'기본 켜짐');
// ── GLB 풀기
const {MeshoptDecoder}=await import(pathToFileURL(path.join(R,'runtime-text/vendor/three/examples/jsm/libs/meshopt_decoder.module.js')).href);await MeshoptDecoder.ready;
const jl=glb.readUInt32LE(12),j=JSON.parse(glb.subarray(20,20+jl)),bin=glb.subarray(28+jl);
const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],e=v.extensions.EXT_meshopt_compression,b=new Uint8Array(e.count*e.byteStride);MeshoptDecoder.decodeGltfBuffer(b,e.count,e.byteStride,bin.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength),e.mode,e.filter);
 const C={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType],k={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],st=e.byteStride/C.BYTES_PER_ELEMENT,all=new C(b.buffer,a.byteOffset||0),o=new C(a.count*k);for(let q=0;q<a.count;q++)for(let r=0;r<k;r++)o[q*k+r]=all[q*st+r];return o;};
const pr=j.meshes[0].primitives[0],pos0=acc(pr.attributes.POSITION),nor0=acc(pr.attributes.NORMAL),I=acc(pr.indices),J=acc(pr.attributes.JOINTS_0),W=acc(pr.attributes.WEIGHTS_0),N=pos0.length/3,sc=j.nodes[0].scale[0],tr=j.nodes[0].translation,HY=1.44;
const H=P.parseHood(hood.buffer.slice(hood.byteOffset,hood.byteOffset+hood.length));ok(!!H&&H.vertices===N&&H.count>1000,'두건 파일이 이 GLB 꼭짓점 수와 맞음 '+(H&&H.count)+'/'+N);
const pos1=pos0.slice(),nor1=nor0.slice();ok(P.applyHood(H,pos1,nor1,N)===true,'두건 걷기 적용');
// 머리 좌표(m)
const loc=(p,i)=>[p[i*3]*sc+tr[0],p[i*3+1]*sc+tr[1]-HY,p[i*3+2]*sc+tr[2]];
const tri=[];for(let i=0;i<I.length;i+=3){const a=loc(pos0,I[i]);if(a[1]>-.12)tri.push(i);}
function cast(p,to,yaw,pitch){const d=[-Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)],o=[to[0]-d[0],to[1]-d[1],to[2]-d[2]];let best=9;
 for(const t of tri){const a=loc(p,I[t]),b=loc(p,I[t+1]),c=loc(p,I[t+2]),e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],h=[d[1]*e2[2]-d[2]*e2[1],d[2]*e2[0]-d[0]*e2[2],d[0]*e2[1]-d[1]*e2[0]],D=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2];if(Math.abs(D)<1e-14)continue;
  const s0=[o[0]-a[0],o[1]-a[1],o[2]-a[2]],u=(s0[0]*h[0]+s0[1]*h[1]+s0[2]*h[2])/D;if(u<0||u>1)continue;const q=[s0[1]*e1[2]-s0[2]*e1[1],s0[2]*e1[0]-s0[0]*e1[2],s0[0]*e1[1]-s0[1]*e1[0]],v=(d[0]*q[0]+d[1]*q[1]+d[2]*q[2])/D;if(v<0||u+v>1)continue;const w=(e2[0]*q[0]+e2[1]*q[1]+e2[2]*q[2])/D;if(w>0&&w<best)best=w;}
 return 1-best;}// 0 = 그 점에 닿음, 양수 = 앞에서 가로막힘(m)
const L=A.landmarks;const G=Math.PI/180;const clear=(p,k,y,x)=>cast(p,L[k],y*G,x*G)<.02;
for(const k of ['eyeL','eyeR']){ok(!clear(pos0,k,0,0),'기준: 고치기 전에는 두건이 '+k+' 를 가림(정면)');
 for(const [y,x] of [[0,0],[20,0],[-20,0],[0,15],[0,30],[20,30],[-20,30]])ok(clear(pos1,k,y,x),k+' 보임: 옆 '+y+'° 위 '+x+'°');}
ok(clear(pos1,'mouth',0,0)&&clear(pos1,'mouth',0,30),'입도 정면·위 30° 에서 보임');
// ── 모양 회귀: 머리 밖은 1비트도 안 바뀜, 두건 꼭대기·뒤통수 실루엣 유지, 찢어짐 없음
let out=0,top0=-9,top1=-9,back0=9,back1=9,moved=0,wmin=1;for(let i=0;i<N;i++){const a=loc(pos0,i),b=loc(pos1,i),m=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);if(m>1e-6){moved++;if(a[1]<-.1||a[2]<-.12)out++;let w=0;for(let q=0;q<4;q++)if(J[i*4+q]===8)w+=W[i*4+q];wmin=Math.min(wmin,w/255);}
 if(a[1]>-.05){top0=Math.max(top0,a[1]);top1=Math.max(top1,b[1]);back0=Math.min(back0,a[2]);back1=Math.min(back1,b[2]);}}
ok(moved>1000&&out===0,'머리 앞쪽 두건만 움직임(밖 '+out+')');ok(Math.abs(top0-top1)<.012&&Math.abs(back0-back1)<.004,'두건 꼭대기·뒤 실루엣 유지 '+[top0,top1,back0,back1].map(v=>v.toFixed(3)));
let worst=0,flip=0,cnt=0;for(const t of tri){const q=[0,1,2].map(k=>[loc(pos0,I[t+k]),loc(pos1,I[t+k])]);for(let k=0;k<3;k++){const a=q[k],b=q[(k+1)%3],l0=Math.hypot(...a[0].map((v,i)=>v-b[0][i])),l1=Math.hypot(...a[1].map((v,i)=>v-b[1][i]));worst=Math.max(worst,l1-l0);}cnt++;}
ok(worst<.02,'삼각형 변이 2cm 넘게 늘어나지 않음(찢어짐 없음) '+worst.toFixed(4));
{const dup=new Map();let gap=0;for(let i=0;i<N;i++){const k=pos0[i*3]+','+pos0[i*3+1]+','+pos0[i*3+2];const o=dup.get(k);if(o===undefined)dup.set(k,i);else gap=Math.max(gap,Math.hypot(...loc(pos1,i).map((v,q)=>v-loc(pos1,o)[q])));}ok(gap<.0006,'같은 자리 꼭짓점(UV 이음)이 벌어지지 않음 '+gap.toFixed(5));}
let bad=0;for(let i=0;i<N;i++){const l=Math.hypot(nor1[i*3],nor1[i*3+1],nor1[i*3+2]);if(!(l>60))bad++;}ok(bad===0,'법선 길이 정상');
const p2=pos0.slice(0,-3);ok(P.applyHood(H,p2,nor0.slice(0,-3),N-1)===false&&p2.every((v,i)=>v===pos0[i]),'꼭짓점 수가 다르면 손대지 않음');ok(P.parseHood(new ArrayBuffer(3))===null&&P.parseHood(hood.buffer.slice(hood.byteOffset,hood.byteOffset+200))===null,'잘린·빈 파일은 null');
// ── 표정
const {expression,FRAME}=P;ok(new Set([FRAME.calm,FRAME.angry,FRAME.half,FRAME.closed]).size===4,'표정 네 칸이 서로 다름');
const run=(o,t0,t1,dt=1/60)=>{const st={},r=[];for(let t=t0;t<t1;t+=dt)r.push([t,expression(st,{t,...(typeof o==='function'?o(t):o)})]);return r;};
{const r=run({},10,130);const runs=[];let c=null;for(const [t,f] of r){if(f!==FRAME.calm){if(!c)c={a:t,frames:new Set()};c.frames.add(f);c.b=t;}else if(c){runs.push(c);c=null;}}
 const gaps=runs.slice(1).map((x,i)=>x.a-runs[i].b);ok(runs.length>=18&&runs.length<=60,'2분 쉬는 동안 깜빡임 '+runs.length+'번(사람 범위)');ok(runs.every(x=>x.b-x.a>=.08&&x.b-x.a<=.3&&x.frames.has(FRAME.closed)&&x.frames.has(FRAME.half)&&!x.frames.has(FRAME.angry)),'깜빡임은 .08~.3초, 반쯤 감은 칸을 거침');ok(Math.max(...gaps)-Math.min(...gaps)>.8,'간격이 기계처럼 똑같지 않음');}
{const r=run(t=>({attacking:t>=20&&t<20.3}),19,22);const at=t=>r.reduce((a,b)=>Math.abs(b[0]-t)<Math.abs(a[0]-t)?b:a)[1];ok(at(20.02)===FRAME.angry&&at(20.28)===FRAME.angry,'공격 첫 순간부터 매서운 눈');ok(at(20.5)===FRAME.angry,'공격 뒤 잠깐 이어짐');ok(at(21.6)!==FRAME.angry,'1.3초 뒤에는 풀림');
 ok(r.filter(x=>x[0]>=20&&x[0]<20.5).every(x=>x[1]===FRAME.angry),'공격 중에는 깜빡이지 않음');}
{const st={};expression(st,{t:5});ok(expression(st,{t:5.1,hurt:true})===FRAME.half,'맞으면 눈을 찡그림');ok(expression(st,{t:5.2,attacking:true,dead:true})===FRAME.closed&&expression(st,{t:9,dead:true})===FRAME.closed,'쓰러지면 감은 채(공격보다 우선)');}
{const st={};expression(st,{t:500,attacking:true});const f=expression(st,{t:1});ok(f===FRAME.calm||f===FRAME.half||f===FRAME.closed,'시간이 되감겨도(지역 이동) 공격 표정에 안 갇힘');ok([NaN,undefined,Infinity].every(t=>Object.values(FRAME).includes(expression(st,{t}))),'시간이 이상해도 칸 번호가 정상');}
// ── 끄기·범위
ok(P.heroOf('r1305-hwando-3d-shared')==='hwando'&&P.heroOf('r1305-ego-3d-shared')===null&&P.heroOf('r1305-seoha-3d-shared')===null&&P.heroOf('')===null,'환도에게만(EGO·다른 영웅 제외)');
A.set(false);ok(A.on()===false&&win.localStorage.m['storyworld.r1550.heroFace']==='off','끄기 저장');A.set(true);ok(A.on()===true,'다시 켜기');
// ⑨ 먼 거리(탑 카메라에서 얼굴 약 12px): 축소 그림에서도 눈·입 어두움이 남는다. 고른 살은 그대로, 눈·입 띠 밖은 보통 평균.
{const far=P&&P.farLevel;ok(typeof far==='function','먼 거리 축소 함수 있음');if(far){const W=64,mk=f=>{const a=new Uint8ClampedArray(W*W*4);for(let y=0;y<W;y++)for(let x=0;x<W;x++){const v=f(x,y),k=(y*W+x)*4;a[k]=a[k+1]=a[k+2]=v;a[k+3]=255;}return a;};
 const flat=far(mk(()=>150),W,1);ok(flat.length===32*32*4&&flat.every((v,k)=>v===(k%4===3?255:150)),'고른 살은 색이 안 변함');
 const line=y0=>mk((x,y)=>y===y0?30:150),at=(a,x,y)=>a[(y*32+x)*4];
 const eye=far(line(8),W,1),nose=far(line(16),W,1),off=far(line(8),W,0);
 ok(at(eye,8,4)<=70,'눈 띠의 가는 선이 진하게 남음',at(eye,8,4));ok(at(nose,8,8)===90,'띠 밖은 평균',at(nose,8,8));ok(at(off,8,4)===90,'세기 0 은 평균',at(off,8,4));
 ok(at(far(line(40),W,1),8,20)<=70,'아랫줄 칸(반쯤·감음)도 같음');ok(far(mk(()=>9),2,1).length===4,'2px 도 됨');}}
// ⑩ 코·입 결(사용자 2026-12-22 "코랑입도 퀄리티업"): 네 칸 모두 눈 결의 일정 비율 이상, 번들거림 없음, 공격 때 입이 달라짐
{const r=require('child_process').spawnSync('python3',[require('path').join(__dirname,'face-detail.py')],{encoding:'utf8'});let d=null;try{d=JSON.parse(r.stdout);}catch(_){}ok(!!d,'코·입 품질을 잼',r.stderr);
 if(d){d.frames.forEach((f,i)=>{ok(f.nose>=f.eyes*.42&&f.nose>=8.5,'칸 '+i+' 코 결 '+f.nose+' ≥ 눈 '+f.eyes+'의 42%');ok(f.mouth>=f.eyes*.6&&f.mouth>=12.5,'칸 '+i+' 입 결 '+f.mouth+' ≥ 눈의 60%');ok(f.noseMax<=185&&f.mouthMax<=185,'칸 '+i+' 번들거리지 않음 '+f.noseMax+'/'+f.mouthMax);});
  ok(d.calmAngryMouth>=3,'공격 때 입 모양이 다름 '+d.calmAngryMouth);ok(d.calmHalfMouth<=2.5,'깜빡일 때 입은 그대로 '+d.calmHalfMouth);}}
// ⑪ 탑은 평소 거리에서 두건이 얼굴을 가리고 초근접에서만 얼굴(사용자 2026-12-22 "3인칭탑은 전처럼 얼굴가린게 낫고 쿼터뷰는 후가 낫고 초근접샷하면 지금처럼 얼굴보이게")
{const c=P.closeView;ok(typeof c==='function','탑 거리 함수 있음');if(c){ok(c(false,4.2)===false&&c(true,4.2)===false,'평소 거리(4.2m)는 가림');ok(c(false,2.45)===true,'가장 당긴 거리(2.45m)는 보임');ok(c(false,2.75)===false&&c(true,2.75)===true,'경계 2.6~2.9m 에서는 지금 상태 유지(깜빡거림 없음)');ok(c(true,2.95)===false,'2.9m 넘으면 가림');
 ok([NaN,undefined,Infinity,-1].every(d=>c(false,d)===false&&c(true,d)===false),'거리를 모르면 가림');
 let v=false,n2=0;for(let k=0;k<200;k++){const w=c(v,2.75+.12*Math.sin(k));if(w!==v)n2++;v=w;}ok(n2<=1,'경계에서 흔들려도 바뀜 '+n2+'번');}}
// ⑫ 탑 초근접 시점: 예전 거리(2.4~6m)는 그대로, 그보다 당길 때만
{const T2=require('fs').readFileSync(require('path').join(__dirname,'../../client-source/tower-full3d-r1487.js'),'utf8');const m=/const CLOSE_MIN=1\.2,closeShot=(.+?);\n/.exec(T2);ok(!!m,'초근접 함수 있음');
 if(m){const f=Function('fin','clamp','CAM_RATE','CLOSE_MIN','return '+m[1])(Number.isFinite,(v,a,b)=>Math.max(a,Math.min(b,v)),{dmin:2.4},1.2);ok([2.4,3,4.2,6,NaN].every(d=>f(d)===0),'2.4m 이상은 예전 시점 그대로');ok(f(1.2)===1&&f(1.8)>.4&&f(1.8)<.6&&f(.1)===1,'1.2m 에서 얼굴 앞');}}
// ⑬ 벽에 막히면 초근접을 풀고 예전 가장 가까운 거리(2.4m) 시점으로: 좁은 시야각으로 영웅이 화면 밖에 나가던 버그
{const T2=require('fs').readFileSync(require('path').join(__dirname,'../../client-source/tower-full3d-r1487.js'),'utf8');const m=/const closeDist=(.+?);\n/.exec(T2);ok(!!m,'초근접 거리 함수 있음');
 if(m){const f=Function('CAM_RATE','return '+m[1])({dmin:2.4});ok([2.4,3,4.2,6].every(d=>f(d,0)===d&&f(d,1)===d),'2.4m 이상은 벽과 상관없이 그대로');ok(f(1.2,0)===2.4,'벽에 막히면 2.4m');ok(Math.abs(f(1.2,1)-1.2)<1e-9,'안 막히면 1.2m');ok(f(1.2,.5)>1.2&&f(1.2,.5)<2.4,'사이는 이어짐');}}
console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
