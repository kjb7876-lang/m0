// R2056 잠식된 어부(last302) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 상투와 머리띠, 굽은 등, 오른쪽 허리의 그물, 오른손의 쇠갈고리, 맨 정강이와 짚신, 등에서 위로 뻗은 검은 실. 갈고리를 머리 위로 치켜들었다가 닿는 순간 몸을 숙이며 앞으로 내리찍는다.
require('../mob3d/lib.cjs')({round:'R2056',kind:'fisherNew',name:'잠식된 어부',zone:'last302',locked:true,glb:'assets/r2056/last302-fisher.glb',art:'assets/r763/villagers/',artFile:'fisher-idle.webp',src:['assets/r763/villagers/fisher-walk.webp','assets/r763/villagers/fisher-atk.webp'],others:['잠식된 약방 아낙','잠식된 소복 처녀','불면귀의 안개 잔영'],eye:[8,18],rim:true,mirror:true,turn:40,H:[1.45,1.8],flat:.45},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(rest.some(p=>p[1]>1.5&&p[2]<.05),'등에서 위로 뻗은 검은 실');const head=mm(rest,2,p=>p[1]>1.2&&p[1]<1.42);ok(head[1]>.24,'앞으로 내민 고개 '+head[1].toFixed(2));
  ok(rest.some(p=>p[0]<-.24&&p[1]>.45&&p[1]<.8&&p[2]<-.05),'오른쪽 허리의 그물');ok(rest.some(p=>p[0]<-.1&&p[1]<.5&&p[1]>.24&&p[2]>.30),'오른손의 쇠갈고리');
  for(const s of [-1,1]){ok(rest.some(p=>p[1]<.03&&p[0]*s>.05),'두 발이 바닥에');}ok(span(rest,0,p=>p[1]>.12&&p[1]<.2)<.45,'발목이 드러남');
  const y=range('Attack',P=>mm(P,1,p=>p[0]<-.02&&p[2]<.75)[1]),z=range('Attack',P=>mm(P,2,p=>p[1]>.15)[1]);
  ok(Math.max(...y.slice(5,10))>1.62,'갈고리를 머리 위로 치켜듦 '+y.map(v=>v.toFixed(2)).join());ok(z[10]>.95&&z[10]<1.35&&z[10]>=Math.max(...z)-.08,'닿는 순간 앞으로 내리찍음 '+z.map(v=>v.toFixed(2)).join());
  const w=range('Walk',P=>span(P,2,p=>p[1]<.09));ok(Math.max(...w)>.60,'걸음 폭 '+Math.max(...w).toFixed(2));
 });
