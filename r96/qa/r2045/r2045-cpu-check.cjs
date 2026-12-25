// R2045 기계화 공명술사(u206) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 머리 위로 솟은 소리굽쇠 두 갈래(가운데가 빔), 왼손의 삼지창, 두 발이 바닥을 짚음. 창을 허리 뒤로 당겼다가 닿는 순간 앞으로 곧게 찌르고, 앞으로 엎어진다.
require('../mob3d/lib.cjs')({round:'R2045',kind:'tuningCaster',name:'기계화 공명술사',zone:'u206',glb:'assets/r2045/u206-mechanized-tuning-caster.glb',art:'assets/r1395/094-u206-mechanized-tuning-caster/',others:['기계화 기억이주 연결자','참호 공명기사','최종문 공명기사'],eye:[8,18],rim:true,mirror:true,turn:38,H:[1.45,1.75],flat:.62},
 ({M,dur,rest,range,mm,span,ok})=>{
  for(const s of [-1,1]){ok(rest.some(p=>p[1]<.03&&p[0]*s>.05),'두 발이 바닥에');ok(rest.some(p=>p[1]>1.5&&p[0]*s>.03&&p[0]*s<.13),'굽쇠 두 갈래');}
  {const xs=rest.filter(p=>p[1]>1.44).map(p=>p[0]).sort((a,b)=>a-b);let g=0;for(let i=1;i<xs.length;i++)g=Math.max(g,xs[i]-xs[i-1]);ok(g>.05,'굽쇠 두 갈래 사이가 빔 '+g.toFixed(3));}ok(rest.some(p=>p[0]>.2&&p[1]>1.2&&p[2]>.2)&&rest.some(p=>p[0]>.15&&p[1]<.5&&p[1]>.3&&p[2]>.0),'왼손에 세운 창');
  const z=range('Attack',P=>mm(P,2)[1]);ok(z[8]<z[10]-.8&&z[10]>1.4&&z[10]>=Math.max(...z)-.1,'닿는 순간 창이 앞으로 뻗음 '+z.map(v=>v.toFixed(2)).join());
  const tip=range('Attack',P=>{const a=mm(P,2)[1];return mm(P,1,p=>p[2]>a-.2)[1];});ok(tip[10]>.6&&tip[10]<1.15,'창끝이 곧게(땅이나 하늘이 아님) '+tip[10].toFixed(2));
  const w=range('Walk',P=>mm(P,1,p=>p[0]>.02&&p[0]<.25&&p[1]<.4)[0]);ok(Math.max(...w)>.03,'걸을 때 발을 듦 '+Math.max(...w).toFixed(2));
 });
