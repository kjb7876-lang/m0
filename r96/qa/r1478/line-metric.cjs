'use strict';
// R1478 재심사(콩가 줄) 지표: local-census.cjs 결과에서 영웅 3.6칸 안에 서 있는 일반 몹 둘이 영웅에서 본 각도 20° 안·거리 0.4칸 넘게 차이(한 줄 앞뒤)인 짝·초를 10초당으로 센다.
//  node r96/qa/r1478/line-metric.cjs a1.json,a2.json [b1.json,b2.json ...]
const fs=require('fs');const W=12;
for(const arg of process.argv.slice(2)){const sum={};for(const f of arg.split(',')){if(!fs.existsSync(f))continue;for(const R of JSON.parse(fs.readFileSync(f,'utf8'))){if(R.err||!R.rows||R.tg!=='mobs')continue;
 const boss=new Set(R.info.enemies.filter(e=>e.boss||e.mid).map(e=>e.k));const H=new Map();for(let i=0;i<R.hero.length;i+=3)H.set(R.hero[i],[R.hero[i+1],R.hero[i+2]]);
 const byT=new Map();const r=R.rows;for(let i=0;i<r.length;i+=W){if(boss.has(r[i]))continue;const fl=r[i+6];if(!(fl&32))continue;let a=byT.get(r[i+1]);if(!a)byT.set(r[i+1],a=[]);a.push([r[i+2],r[i+3],fl]);}
 const ts=[...byT.keys()].sort((a,b)=>a-b);let line=0,near=0,dur=0;for(let k=1;k<ts.length;k++){const t=ts[k],dt=t-ts[k-1];if(dt>.1)continue;dur+=dt;const h=H.get(t);if(!h)continue;
  const S=byT.get(t).map(([x,y,fl])=>{const dx=x-h[0],dy=y-h[1];return {d:Math.hypot(dx,dy),a:Math.atan2(dy,dx),st:!(fl&16)&&!(fl&1)};}).filter(s=>s.d<3.6&&s.d>.5);
  near+=S.length*dt;const st=S.filter(s=>s.st);for(let i=0;i<st.length;i++)for(let j=i+1;j<st.length;j++){let da=Math.abs(st[i].a-st[j].a);if(da>Math.PI)da=2*Math.PI-da;if(da<20*Math.PI/180&&Math.abs(st[i].d-st[j].d)>.4)line+=dt;}}
 const key=R.scen;sum[key]=sum[key]||{line:0,near:0,dur:0,hits:0,n:0};sum[key].line+=line;sum[key].near+=near;sum[key].dur+=dur;sum[key].hits+=(R.hits||[]).length/2;sum[key].n++;}}
 let tl=0,td=0;const out=[];for(const k of Object.keys(sum)){const s=sum[k];tl+=s.line;td+=s.dur;out.push(`${k}: line ${(s.line/s.dur*10).toFixed(2)} nearMobs ${(s.near/s.dur).toFixed(2)} hits/run ${(s.hits/s.n).toFixed(1)}`);}
 console.log(arg.split('/').pop(),'| ALL line',(tl/td*10).toFixed(2),'|',out.join(' | '));}
