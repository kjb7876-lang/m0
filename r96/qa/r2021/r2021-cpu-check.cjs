// R2021 개와 늑대의 시간(ep1b07) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 오른쪽은 처진 귀의 개, 왼쪽은 선 귀의 늑대, 등에서 넘어가는 갈기와 굵은 꼬리, 낮췄다가 길게 뛰며 입을 벌리고 앞발로 덮치기.
require('../mob3d/lib.cjs')({round:'R2021',kind:'dogWolf',name:'개와 늑대의 시간',zone:'ep1b07',glb:'assets/mob3d/r2021-ep1b07-dog-and-wolf-hour.glb',art:'assets/r1395/079-ep1b07-dog-and-wolf-hour/',old:['r1322:dogWolf'],others:['불길 속의 늑대','불길 속의 용'],eye:[8,18],turn:25,H:[1.02,1.28],reach:[1.0,1.35],hitY:[.55,1.2]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>1.7&&span(rest,2)<2.2,'앞뒤로 긴 몸 '+span(rest,2).toFixed(2));ok(span(rest,0)<.66,'좁은 몸 '+span(rest,0).toFixed(2));
  const head=p=>p[2]>.50&&p[2]<.72,L=mm(rest,1,p=>head(p)&&p[0]>.06)[1],R=mm(rest,1,p=>head(p)&&p[0]<-.06)[1];ok(L>R+.08,'왼쪽 귀만 곧게 섬 '+L.toFixed(2)+' / '+R.toFixed(2));
  const out=mm(rest,0,p=>head(p)&&p[1]>.76&&p[1]<.9);ok(-out[0]>.15,'오른쪽 귀는 옆으로 처짐 '+out[0].toFixed(2));ok(mm(rest,2)[0]<-.8,'뒤로 흐르는 꼬리 '+mm(rest,2)[0].toFixed(2));
  const top=range('Attack',P=>mm(P,1,p=>p[2]>.2)[1],40),fp=range('Attack',P=>mm(P,1,p=>p[2]>.62)[0],40);ok(Math.min(...top.slice(8,17))<top[0]-.05,'덮치기 전에 몸을 낮춤');ok(fp[20]>.30,'닿는 순간 앞발이 들림 '+fp[20].toFixed(2));ok(fp[28]<.05,'앞발로 땅에 내려섬 '+fp[28].toFixed(2));
  const w=range('Idle',P=>mm(P,1,p=>p[2]<-.85)[1]);ok(Math.max(...w)-Math.min(...w)>.015,'가만히 있어도 꼬리가 흔들림');
 });
