// R3930 자리 고르기 — 맵마다 볼거리가 많은 자리 넷을 골라 작게 찍는다. node scout.mjs <폴더> <몇째/몇묶음 예 0/3> [id…]
import fs from 'node:fs';import {chromium,boot,enter,shot,ids} from './lib.mjs';
const [out,part,...only]=process.argv.slice(2),[k,n]=part.split('/').map(Number);fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const p=await boot(b,960,540);
const L=(only.length?only:await ids(p)).filter((_,i)=>i%n===k);
for(const id of L){const f=out+'/'+id;if(fs.existsSync(f+'.json'))continue;const t=Date.now();try{await enter(p,id);await p.waitForTimeout(200);
 const C=await p.evaluate(()=>{const L=room.exploration,F=new Set((L.floorCells||[]).map(q=>q[0]+':'+q[1])),b=L.bounds,P=room.props.filter(q=>Number.isFinite(q.x+q.y)).map(q=>({u:q.x-q.y,v:q.x+q.y,k:String(q.path||q.asset||q.kind||q.type||'')})),nk={};for(const q of P)nk[q.k]=(nk[q.k]||0)+1;
  const boss=(L.nodes||[]).find(o=>o.id===L.bossRoomNodeId),all=[];
  for(let x=b[0]+3;x<b[2];x+=2.5)for(let y=b[1]+3;y<b[3];y+=2.5){const u=x-y,v=x+y;let s=0;const seen={};for(const q of P){const dx=(q.u-u)/19,dy=(q.v-v)/20;if(Math.abs(dx)>1||Math.abs(dy)>1)continue;seen[q.k]=(seen[q.k]||0)+1;s+=(1-.45*Math.max(Math.abs(dx),Math.abs(dy)))*(dx<0&&dy>.35?.45:1)/Math.sqrt(seen[q.k]);}
   let c=0,m=0;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){m++;const uu=u+i*4.6,vv=v+j*5;if(F.has(Math.floor((uu+vv)/2)+':'+Math.floor((vv-uu)/2)))c++;}c/=m;
   const z=boss&&Math.hypot(boss.x-x,boss.y-y)<7?1.6:0;all.push([x,y,(s+1.5+z)*Math.min(1,.25+c*1.25)]);}
  all.sort((a,b)=>b[2]-a[2]);const pick=[];for(const a of all){if(pick.every(q=>Math.hypot(q[0]-a[0],q[1]-a[1])>13)){pick.push(a);if(pick.length===3)break;}}return {pick,n:P.length,title:document.title};});
 for(const [i,c] of C.pick.entries())await shot(p,[c[0],c[1],1.05],f+'-'+i+'.jpg',1,80);
 fs.writeFileSync(f+'.json',JSON.stringify(C));console.log(id,Date.now()-t);}catch(e){console.log('FAIL',id,String(e).slice(0,200));}}
await b.close();
