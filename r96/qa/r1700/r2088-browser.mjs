// R2088 바닥 다시 싣기 견주기(헤드리스). 지역마다 걷는 동안 장면을 멈추고, 바닥을 예전 길과 새 길로 각각 모아 명령을 하나씩 견준다.
//  SW_URL=http://127.0.0.1:4411/m0/ ZONES=story:dist00,story:u204 [SHOTS=12] node r2088-browser.mjs   (ALL=1/3 이면 모든 이야기 지역을 셋으로 나눈 첫 몫)
import {open} from './lib.mjs';
const E=process.env,S=await open(),{A}=S,SHOTS=+(E.SHOTS||12);let bad=0;
try{await S.boot(false);
 let zones=(E.ZONES||'story:dist00').split(',');if(E.ALL){const [k,n]=E.ALL.split('/').map(Number);zones=(await A(()=>Object.keys(regionById))).filter((z,i)=>i%n===k-1).map(z=>'story:'+z);}
 for(const z of zones){try{await S.go(z);}catch(e){console.log(z,'못 들어감',String(e.message).slice(0,120));bad++;continue;}await S.pilot();await A(n=>__vt.run(n,null,[],1),+(E.WARM||60));
  const r=await A(n=>{const F=__STORYWORLD_FLOOR_REUSE_R2088__,base=groundImage,rnd=Math.random;let got=null;
   const near=(a,b)=>{if(typeof a==='number'&&typeof b==='number')return Math.abs(a-b)<1e-6||a!==a&&b!==b;if(a&&b&&typeof a==='object'&&typeof b==='object'){if(a===b)return true;if(a instanceof Element||b instanceof Element)return false;const k=Object.keys(a),l=Object.keys(b);return k.length===l.length&&k.every(x=>near(a[x],b[x]));}return a===b;};
   window.__g2088=function(){const c=ctx,from=c?.commands?.length||0;const out=base.apply(this,arguments);if(Array.isArray(c?.commands))got=c.commands.slice(from);return out;};(0,eval)('groundImage=window.__g2088');
   const shot=on=>{F.set(on);let s=777;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;try{draw();}finally{Math.random=rnd;}return got;};
   const o={견줌:0,명령:0,바닥다시실음:0,다름:null};
   try{for(let i=0;i<n;i++){__vt.run(5,null,[],1);shot(true);shot(false);shot(true);const a=shot(false),i0=F.inspect().reused,b=shot(true);o.바닥다시실음+=F.inspect().reused-i0;const c=shot(false);
     /* 옛 길끼리도 다르면(시간으로 움직이는 바닥 이펙트) 그 명령은 뺀다 */
     o.견줌++;o.명령+=a.length;if(a.length!==b.length&&a.length===c.length)o.다름??={장면:i,수:[a.length,b.length]};else for(let k=0;k<a.length;k++)if(near(a[k],c[k])&&!near(a[k],b[k])){o.다름??={장면:i,번호:k,주인:a[k].owner?.id,그림:[a[k].sourcePath,b[k]?.sourcePath],점:[a[k].points?.[0],b[k]?.points?.[0]],색:[a[k].style?.filter,b[k]?.style?.filter]};break;}}
   }finally{F.set(true);window.__g2088=base;(0,eval)('groundImage=window.__g2088');}
   return o;},SHOTS);
  if(r.다름)bad++;console.log(z,JSON.stringify(r));}
 const errs=await S.errs();console.log('페이지 오류',errs.length,JSON.stringify(errs.slice(0,3)));if(errs.length)bad++;
}catch(e){bad++;console.log('실패',e.stack.slice(0,500));}finally{await S.b.close();}process.exit(bad?1:0);
