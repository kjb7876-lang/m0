// R2044 기계화 기억이주 연결자(u206) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 두 발, 상자 몸, 머리 위 안테나 끝 유리구, 양옆으로 벌어진 관 팔. 두 팔을 말았다가 닿는 순간 앞으로 길게 뻗고, 모로 쓰러진다.
require('../mob3d/lib.cjs')({round:'R2044',kind:'memoryLinker',name:'기계화 기억이주 연결자',zone:'u206',glb:'assets/mob3d/r2787-u206-memory-migration-linker.glb',art:'assets/r1395/093-u206-memory-migration-linker/',others:['기억이주','기계화 공명술사','입양기억 청람잔영','기계화 문턱 관측거미'],eye:[8,18],rim:true,turn:25,H:[1.25,1.55],flat:.62},
 ({M,dur,rest,range,mm,span,ok})=>{
  for(const s of [-1,1])ok(rest.some(p=>p[0]*s>.05&&p[1]<.03),'두 발');ok(span(rest,0,p=>p[1]>.7&&p[1]<.75)>.9,'양옆으로 벌어진 관 팔');const b=rest.filter(p=>p[1]>1.22);ok(b.length>30&&mm(b,0)[1]-mm(b,0)[0]<.2,'머리 위 가는 안테나와 유리구');
  const z=range('Attack',P=>mm(P,2,p=>p[1]>.4&&p[1]<1.2)[1]);ok(z[10]>z[8]+.7&&z[10]>=Math.max(...z)-.12,'닿는 순간 두 팔을 뻗음 '+z.map(v=>v.toFixed(2)).join());
 });
