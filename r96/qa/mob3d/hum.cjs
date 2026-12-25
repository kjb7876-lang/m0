// 두 발로 걷는 새 몹의 공용 모습 검사(R1803~). lib.cjs 의 두 번째 인자로 쓴다: lib({…사양…}, hum({reach:.6,…}, 덤 검사))
//  두 발로 섬 · 걸을 때 두 발이 번갈아 · 공격은 정확히 .50 에 가장 앞까지 닿음(먼저 모았다가 빠르게) · 쓰러지면 길게 누움
//  o: reach 닿는 순간이 쉬는 자세보다 앞으로 나가는 최소(m), quick 마지막 두 칸(.1초)의 전진, foot 발을 찾는 폭, robe 자락이 땅에 끌리면 true(걸음을 자락 밑에서 잴 수 없어 발뼈로 잼), lie 누운 길이
module.exports=(o={},extra)=>k=>{const {M,dur,rest,range,mm,span,ok}=k,W=o.foot||.30,foot=(P,s,y)=>P.filter(p=>p[1]<y&&p[0]*s>.02&&p[0]*s<W);
 ok(foot(rest,1,.05).length>30&&foot(rest,-1,.05).length>30,'두 발 '+foot(rest,1,.05).length+' '+foot(rest,-1,.05).length);
 {const d=[];for(let i=0;i<=20;i++){const P=M.pose('Walk',dur.Walk*i/20),a=foot(P,1,.12),b=foot(P,-1,.12);if(a.length>5&&b.length>5)d.push(mm(a,2)[1]-mm(b,2)[1]);}const need=o.robe?.06:.22;ok(Math.max(...d)>need&&Math.min(...d)<-need,'두 발이 번갈아 앞으로 '+Math.max(...d).toFixed(2)+' '+Math.min(...d).toFixed(2));}
 {const z=range('Attack',P=>mm(P,2)[1]),m=Math.max(...z);ok(z[10]>m-.08,'닿는 순간(.50)에 가장 앞 '+z[10].toFixed(2)+'/'+m.toFixed(2));ok(z[10]-z[8]>(o.quick??.3),'마지막 .1초에 빠르게 뻗음 '+(z[10]-z[8]).toFixed(2));ok(z[10]>z[0]+(o.reach??.4),'앞으로 뻗은 길이 '+(z[10]-z[0]).toFixed(2));ok(Math.abs(z[20]-z[0])<.06,'제자리로 돌아옴');}
 {const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.004,'숨쉬기');}
 {const E=M.pose('Death',dur.Death*.99);ok(Math.max(span(E,2),span(E,0))>(o.lie??1.35),'길게 누움 '+span(E,2).toFixed(2));}
 if(extra)return extra(k);};
