// 떠다니는 새 몹의 공용 모습 검사(R1969~). lib.cjs 의 두 번째 인자로 쓴다: lib({…사양, float:.05…}, flo({reach:.5,…}, 덤 검사))
//  땅에서 떠 있음 · 몸이 위아래로 둥실 · 아랫자락(꼬리)이 물결침 · 공격은 정확히 .50 에 가장 앞까지(먼저 모았다가 빠르게) · 쓰러지면 떠 있던 몸이 바닥까지 내려앉음
//  o: up 쉴 때 땅과의 틈(m), bob 몸 위아래(m), tail 아랫자락이 앞뒤·좌우로 쓸리는 폭(m, 0 이면 재지 않음), reach 닿는 순간의 앞으로 나감, quick 마지막 .1초 전진, lie 누운 길이, drop 머리 꼭대기가 내려온 비율
module.exports=(o={},extra)=>k=>{const {M,dur,rest,range,mm,span,ok}=k;
 ok(mm(rest,1)[0]>(o.up??.08),'떠 있음 '+mm(rest,1)[0].toFixed(3));
 {const y=range('Idle',P=>mm(P,1)[1]),d=Math.max(...y)-Math.min(...y);ok(d>(o.bob??.04),'둥실둥실 '+d.toFixed(3));}
 {const c=(P,a)=>{const y0=mm(rest,1),Q=P.filter((p,i)=>rest[i][1]<y0[0]+(y0[1]-y0[0])*.22);return Q.reduce((s,p)=>s+p[a],0)/Q.length;};if(o.tail!==0)for(const clip of ['Idle','Walk']){const w=Math.max(...[0,2].map(a=>{const v=range(clip,P=>c(P,a));return Math.max(...v)-Math.min(...v);}));ok(w>(o.tail??.02),clip+' 아랫자락 물결 '+w.toFixed(3));}}
 {const z=range('Attack',P=>mm(P,2)[1]),m=Math.max(...z);ok(z[10]>m-.08,'닿는 순간(.50)에 가장 앞 '+z[10].toFixed(2)+'/'+m.toFixed(2));ok(z[10]-z[8]>(o.quick??.3),'마지막 .1초에 빠르게 뻗음 '+(z[10]-z[8]).toFixed(2));ok(z[10]>z[0]+(o.reach??.4),'앞으로 뻗은 길이 '+(z[10]-z[0]).toFixed(2));ok(Math.abs(z[20]-z[0])<.06,'제자리로 돌아옴');}
 {const E=M.pose('Death',dur.Death*.99),t=mm(E,1)[1],T=mm(rest,1)[1];ok(t<T*(o.drop??.62),'꼭대기가 내려앉음 '+t.toFixed(2)+'/'+T.toFixed(2));if(o.lie!==0)ok(Math.max(span(E,2),span(E,0))>(o.lie??1.1),'바닥에 퍼짐 '+Math.max(span(E,2),span(E,0)).toFixed(2));}
 if(extra)return extra(k);};
