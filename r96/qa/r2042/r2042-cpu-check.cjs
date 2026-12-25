// R2042 관리자 추적견(u205) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 네발 사냥개, 앞으로 뻗은 상자 머리, 선 칼날 귀, 위로 뻗은 포신 꼬리. 몸을 낮추고 비틀었다가 닿는 순간 머리로 들이받는다.
require('../mob3d/lib.cjs')({round:'R2042',kind:'overseerHound',name:'관리자 추적견',zone:'u205',locked:true,glb:'assets/r2042/u205-overseer-tracker-hound.glb',art:'assets/r374/mobs/',artFile:'u205-e2-new.webp',others:['추적견','전쟁기계사냥개','학대기록 공허체','역전기록 수집가'],eye:[8,18],rim:true,turn:22,H:[.85,1.1],flat:.80},
 ({M,dur,rest,range,mm,span,ok})=>{
  for(const s of [-1,1])for(const [a,b] of [[.2,.55],[-.6,-.2]])ok(rest.some(p=>p[0]*s>.08&&p[1]<.03&&p[2]>a&&p[2]<b),'땅 짚은 네 발');ok(rest.some(p=>p[2]>.74&&p[1]>.5),'앞으로 뻗은 머리');ok(mm(rest,2)[0]<-.72,'포신 꼬리');ok(rest.some(p=>p[1]>.92&&p[2]>.3),'선 귀');
  const z=range('Attack',P=>mm(P,2,p=>p[1]>.3)[1]);ok(z[10]>z[8]+.45&&z[10]>=Math.max(...z)-.06,'닿는 순간 들이받음 '+z.map(v=>v.toFixed(2)).join());
  const h=p=>Math.abs(p[0])>.21,y=range('Attack',P=>mm(P,1,h)[1]);ok(Math.min(...y)<mm(rest,1,h)[1]-.1,'어깨·허벅지 강판이 내려가게 몸을 낮춤 '+Math.min(...y).toFixed(2));
 });
