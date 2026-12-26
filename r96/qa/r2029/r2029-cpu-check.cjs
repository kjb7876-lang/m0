// R2029 태엽 수집자(ep1b09) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 두건 속 놋쇠 열쇠구멍 가면, 오른쪽 어깨 위의 쥐덫과 구부러진 철사, 정강이까지 늘어진 오른팔 집게, 왼팔에 안은 태엽 열쇠 다발. 집게를 벌려 앞으로 내지르기.
require('../mob3d/lib.cjs')({round:'R2029',kind:'clockworkScavenger',name:'태엽 수집자',zone:'ep1b09',glb:'assets/mob3d/r2787-ep1b09-clockwork-scavenger.glb',art:'assets/r1452/08-clockwork-scavenger/',old:['r1322:clockwork','r1322:clockworkLeader'],oldGlb:'assets/r1322/mob-clockwork-collector-3d.glb',others:['강철 턱의 사이보그 개','걸어다니는 소형 로봇','설원 잠복 보행기'],eye:[8,18],turn:25,H:[1.55,1.80],reach:[.95,1.30],hitY:[.75,1.25]},
 ({M,dur,rest,range,mm,span,ok})=>{
  const trap=rest.filter(p=>p[1]>1.28&&p[0]<-.30);ok(trap.length>60&&mm(trap,0)[0]<-.45,'오른쪽 어깨 위의 쥐덫 '+mm(trap,0).map(v=>v.toFixed(2)));ok(!rest.some(p=>p[1]>1.40&&p[0]>.40),'왼쪽 어깨 위는 비어 있음');
  const claw=rest.filter(p=>p[0]<-.38&&p[1]<.62&&p[1]>.15);ok(claw.length>20&&mm(claw,1)[0]<.40,'집게가 정강이까지 늘어짐 '+mm(claw,1)[0].toFixed(2));
  const keys=rest.filter(p=>p[0]>.15&&p[2]>.24&&p[1]>.80&&p[1]<1.25);ok(keys.length>80&&span(keys,0)>.35,'왼팔에 안은 열쇠 다발 '+span(keys,0).toFixed(2));
  const mask=rest.filter(p=>Math.abs(p[0])<.12&&p[1]>1.0&&p[1]<1.4&&p[2]>.25);ok(mm(mask,2)[1]>.34,'두건 앞으로 내민 가면');
  // 집게 끝의 점만 골라 앞뒤 움직임을 잰다(열쇠 다발과 앞발은 늘 앞에 있어 온몸으로 재면 가려진다)
  const id=rest.map((p,i)=>p[0]<-.38&&p[1]<.42&&p[1]>.15&&p[2]<.09&&p[2]>-.05?i:-1).filter(i=>i>=0),z=range('Attack',P=>Math.max(...id.map(i=>P[i][2])),40);ok(id.length>6&&Math.min(...z.slice(12,18))<z[0]-.20,'집게를 뒤로 당김 '+Math.min(...z.slice(12,18)).toFixed(2));ok(Math.max(...z.slice(0,18))<z[20]-.60&&z[20]>=Math.max(...z)-.08,'닿는 순간에만 앞으로 뻗음 '+z[20].toFixed(2));
  const tip=M.pose('Attack',.5).filter(p=>p[2]>mm(M.pose('Attack',.5),2)[1]-.14);ok(span(tip,0)+span(tip,1)>.14,'벌린 집게 두 갈래 '+(span(tip,0)+span(tip,1)).toFixed(2));ok(Math.abs((mm(tip,0)[0]+mm(tip,0)[1])/2)<.30,'집게가 가운데로 들어옴');
 });
