// R2052 장미이슬 슬라임(last304) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 앞이 둥글고 뒤로 꼬리를 끄는 옅은 이슬 덩어리, 앞쪽 꼭대기에 핀 큰 장미. 납작하게 웅크렸다가 닿는 순간 몸을 길게 일으켜 앞으로 덮치고, 쓰러지면 녹아 퍼지며 장미가 눕는다.
require('../mob3d/lib.cjs')({round:'R2052',kind:'roseDewNew',name:'장미이슬 슬라임',zone:'last304',glb:'assets/mob3d/r2791-last304-rose-dew-slime.glb',art:'assets/r1395/101-last304-rose-dew-slime/',others:['중립초원 슬라임','중립초원 늑대'],eye:[8,18],rim:true,turn:30,H:[1.25,1.5],flat:.72},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>span(rest,1)*1.45,'넓적한 몸 '+span(rest,0).toFixed(2));const top=mm(rest,1)[1],c=mm(rest,2,p=>p[1]>top*.80);ok(c[0]>-.05&&c[1]>.6,'앞쪽 꼭대기의 장미 '+c.map(v=>v.toFixed(2)));const t=mm(rest,1,p=>p[2]<-.8)[1];ok(t<.5&&mm(rest,2)[0]<-1.0,'뒤로 낮게 끄는 꼬리 '+t.toFixed(2));
  const y=range('Attack',P=>mm(P,1)[1]),z=range('Attack',P=>mm(P,2)[1]);ok(Math.min(...y.slice(4,9))<y[0]-.2,'덮치기 전 납작하게 웅크림 '+y.map(v=>v.toFixed(2)).join());ok(z[10]>z[8]+.45&&z[10]>1.45&&z[10]>=Math.max(...z)-.12,'닿는 순간 앞으로 덮침 '+z.map(v=>v.toFixed(2)).join());
  const w=range('Death',P=>span(P,0));ok(w[20]>w[0]+.3,'녹아서 옆으로 퍼짐 '+w[0].toFixed(2)+'→'+w[20].toFixed(2));const b=range('Walk',P=>mm(P,2)[1]);ok(Math.max(...b)-Math.min(...b)>.12,'앞 가장자리를 밀었다 당김');
 });
