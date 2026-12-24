// R2013 칼날이 된 지폐(ep1b06) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 지폐를 접어 만든 웅크린 몸, 등에 부채처럼 접힌 주름 망토, 오른손 자리의 지폐 칼날. 망토를 펼치며 물러섰다가 칼날을 앞으로 내지르고, 쓰러지면 접힌 종이처럼 납작하게 주저앉음.
require('../mob3d/lib.cjs')({round:'R2013',kind:'banknoteBlade',name:'칼날이 된 지폐',zone:'ep1b06',glb:'assets/r2013/ep1b06-banknote-blade.glb',art:'assets/r1395/073-ep1b06-banknote-blade/',old:['r1330:bladeBanknote'],oldGlb:'assets/r1330/sw-sin7-10-bladebanknote.glb',others:['박제된 여우의 악마','모든 면이 뒷면인 동전'],eye:[8,18],turn:25,H:[1.2,1.42],reach:[1.05,1.30],hitY:[.78,1.25]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>1.2&&span(rest,2)<1.6,'앞뒤로 긴 웅크린 몸 '+span(rest,2).toFixed(2));ok(span(rest,0)>.72&&span(rest,0)<1.05,'벌어진 주름 망토 너비 '+span(rest,0).toFixed(2));
  const tip=rest.filter(p=>p[2]>.7);ok(tip.length>0&&tip.every(p=>p[1]>.3&&p[1]<.75),'앞을 겨눈 칼날 끝');ok(mm(rest,2)[0]<-.42,'등 뒤로 뻗은 주름 '+mm(rest,2)[0].toFixed(2));
  const w=range('Attack',P=>span(P.filter(p=>p[1]>.55),0)),nose=range('Attack',P=>mm(P,2)[1]),m=Math.max(...nose),k=nose.findIndex(v=>v>m-.05);ok(Math.max(...w.slice(4,10))>w[0]+.12,'물러서며 망토를 부채처럼 펼침 '+(Math.max(...w.slice(4,10))-w[0]).toFixed(2));
  ok(Math.min(...nose.slice(5,9))<nose[0]-.10,'칼날을 뒤로 당김 '+(Math.min(...nose.slice(5,9))-nose[0]).toFixed(2));ok(k>=9&&k<=11,'가장 멀리 뻗는 닿는 순간 '+k/20);ok(m>nose[0]+.30,'앞으로 내지름 '+(m-nose[0]).toFixed(2));
  const a=range('Walk',P=>mm(P.filter(p=>p[1]<.12),2)[1]);ok(Math.max(...a)-Math.min(...a)>.10,'성큼성큼 내딛는 발 '+(Math.max(...a)-Math.min(...a)).toFixed(2));
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[1]<.80,'접힌 종이처럼 주저앉음 '+mm(E,1)[1].toFixed(2));
 });
