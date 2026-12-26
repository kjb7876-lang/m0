// R2025 육망성의 흑마술 실험체(ep1b08) 새 3D CPU 검사. 사용자 12-26 "시대상에 안맞는 것들은 다시생성해" → 상투와 도포를 현대 실험 피해자 차림으로(R2782). 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 요즘 머리(상투 없음), 병원 바지, 가슴과 관자놀이의 전극, 등에 튀어나온 척추 장치, 굵은 쇠고랑을 찬 두 팔, 몸을 비틀었다가 왼손을 곧게 내지르기.
require('../mob3d/lib.cjs')({round:'R2025',kind:'hexSubject',name:'육망성의 흑마술 실험체',zone:'ep1b08',glb:'assets/r2025/ep1b08-hexagram-subject-modern-r2782.glb',art:'assets/r1395/083-ep1b08-hexagram-black-magic-subject/',old:['r1330:occultExperiment'],oldGlb:'assets/r1330/sw-sin7-19-occult-experiment.glb',others:['전극기계수호기사','흑마법사의 저주창'],eye:[8,18],turn:12,H:[1.62,1.85],reach:[.80,1.30],hitY:[.75,1.35]},
 ({M,dur,rest,range,mm,span,ok})=>{
  const top=Math.max(...rest.map(p=>p[1])),near=(h)=>rest.filter(p=>p[1]>top-h);ok(span(near(.05),0)>.15,'정수리가 둥글고 상투가 없음 '+span(near(.05),0).toFixed(2));ok(span(near(.12),2)<.34,'뒤로 뻗는 머리끈이 없음 '+span(near(.12),2).toFixed(2));const leg=rest.filter(p=>p[0]>0&&p[1]>.3&&p[1]<.4);ok(span(leg,2)<.40,'도포 자락 대신 곧은 병원 바지 '+span(leg,2).toFixed(2));ok(mm(rest.filter(p=>p[1]>1.0&&p[1]<1.3),2)[0]<-.22,'등의 척추 장치');
  const arm=rest.filter(p=>p[1]>.7&&p[1]<.95);ok(span(arm,0)>.62,'쇠고랑 찬 두 팔이 벌어짐 '+span(arm,0).toFixed(2));
  const z=range('Attack',P=>mm(P,2,p=>p[1]>.75)[1],40),y=range('Attack',P=>mm(P,1)[1],40);ok(z[20]>z[0]+.40,'손을 곧게 내지름 '+z[20].toFixed(2));ok(z[20]>=Math.max(...z)-.06,'닿는 순간이 가장 멀리 뻗은 때');ok(y[20]<y[0]-.12,'깊게 내디딤 '+y[20].toFixed(2));
  const h=M.pose('Attack',.5),t=h.filter(p=>p[2]>mm(h,2)[1]-.10&&p[1]>.6);ok(Math.abs((mm(t,0)[0]+mm(t,0)[1])/2)<.32,'손이 가운데를 향함 '+mm(t,0).map(v=>v.toFixed(2)));
 });
