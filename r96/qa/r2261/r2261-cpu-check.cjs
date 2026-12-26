// R2261 아마겟돈 계산결정(cult04) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몹의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 앞으로 기운 붉은 결정, 뒤로 흘러내린 가는 꼬리, 쉬는 동안에도 도는 속 톱니, 뾰족한 끝을 눕혀 찌르기.
require('../mob3d/lib.cjs')({round:'R2261',kind:'armageddonCalc',name:'아마겟돈 계산결정',zone:'cult04',glb:'assets/mob3d/r2789-cult04-armageddon-calc-crystal.glb',art:'assets/r1392/13-armageddon-calc-crystal/',old:['r1322:armageddon'],oldGlb:'assets/r1322/mob-armageddon-computation-crystal-3d.glb',others:['SUPER EGO 절개결정','죄책감 압축결정'],eye:[8,18],turn:25,H:[1.6,1.95],float:.03},
 require('../mob3d/flo.cjs')({up:.05,reach:.75,quick:.5,tail:.03,lie:1.2},({M,dur,rest,range,mm,span,ok})=>{
  const tip=P=>P.reduce((a,p)=>p[1]>a[1]?p:a,P[0]);ok(tip(rest)[2]>.2,'앞으로 기운 끝 '+tip(rest)[2].toFixed(2));
  const w=rest.filter(p=>p[1]>.9&&p[1]<1.25);ok(span(w,0)>.5&&span(w,2)>.5,'두툼한 몸통 '+span(w,0).toFixed(2)+'·'+span(w,2).toFixed(2));
  const A=M.pose('Idle',0),B=M.pose('Idle',dur.Idle*.25);let far=0;for(let i=0;i<A.length;i++)if(Math.hypot(B[i][0]-A[i][0],B[i][1]-A[i][1],B[i][2]-A[i][2])>.09)far++;ok(far>150,'속 톱니가 돈다 '+far);
  const s=range('Attack',P=>{const m=mm(P,2)[1],q=P.filter(p=>p[2]>m-.12);return q.reduce((a,p)=>a+p[1],0)/q.length;});ok(s[10]<s[0]+.05&&s[10]>.6,'찌르는 끝의 높이 '+s[10].toFixed(2));
 }));
