// R2090: 같은 순간을 (가) 번갈아 모으기 (나) 모두 새로 모으기로 떠서 값과 시간을 견준다
//  SW_URL=http://127.0.0.1:4411/m0/ SCN=story:u204 [AGE=20 놀이 초] [F=30 견줄 장면] [CT=1 이면 이 고침을 끈 채 견주는 대조] node r2090-browser.mjs
import {open} from './lib.mjs';
const E=process.env,S=await open(),{A}=S;try{if(!E.SCN.startsWith('survival'))await S.boot(false);await S.go(E.SCN);await S.pilot();
 await A(async n=>{for(let i=0;i<n;i++){__vt.step(250);if(i%8===7)await __vt.run(1,null,[],1);}},(+E.AGE||30)*4);await A(n=>__vt.run(n,null,[],1),20);
 const r=await A(async ([F,CT])=>{const P=__STORYWORLD_PHASE1__,X=__STORYWORLD_MOB_TURNS_R2090__,pn=__vt.R.pn,cap=()=>{const c=P.captureVisual();return(c.commands||c).map(q=>({k:q.key,o:q.owner?.kind,id:q.owner?.id,s:String(q.sourcePath||''),r:(q.sourceRect||[]).join(),a:q.style?.globalAlpha??1,f:q.style?.filter,p:(q.points||q.paths?.[0]?.points||[]).slice(0,4).map(v=>v.slice())}));};
  const G={},D=[],big=[];let img=0,cell=0,al=0,miss=0,n=0,cnt=0,frames=0,off={miss:0,img:0};
  for(let f=0;f<F;f++){X.set(!CT);await __vt.run(3,null,[],1);const u0=X.inspect().reused;__vt.step(16);cap();__vt.step(16);const on=cap(),u=X.inspect().reused-u0;X.set(false);const tr=cap();X.set(!CT);frames++;
   const M=new Map(tr.map(c=>[c.k,c]));cnt+=on.length-tr.length;for(const c of on){const t=M.get(c.k);if(!t){miss++;const g=c.o+'|'+String(c.id).replace(/[\d.]+/g,'#').slice(0,34);G[g]=(G[g]||0)+1;continue;}if(!/enemy|contact/.test(c.o))continue;n++;if(c.s!==t.s)img++;else if(c.r!==t.r)cell++;if(Math.abs(c.a-t.a)>.02||c.f!==t.f)al++;
     let d=0;if(c.p.length===t.p.length)c.p.forEach((v,i)=>{d=Math.max(d,Math.hypot(v[0]-t.p[i][0],v[1]-t.p[i][1]));});else d=999;D.push(d);if(d>6&&big.length<8)big.push([+d.toFixed(1),c.k,c.s.slice(-40),t.s.slice(-40),c.s===t.s,c.r===t.r]);}}
  D.sort((a,b)=>a-b);const q=v=>+D[Math.floor((D.length-1)*v)]?.toFixed(3);
  const time=(on,N)=>{X.set(on);P.captureVisual();P.captureVisual();const t=[];for(let i=0;i<N;i++){const a=pn();P.captureVisual();P.captureVisual();t.push((pn()-a)/2);}t.sort((x,y)=>x-y);return[+t[0].toFixed(2),+t[N>>1].toFixed(2)];};
  const T=[];for(let k=0;k<3;k++)T.push(['끔',...time(false,30)],['켬',...time(true,30)]);X.set(true);
  return{frames,n,err:{p50:q(.5),p90:q(.9),p99:q(.99),max:q(1)},img,cell,al,miss,cnt,big,G,T,ins:X.inspect(),mobs:room.enemies.filter(e=>e.hp>0).length};},[+E.F||40,!!E.CT]);
 console.log(E.SCN,JSON.stringify(r,null,0),'오류',(await S.errs()).length);
}catch(e){console.log('실패',E.SCN,e.stack.slice(0,400));}finally{await S.b.close();}
