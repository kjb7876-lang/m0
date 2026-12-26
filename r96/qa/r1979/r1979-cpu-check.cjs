// R1979 암시장의 수상한 자(ep1a10) 새 3D CPU 검사. 사용자 12-26 "시대상에 안맞는 것들은 다시생성해" → 중세 옷을 후드·누빈 패딩·조거 바지·운동화로(R2782). 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 깊은 후드 속 어둠, 허리께에 앞으로 겨눈 긴 주방칼, 낮게 웅크렸다가 한 발 내디디며 곧게 찌름.
//  예전 이름이 '오만의 흰 가면'이라(R381) 주사실의 그 몹(R1970)과 섞이면 안 된다.
require('../mob3d/lib.cjs')({round:'R1979',kind:'marketSuspect',name:'암시장의 수상한 자',zone:'ep1a10',glb:'assets/mob3d/r1979-ep1a10-blackmarket-dealer.glb',art:'assets/r380/mobs/',artFile:'blackmarket-suspect-v1.webp',others:['오만의 흰 가면','약을 갈망하는 자','부정의 잔영'],eye:[8,18],turn:40,H:[1.55,1.80],low:.04,deathLow:.06},
 require('../mob3d/hum.cjs')({reach:.35,quick:.45,foot:.38,lie:1.3},({M,dur,rest,range,mm,span,ok})=>{
  const top=Math.max(...rest.map(p=>p[1])),hood=rest.filter(p=>p[1]>top-.42);ok(span(hood,0)>.30&&span(hood,2)>.30,'큰 두건 너비 '+span(hood,0).toFixed(2)+' 깊이 '+span(hood,2).toFixed(2));
  const tip=rest.filter(p=>p[1]>top-.06);ok(span(tip,0)<.22,'두건 끝은 뾰족함 '+span(tip,0).toFixed(2));
  const idle=mm(M.pose('Idle',0),2);ok(idle[1]>.55,'서 있을 때도 칼끝이 앞을 겨눔 '+idle[1].toFixed(2));
  const y=range('Attack',P=>mm(P,1)[1]);ok(Math.min(...y.slice(6,9))<y[0]-.08,'찌르기 전에 낮게 웅크림 '+(y[0]-Math.min(...y.slice(6,9))).toFixed(2));
  const z=range('Attack',P=>mm(P,2)[1]);ok(Math.min(...z.slice(6,9))<z[0]-.15,'칼을 몸 뒤로 감춤 '+(z[0]-Math.min(...z.slice(6,9))).toFixed(2));
 }));
