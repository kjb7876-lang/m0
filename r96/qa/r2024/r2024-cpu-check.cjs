// R2024 흑마법사의 저주창(ep1b08) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 속이 빈 원통 투구, 뒤로 끌리는 해진 외투, 왼팔에서 곧게 뻗은 창, 창을 당겼다가 한 발 내디디며 찌르기.
require('../mob3d/lib.cjs')({round:'R2024',kind:'cursedSpearCoat',name:'흑마법사의 저주창',zone:'ep1b08',glb:'assets/r2024/ep1b08-warlock-cursed-spear.glb',art:'assets/r1395/082-ep1b08-warlock-cursed-spear/',old:['r1330:cursedSpear'],oldGlb:'assets/r1330/sw-sin7-18-cursed-spear.glb',others:['전극기계수호기사','육망성의 흑마술 실험체'],eye:[8,18],turn:25,H:[1.72,1.95],reach:[1.05,1.50],hitY:[.75,1.3]},
 ({M,dur,rest,range,mm,span,ok})=>{
  const cap=rest.filter(p=>p[1]>1.62);ok(span(cap,0)>.18&&span(cap,0)<.30,'원통 투구 폭 '+span(cap,0).toFixed(2));
  const sp=rest.filter(p=>p[2]>.50);ok(sp.length>20&&mm(sp,0)[0]>.02,'창은 왼쪽 앞');ok(mm(sp,1)[0]>.80&&mm(sp,1)[1]<1.35,'창끝이 허리 위에서 앞을 겨눔 '+mm(sp,1).map(v=>v.toFixed(2)));ok(mm(rest,2)[1]>.70,'긴 창 '+mm(rest,2)[1].toFixed(2));
  const hem=rest.filter(p=>p[1]>.3&&p[1]<.7);ok(-mm(hem,2)[0]>mm(hem,2)[1],'외투는 뒤로 끌림');ok(span(hem,0)>.5,'퍼진 자락 '+span(hem,0).toFixed(2));
  const z=range('Attack',P=>mm(P,2,p=>p[1]>.7)[1],40);ok(Math.min(...z.slice(8,18))<z[0]-.10,'찌르기 전에 창을 당김 '+Math.min(...z.slice(8,18)).toFixed(2));ok(z[20]>z[0]+.40,'곧게 내지름 '+z[20].toFixed(2));ok(z[20]>=Math.max(...z)-.06,'닿는 순간이 가장 멀리 뻗은 때');
  const h=M.pose('Attack',.5),t=h.filter(p=>p[2]>mm(h,2)[1]-.10);ok(Math.abs((mm(t,0)[0]+mm(t,0)[1])/2)<.32,'창끝이 가운데를 향함 '+mm(t,0).map(v=>v.toFixed(2)));
 });
