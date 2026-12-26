// R1975 지옥문 파수악마(dist06) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 몸통만 한 통나무통 주먹 둘, 앞뒤로 두꺼운 쇠 어깨, 속이 빈 상자 머리, 두 주먹을 한꺼번에 앞으로 찍는 공격.
require('../mob3d/lib.cjs')({round:'R1975',kind:'hellgateSentry',name:'지옥문 파수악마',zone:'dist06',glb:'assets/mob3d/r1975-dist06-hellgate-sentry-demon.glb',art:'assets/r1395/205-hellgate-sentry-demon/',others:['소환진 타락천사','검은기둥 주문사','뿌리의 문지기'],eye:[8,18],turn:45,H:[1.6,1.8],low:.05,deathLow:.1,flat:.68},
 require('../mob3d/hum.cjs')({reach:.35,quick:.3},({M,dur,rest,range,mm,span,ok})=>{
  const idx=f=>rest.map((p,i)=>i).filter(i=>f(rest[i])),L=idx(p=>p[0]>.55&&p[1]>.42&&p[1]<.85),R=idx(p=>p[0]<-.55&&p[1]>.42&&p[1]<.85);ok(L.length>120&&R.length>120,'통 주먹 '+L.length+'·'+R.length);
  for(const [n,q] of [['왼',L],['오른',R]]){const v=q.map(i=>rest[i]);ok(span(v,2)>.36,n+' 통 굵기 '+span(v,2).toFixed(2));const z=range('Attack',P=>q.reduce((s,k)=>s+P[k][2],0)/q.length);ok(z[10]>z[8]+.5,n+' 주먹이 앞으로 나감 '+(z[10]-z[8]).toFixed(2));ok(Math.min(...z.slice(0,9))<z[0]-.15,n+' 주먹을 먼저 뒤로 젖힘');}
  const h=rest.filter(p=>p[1]>1.5&&Math.abs(p[0])<.27);ok(h.length>60&&span(h,2)>.36,'네모난 머리 '+h.length+' 두께 '+span(h,2).toFixed(2));
  const s=rest.filter(p=>Math.abs(p[0])>.45&&p[1]>1.12);ok(span(s,2)>.4,'두꺼운 쇠 어깨 '+span(s,2).toFixed(2));
 }));
