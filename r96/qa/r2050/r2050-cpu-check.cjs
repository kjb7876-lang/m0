// R2050 중립초원 슬라임(last304) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 물결처럼 앞으로 말린 꼭대기, 넓적하게 퍼진 몸. 뒤로 물러나 입을 크게 벌렸다가 온몸을 앞으로 쏟아 삼키고, 쓰러지면 녹듯 퍼진다.
require('../mob3d/lib.cjs')({round:'R2050',kind:'meadowSlime',name:'중립초원 슬라임',zone:'last304',glb:'assets/mob3d/r2788-last304-meadow-slime.glb',art:'assets/r1395/099-last304-meadow-slime/',old:['r1322:slimeMeadow'],oldGlb:'assets/r1322/mob-slime-neutral-meadow-3d.glb',others:['장미이슬 슬라임','중립초원 늑대'],eye:[8,18],rim:true,turn:44,H:[1.2,1.5],flat:.72},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>span(rest,1)*1.5,'넓적한 몸 '+span(rest,0).toFixed(2));const top=mm(rest,1)[1],c=mm(rest,2,p=>p[1]>top*.72);ok(c[1]>.55&&c[0]<0,'물마루가 앞으로 말림 '+c.map(v=>v.toFixed(2)));
  // 입: 앞쪽 가장자리의 위아래 사이. 벌릴 때 넓게, 다시 물 때 닫힘
  const gap=P=>{const f=P.filter(p=>p[2]>mm(P,2)[1]-.45&&Math.abs(p[0])<.35).map(p=>p[1]).sort((a,b)=>a-b);let g=0;for(let i=1;i<f.length;i++)g=Math.max(g,f[i]-f[i-1]);return g;},q=range('Attack',gap);ok(q[8]>.30&&q[8]>q[0]+.2,'입을 크게 벌림 '+q.map(v=>v.toFixed(2)).join());ok(q[12]<.2,'덥석 닫음 '+q[12].toFixed(2));
  const z=range('Attack',P=>mm(P,2,p=>p[1]<.6)[1]);ok(z[10]>z[8]+.7&&z[10]>1.4&&z[10]>=Math.max(...z)-.12,'닿는 순간 앞으로 쏟아짐 '+z.map(v=>v.toFixed(2)).join());
  const w=range('Death',P=>span(P,0));ok(w[20]>w[0]+.3,'녹아서 옆으로 퍼짐 '+w[0].toFixed(2)+'→'+w[20].toFixed(2));const b=range('Walk',P=>mm(P,2)[1]);ok(Math.max(...b)-Math.min(...b)>.12,'앞 가장자리를 밀었다 당김');
 });
