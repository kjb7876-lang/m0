// R3560 전후: 색 입힌 몹이 나오는 장면에서 '한 번에 구운 시트'가 낀 장면 수와 긴 장면. SCN= N=
import {open,mean,quant} from '../r1700/lib.mjs';
const N=+(process.env.N||400),S=await open({MOB3D:process.env.MOB3D||'on'}),{A}=S;await S.boot();
await A(()=>{const P=CanvasRenderingContext2D.prototype,fd=Object.getOwnPropertyDescriptor(P,'filter'),gid=P.getImageData,b=P.drawImage;window.__ms=0;window.__tiles=0;P.drawImage=function(...a){const f=fd.get.call(this);if(!/^brightness\(.*contrast\(/.test(f))return b.apply(this,a);const t=__vt.R.pn(),r=b.apply(this,a);gid.call(this,0,0,1,1);__ms+=__vt.R.pn()-t;__tiles++;return r;};});
await S.go(process.env.SCN||'samong:sz115-P-2');await S.pilot();
const L=await A(async n=>{const L=[];for(let i=0;i<n;i++){__ms=0;const r=[];await __vt.run(1,null,r,1);L.push([r[0][0]+r[0][1]+r[0][2],__ms]);}return L;},N),ms=L.map(x=>x[0]),bk=L.map(x=>x[1]).filter(x=>x>0);
console.log(process.env.SW_URL,'한 장면 평균',mean(ms),'p99',quant(ms,.99),'| 굽기가 낀 장면',bk.length,'그 장면의 굽기 최대',quant(bk,1),'10ms 넘게 구운 장면',bk.filter(x=>x>10).length,JSON.stringify(await A(()=>__STORYWORLD_MOB_ROSTER_R2291__.inspect())).slice(-150));await S.b.close();
