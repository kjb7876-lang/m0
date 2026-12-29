// R3560 전투 중 2D 캔버스 필터(filter)·번짐 그림자(shadowBlur)·픽셀 읽기(getImageData)가 쓰는 시간. 클라우드 값이고 실제 PC 값이 아니다.
//  게임 화면은 Three.js 가 그리므로 여기 잡히는 것은 덧그림 캔버스와 구워 두는 캔버스뿐이다.
//  부를 때마다 밀린 그리기를 모두 그리게 해(1픽셀 읽기) 실제 칠하는 시간까지 잰다. 두 번째 줄은 셋을 뺀 판과 켠 판을 번갈아 잰 한 장면 시간.
//  쓰기: SW_URL= SCN=story:dist06 N=240 node canvas-cost.mjs
import {open,mean,quant} from '../r1700/lib.mjs';
const N=+(process.env.N||240),WARM=+(process.env.WARM||120);
for(const scn of (process.env.SCN||'story:dist06').split(',')){const S=await open({MOB3D:process.env.MOB3D||'on',NULLGL:process.env.NULLGL||'1'}),{A}=S;if(!scn.startsWith('survival'))await S.boot();await S.go(scn);await S.pilot();await A(n=>window.__vt.run(n),WARM);
 await A(()=>{const P=CanvasRenderingContext2D.prototype,gid=P.getImageData,M=window.__M={on:false,off:false,filter:{},shadow:{},read:{}};
  const who=()=>{const s=(Error().stack||'').split('\n').slice(3).find(l=>!/canvas-cost|<anonymous>:|probe/.test(l))||'?';return s.replace(/.*\/([^/:?]+)[^:]*:(\d+):\d+.*/,'$1:$2').trim();};
  const add=(t,k,ms,px)=>{const r=t[k]??={n:0,ms:0,px:0};r.n++;r.ms+=ms;r.px+=px;};
  const fd=Object.getOwnPropertyDescriptor(P,'filter'),sd=Object.getOwnPropertyDescriptor(P,'shadowBlur');
  for(const k of ['drawImage','fill','stroke','fillRect','strokeRect','fillText','strokeText']){const b=P[k];P[k]=function(...a){const f=fd.get.call(this)!=='none',s=sd.get.call(this)>0;
   if(!f&&!s||!M.on&&!M.off)return b.apply(this,a);
   if(M.off){const of=fd.get.call(this),os=sd.get.call(this);fd.set.call(this,'none');sd.set.call(this,0);try{return b.apply(this,a);}finally{fd.set.call(this,of);sd.set.call(this,os);}}
   gid.call(this,0,0,1,1);const t=__vt.R.pn();const r=b.apply(this,a);gid.call(this,0,0,1,1);add(f?M.filter:M.shadow,who(),__vt.R.pn()-t,this.canvas.width*this.canvas.height);return r;};}
  P.getImageData=function(...a){if(!M.on)return gid.apply(this,a);const t=__vt.R.pn(),r=gid.apply(this,a);const ms=__vt.R.pn()-t;add(M.read,who()+(this.getContextAttributes?.().willReadFrequently?'':'(그래픽카드에서 되읽음)'),ms,Math.abs(a[2]*a[3]));return r;};});
 await A(async n=>{__M.on=true;await window.__vt.run(n);__M.on=false;},N);
 const sum=await A(n=>{const o={};for(const t of ['filter','shadow','read']){const e=Object.entries(__M[t]);o[t]={calls:+(e.reduce((s,x)=>s+x[1].n,0)/n).toFixed(2),ms:+(e.reduce((s,x)=>s+x[1].ms,0)/n).toFixed(3),top:e.sort((a,b)=>b[1].ms-a[1].ms).slice(0,6).map(([k,v])=>`${k} ${v.n}번 ${v.ms.toFixed(1)}ms`)};}return o;},N);
 const L={on:[],off:[]};for(let k=0;k<+(process.env.BLOCKS||8);k++){const m=((k+(k>>1))%2===1)!==(process.env.FLIP==='1')?'off':'on';const r=await A(async([m,n])=>{__M.off=m==='off';const L=[];await window.__vt.run(n,null,L,1);__M.off=false;return L.map(e=>e[0]+e[1]+e[2]);},[m,+(process.env.BN||40)]);L[m].push(...r);}
 console.log('==',scn,'적',await A(()=>room.enemies.filter(e=>e.hp>0).length),'| 한 장면(ms) 켬 평균',mean(L.on),'가운데',quant(L.on,.5),'/ 끔 평균',mean(L.off),'가운데',quant(L.off,.5));
 for(const k in sum)console.log('  ',k,'한 장면',sum[k].calls,'번',sum[k].ms,'ms |',sum[k].top.join(' , '));
 const e=await S.errs();if(e.length)console.log('  오류',e.slice(0,2));await S.b.close();}
