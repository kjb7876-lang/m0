// R1977 늪 뿌리 추적자(dist02) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 잎 망토를 쓴 굽은 등, 머리와 등에서 솟은 나뭇가지 뿔, 오른손의 휜 나무 칼을 머리 위로 들었다가 앞으로 내리찍음.
//  첫 지역의 뿌리 추적자(R1791)와는 다른 몸이라 이름이 섞이면 안 된다.
require('../mob3d/lib.cjs')({round:'R1977',kind:'swampTracker',name:'늪 뿌리 추적자',zone:'dist02',glb:'assets/r1977/dist02-swamp-root-stalker.glb',art:'assets/r380/mobs/',artFile:'swamp-root-stalker-darkgreen-v2.webp',src:['assets/r380/mobs/swamp-root-stalker-darkgreen-v2-walk-d1.webp'],old:['r1329:swampStalker'],oldGlb:'assets/r1312/mob-root-stalker-3d.glb',others:['뿌리 추적자','늪의 염소머리 악마','늪에서 되살아난 혼령체'],eye:[8,18],turn:28,H:[1.55,1.85],low:.05,deathLow:.13,flat:.80/* 등에서 솟은 나뭇가지 뿔이 누워서도 서 있음 — 몸은 아래에서 따로 잼 */},
 require('../mob3d/hum.cjs')({reach:.5,quick:.45,foot:.5,lie:1.5},({M,dur,rest,range,mm,span,ok})=>{
  const horn=rest.filter(p=>p[1]>1.42);ok(horn.length>150&&span(horn,0)>.55,'솟은 뿔 '+horn.length+' 너비 '+span(horn,0).toFixed(2));
  const back=rest.filter(p=>p[1]>.55&&p[1]<1.25&&p[2]<-.10);ok(back.length>800,'등을 덮은 잎 '+back.length);
  const top=range('Attack',P=>mm(P,1)[1]);ok(Math.max(...top.slice(6,9))>top[0]+.05,'칼을 머리 위로 들어 올림 '+(Math.max(...top.slice(6,9))-top[0]).toFixed(2));
  const idle=mm(M.pose('Idle',0),2);ok(idle[1]-idle[0]>1.2,'구부정하게 앞으로 뻗은 몸 '+(idle[1]-idle[0]).toFixed(2));
  const y=M.pose('Death',dur.Death*.99).map(p=>p[1]).sort((a,b)=>a-b);ok(y[Math.floor(y.length*.8)]<.85,'뿔을 뺀 몸은 바닥에 깔림 '+y[Math.floor(y.length*.8)].toFixed(2));
 }));
