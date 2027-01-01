// R4156 받아칠 때 휘두르는 무기가 제 머리와 머리카락 속으로 들어가지 않는가. 무기의 세모를 2cm 마다 나눠 재고(대검 날처럼 넓은 판은 꼭짓점만 보면 놓친다), 가장 가까운 머리 겉면의 안쪽이면 그 깊이(cm)를 센다
//  고치기 전: fail-first-head.txt (심사가 찾음: 슬레이어 대검이 얼굴 옆 3.5cm)
//  쓰기: node r96/qa/r4156/r4156-head-clear-cpu-check.cjs [영웅,영웅]
const {load,rigid,NODE}=require('../r2588/weapon.cjs'),{hypot,max,floor,ceil,sqrt}=Math,T0=.6,IDS=(process.argv[2]||'slayer,neon,michaela,lauren,ego,gunner').split(',');let n=0,bad=0;
// 헌터의 활은 몸 그림에 붙어 있어 따로 떼어 잴 수 없고, 윤서하와 페르소나는 맨손이다
(async()=>{for(const id of IDS){const B=await load(id),W=await rigid(id,undefined,NODE[id]);
 const nm=B.nm,skin=[];for(let v=0;v<B.JT.length/4;v++){let h=0;for(let k=0;k<4;k++)if(/^(Head|Neck|Hair)/.test(nm[B.JT[v*4+k]]))h+=B.WT[v*4+k];skin[v]=h>.6;}
 const F=[];for(let q=0;q<B.T;q++)if([0,1,2].every(k=>skin[B.I[q*3+k]]))F.push(q);
 for(const [side,dx,dz] of [['앞',0,-1],['한 옆',.8,-.6],['다른 옆',-.8,-.6]]){let deep=0,at=0,cnt=0;
  B.pose([[0,{guard:true}],[T0,{fend:{id:7,kind:'parry',dx,dz,k:1}}]],Array.from({length:16},(_,i)=>T0+.02+i*.03),(V,rig,t)=>{const N=new Float64Array(V.length),G=new Map(),key=(x,y,z)=>floor(x/.04)+','+floor(y/.04)+','+floor(z/.04),seen=new Set();
   for(const q of F){const [a,b,c]=[0,1,2].map(k=>B.I[q*3+k]*3),u=[0,1,2].map(k=>V[b+k]-V[a+k]),w=[0,1,2].map(k=>V[c+k]-V[a+k]),m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const o of [a,b,c]){for(let k=0;k<3;k++)N[o+k]+=m[k];if(!seen.has(o)){seen.add(o);const g=key(V[o],V[o+1],V[o+2]);(G.get(g)||G.set(g,[]).get(g)).push(o);}}}
   const U=W.skin(rig);let hit=0,top=0;for(let q=0;q<W.T;q++){const [a,b,c]=[0,1,2].map(k=>W.I[q*3+k]*3),L=max(...[[a,b],[b,c],[c,a]].map(([i,j])=>hypot(U[i]-U[j],U[i+1]-U[j+1],U[i+2]-U[j+2]))),s=max(1,ceil(L/.02));if(s>60)continue;
    for(let x=0;x<=s;x++)for(let y=0;y<=s-x;y++){const p=[0,1,2].map(k=>(U[a+k]*x+U[b+k]*y+U[c+k]*(s-x-y))/s);let d=9,o=-1;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const l=G.get(key(p[0]+i*.04,p[1]+j*.04,p[2]+k*.04));if(l)for(const v of l){const r=hypot(V[v]-p[0],V[v+1]-p[1],V[v+2]-p[2]);if(r<d){d=r;o=v;}}}
     if(o<0||d>.04)continue;const ln=hypot(N[o],N[o+1],N[o+2])||1,z=((p[0]-V[o])*N[o]+(p[1]-V[o+1])*N[o+1]+(p[2]-V[o+2])*N[o+2])/ln;if(z<-.004){hit++;top=max(top,-z);}}}
   if(hit>=6&&top>deep){deep=top;at=t-T0;cnt=hit;}});
  const good=deep<=.010;n++;if(!good)bad++;console.log((good?'ok  ':'FAIL')+` ${id} ${side}에서 온 것을 받아칠 때 무기가 머리에 1cm 넘게 들어가지 않는다 [cm, 언제, 점]`,JSON.stringify([+(deep*100).toFixed(1),+at.toFixed(2),cnt]));}}
console.log(`${n-bad}/${n}`);process.exit(bad?1:0);})();
