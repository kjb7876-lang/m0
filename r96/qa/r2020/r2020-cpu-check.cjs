// R2020 불길 속의 용(ep1b07) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 뿔이 솟은 용 투구, 바닥 가까이 뒤로 길게 끌리는 꼬리 망토, 움츠렸다가 왼 발톱을 앞으로 길게 뻗는 공격.
require('../mob3d/lib.cjs')({round:'R2020',kind:'emberDragon',name:'불길 속의 용',zone:'ep1b07',glb:'assets/mob3d/r2785-ep1b07-dragon-in-flames.glb',art:'assets/r1395/080-ep1b07-dragon-in-flames/',old:['r1330:fireDragon'],oldGlb:'assets/r1330/sw-sin7-16-fire-dragon.glb',others:['불길 속의 늑대','개와 늑대의 시간'],eye:[8,18],turn:25,H:[1.72,1.95],reach:[1.0,1.35],hitY:[.8,1.2]},
 ({M,dur,rest,range,mm,span,ok})=>{
  const horn=rest.filter(p=>p[1]>1.66);ok(span(horn,0)>.10&&span(horn,2)>.10,'투구 위로 여러 갈래 뿔 '+span(horn,0).toFixed(2)+' × '+span(horn,2).toFixed(2));
  const beak=mm(rest,2,p=>p[1]>1.40&&p[1]<1.60&&Math.abs(p[0])<.05)[1];ok(beak>.18,'앞으로 내민 부리 '+beak.toFixed(2));
  const cape=mm(rest,2)[0];ok(cape<-.75,'뒤로 길게 끌리는 망토 '+cape.toFixed(2));const w=rest.filter(p=>p[2]<-.5);ok(mm(w,1)[1]<1.0,'망토는 허리 아래로 흐름 '+mm(w,1)[1].toFixed(2));
  const top=range('Attack',P=>mm(P,1)[1],40),fz=range('Attack',P=>mm(P,2,p=>p[1]>.6)[1],40);ok(Math.min(...top.slice(10,17))<top[0]-.08,'치기 전에 움츠림');ok(fz[20]>Math.max(...fz.slice(0,16))+.45,'닿는 순간 팔을 앞으로 뻗음 '+fz[20].toFixed(2));
  const tip=M.pose('Attack',.5).filter(p=>p[2]>.95);ok(Math.abs((mm(tip,0)[0]+mm(tip,0)[1])/2)<.28,'발톱이 가운데로 들어옴 '+mm(tip,0).map(v=>v.toFixed(2)));
  const sway=range('Walk',P=>mm(P,1,p=>p[2]<-.7)[1]);ok(Math.max(...sway)-Math.min(...sway)>.02,'걸을 때 망토가 출렁임');
 });
