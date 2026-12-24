// R2041 학대기록 공허체(u205) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 속이 빈 큰 타원 틀, 앞으로 나온 감시 눈, 양옆 집게팔. 왼팔을 접었다가 닿는 순간 앞으로 뻗어 붙잡고, 틀째 뒤로 누워 죽는다.
require('../mob3d/lib.cjs')({round:'R2041',kind:'abuseVoidRing',name:'학대기록 공허체',zone:'u205',locked:true,glb:'assets/r2041/u205-abuse-record-void.glb',art:'assets/r374/mobs/',artFile:'u205-e1-new.webp',others:['공허체','관리자 추적견','역전기록 수집가','이동문 공허잔영'],eye:[8,18],rim:true,turn:44,H:[1.65,2.0],float:.015,low:.2,flat:.62},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(!rest.some(p=>p[2]>.03&&p[1]<1.4&&Math.hypot(p[0]/.24,(p[1]-1.05)/.5)<1&&Math.abs(p[0])>.13),'속이 빈 틀');ok(rest.some(p=>Math.abs(p[0])<.15&&p[2]>.4&&p[1]>1.5),'앞으로 나온 감시 눈');for(const s of [-1,1])ok(rest.some(p=>p[0]*s>.55&&p[1]<.65),'양옆 집게팔');
  const z=range('Attack',P=>mm(P,2,p=>p[0]>.3&&p[1]>.5)[1]);ok(z[10]>z[8]+.4&&z[10]>=Math.max(...z)-.08,'닿는 순간 왼팔을 뻗음 '+z.map(v=>v.toFixed(2)).join());
  const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.03,'둥실거림');
 });
