// R1968 중간보스 · 쓰러진 수호병(결전의 날) 새 3D CPU 검사(일반 몹은 그림이 달라 R1983). 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 초승달 볏, 뒤로 길게 날리는 찢긴 망토, 넓게 벌린 낮은 자세.
require('../mob3d/lib.cjs')({round:'R1968',kind:'fallenSentinel',name:'중간보스 · 쓰러진 수호병',zone:'ep1a09b',glb:'assets/r1968/dist03-fallen-sentinel.glb',art:'assets/r1395/212-fallen-sentinel-mid/',others:['쓰러진 수호병','쓰러진 수호병 증원','거미줄에 묶인 수호병','되살아난 수호기사','보라검 추격천사'],eye:[8,18],turn:28,H:[1.5,1.8],low:.09},
 require('../mob3d/hum.cjs')({reach:.35,quick:.3,foot:.6},({rest,mm,span,ok})=>{
  const back=rest.filter(p=>p[2]<-.7);ok(back.length>60,'뒤로 날리는 망토 자락 '+back.length);
  const foot=rest.filter(p=>p[1]<.06);ok(span(foot,0)>.5,'넓게 벌린 발 '+span(foot,0).toFixed(2));
  const top=rest.filter(p=>p[1]>mm(rest,1)[1]-.10);ok(span(top,0)>.12,'초승달 볏 너비 '+span(top,0).toFixed(2));
 }));
