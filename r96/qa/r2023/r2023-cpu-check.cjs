// R2023 전극기계수호기사(ep1b08) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 등 위로 솟은 전극 기둥 둘, 몸통보다 넓은 어깨판, 왼쪽 앞에 든 두꺼운 방패, 웅크렸다가 방패로 들이받기.
require('../mob3d/lib.cjs')({round:'R2023',kind:'electrodeWarden',name:'전극기계수호기사',zone:'ep1b08',glb:'assets/mob3d/r2787-ep1b08-electrode-warden-knight.glb',art:'assets/r1395/081-ep1b08-electrode-warden-knight/',old:['r1315:knight'],oldGlb:'assets/r1315/mob-electrode-knight-3d.glb',others:['흑마법사의 저주창','육망성의 흑마술 실험체'],eye:[8,18],turn:25,H:[1.40,1.62],reach:[.80,1.25],hitY:[.45,1.1]},
 ({M,dur,rest,range,mm,span,ok})=>{
  const top=rest.filter(p=>p[1]>1.40);ok(mm(top,0)[0]<-.08&&mm(top,0)[1]>.08&&top.every(p=>Math.abs(p[0])>.03),'전극 기둥이 양쪽에 따로 솟음');ok(mm(top,2)[1]<.06,'기둥은 등 쪽');
  ok(span(rest,0,p=>p[1]>.85&&p[1]<1.05)>.75,'넓은 어깨 '+span(rest,0,p=>p[1]>.85&&p[1]<1.05).toFixed(2));const sh=rest.filter(p=>p[2]>.30&&p[1]>.38);ok(mm(sh,0)[0]>.0&&span(sh,1)>.5,'왼쪽 앞의 큰 방패 '+span(sh,1).toFixed(2));
  const y=range('Attack',P=>mm(P,1)[1],40),z=range('Attack',P=>mm(P,2,p=>p[1]>.6)[1],40);ok(Math.min(...y.slice(10,18))<y[0]-.05,'들이받기 전에 웅크림');ok(z[20]>Math.max(...z.slice(0,17))+.25,'닿는 순간 방패를 앞으로 '+z[20].toFixed(2));
  const f=M.pose('Attack',.5).filter(p=>p[2]>mm(M.pose('Attack',.5),2)[1]-.15&&p[1]>.4);ok(Math.abs((mm(f,0)[0]+mm(f,0)[1])/2)<.30,'방패가 가운데로 들어옴 '+mm(f,0).map(v=>v.toFixed(2)));
 });
