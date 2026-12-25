// R2022 분노의 사냥개(ep1b07) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 등에서 치솟는 불길, 위로 말린 불꼬리, 목의 사슬에 매달린 이름패, 낮게 웅크렸다가 뛰어 앞발과 턱으로 덮치기.
require('../mob3d/lib.cjs')({round:'R2022',kind:'wrathHound',mirror:true,name:'분노의 사냥개',zone:'ep1b07',glb:'assets/r2022/ep1b07-wrath-hound.glb',art:'assets/r380/mobs/',artFile:'wrath-hound-v1.webp',old:['r1316:hound'],oldGlb:'assets/r1316/mob-wrath-hound-r1.glb',others:['불길 속의 늑대','개와 늑대의 시간'],eye:[8,18],turn:25,H:[.98,1.25],reach:[1.0,1.35],hitY:[.45,1.2]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>1.6&&span(rest,2)<2.1,'앞뒤로 긴 몸 '+span(rest,2).toFixed(2));ok(span(rest,0)<.55,'여윈 몸 '+span(rest,0).toFixed(2));
  const back=mm(rest,1,p=>p[2]>-.1&&p[2]<.4)[1];ok(back>1.0,'등에서 치솟는 불길 '+back.toFixed(2));const nose=mm(rest,1,p=>p[2]>.80);ok(nose[1]<.62,'코를 낮게 숙임 '+nose[1].toFixed(2));
  const tail=mm(rest,1,p=>p[2]<-.68);ok(tail[1]>.92,'위로 말린 불꼬리 '+tail[1].toFixed(2));ok(mm(rest,1,p=>p[2]>.46&&p[2]<.56&&Math.abs(p[0])<.05)[0]<.28,'목 아래로 매달린 이름패');
  const top=range('Attack',P=>mm(P,1,p=>p[2]>.2)[1],40),fp=range('Attack',P=>mm(P,1,p=>p[2]>.62)[0],40);ok(Math.min(...top.slice(8,17))<top[0]-.04,'덮치기 전에 몸을 낮춤');ok(fp[20]>.25,'닿는 순간 앞발이 들림 '+fp[20].toFixed(2));ok(fp[28]<.05,'앞발로 땅에 내려섬 '+fp[28].toFixed(2));
  const w=range('Idle',P=>mm(P,1,p=>p[2]<-.75)[1]);ok(Math.max(...w)-Math.min(...w)>.015,'가만히 있어도 불꼬리가 일렁임');
 });
