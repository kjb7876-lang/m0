// 발 없이 기어다니는 더미(점액체) 새 몹의 공용 모습 검사(R2194~). lib.cjs 의 두 번째 인자로 쓴다: lib({…사양}, slug({reach:.4,…}, 덤 검사))
//  바닥에 붙어 있음 · 쉴 때 부풀었다 가라앉음 · 기어갈 때 앞이 뻗고 뒤가 늦게 따라옴 · 공격은 정확히 .50 에 가장 앞까지(먼저 뒤로 모았다가 빠르게) · 죽으면 낮고 넓게 퍼짐
//  o: bre 쉴 때 꼭대기 오르내림(m), step 걸을 때 앞끝 오가는 폭(m), lag 앞끝과 뒤끝이 어긋나는 정도(m), back 준비 때 뒤로 모음(m), reach 닿는 순간의 앞으로 나감, quick 마지막 .1초 전진, drop 꼭대기가 내려온 비율, wide 퍼진 폭 비율
module.exports=(o={},extra)=>k=>{const {M,dur,rest,range,mm,span,ok}=k;
 ok(Math.abs(mm(rest,1)[0])<.03,'바닥에 붙어 있음 '+mm(rest,1)[0].toFixed(3));
 {const y0=mm(rest,1)[0],y1=mm(rest,1)[1],foot=rest.filter(p=>p[1]<y0+(y1-y0)*.12);ok(span(foot,0)>span(rest,0)*.7&&span(foot,2)>span(rest,2)*.6,'밑이 넓게 깔림 '+span(foot,0).toFixed(2)+'×'+span(foot,2).toFixed(2));}
 {const y=range('Idle',P=>mm(P,1)[1]),d=Math.max(...y)-Math.min(...y);ok(d>(o.bre??.03)&&d<.25,'부풀었다 가라앉음 '+d.toFixed(3));}
 {const f=range('Walk',P=>mm(P,2)[1]),b=range('Walk',P=>mm(P,2)[0]),d=Math.max(...f)-Math.min(...f),L=f.map((v,i)=>v-b[i]),s=Math.max(...L)-Math.min(...L);ok(d>(o.step??.10),'앞을 뻗어 기어감 '+d.toFixed(3));ok(s>(o.lag??.05),'늘었다 줄었다 '+s.toFixed(3));}
 {const z=range('Attack',P=>mm(P,2)[1]),m=Math.max(...z);ok(z[10]>m-.08,'닿는 순간(.50)에 가장 앞 '+z[10].toFixed(2)+'/'+m.toFixed(2));ok(z[10]-z[8]>(o.quick??.3),'마지막 .1초에 빠르게 뻗음 '+(z[10]-z[8]).toFixed(2));ok(z[10]>z[0]+(o.reach??.4),'앞으로 뻗은 길이 '+(z[10]-z[0]).toFixed(2));ok(Math.min(...z.slice(0,10))<z[0]-(o.back??.08),'먼저 뒤로 모음 '+(Math.min(...z.slice(0,10))-z[0]).toFixed(2));ok(Math.abs(z[20]-z[0])<.06,'제자리로 돌아옴');}
 {const E=M.pose('Death',dur.Death*.99),t=mm(E,1)[1],T=mm(rest,1)[1];ok(t<T*(o.drop??.62),'꼭대기가 내려앉음 '+t.toFixed(2)+'/'+T.toFixed(2));ok(span(E,0)>span(rest,0)*(o.wide??1.12),'넓게 퍼짐 '+span(E,0).toFixed(2)+'/'+span(rest,0).toFixed(2));}
 if(extra)return extra(k);};
