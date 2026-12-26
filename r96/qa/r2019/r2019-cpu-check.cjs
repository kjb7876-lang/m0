// R2019 불길 속의 늑대(ep1b07) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 낮게 숙인 머리, 등줄기에 굴뚝처럼 솟은 그루터기들, 뒤로 흐르는 불꽃 꼬리, 낮췄다가 뒷발로 땅을 밀며 앞발로 덮치기.
require('../mob3d/lib.cjs')({round:'R2019',kind:'emberWolf',name:'불길 속의 늑대',zone:'ep1b07',glb:'assets/mob3d/r2791-ep1b07-wolf-in-flames.glb',art:'assets/r1395/078-ep1b07-wolf-in-flames/',old:['r1330:fireWolf'],oldGlb:'assets/r1330/sw-sin7-15-fire-wolf.glb',others:['불길 속의 용','개와 늑대의 시간'],eye:[8,18],turn:25,H:[.98,1.25],reach:[1.0,1.35],hitY:[.65,1.2]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>1.7&&span(rest,2)<2.2,'앞뒤로 긴 몸 '+span(rest,2).toFixed(2));ok(span(rest,0)<.62,'좁은 몸 '+span(rest,0).toFixed(2));
  const at=(a,b)=>mm(rest,1,p=>p[2]>a&&p[2]<b&&Math.abs(p[0])<.12)[1],st=[at(-.02,.17),at(.24,.42)],gap=at(.19,.22);ok(st.every(v=>v>gap+.03),'등에 따로 솟은 그루터기 '+st.map(v=>v.toFixed(2))+' / 사이 '+gap.toFixed(2));
  const nose=rest.reduce((a,b)=>a[2]>b[2]?a:b);ok(nose[1]<st[1]-.45,'등보다 한참 낮게 숙인 주둥이 '+nose[1].toFixed(2));ok(mm(rest,2)[0]<-.8,'뒤로 흐르는 꼬리 '+mm(rest,2)[0].toFixed(2));
  const top=range('Attack',P=>mm(P,1,p=>p[2]>.2)[1],40),fp=range('Attack',P=>mm(P,1,p=>p[2]>.55)[0],40);ok(Math.min(...top.slice(8,17))<top[0]-.05,'덮치기 전에 몸을 낮춤');ok(fp[20]>.35,'닿는 순간 앞발이 영웅 가슴 높이로 들림 '+fp[20].toFixed(2));ok(fp[28]<.05,'앞발로 땅에 내려섬 '+fp[28].toFixed(2));
  const w=range('Idle',P=>mm(P,1,p=>p[2]<-.85)[1]);ok(Math.max(...w)-Math.min(...w)>.015,'가만히 있어도 꼬리 불길이 일렁임');
 });
