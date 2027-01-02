// duel.mjs : 네 공격 열두 동작의 표를 짧게 적는 틀(R4539). make(P, A) — P = 그림 책 {이름:{set,v,p:[본뜰 자세],o:{더할 것}}}, 셋은 꼭 S·F·B 로 쉬는 그림.
//  A = {chop,sweep,twin,crush}:{S,F,B:[[그림이름,[때,손,날각,빈손,x,y,골반,머리,느낌]…]…]}. 손·날각이 null 이면 본뜬 자세의 값. 때가 [a,b] 면 그동안 버틴다(아주 조금 더 당기며)
//  strike:{chop,sweep,twin,crush} = 치는 토막(그림이름과 키). 표에서 '!' 라고 적은 자리에 들어간다. 등모습에서는 저절로 x -.20, y +.08 옮긴다. 첫 키와 끝 키(쉬는 자세)는 저절로 붙는다
const E={l:'lin',o:'out',i:'in',s:'ss'};
export function make(P,A,opt={}){const M={snap:.74,hit:.8667},MC={...M,hit:1.7,snap:1.56},W=opt.w||1.14,wp=opt.wpn||'wpn',out={};
 const G=(w,h,e)=>({[wp]:[[0,1],[h-.12,1.04],[h,w],[h+.15,w],[e,1]]}),last=i=>A.end?.[i]||{};
 const key=(N,[t,H,b,O,x=0,y=0,r=0,h=0,e='s',o],sx=0,sy=0)=>{const g=P[N],k={p:g.p,mv:[x+sx,y+sy],rot:{[opt.hips||'hips']:r,...(h?{head:h}:{}),...(o?.ca?{kR:o.ca[0],kL:o.ca[1]}:{})},e:E[e],...g.o,...o};if(H)k.hand=H;if(b!=null)k.blade=b;if(O)k.off=O;
  return Array.isArray(t)?[0,.1,t[1]-t[0]].map((d,i)=>({...k,t:+(t[0]+d).toFixed(4),mv:[k.mv[0]-.004*i,k.mv[1]],...(H?{hand:[H[0]-.002*i,H[1]]}:{})})):[{...k,t}];};
 for(const [n,c,like] of [['chop','atk2','atk2'],['sweep','sweep','atk1'],['twin','atk1','atk1'],['crush','crush','kneel']])for(const v of 'SFB'){
  const end=n==='crush'?3.5:1.8333,R=A[n][v].flatMap(s=>s==='!'?(v==='F'?A.strikeF:v==='B'&&A.strikeB?.[n]?A.strikeB/* 등에서 칠 때만 다른 손 높이(R4635) */:A.strike)[n].map(q=>[...q,1]):[s]),seg=R.map(q=>{const back=q.at(-1)===1&&v==='B',K=(q.at(-1)===1?q.slice(1,-1):q.slice(1)).flatMap(k=>key(q[0],k,back?-.20:0,back?.08:0));return {set:P[q[0]].set,v:P[q[0]].v,...(P[q[0]].one?{one:1}:{}),keys:K};});
  seg[0].keys.unshift({t:0,p:P[v].p});const z=seg.at(-1);if(z.set!==P[v].set&&z.v!==P[v].v)throw Error(n+v+' 끝 그림');z.keys.push({t:end,p:P[v].p,...(opt.turn?.[n+v]!=null?{blade:opt.turn[n+v]}:{})});
  /* back = {공격:m}: 너무 멀리 닿는 몸(R4573). 예고 때 그만큼 물러섰다가 그 자리에서 친다 */const D=(v==='S'||v==='B'&&n!=='crush')&&opt.back?.[n];if(D){const h=n==='crush'?1.7:.8667,ss=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};for(const s of seg)for(const k of s.keys){const w=ss(k.t,.0,n==="crush"?1.2:.6)*(1-ss(k.t,h+.3,end-.1));k.mv=[(k.mv?.[0]||0)-D*w,k.mv?.[1]||0];}}
  out[c+v]={like:like==='kneel'?'kneelS':like+v,meta:{...(n==='crush'?MC:M),...(opt.sink?.[c+v]?{sink:opt.sink[c+v]}:{}),grow:{...G(n==='twin'?W+.02:W,n==='crush'?1.7:.8667,n==='crush'?2.1:n==='twin'?1.1:1.4),...(opt.more?.(n,v)||{})}},seg};}
 return out;}
export const join={duelS:['sweepS','crushS'],duelF:['sweepF','crushF'],duelB:['sweepB','crushB']};
