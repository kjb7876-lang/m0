// 같은 순간을 쉼 끔·켬으로 번갈아 그려 한 장면 계산을 견준다(두 판을 따로 돌리는 것보다 흔들림이 작다). NULLGL=0 OUT=<폴더> 이면 두 그림의 픽셀도 견준다.  node pair.mjs <장면…>
import {open} from '../r1700/lib.mjs';import fs from 'fs';
const E=process.env,S=await open({MOB3D:'on',VIEW:E.VIEW||'1280x720'}),{A}=S;
try{await S.boot();for(const z of process.argv.slice(2)){await S.go(z);await S.pilot();
 const r=await A(async([K,M,gl,gu])=>{const V=__vt,X=window.__STORYWORLD_MOB3D_R1410__,D=[],med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];guide=gu;for(let i=0;i<120;i++)await V.run(1);await V.settle(8000,50);
  const h=__STORYWORLD_PHASE1__.controller.state.three,R=h.renderer,out=[];let px=null;
  for(let k=0;k<K;k++){for(let i=0;i<25;i++)await V.run(1);await V.settle(3000,1);const a=[],b=[],c=[0,0];let calls=0;const p=R.render,own=Object.prototype.hasOwnProperty.call(R,'render');R.render=function(...q){const v=p.apply(this,q);calls+=R.info.render.calls;return v;};const s0=X.inspect().stats.resting;
   for(let i=0;i<M;i++)for(const on of i%2?[true,false]:[false,true]){X.rest(on);calls=0;const t=V.R.pn();draw();(on?b:a).push(V.R.pn()-t);c[+on]=calls;}
   const rest=(X.inspect().stats.resting-s0)/M;if(own)R.render=p;else delete R.render;out.push([med(a),med(b),c[0],c[1],rest,X.inspect().shown]);
   if(gl&&k<1){const cv=document.createElement('canvas'),q=cv.getContext('2d',{willReadFrequently:true}),D=R.domElement;cv.width=D.width;cv.height=D.height;const g=on=>{X.rest(on);draw();draw();q.drawImage(D,0,0);return q.getImageData(0,0,cv.width,cv.height).data;};const u=g(false),v=g(true),w=g(false);let d=0,e=0;for(let i=0;i<u.length;i+=4){if(u[i]!==v[i]||u[i+1]!==v[i+1]||u[i+2]!==v[i+2])d++;if(u[i]!==w[i]||u[i+1]!==w[i+1]||u[i+2]!==w[i+2])e++;}(px??=[]).push([d,e]);}}
  X.rest(true);return {out,px,err:X.inspect().lastError};},[+(E.K||6),+(E.M||25),E.NULLGL==='0',E.GUIDE==='1']);
 const m=j=>+(r.out.reduce((s,q)=>s+q[j],0)/r.out.length).toFixed(1);console.log(z,JSON.stringify({끔ms:m(0),켬ms:m(1),끔그리기:m(2),켬그리기:m(3),쉰몸:m(4),온몸:m(5),순간별:r.out.map(q=>[+(q[0]-q[1]).toFixed(1),+q[4].toFixed(0)]),다른화소_끔켬_끔끔:r.px,오류:r.err}));}
}catch(e){console.log('실패',e.stack?.slice(0,400));process.exitCode=1;}finally{await S.b.close();}
