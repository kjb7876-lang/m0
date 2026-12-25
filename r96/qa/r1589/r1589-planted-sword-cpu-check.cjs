// R1589 쓰러진 환도 옆에 꽂힌 칼: 칼이 땅에 박힌 자리가 누운 몸의 윤곽에서 떨어져 보여야 한다(심사 권고 #1758 — 등이나 허벅지를 꿰뚫은 듯 보였다).
//  진짜 모델을 뼈대로 움직여(three) 누운 몸의 꼭짓점을 내고, 게임 카메라의 기울기(30도)로 둘레 16방향에서 본 윤곽과 칼을 견준다.
//  node r96/qa/r1589/r1589-planted-sword-cpu-check.cjs [장면…]   SRC88=<예전 hwando-acts·motion 폴더> 를 주면 그 판으로 잰다.
process.env.HWANDO_BODY=process.env.HWANDO_BODY||'r1583';
const fs=require('fs'),path=require('path'),{stage,ALL,side}=require('../r1585/eye.cjs'),{hypot,sin,cos,max,min,round,acos,PI}=Math;
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const src=process.env.SRC88?Object.fromEntries(['hwando-acts-r1585.js','hwando-motion-r1581.js'].map(f=>[f,fs.readFileSync(path.join(process.env.SRC88,f),'utf8')])):undefined;
const GAP=.48,F=[1.6,0],cast=(k,T)=>[T,(t,at)=>({cast:at(0)?{k,still:true}:null})],cuts=k=>[GAP*(k-1)+.2,(t,at)=>({attack:Array.from({length:k},(_,j)=>j).some(j=>at(j*GAP))})];
const SC={'쉬다':[0,()=>({})],'첫 베기':cuts(1),'둘째 베기':cuts(2),'셋째 베기':cuts(3),'넷째 베기':cuts(4),'Q':cast('q',.3),'W':cast('w',.4),'E':cast('e',.22),'R 가운데':cast('r',.7),'R 끝':cast('r',1.17),'막다':[.6,()=>({guard:true})],'달리다':[.7,t=>({move:t>=0?[6.47*F[0]/hypot(...F),6.47*F[1]/hypot(...F)]:null,foe:null})]};
const PX=70,W=300,HZ=60,NEAR=.12;
// 둘레 16방향의 카메라
const cams=Array.from({length:16},(_,k)=>{const a=k*PI/8,f=[-sin(a)*.866,-.5,-cos(a)*.866],r=[-f[2],0,f[0]],l=hypot(...r);r[0]/=l;r[2]/=l;return{r,u:[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]]};}),dot=(a,x,y,z)=>a[0]*x+a[1]*y+a[2]*z;
(async()=>{const only=process.argv.slice(2);for(const [name,[T,fn]] of Object.entries(SC)){if(only.length&&!only.includes(name))continue;
 const S=await stage({files:ALL,passes:true,lunge:true,src}),v=new S.T.Vector3(),g=S.mesh.geometry,last=round((T+1.6)*HZ);let P=null,Q=null;
 for(let i=-round(.7*HZ);i<=last;i++){const t=i/HZ,at=x=>i===round(x*HZ);if(t<0&&name!=='달리다')S.player.direction=side(F);S.step(1/HZ,t>=T-1e-9?{dead:true,foe:name==='달리다'?null:F}:{foe:F,...fn(t,at)},s=>{if(i!==last)return;const px=s.player.x/s.scale,pz=s.player.y/s.scale,put=()=>[v.x/s.scale-px,(v.y-s.group.position.y)/s.scale,v.z/s.scale-pz];P=[];Q=[];
   for(let j=0;j<g.attributes.position.count;j++){s.mesh.getVertexPosition(j,v).applyMatrix4(s.mesh.matrixWorld);P.push(put());}
   s.model.getObjectByName('r1313-hwando-weapon').traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);Q.push(put());}});});}
 // 칼의 가운데 줄: 높이마다 점들의 가운데
 const top=max(...Q.map(q=>q[1])),line=[];for(let h=.02;h<top-.02;h+=.04){const q=Q.filter(p=>Math.abs(p[1]-h)<.03);if(q.length)line.push([0,1,2].map(k=>q.reduce((a,p)=>a+p[k],0)/q.length));}
 const a=line[0],b=line[line.length-1],lean=acos((b[1]-a[1])/hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]))*180/PI,ix=g.index.array;let close=0,far=9,over=[];
 for(const {r,u} of cams){const m=new Uint8Array(W*W),X=new Float32Array(P.length),Y=new Float32Array(P.length);P.forEach((p,i)=>{X[i]=dot(r,...p)*PX+W/2;Y[i]=-dot(u,...p)*PX+W*.6;});
  for(let i=0;i<ix.length;i+=3){const A=ix[i],B=ix[i+1],C=ix[i+2];for(const [p,q,s] of [[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6]]){const x=(X[A]*p+X[B]*q+X[C]*s)|0,y=(Y[A]*p+Y[B]*q+Y[C]*s)|0;if(x>=0&&x<W&&y>=0&&y<W)m[y*W+x]=1;}}
  const D=round(NEAR*PX)+2,gap=(x,y)=>{let d=9e9;for(let j=max(0,y-D);j<=min(W-1,y+D);j++)for(let i=max(0,x-D);i<=min(W-1,x+D);i++)if(m[j*W+i])d=min(d,hypot(i-x,j-y));return min(d,D)/PX;};
  let near=9,on=0;for(const p of line){const x=round(dot(r,...p)*PX+W/2),y=round(-dot(u,...p)*PX+W*.6);if(p[1]<.17)near=min(near,gap(x,y));if(m[y*W+x])on++;}if(near<NEAR)close++;far=min(far,near);over.push(on/line.length);}
 ok(close<=2,name+' 뒤 쓰러지면 칼이 박힌 자리가 몸 윤곽에서 12cm 넘게 떨어져 보임(둘레 16방향 가운데 둘까지만 가까움)',[close,+(far*100).toFixed(1)]);
 ok(lean<=35,name+' 칼은 여전히 땅에 꽂혀 서 있음(기운 각)',+lean.toFixed(1));
 ok(max(...over)<=.5&&over.filter(x=>x>.2).length<=5,name+' 칼이 몸 위로 겹쳐 보이는 몫은 늘지 않음',[+max(...over).toFixed(2),over.filter(x=>x>.2).length]);}
console.log(`\n${n-fail}/${n} ok, ${fail} FAIL`);process.exit(fail?1:0);})().catch(e=>{console.log('FAIL '+String(e.stack).slice(0,500));process.exit(1);});
