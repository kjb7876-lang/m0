// R4645 악성 사념체 스물둘: 네 공격에서 살과 옷이 그려진 그림보다 늘어나지 않는가(심사 2027-01-02 "당긴 자세에서 얼굴과 옷이 늘어난다")
//  그림의 면이 그려진 길이의 1.8배 넘게 늘거나 뒤집힌 넓이(몸 그림 넓이의 %)를 재서, 그 그림이 그려진 그대로일 때의 값(stretch-drawn.json 의 drawn)을 뺀다. 한도는 사람마다(limit).
//  ONLY=이름표 한 사람만, GLB=모델 다른 모델로, DRAWN=1 이면 그 모델의 그려진 값을 적는다.
'use strict';
const fs=require('node:fs'),path=require('node:path');const {modules,RT}=require('../r1590/stage.cjs'),J=JSON.parse(fs.readFileSync(path.join(__dirname,'stretch-drawn.json'),'utf8'));
const HI=1.8,MOVES={chop:['atk2',[.3,.6,.73,.8333,.8667,1.1]],sweep:['duel',[.3,.6,.73,.8333,.8667,1.1]],twin:['atk1',[.3,.6,.73,.8333,.8667,1.5]],crush:['duel',[2.3,2.6,3.2,3.35,3.5667,3.8]]};
(async()=>{const {T,GLTFLoader,MeshoptDecoder}=await modules();
const open=async f=>{const b=fs.readFileSync(f),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),''),P=[];let X=null;g.scene.traverse(o=>{if(o.userData?.clips)X=o.userData;if(o.isSkinnedMesh)P.push(o);});
 const mx=new T.AnimationMixer(g.scene),v=new T.Vector3(),M=P.map(m=>{const a=m.geometry.attributes,uv=a.uv1,n=a.position.count,m0=m.matrixWorld;return {m,n,ix:m.geometry.index.array,set:Array.from({length:n},(_,i)=>uv?Math.round(uv.getX(i)*32):0),p:Array.from({length:n},(_,i)=>[a.position.getX(i),a.position.getY(i)])};});
 const sets=(c,t)=>X.clips[c].vis.filter(q=>q[0]<=t+1e-6).at(-1)[1];
 const bad=(c,t)=>{mx.stopAllAction();mx.clipAction(g.animations.find(a=>a.name===c)).play();mx.setTime(t);g.scene.updateMatrixWorld(true);const on=new Set([0,...sets(c,t)]);let all=0,sum=0;
  for(const o of M){o.m.skeleton.update();const Q=[],V=i=>{if(!Q[i]){o.m.getVertexPosition(i,v);v.applyMatrix4(o.m.matrixWorld);Q[i]=[v.x,v.y];}return Q[i];};
   for(let k=0;k<o.ix.length;k+=3){const a=o.ix[k],b=o.ix[k+1],d=o.ix[k+2];if(!on.has(o.set[a]))continue;const A=V(a),B=V(b),D=V(d),r=o.p[a],e1=[o.p[b][0]-r[0],o.p[b][1]-r[1]],e2=[o.p[d][0]-r[0],o.p[d][1]-r[1]],E1=[B[0]-A[0],B[1]-A[1]],E2=[D[0]-A[0],D[1]-A[1]],dt=e1[0]*e2[1]-e1[1]*e2[0],ar=Math.abs(E1[0]*E2[1]-E1[1]*E2[0])/2;all+=Math.abs(dt)/2;if(Math.abs(dt)/2<1e-9)continue;
    const F=[(E1[0]*e2[1]-E2[0]*e1[1])/dt,(E2[0]*e1[0]-E1[0]*e2[0])/dt,(E1[1]*e2[1]-E2[1]*e1[1])/dt,(E2[1]*e1[0]-E1[1]*e2[0])/dt],det=F[0]*F[3]-F[1]*F[2],q=F[0]**2+F[1]**2+F[2]**2+F[3]**2,s1=Math.sqrt((q+Math.sqrt(Math.max(0,q*q-4*det*det)))/2);if(s1>HI||det<0&&s1>1.2)sum+=ar;}}
  return sum/all*100;};return {bad,sets,X};};
if(process.env.DRAWN){const L=await open(process.env.GLB),D={};for(const c in L.X.clips)if(/^(idle|atk1|atk2|cast)[SFB]$/.test(c))for(const t of c.startsWith('idle')?[0]:[0,.3,.5,.6,.7,.8667,1,1.3]){const q=L.sets(c,t).join(),r=+L.bad(c,t).toFixed(1);D[q]=Math.min(D[q]??99,r);}console.log(JSON.stringify(D));return;}
let n=0,f=0;for(const k of process.env.ONLY?process.env.ONLY.split(','):Object.keys(J)){const {glb,drawn,limit}=J[k],L=await open(process.env.GLB||path.join(process.env.DIR||path.join(RT,'assets/r1590'),glb+'.glb'));
 for(const v of 'SFB')for(const m in MOVES){const [c,Ts]=MOVES[m];let top=-99,at=0,miss='';for(const t of Ts){const q=L.sets(c+v,t).join();if(drawn[q]==null){miss=q;continue;}const x=L.bad(c+v,t)-drawn[q];if(x>top){top=x;at=t;}}n++;const ok=!miss&&top<=limit;if(!ok)f++;if(!ok||process.env.ALL)console.log(ok?'ok':'✗',`${k} ${m} ${({S:'옆',F:'앞',B:'등'})[v]}: 그려진 그림보다 늘어난 넓이 ${top.toFixed(1)}% @${at} (한도 ${limit}%)${miss?' 모르는 그림 '+miss:''}`);}}
console.log(`R4645 사념체의 살과 옷: ${n-f}/${n}`);process.exit(f||!n?1:0);})();
