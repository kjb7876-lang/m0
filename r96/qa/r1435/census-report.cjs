// R1435 census 분석: 몹마다 (동작|방향) 묶음의 화면 몸 키·발 줄·선 굵기 중앙값과 묶음 사이 퍼짐(최대÷최소).
//  node census-report.cjs x.jsonl [--json out.json] [--top N] [--mob 이름일부]
const fs=require('fs');const a=process.argv.slice(2);const f=a[0];const arg=k=>{const i=a.indexOf(k);return i>=0?a[i+1]:null;};
const med=v=>{if(!v.length)return NaN;const q=v.slice().sort((x,y)=>x-y);return q[q.length>>1];};
const rows=[];
for(const ln of fs.readFileSync(f,'utf8').split('\n')){if(!ln.trim())continue;const J=JSON.parse(ln);if(!J.R)continue;
 for(const [key,M] of Object.entries(J.R)){const G={};for(const [gk,L] of Object.entries(M.g)){if(L.length<3)continue;
   G[gk]={n:L.length,h:med(L.map(s=>s[1])),hmin:Math.min(...L.map(s=>s[1])),hmax:Math.max(...L.map(s=>s[1])),foot:med(L.map(s=>s[2])),fmin:Math.min(...L.map(s=>s[2])),fmax:Math.max(...L.map(s=>s[2])),sw:med(L.map(s=>s[3]).filter(x=>x>0)),cmd:med(L.map(s=>s[4])),flags:[...new Set(L.map(s=>s[6]))].join('/'),src:[...new Set(L.map(s=>M.keys[s[0]].split('|')[0].split('/').slice(-2).join('/')))].slice(0,3)};}
  const gs=Object.entries(G);if(!gs.length){rows.push({zone:J.zone,key,name:M.name,no2d:M.no2d,frames:M.frames,empty:true});continue;}
  const hs=gs.map(g=>g[1].h),sws=gs.map(g=>g[1].sw).filter(x=>x>0),fs2=gs.map(g=>g[1].foot);const base=G['idle|left']||G['idle|right']||gs[0][1];
  // 한 묶음 안 프레임 사이 튐(자세 변화 포함), 묶음 사이 퍼짐
  /* 칸 배율(그림 칸 한 변의 화면 길이): 자세와 상관없이 '같은 그림을 얼마나 크게 그렸나'. 같은 그림 파일끼리만 견준다(엔진 옛 그림은 파일마다 칸 크기가 다르다) */
  const byArt={};for(const [gk,L] of Object.entries(M.g))for(const s of L){const a=M.keys[s[0]].split('|')[0].replace(/[^/]+$/,'');(byArt[a]||(byArt[a]=[])).push(s[4]);}
  let cell=1,cellP=1;for(const v of Object.values(byArt)){if(v.length<8)continue;const q=v.slice().sort((x,y)=>x-y);cell=Math.max(cell,q[q.length-1]/q[0]);cellP=Math.max(cellP,q[Math.floor(q.length*.98)]/q[Math.floor(q.length*.02)]);}
  rows.push({cell,cellP,zone:J.zone,key,name:M.name,boss:M.boss,mid:M.mid,wants:M.wants,full:M.full,no2d:M.no2d,frames:M.frames,hSpread:Math.max(...hs)/Math.min(...hs),swSpread:sws.length>1?Math.max(...sws)/Math.min(...sws):1,footSpread:(Math.max(...fs2)-Math.min(...fs2))/base.h,inner:Math.max(...gs.map(g=>g[1].hmax/g[1].hmin)),G});}}
const pct=(v,q)=>{const s=v.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(s.length*q))];};
const R=rows.filter(r=>!r.empty);
const line=(nm,v)=>console.log(nm.padEnd(14),'중앙',pct(v,.5).toFixed(3),'p75',pct(v,.75).toFixed(3),'p90',pct(v,.9).toFixed(3),'최대',Math.max(...v).toFixed(3));
console.log('몹',R.length,'빈',rows.length-R.length,rows.filter(r=>r.empty).map(r=>r.zone+':'+r.name).slice(0,20).join(', '));
line('칸 배율 퍼짐(2~98%)',R.map(r=>r.cellP));line('칸 배율 퍼짐(최대)',R.map(r=>r.cell));console.log('칸 배율(2~98%) >1.03:',R.filter(r=>r.cellP>1.03).length,' >1.06:',R.filter(r=>r.cellP>1.06).length,' >1.10:',R.filter(r=>r.cellP>1.10).length,'| 새 그림 아닌 몹:',R.filter(r=>!r.wants).length);
line('몸 키 퍼짐',R.map(r=>r.hSpread));line('선 굵기 퍼짐',R.map(r=>r.swSpread));line('발 줄 퍼짐',R.map(r=>r.footSpread));
console.log('키 >1.10:',R.filter(r=>r.hSpread>1.10).length,' >1.20:',R.filter(r=>r.hSpread>1.2).length,'| 굵기 >1.15:',R.filter(r=>r.swSpread>1.15).length,' >1.30:',R.filter(r=>r.swSpread>1.3).length,'| 발 >0.06:',R.filter(r=>r.footSpread>.06).length);
if(arg('--json'))fs.writeFileSync(arg('--json'),JSON.stringify(rows));
const top=+arg('--top')||0,mob=arg('--mob');const show=r=>{console.log('\n'+r.zone,r.key,r.name,'칸',r.cellP.toFixed(3),(r.boss?'[B]':'')+(r.mid?'[M]':''),'wants',r.wants,'full',r.full,'키',r.hSpread.toFixed(2),'굵기',r.swSpread.toFixed(2),'발',r.footSpread.toFixed(3));
 for(const [gk,g] of Object.entries(r.G))console.log('  '+gk.padEnd(11),'h',g.h.toFixed(3),'['+g.hmin.toFixed(2)+'-'+g.hmax.toFixed(2)+']','foot',g.foot.toFixed(3),'sw',(g.sw||0).toFixed(4),'cmd',g.cmd.toFixed(2),'fl',g.flags,g.src.join(' '));};
if(mob)R.filter(r=>(r.name+r.key).includes(mob)).forEach(show);
if(top){const by=arg('--by')||'hSpread';R.slice().sort((x,y)=>y[by]-x[by]).slice(0,top).forEach(show);}
