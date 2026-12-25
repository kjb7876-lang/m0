// R1589 환도 기술 자세 — 심사(#1627)에서 적어 준 두 가지. 계산 회귀(Node, 그래픽 없음). HWANDO_BODY=r1583 node r1589-acts-cpu-check.cjs [칼집|감기]
//  칼집: 화면 오른쪽을 보고 칼을 꽂으면 왼 허리의 칼집이 등 뒤로 숨어 두 손과 칼자루가 거의 안 보였다 → 꽂는 동안만 몸을 카메라 쪽으로 튼다
//  감기: 유영보 뒤 보스를 일곱 번 벨 때, 첫 획을 기다리는 .12초 동안 칼을 옆으로 눕혀 뻗고만 있었다 → 칼끝을 뒤로 젖혀 감는다
//  옛 동작표로 돌리기: SRC88=<hwando-acts-r1585.js 와 hwando-motion-r1581.js 가 든 폴더>
'use strict';
process.env.HWANDO_BODY='r1583';const fs=require('fs'),path=require('path'),E=require('../r1585/eye.cjs'),{film,add,sub,mul,len,dot,D,wrap,min}=E,only=process.argv[2]||'';
const src=process.env.SRC88?Object.fromEntries(['hwando-acts-r1585.js','hwando-motion-r1581.js'].map(n=>[n,fs.readFileSync(path.join(process.env.SRC88,n),'utf8')])):undefined;
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));},r2=v=>+v.toFixed(2),r1=v=>+v.toFixed(1);
const HZ=60,foeAt=deg=>[1.6*Math.sin(deg/D),1.6*Math.cos(deg/D)],shoot=async(sec,k,deg,o={})=>(await film(sec,(t,i,S)=>{const foe=foeAt(deg),x={foe:[foe[0]-S.player.x,foe[1]-S.player.y]};if(i<0)S.player.direction=E.side(foe);if(i===0)x.cast=k;return Object.assign(x,o.more?o.more(t,i,S):{});},{hz:HZ,src})).after;
// 카메라(방위 45°, 올려다본 각 30°)에서 보아 몸 막대에 가리지 않는 몫: 칼자루 여섯 자리, 두 손, 칼집 입구
const el=30/D,C=[Math.cos(el)*Math.SQRT1_2,Math.sin(el),Math.cos(el)*Math.SQRT1_2],CAP=[['Pelvis','Spine_Chest',.115],['Spine_Chest','Head_Hood',.105],['Arm_L','Forearm_L',.05],['Forearm_L','Weapon_SocketHand_L',.04],['Arm_R','Forearm_R',.05],['Forearm_R','Weapon_SocketHand_R',.04],['Thigh_L','Shin_L',.07],['Thigh_R','Shin_R',.07]];
const hid=(f,p,skip)=>CAP.some(([a,b,r],i)=>{if(i===skip)return false;for(let u=0;u<=1.001;u+=.1){const w=sub(add(mul(f.J[a],1-u),mul(f.J[b],u)),p),t=dot(w,C);if(t>=.02&&len(sub(w,mul(C,t)))<r)return true;}return false;});
const seen=f=>{const P=[-.12,-.08,-.04,0,.04,.08].map(k=>[add(f.J.grip,mul(f.dir,k)),5]);P.push([f.J.Weapon_SocketHand_R,5],[f.J.Weapon_SocketHand_L,3],[f.mouth,3]);return P.filter(([p,s])=>!hid(f,p,s)).length/P.length;};
const avg=(F,g)=>F.reduce((s,f)=>s+g(f),0)/F.length,win=(F,a,b)=>F.filter(f=>f.u>=a-1e-6&&f.u<=b+1e-6);
(async()=>{
 if(!only||only==='칼집')for(const [k,nm,a,b,sec,w] of [['e','E',.43,.60,1.2,.51],['r','R',1.25,1.40,2.2,1.25]]){/* a~b = 칼이 칼집에 들어가 있는 동안, w = 다 튼 때. E 는 쓴 지 .45초까지 적을 똑바로 봐야 해서(r1585 A) 그 뒤에 튼다 */
  const plain=await shoot(sec,k,45),own=f=>{const g=plain.find(q=>Math.abs(q.u-f.u)<1e-6);return wrap(g.face-45);}; // 틀 까닭이 없는 쪽(화면 앞)을 볼 때 같은 순간의 몸
  for(const [deg,least] of [[135,.5],[120,.65]]){const F=await shoot(sec,k,deg),W=win(F,a,b),s=avg(W,seen);ok(s>=least,`${nm} 화면 오른쪽(${deg}도)을 보고 꽂을 때 두 손·칼자루·칼집 입구가 절반 넘게 보임 [보이는 몫, 가장 작아야 할 값]`,[r2(s),least]);
   const by=win(F,w,b).map(f=>wrap(f.face-deg-own(f)));ok(min(by)>-36&&Math.max(...by)<-24,`${nm} ${deg}도: 꽂는 동안 몸이 카메라 쪽으로 24~36도 열림`,[r1(min(by)),r1(Math.max(...by))]);
   let turn=0;for(let i=1;i<F.length;i++)if(F[i].u>.30&&(k==='e'||F[i].u>1.38))turn=Math.max(turn,Math.abs(wrap(F[i].face-F[i-1].face))*HZ);ok(turn<560,`${nm} ${deg}도: 틀고 되돌리는 빠르기가 1초에 560도 안`,Math.round(turn));}
  const end=[];for(const deg of [135,120])for(const f of await shoot(sec,k,deg))if(k==='e'?f.u>.90&&f.u<1.0:f.u>1.505&&f.u<1.58)end.push(Math.abs(wrap(f.face-deg)));ok(Math.max(...end)<1.5,k==='r'?'R 마지막 종섬이 닿을 때는 다시 적을 똑바로 봄(1.5도 안)':'E 가 끝날 때는 다시 적을 똑바로 봄(1.5도 안)',r2(Math.max(...end)));
  const other=[];for(const deg of [90,180,-135,0,-45]){const W=win(await shoot(sec,k,deg),a,b);other.push([deg,r2(Math.max(...W.map(f=>Math.abs(wrap(f.face-deg-own(f))))))]);}
  ok(other.every(([,m])=>m<.5),`${nm} 다른 다섯 쪽을 볼 때는 틀지 않음 [쪽, 화면 앞을 볼 때와 다른 도]`,other);}
 if(!only||only==='칼집'){const F=win(await shoot(1.2,'e',135,{more:(t,i)=>i>=0?{move:[6.47*Math.SQRT1_2,-6.47*Math.SQRT1_2]}:{}}),.34,.48);ok(Math.max(...F.map(f=>Math.abs(wrap(f.face-135))))<3,'달리며 쓴 E 는 달리는 쪽을 그대로 봄',r2(Math.max(...F.map(f=>Math.abs(wrap(f.face-135))))));
  const B=win(await shoot(1.2,{k:'e',boss:true,still:true},135),.33,.90);ok(Math.max(...B.map(f=>Math.abs(wrap(f.face-135))))<3,'보스를 일곱 번 베는 E 는 칼집에 꽂지 않으므로 틀지 않음',r2(Math.max(...B.map(f=>Math.abs(wrap(f.face-135))))));}
 if(!only||only==='감기')for(const still of [true,false])for(const deg of [45,135,-90]){const F=await shoot(1.3,{k:'e',boss:true,still},deg),W=win(F,.317,.40),az=avg(W,f=>wrap(Math.atan2(f.dir[0],f.dir[2])*D-f.face)),up=avg(W,f=>Math.asin(f.dir[1]/len(f.dir))*D),V=win(F,.25,.56),nm=`보스 일곱 번 베기(${still?'제자리':'뛰어서'}, ${deg}도)`;
  ok(az<-120&&az>-160,`${nm}: 첫 획을 기다리는 동안 칼끝이 뒤를 가리킴(앞에서 오른쪽으로 120~160도)`,r1(az));ok(up>12&&up<45,`${nm}: 칼끝이 조금 들려 있음(12~45도)`,r1(up));
  ok(Math.max(...V.map(f=>f.twist))<=62&&V.filter(f=>f.bend>62||f.twist>52).length/HZ<=.13&&Math.max(...V.map(f=>f.bend))<=62,`${nm}: 손목이 사람 한도 안 [굽힘, 비틂, 한도 넘은 초]`,[r1(Math.max(...V.map(f=>f.bend))),r1(Math.max(...V.map(f=>f.twist))),r2(V.filter(f=>f.bend>62||f.twist>52).length/HZ)]);
  ok(min(V.map(E.clear))>.05,`${nm}: 칼이 제 몸에서 5cm 넘게 떨어짐`,r2(min(V.map(E.clear))));}
 console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);})();
