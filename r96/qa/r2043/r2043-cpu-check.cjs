// R2043 역전기록 수집가(u205) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 두 발, 앞이 넓은 쐐기 머리, 오른쪽 등에만 진 통 묶음, 큰 왼손. 오른 집게를 당겼다가 닿는 순간 앞으로 찌르고, 무릎 꿇고 엎어져 죽는다.
require('../mob3d/lib.cjs')({round:'R2043',kind:'reelCollector',name:'역전기록 수집가',zone:'u205',locked:true,glb:'assets/r2043/u205-reverse-record-collector.glb',art:'assets/r374/mobs/',artFile:'u205-e3-new.webp',others:['역전기록','학대기록 공허체','관리자 추적견','가짜 자비 수집가'],eye:[8,18],rim:true,mirror:true,turn:42,H:[1.55,1.85],flat:.62},
 ({M,dur,rest,range,mm,span,ok})=>{
  for(const s of [-1,1])ok(rest.some(p=>p[0]*s>.05&&p[1]<.03),'두 발');const at=(y,d)=>span(rest,0,p=>Math.abs(p[1]-y)<d&&p[2]>.05&&Math.abs(p[0])<.2);ok(at(1.66,.05)>.28&&at(1.40,.04)<.24,'역삼각 쐐기 머리');
  ok(rest.some(p=>p[0]<-.2&&p[2]<-.33&&p[1]>1.1)&&!rest.some(p=>p[0]>.2&&p[2]<-.3),'오른쪽 등에만 진 통');
  const z=range('Attack',P=>mm(P,2,p=>p[1]>.5&&p[1]<1.4)[1]);ok(z[10]>z[8]+.4&&z[10]>=Math.max(...z)-.08,'닿는 순간 집게를 찌름 '+z.map(v=>v.toFixed(2)).join());
 });
