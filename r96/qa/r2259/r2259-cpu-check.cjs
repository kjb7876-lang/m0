// R2259 ID 잔류 점액체(cult03) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 반구 핵, 바닥에 넓게 퍼진 촉수, 앞으로 휘어 내린 갈고리 촉수를 치켜들었다가 내리꽂기, 쓰러지면 납작하게 퍼짐.
require('../mob3d/lib.cjs')({round:'R2259',kind:'idSlime',name:'ID 잔류 점액체',zone:'cult03',glb:'assets/mob3d/r2789-cult03-id-residue-slime.glb',art:'assets/r1392/11-id-residue-slime/',others:['EGO 구속 연결자','SUPER EGO 절개결정','ID 배양 점액체 우두머리'],eye:[8,18],rim:true,turn:28,H:[1.0,1.2],low:.06},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>1.4&&span(rest,2)>1.5,'바닥에 넓게 퍼진 촉수 '+span(rest,0).toFixed(2)+'×'+span(rest,2).toFixed(2));
  const d=rest.filter(p=>p[1]>.85);ok(d.length>60&&Math.abs(d.reduce((s,p)=>s+p[2],0)/d.length)<.2,'꼭대기는 가운데 반구');
  {const y=range('Idle',P=>mm(P,1)[1]),v=Math.max(...y)-Math.min(...y);ok(v>.03,'숨 쉬듯 부풂 '+v.toFixed(3));}
  for(const c of ['Idle','Walk']){const m=Math.max(...range(c,P=>P.reduce((s,p,i)=>s+Math.abs(p[0]-rest[i][0])+Math.abs(p[2]-rest[i][2]),0)/P.length));ok(m>(c==='Walk'?.05:.015),c+' 촉수가 꿈틀 '+m.toFixed(3));}
  const f=rest.map((p,i)=>i).filter(i=>rest[i][2]>.62),h=P=>f.reduce((s,i)=>s+P[i][1],0)/f.length,z=P=>f.reduce((s,i)=>s+P[i][2],0)/f.length,a=range('Attack',h),b=range('Attack',z);
  ok(f.length>40,'앞 갈고리 촉수 '+f.length);ok(Math.max(...a.slice(0,9))>h(rest)+.35,'갈고리를 치켜듦 '+Math.max(...a.slice(0,9)).toFixed(2));ok(a[8]-a[10]>.2,'닿는 순간 내리꽂음');ok(b[10]-b[0]>.35,'앞으로 뻗음 '+(b[10]-b[0]).toFixed(2));
  const y=range('Attack',P=>mm(P,2)[1]);ok(y[10]>Math.max(...y)-.08,'닿는 순간(.50)에 가장 앞');
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[1]<mm(rest,1)[1]*.62,'납작하게 퍼짐 '+mm(E,1)[1].toFixed(2));ok(span(E,0)>span(rest,0)*.95,'넓게 흘러내림 '+span(E,0).toFixed(2));
 });
