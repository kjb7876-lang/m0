// R1614 환도: 보스를 일곱 번 베기 앞에 칼을 감을 때, 칼날이 배 앞을 가로질러 꿰뚫린 것처럼 읽히던 흠(#1769 심사 권고 1) — 계산 회귀(Node, 그래픽 없음)
//  본편 카메라에 비춰, 칼날(날밑~칼끝)이 배(골반~가슴 막대, 반지름 13cm) 앞을 지나는 몫을 잰다. 감기 자세의 손목 한도·칼끝 방향은 r1589-acts 검사가 함께 본다.
//  HWANDO_BODY=r1583 node r96/qa/r1614/r1614-wind-cpu-check.cjs   (옛 코드로 재려면 R1614_SRC=<client-source 폴더>)
'use strict';
process.env.HWANDO_BODY='r1583';const fs=require('fs'),path=require('path'),E=require('../r1585/eye.cjs'),{film,add,sub,mul,len,dot,D,wrap,min}=E;
const src=process.env.R1614_SRC?Object.fromEntries(['hwando-acts-r1585.js','hwando-motion-r1581.js'].map(n=>[n,fs.readFileSync(path.join(process.env.R1614_SRC,n),'utf8')])):undefined;
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));},r2=v=>+v.toFixed(2),r1=v=>+v.toFixed(1),HZ=60;
const foeAt=deg=>[1.6*Math.sin(deg/D),1.6*Math.cos(deg/D)],shoot=async(sec,k,deg)=>(await film(sec,(t,i,S)=>{const foe=foeAt(deg),x={foe:[foe[0]-S.player.x,foe[1]-S.player.y]};if(i<0)S.player.direction=E.side(foe);if(i===0)x.cast=k;return x;},{hz:HZ,src})).after;
const el=30/D,C=[Math.cos(el)*Math.SQRT1_2,Math.sin(el),Math.cos(el)*Math.SQRT1_2],flat=(a,b)=>{const d=sub(a,b),k=dot(d,C);return[len(sub(d,mul(C,k))),k];};
const belly=f=>{let c=0,k=0;for(let u=0;u<=1.001;u+=.04){const p=add(f.J.grip,mul(f.dir,.08+u*.70));k++;for(let v=0;v<=1.001;v+=.1){const [d,z]=flat(p,add(mul(f.J.Pelvis,1-v),mul(f.J.Spine_Chest,v)));if(z>0&&d<.13){c++;break;}}}return c/k;};
const avg=(F,g)=>F.reduce((s,f)=>s+g(f),0)/F.length,win=(F,a,b)=>F.filter(f=>f.u>=a-1e-6&&f.u<=b+1e-6);
(async()=>{for(const still of [true,false])for(const deg of [120,135,150]){const F=await shoot(1.2,{k:'e',boss:true,still},deg),nm=`${still?'제자리':'뛰어서'} ${deg}도`,W=win(F,.345,.45),m=avg(W,belly),hold=win(F,.36,.40);
  const far=deg===150;/* 등을 조금 보인 쪽: 오른손이 카메라와 몸 사이에 오는 때라 다 비킬 수는 없다 */ok(m<=(far?.30:.15)&&Math.max(...hold.map(belly))<=(far?.35:.08),`${nm}: 감고 기다리는 동안 칼날이 배 앞을 가로지르지 않음 [평균, 다 감았을 때 가장 많이] ${far?'30%, 35%':'15%, 8%'} 아래`,[r2(m),r2(Math.max(...hold.map(belly)))]);
  const back=avg(hold,f=>{const d=sub(add(f.J.grip,mul(f.dir,.75)),f.J.Pelvis),y=f.face/D;return-(Math.sin(y)*d[0]+Math.cos(y)*d[2]);});ok(back>.45,`${nm}: 칼끝이 골반보다 45cm 넘게 뒤에 있음(뒤로 감음)`,r2(back));
  const cut=win(F,.46,.56),tip=f=>add(f.J.grip,mul(f.dir,.75)),ahead=Math.max(...cut.map(f=>{const d=sub(tip(f),f.J.Pelvis),y=f.face/D;/* 뛰어 지나간 뒤에는 돌아보고 벤다 */return Math.sin(y)*d[0]+Math.cos(y)*d[2];}));ok(ahead>.75,`${nm}: 첫 획은 그대로 앞을 벰(.56초까지 칼끝이 75cm 넘게 앞으로)`,r2(ahead));
  const V=F.map((f,i)=>[f.u,i?Math.acos(Math.max(-1,min([1,dot(f.dir,F[i-1].dir)/len(f.dir)/len(F[i-1].dir)])))*D:0]),in_=(a,b)=>V.filter(v=>v[0]>a&&v[0]<b).map(v=>v[1]),still0=min(in_(.37,.41)),top=Math.max(...in_(.28,.45));ok(still0<=12&&top<=35,`${nm}: 다 감은 순간 잦아들었다가(한 장면 12도 아래) 다시 빨라지고, 감는 동안 35도 넘게 튀지 않음`,[r1(still0),r1(top)]);}
 console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);})();
