// R2011 붉은 하이힐 칼날(ep1b05) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 앞뒤로 긴 구두, 바늘 굽과 앞코가 번갈아 바닥을 짚음, 앞코를 든 뒤 뛰어올라 앞코 칼날로 찌름, 찌르는 순간 옆 갈비뼈가 벌어짐, 쓰러지면 옆으로 누움.
require('../mob3d/lib.cjs')({round:'R2011',kind:'heelBlade',name:'붉은 하이힐 칼날',zone:'ep1b05',glb:'assets/r2011/ep1b05-crimson-heel-blade.glb',art:'assets/r1395/069-ep1b05-crimson-heel-blades/',old:['r1316:heel'],oldGlb:'assets/r1316/mob-red-heel-blade-MD16.glb',others:['얼굴 없는 남자의 박수','공중을 가르는 립스틱 탄환'],eye:[8,18],turn:25,H:[1.3,1.5],reach:[.95,1.3],hitY:[.3,.9]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>1.6&&span(rest,2)<2,'앞뒤로 긴 구두 '+span(rest,2).toFixed(2));ok(span(rest,0)>.45&&span(rest,0)<.65,'너비 '+span(rest,0).toFixed(2));
  const heel=P=>mm(P,1,p=>p[2]<-.55)[0],toe=P=>mm(P,1,p=>p[2]>.3)[0],h=range('Walk',heel),t=range('Walk',toe);ok(Math.max(...h)>.08&&Math.max(...t)>.08,'굽과 앞코가 번갈아 뜸 '+Math.max(...h).toFixed(2)+' '+Math.max(...t).toFixed(2));ok(h.some(v=>v<.02)&&t.some(v=>v<.02),'굽도 앞코도 바닥을 짚음');
  const tip=range('Attack',P=>{const m=mm(P,2)[1],q=P.filter(p=>p[2]>m-.05);return q.reduce((a,p)=>a+p[1],0)/q.length;});ok(Math.max(...tip.slice(5,9))>tip[0]+.2,'찌르기 전에 앞코를 듦 '+(Math.max(...tip.slice(5,9))-tip[0]).toFixed(2));
  const nose=range('Attack',P=>mm(P,2)[1]),m=Math.max(...nose),k=nose.findIndex(v=>v>m-.05);ok(k>=9&&k<=11,'앞코가 가장 앞에 있는 닿는 순간 '+k/20);ok(m-Math.min(...nose.slice(0,9))>.35,'뒤로 뺐다가 앞으로 찌름 '+(m-Math.min(...nose.slice(0,9))).toFixed(2));
  ok(span(M.pose('Attack',.5),0)>span(rest,0)+.12,'찌르는 순간 옆 갈비뼈가 벌어짐 '+span(M.pose('Attack',.5),0).toFixed(2));const E=M.pose('Death',dur.Death*.99);ok(span(E,0)>.9,'옆으로 누움 '+span(E,0).toFixed(2));
 });
