// R2036 감옥 공명기사(u202) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 몸통보다 바깥에 늘어진 두 수갑 고리(가운데가 빔), 두 발이 바닥을 짚음, 오른 고리를 머리 위로 들었다가 닿는 순간 앞으로 내리침, 앞으로 엎어짐.
require('../mob3d/lib.cjs')({round:'R2036',kind:'prisonEcho',name:'감옥 공명기사',zone:'u202',glb:'assets/r2036/u202-prison-echo-knight.glb',art:'assets/r1395/092-u202-prison-echo-knight/',others:['참호 공명기사','최종문 공명기사','복종 봉인구'],eye:[8,18],rim:true,turn:16,H:[1.55,1.9],flat:.62},
 ({M,dur,rest,range,mm,span,ok})=>{
  for(const s of [-1,1]){ok(rest.some(p=>p[1]<.03&&p[0]*s>.05),'두 발이 바닥에');const g=rest.filter(p=>p[0]*s>.38&&p[1]<.75);ok(g.length>30&&Math.min(...g.map(p=>p[1]))>.2&&Math.min(...g.map(p=>p[1]))<.5,'고리가 늘어짐 '+Math.min(...g.map(p=>p[1])).toFixed(2));}
  const h=range('Attack',P=>mm(P,1,p=>p[0]<-.2)[1]);ok(h[8]>h[0]+.12,'고리를 들어 올림 '+h[8].toFixed(2));
  const z=range('Attack',P=>mm(P,2,p=>p[0]<.1&&p[1]>.35)[1]);ok(z[10]>1.1&&z[10]>=Math.max(...z)-.12,'닿는 순간 앞으로 뻗음 '+z.map(v=>v.toFixed(2)).join());
  const w=range('Walk',P=>mm(P,1,p=>p[0]>.05&&p[0]<.3&&p[1]<.4)[0]);ok(Math.max(...w)>.03,'걸을 때 발을 듦 '+Math.max(...w).toFixed(2));
 });
