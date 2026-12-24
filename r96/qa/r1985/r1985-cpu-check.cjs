// R1985 시간수문장 01~06(kair04, 순서표 101~106) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs·flo.cjs·gate.cjs, 여기에는 몹마다 다른 모습만 적는다.
const near=(P,f)=>P.filter(f).length;
require('../mob3d/gate.cjs')('R1985',__filename,122,'kair04',[
 {n:'01',H:[1.80,2.10],extra:({ok,rest,span,range,mm})=>{const t=rest.filter(p=>p[1]>1.93);ok(t.length>20&&span(t,0)<.12,'곧은 쇠뿔 두건 '+t.length);const h=rest.filter(p=>p[1]>1.70&&p[1]<1.88);ok(span(h,0)>.40,'좌우 초승달 뿔 너비 '+span(h,0).toFixed(2));const y=range('Attack',P=>mm(P,1)[1]);ok(Math.max(...y.slice(5,10))>y[0]+.02,'낫을 치켜듦');}},
 {n:'02',H:[1.65,1.90],extra:({ok,rest,span})=>{const s=rest.filter(p=>p[0]<-.24&&p[2]>.30);ok(span(s,1)>1.05,'앞에 세운 모래시계 지팡이 '+span(s,1).toFixed(2));ok(near(rest,p=>p[1]>1.66&&Math.abs(p[0])<.25&&p[2]<.1)>30,'뼈 갓');}},
 {n:'03',H:[1.60,1.90],extra:({ok,rest,span})=>{const f=rest.filter(p=>p[0]<-.46);ok(span(f,1)>.45,'오른손 수정 부채날 '+span(f,1).toFixed(2));const s=rest.filter(p=>p[0]>.36&&p[2]>.12);ok(span(s,1)>.50,'왼팔 초승달 방패날 '+span(s,1).toFixed(2));}},
 {n:'04',H:[1.60,1.90],extra:({ok,rest,span})=>{const p0=rest.filter(p=>p[1]>1.40&&p[1]<1.55);ok(span(p0,0)>.45,'둥근 어깨 갑옷 '+span(p0,0).toFixed(2));ok(near(rest,p=>p[1]>1.68&&Math.abs(p[0])>.15)>20,'좌우 수정 뿔');ok(near(rest,p=>p[0]<-.38&&p[1]<.80)>40,'손목에 늘어진 톱니 추');}},
 {n:'05',H:[1.60,1.90],extra:({ok,rest,span})=>{const h=rest.filter(p=>p[1]>1.60&&p[1]<1.74&&p[2]<.0);ok(span(h,0)>.38,'시계판 후광 '+span(h,0).toFixed(2));const f=rest.filter(p=>p[0]<-.48);ok(span(f,1)>.35,'초승달 도끼 '+span(f,1).toFixed(2));}},
 {n:'06',H:[1.70,2.00],extra:({ok,rest,span})=>{const t=rest.filter(p=>p[0]>.45&&p[1]>1.35);ok(t.length>60&&span(t,1)>.35,'왼손의 삼지창이 밖으로 기움 '+t.length);ok(near(rest,p=>p[1]>1.78&&Math.abs(p[0])<.08)>20,'고리 관의 첨탑');}},
]);
