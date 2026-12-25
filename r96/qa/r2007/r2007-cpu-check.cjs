// R2007 버려진 최고급 식재료(ep1b04) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 앞뒤로 긴 네발 덩어리, 등 위로 솟은 손잡이, 걸을 때 발을 번갈아 들고, 앞발과 뚜껑을 들어 올렸다가 닿는 순간 앞으로 내리찍음.
require('../mob3d/lib.cjs')({round:'R2007',kind:'gourmetScrap',name:'버려진 최고급 식재료',zone:'ep1b04',glb:'assets/r2007/ep1b04-discarded-ingredients.glb',art:'assets/r1395/067-ep1b04-discarded-ingredients/',old:['r1317:delicacy'],oldGlb:'assets/r1317/mob-delicacy-crawler-3d.glb',others:['살아 있는 거대한 위장','끓어오르는 검은 소화액'],eye:[8,18],turn:25,H:[1.2,1.5]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>1.5&&span(rest,2)>span(rest,0)*1.25,'네발로 엎드린 긴 몸 '+span(rest,2).toFixed(2)+' / '+span(rest,0).toFixed(2));
  for(const [n,f] of [['오른 앞발',p=>p[0]<-.12&&p[2]>.1],['왼 앞발',p=>p[0]>.12&&p[2]>.1],['오른 뒷발',p=>p[0]<-.12&&p[2]<-.2],['왼 뒷발',p=>p[0]>.12&&p[2]<-.2]])ok(mm(rest,1,f)[0]<.03,n+' 땅에 닿음 '+mm(rest,1,f)[0].toFixed(3));
  const top=mm(rest,1,p=>Math.abs(p[0])<.06&&p[2]>0&&p[2]<.4)[1];ok(top>1.15,'등 위로 둥글게 솟은 손잡이 '+top.toFixed(2));
  for(const [n,s] of [['오른',-1],['왼',1]]){const y=range('Walk',P=>mm(P,1,p=>p[0]*s>.12&&p[2]>.15)[0]);ok(Math.max(...y)>.06&&Math.min(...y)<.03,n+' 앞발을 들었다 디딤 '+Math.max(...y).toFixed(2));}
  const nose=range('Attack',P=>mm(P,2)[1]),lid=range('Attack',P=>mm(P,1,p=>p[2]>.55)[0]),m=Math.max(...nose),k=nose.findIndex(v=>v>m-.03);
  ok(Math.max(...lid.slice(6,9))>.25,'앞발과 뚜껑을 들어 올림 '+Math.max(...lid.slice(6,9)).toFixed(2));ok(lid[10]<.05,'닿는 순간 땅까지 내리찍음 '+lid[10].toFixed(2));
  ok(k>=10&&k<=12,'가장 멀리 덮치는 닿는 순간 '+k/20);ok(nose[10]>nose[0]+.22,'앞으로 덮침 '+(nose[10]-nose[0]).toFixed(2));
 });
