// R2055 잠식된 약방 아낙(last302) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 등이 굽은 아낙, 뒤통수의 쪽머리, 배 앞에 받쳐 든 약사발, 앞치마와 치마, 등에서 위로 뻗은 검은 실. 오른손을 치켜들었다가 닿는 순간 앞으로 뻗고(검은 안개를 던짐) 사발은 끝까지 쥐고 있다. 걸을 때 신이 치마 밖으로 나온다.
require('../mob3d/lib.cjs')({round:'R2055',kind:'herbWifeNew',name:'잠식된 약방 아낙',zone:'last302',locked:true,glb:'assets/r2055/last302-herb-wife.glb',art:'assets/r763/villagers/',artFile:'herbwife-idle.webp',src:['assets/r763/villagers/herbwife-walk.webp','assets/r763/villagers/herbwife-atk.webp'],old:['r1317:herbwife'],oldGlb:'assets/r1317/mob-apothecary-3d.glb',others:['잠식된 어부','잠식된 소복 처녀','불면귀의 안개 잔영'],eye:[8,18],rim:true,mirror:true,turn:40,H:[1.5,1.8],flat:.45},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(rest.some(p=>p[1]>1.53&&p[2]<.05),'머리 뒤로 솟은 검은 실');const head=mm(rest,2,p=>p[1]>1.26&&p[1]<1.46);ok(head[1]>.22,'앞으로 내민 고개 '+head[1].toFixed(2));
  const bowl=rest.filter(p=>p[1]>.80&&p[1]<.92&&p[2]>.24);ok(bowl.length>40&&bowl.some(p=>p[2]>.32),'배 앞의 약사발');
  for(const s of [-1,1])ok(rest.some(p=>p[1]<.03&&p[0]*s>.03),'두 발이 바닥에');ok(span(rest,0,p=>p[1]>.12&&p[1]<.2)>.42,'넓은 치맛단');
  const hand=P=>P.filter(p=>p[0]<-.05&&p[1]>.6),z=range('Attack',P=>mm(hand(P),2)[1]),y=range('Attack',P=>mm(P.filter(p=>p[0]<-.24),1)[1]);
  ok(z[10]>.72&&z[10]>=Math.max(...z)-.06&&z[10]>z[8]+.25,'닿는 순간 오른손이 앞으로 뻗음 '+z.map(v=>v.toFixed(2)).join());
  const w=range('Walk',P=>span(P,2,p=>p[1]<.09));ok(Math.max(...w)-Math.min(...w)>.15&&Math.max(...w)>.55,'걸을 때 신이 앞뒤로 벌어짐 '+Math.max(...w).toFixed(2));
 });
