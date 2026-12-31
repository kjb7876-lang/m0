// R4220 어떤 셰이더가 언제 새로 만들어지는지 적는다. SCN=dist02 N=2400 node prog.mjs
import {open} from '../r1700/lib.mjs';
const E=process.env,N=+(E.N||2400);
for(const z of (E.SCN||'dist02').split(',')){const S=await open({MOB3D:'on'}),{A}=S;await S.go('story:'+z);await S.pilot();
 await A(()=>{window.__pr=new Map();window.__plog=[];window.__pscan=k=>{const R=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.renderer;const who=new Map();const scan=s=>s?.traverse?.(o=>{for(const m of [].concat(o.material||[]))if(m){const L=who.get(m)||[];L.push(o);who.set(m,L);}});
   for(const p of R?.info?.programs||[])if(!__pr.has(p.id)){__pr.set(p.id,p.cacheKey);__plog.push([k,+time.toFixed(2),p.name,p.cacheKey.length,p.cacheKey.slice(-2600)]);}};__pscan(-1);});
 for(let i=0;i<N;i+=20){const id=await A(async i=>{for(let k=0;k<20;k++){await __vt.run(1,null,null,1);__pscan(i+k);}return room.id;},i);if(id!==z)break;}
 const r=await A(()=>({L:__plog,all:[...__pr.values()]}));const first=r.L.filter(x=>x[0]<0),late=r.L.filter(x=>x[0]>=0);console.log('##',z,'입장 때',first.length,'그 뒤',late.length);
 for(const x of late){// 가장 비슷한 앞선 셰이더와 다른 자리
  const a=x[4].split(',');let best=null,bd=1e9;for(const y of r.L){if(y===x||y[0]>x[0]||(y[0]===x[0]&&r.L.indexOf(y)>r.L.indexOf(x)))continue;const b=y[4].split(',');if(b.length!==a.length||y[2]!==x[2])continue;const d=a.filter((v,i)=>v!==b[i]).length;if(d<bd){bd=d;best=b;}}
  console.log(' ',x[0],'t='+x[1],x[2],x[3],best?'다른 자리 '+a.map((v,i)=>v!==best[i]?i-a.length+':'+best[i].slice(0,60)+'>'+v.slice(0,60):null).filter(Boolean).slice(0,6).join(' | '):'처음 꼴 '+x[4].slice(-160));}
 await S.b.close();}
