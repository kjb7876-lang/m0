// R4220 지역 입구에서 보스전까지 자동 진행으로 걸으며, 장면마다 드는 계산과 튀는 장면에서 처음 생긴 일(셰이더·그림 올리기·버퍼·새 몹)을 적는다.
//   SCN=dist02 N=2400 OUT=/tmp/x.json [PROF=1] MOB3D=on SW_URL=... node walk.mjs
import fs from 'node:fs';import {open,quant,mean} from '../r1700/lib.mjs';
const E=process.env,z=E.SCN||'dist02',N=+(E.N||2400),S=await open({MOB3D:E.MOB3D||'on'}),{A,cdp}=S;
await S.go('story:'+z);await S.pilot();
if(E.PROF){await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});await cdp.send('Profiler.start');}
await A(()=>{const pn=()=>__vt.R.pn();window.__L42=[];window.__MARK42=function __MARK42(){const t=pn();while(pn()-t<60);return t;};window.__m42=window.__MARK42();window.__seen42=new Set();});
// 오래 걸린 drawImage(그 자리에서 풀린 그림)의 이름과 크기
await A(()=>{const pn=()=>__vt.R.pn(),P=CanvasRenderingContext2D.prototype,base=P.drawImage;window.__slow42=[];P.drawImage=function(im,...a){const t=pn(),r=base.apply(this,arguments),d=pn()-t;if(d>8)__slow42.push([+time.toFixed(2),+d.toFixed(0),(im.src||im.constructor.name).split('/assets/').pop(),im.naturalWidth||im.width,im.naturalHeight||im.height,!!window.__STORYWORLD_DECODE_AHEAD_R1714__?.ready?.(im),(new Error().stack.split('\n').slice(2,9).map(l=>(l.match(/([\w-]+\.js):(\d+)/)||[]).slice(1).join(':')).filter(Boolean).join('<'))]);return r;};});
const B=100;for(let i=0;i<N;i+=B){const end=await A(async B=>{const V=window.__vt,P=window.__pf,L=window.__L42;for(let k=0;k<B;k++){const c0={...P.c},r=[],t0=V.R.pn();await V.run(1,null,r,1);const d={};for(const q of ['compile','link','texPx','texNew','bufData','gidPx','mkcv','draw'])d[q]=(P.c[q]||0)-(c0[q]||0);
   const al=(room.enemies||[]).filter(e=>e.hp>0),near=al.filter(e=>Math.hypot(e.x-player.x,e.y-player.y)<9),nw=[];for(const e of near){const n=e.name;if(!__seen42.has(n)){__seen42.add(n);nw.push(n);}}
   const e=r[0],boss=al.find(e=>e.boss);L.push([+(e[0]+e[1]+e[2]).toFixed(1),+t0.toFixed(1),+time.toFixed(2),al.length,near.length,!!boss&&Math.hypot(boss.x-player.x,boss.y-player.y)<9?1:0,d,nw,room.id]);}
  return room.id;},B);if(end!==z)break;}
const r=await A(()=>({L:__L42,m:__m42,errs:__errs.slice(0,3),slow:__slow42}));let prof=null;if(E.PROF){prof=(await cdp.send('Profiler.stop')).profile;}
fs.writeFileSync(E.OUT||`/tmp/walk-${z}.json`,JSON.stringify({...r,prof}));
const L=r.L.filter(e=>e[8]===z),js=L.map(e=>e[0]);console.log(z,'장면',L.length,'평균',mean(js),'p50',quant(js,.5),'p99',quant(js,.99),'최대',quant(js,1),'오류',r.errs);
const g={};for(const e of L){const k=e[5]?'보스':e[4]>=8?'몹8+':e[4]>=4?'몹4~7':e[4]?'몹1~3':'없음';(g[k]||=[]).push(e[0]);}for(const k in g)console.log('  ',k,g[k].length,'평균',mean(g[k]),'p50',quant(g[k],.5));
for(const [i,e] of L.map((e,i)=>[i,e]).filter(q=>q[1][0]>110).sort((a,b)=>b[1][0]-a[1][0]).slice(0,18).sort((a,b)=>a[0]-b[0]))console.log('  튐',i,e[0]+'ms','t='+e[2],'가까운몹',e[4],e[5]?'보스':'',JSON.stringify(e[6]),e[7].join('/'));
for(const q of r.slow.filter(q=>q[0]>1))console.log('  느린 그림',q.join(' '));
await S.b.close();
