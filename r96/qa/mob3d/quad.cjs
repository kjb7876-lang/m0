// 네 발 짐승 새 몹의 공용 모습 검사(R2192~). lib.cjs 의 두 번째 인자로 쓴다: lib({…사양}, quad({reach:.4,…}, 덤 검사))
//  네 발이 저마다 바닥에 섬 · 몸통이 바닥에서 떨어져 있음 · 걸을 때 네 발이 돌아가며 들리고 늘 둘 이상 디딤 · 공격은 정확히 .50 에 가장 앞까지(먼저 물러났다가 빠르게) · 죽으면 낮게 눕는다
//  o: step 한 발이 앞뒤로 오가는 폭(m), up 발 들기(m), gap 배와 바닥 사이(m), back 준비 때 물러남, reach 닿는 순간의 앞으로 나감, quick 마지막 .1초 전진, drop 누운 높이 비율, foot 발로 보는 높이(m)
module.exports=(o={},extra)=>k=>{const {M,dur,rest,range,mm,span,ok}=k,F=o.foot??.10,x0=mm(rest,1)[0];
 ok(Math.abs(x0)<.05,'바닥에 서 있음 '+x0.toFixed(3));
 const low=rest.map((p,i)=>i).filter(i=>rest[i][1]<x0+F&&rest[i][2]>mm(rest,2)[0]+span(rest,2)*(o.tail??.18)),zm=low.reduce((s,i)=>s+rest[i][2],0)/low.length,Q=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([x,z])=>low.filter(i=>rest[i][0]*x>.05&&(rest[i][2]-zm)*z>0));
 ok(Q.every(q=>q.length>30),'네 발이 저마다 바닥에 닿음 '+Q.map(q=>q.length));
 {const W=low.map(i=>rest[i][0]);ok(Math.max(...W)-Math.min(...W)>(o.stance??.5),'발을 넓게 디딤 '+(Math.max(...W)-Math.min(...W)).toFixed(2));}
 {const c=(P,q)=>q.reduce((s,i)=>s+P[i][1],0)/q.length,z=(P,q)=>q.reduce((s,i)=>s+P[i][2],0)/q.length,Y=Q.map(q=>range('Walk',P=>c(P,q))),Zz=Q.map(q=>range('Walk',P=>z(P,q)));
  ok(Zz.every(v=>Math.max(...v)-Math.min(...v)>(o.step??.2)),'네 발 모두 앞뒤로 내디딤 '+Zz.map(v=>(Math.max(...v)-Math.min(...v)).toFixed(2)));
  ok(Y.every(v=>Math.max(...v)-Math.min(...v)>(o.up??.05)),'네 발 모두 들림 '+Y.map(v=>(Math.max(...v)-Math.min(...v)).toFixed(2)));
  const T=Y.map(v=>v.indexOf(Math.max(...v)));ok(new Set(T).size>=(o.beat??3),'네 발이 차례로 들림 '+T);
  const n=Y[0].map((_,i)=>Y.filter(v=>v[i]<Math.min(...v)+.045).length);ok(Math.min(...n)>=2,'늘 두 발 이상 디딤 '+n);}
 {const y=range('Idle',P=>mm(P,1)[1]),d=Math.max(...y)-Math.min(...y);ok(d>.012&&d<.25,'숨 쉬듯 오르내림 '+d.toFixed(3));}
 {const z=range('Attack',P=>mm(P,2)[1]),m=Math.max(...z);ok(z[10]>m-.09,'닿는 순간(.50)에 가장 앞 '+z[10].toFixed(2)+'/'+m.toFixed(2));ok(z[10]-z[8]>(o.quick??.3),'마지막 .1초에 빠르게 덮침 '+(z[10]-z[8]).toFixed(2));ok(z[10]>z[0]+(o.reach??.3),'앞으로 뻗은 길이 '+(z[10]-z[0]).toFixed(2));ok(Math.min(...z.slice(0,10))<z[0]-(o.back??.08),'먼저 물러남 '+(Math.min(...z.slice(0,10))-z[0]).toFixed(2));ok(Math.abs(z[20]-z[0])<.06,'제자리로 돌아옴');}
 {const E=M.pose('Death',dur.Death*.99),t=mm(E,1)[1],T=mm(rest,1)[1];ok(t<T*(o.drop??.62),'누운 높이 '+t.toFixed(2)+'/'+T.toFixed(2));ok(Math.abs(mm(E,1)[0])<.05,'바닥에 놓임 '+mm(E,1)[0].toFixed(3));}
 if(extra)return extra({...k,feet:Q});};
