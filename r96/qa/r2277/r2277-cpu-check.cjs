// R2277 CPU 검사: 물감 철로의 유령 승객(사몽 S-05 경성의 밤) — 원화 그대로 챙 넓은 중절모, 얼굴 없는 어둠, 깃 세운 긴 외투가 바닥까지 찢겨 뒤로 끌리고 소매 끝에서 천 가닥이 늘어진다. 공용 판정과 모델 검사는 qa/mob3d/lib.cjs.
// S-05 방은 이야기 지역 last302 의 바닥을 빌려 쓴다(room.id 가 last302). 불면귀 마을은 2D 로 두더라도 경성의 밤 몹은 3D 여야 한다.
require('../mob3d/lib.cjs')({round:'R2277',kind:'tramPassenger',name:'물감 철로의 유령 승객',zone:'last302',samong:'sz115-S05-6',glb:'assets/r2277/s05-tram-passenger.glb',art:'assets/r1188/shades/',artFile:'tram-passenger.webp',others:['호외 신문의 밀고자 잔영','찢긴 호외의 잔향'],eye:[8,16],turn:14,rim:true,H:[1.5,1.7],low:.13,deathLow:.09,flat:.45,reach:[.9,1.45],hitY:[.7,1.3]},
({M,dur,rest,range,mm,ok})=>{
 const top=mm(rest,1)[1];
 // 중절모: 꼭대기 아래에 통보다 훨씬 넓은 챙
 const crown=rest.filter(p=>p[1]>top-.06),brim=rest.filter(p=>p[1]<top-.12&&p[1]>top-.26),wc=mm(crown,0),wb=mm(brim,0);ok(wb[1]-wb[0]>1.4*(wc[1]-wc[0]),'넓은 챙 '+((wb[1]-wb[0])/(wc[1]-wc[0])).toFixed(2));
 // 앞으로 굽은 몸: 머리가 골반보다 앞, 뒤로 끌리는 자락
 const hz=crown.reduce((a,p)=>a+p[2],0)/crown.length;ok(hz>.08,'머리가 앞으로 나온 굽은 몸 '+hz.toFixed(2));ok(mm(rest.filter(p=>p[1]<.25),2)[0]<-.45,'뒤로 끌리는 자락 '+mm(rest.filter(p=>p[1]<.25),2)[0].toFixed(2));
 // 두 소매 끝의 가닥
 for(const a of [-1,1]){const h=rest.filter(p=>p[0]*a>.18&&p[1]>.22&&p[1]<.62);ok(h.length>60,'소매 끝 가닥 '+a+' '+h.length);}
 // 걷기: 두 발이 번갈아 들린다(구두 = 바닥에 닿은 앞쪽 작은 덩어리)
 {const up=[-1,1].map(a=>{const I=rest.map((p,i)=>i).filter(i=>rest[i][1]<.09&&rest[i][2]>.08&&rest[i][0]*a>.05);return I.length?Math.max(...range('Walk',P=>Math.min(...I.map(i=>P[i][1])),24)):0;});ok(up.every(u=>u>.05),'두 발이 모두 들림 '+up.map(u=>u.toFixed(2)));}
 // 공격: 젖혔다가 .5초에 소매 가닥이 앞으로 길게 풀린다(서 있을 때 팔 길이보다 훨씬 멀리)
 {const R=t=>mm(M.pose('Attack',t),2)[1];ok(R(.5)-R(.40)>.25,'젖혔다가 앞으로 풀림 '+(R(.5)-R(.40)).toFixed(2));ok(R(.5)>mm(rest,2)[1]+.7,'가닥이 늘어남 '+(R(.5)-mm(rest,2)[1]).toFixed(2));ok(R(.78)<R(.5)-.3,'되감김 '+(R(.5)-R(.78)).toFixed(2));}
});
