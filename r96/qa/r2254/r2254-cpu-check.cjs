// R2254 SUPER EGO 판결인장(cult06) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 머리 대신 얹힌 커다란 도장(몸통보다 넓고 앞으로 들린 도장면), 바닥에 끌리는 해진 법복, 허리를 꺾어 도장으로 내리찍기.
require('../mob3d/lib.cjs')({round:'R2254',kind:'verdictSeal',name:'SUPER EGO 판결인장',zone:'cult06',glb:'assets/mob3d/r2789-cult06-superego-verdict-seal.glb',art:'assets/r1392/19-superego-verdict-seal/',others:['SUPER EGO 절개결정','죄책감 압축결정'],eye:[8,18],rim:true,line:0x37343a,turn:25,H:[1.55,1.80]},
 ({M,dur,rest,range,mm,span,ok})=>{
  const stamp=P=>P.filter((p,i)=>rest[i][1]>1.22),s=stamp(rest),b=rest.filter(p=>p[1]>.85&&p[1]<1.12);ok(span(s,0)>.55&&span(s,0)>span(b,0)*1.05,'도장이 어깨보다 넓다 '+span(s,0).toFixed(2)+'/'+span(b,0).toFixed(2));
  const f=s.filter(p=>p[2]>.2),k=s.filter(p=>p[2]<-.1);const a=q=>q.reduce((t,p)=>t+p[1],0)/q.length;ok(a(f)>1.3,'도장면의 앞쪽이 들림 '+a(f).toFixed(2));
  const h=rest.filter(p=>p[1]<.15);ok(span(h,2)>.55&&mm(h,2)[0]<-.35,'뒤로 끌리는 자락 '+span(h,2).toFixed(2));
  const z=range('Attack',P=>mm(stamp(P),2)[1]),y=range('Attack',P=>a(stamp(P)));ok(z[10]>Math.max(...z)-.08,'닿는 순간이 가장 앞 '+z[10].toFixed(2));ok(z[10]>z[0]+.7,'도장이 앞으로 나감 '+(z[10]-z[0]).toFixed(2));ok(z[10]-z[8]>.4,'마지막 .1초에 빠르게 '+(z[10]-z[8]).toFixed(2));ok(y[8]>y[0]&&y[10]<y[0]-.3,'들었다가 내리찍음 '+y[8].toFixed(2)+'→'+y[10].toFixed(2));ok(Math.abs(z[20]-z[0])<.06,'제자리로 돌아옴');
  const hem=range('Walk',P=>{const q=P.filter((p,i)=>rest[i][1]<.3);return q.reduce((t,p)=>t+p[2],0)/q.length;});ok(Math.max(...hem)-Math.min(...hem)>.03,'걸을 때 자락이 물결침 '+(Math.max(...hem)-Math.min(...hem)).toFixed(3));
 });
