// R4140 기억사수: 쏠 때마다 온몸이 반동을 받는 것이 전투 화면 크기(1080p, 키 67픽셀 = 1m 에 39픽셀)에서 보인다 — 계산 회귀(Node, 그래픽 없음)
//  고치기 전: 여섯 발 가운데 다섯 발은 가슴이 1~2픽셀, 머리가 2~3픽셀만 움직여 서 있는 기둥에서 불꽃만 나오는 것처럼 보였다.
//  ① 보통 발: 쏜 뒤 .13초 안에 골반·가슴·머리·두 손이 함께 밀린다 ② 빠르다(.09초 안에 가장 멀리) ③ 셋째 센 발은 그래도 가장 크다 ④ 한 번 밀리고 한 번 돌아온다(허우적거리지 않는다)
//  ⑤ 다음 발을 쏘기 전에 겨눈 자리로 돌아온다(빠른 연사 .318초도) ⑥ 쏘는 장면의 총구 방향과 메아리 발의 총구는 표적을 본다 ⑦ 발은 땅에 붙어 있다 ⑧ 달리며 쏠 때도 윗몸이 받는다 ⑨ 20·30장에서도 보인다
//  MOT=<동작 파일> 이면 그 파일로 잰다.
const fs=require('fs'),S=require('../r1610/sim.cjs'),{hypot,max,min,abs,sin,cos,atan2,PI,round}=Math;let n=0,fail=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const b=fs.readFileSync(process.env.MOT||S.ROOT+'/r96/runtime-text/assets/r1600/gunner-motion.bin'),M=S.RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),PX=39,EL=35*PI/180,VIEW=[-2.36,-.785,.785,2.36];
const J=k=>S.JN.indexOf(k)*3,PART={골반:'Pelvis',가슴:'Spine_Chest',머리:'Head',오른손:'Weapon_Socket_R',왼손:'Weapon_Socket_L'};
const at=(p,j,y)=>{const c=cos(y),s=sin(y),x=c*p[j]+s*p[j+2],z=-s*p[j]+c*p[j+2];return[x*PX,(p[j+1]*cos(EL)-z*sin(EL))*PX];},gap=(a,q,j)=>VIEW.reduce((d,y)=>{const u=at(a.p,j,y),v=at(q.p,j,y);return d+hypot(u[0]-v[0],u[1]-v[1])/4;},0);
const run=(cd,fps,pre=[],N=8)=>{const ev=[...pre];for(let k=0;k<N;k++)ev.push([1+k*cd,{attack:{id:10+k,lead:.012,cd}}]);return S.play('gunner',M,ev.sort((a,c)=>a[0]-c[0]),1+N*cd+.6,fps);};
const first=(r,t)=>r.findIndex(a=>a.t>=t-1e-6);
const push=(r,i0,name,w=.13)=>{let v=0,u=0;for(let i=i0+1;i<r.length&&r[i].t-r[i0].t<=w+1e-6;i++){const d=gap(r[i],r[i0],J(name));if(d>v){v=d;u=r[i].t-r[i0].t;}}return[+v.toFixed(1),+u.toFixed(3)];};
const HEAVY=3,WANT={골반:3.4,가슴:3.8,머리:5.5,오른손:6.5,왼손:7};
for(const [cd,fps] of [[.5,60],[.5,30],[.5,20],[.318,60]]){const r=run(cd,fps),big={};
 for(const [ko,name] of Object.entries(PART)){const v=[],late=[];for(let k=0;k<7;k++){const i=first(r,1+k*cd)+(fps===60?1:0),[d,u]=push(r,i,name);if(k===HEAVY)big[ko]=d;else{v.push(d);late.push(u);}}
  const w=WANT[ko]*(fps===60?1:fps===30?.85:.72);ok(min(...v)>=w,`① 초당 ${fps}장·간격 ${cd}초: 보통 여섯 발에서 ${ko}이(가) ${w.toFixed(1)}픽셀 넘게 밀림`,v);if(fps===60&&cd===.5)ok(max(...late)<=.09,`② ${ko}: .09초 안에 가장 멀리 밀림`,late);
  if(fps===60)ok(big[ko]>max(...v)*(cd===.5?1.4:1.15),`③ 간격 ${cd}초: 센 발의 ${ko}은(는) 그래도 가장 크게 밀림`,[big[ko],max(...v)]);}}
{// ④ 머리가 지나간 길 ÷ 가장 멀리 간 거리: 갔다가 오면 2. 다음 걸음으로 옮겨 가는 발(1·2·3·4·5)은 제 갈 길이 있으므로 그 자리에서 쏘는 0·6 만 잰다
 const r=run(.5,60);for(const k of [0,6]){const i0=first(r,1+k*.5)+1;let L=0;const p=[],y=.785;for(let i=i0;i<i0+12;i++/* .2초: 그 뒤는 다음 발로 내딛는 걸음이다 */)p.push(at(r[i].p,J('Head'),y));for(let i=1;i<p.length;i++)L+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);const v=max(...p.map(q=>hypot(q[0]-p[0][0],q[1]-p[0][1])));ok(v>=4&&L/v<=2.3,`④ ${k}째 발: 머리는 한 번 밀리고 한 번 돌아옴`,{멀리:+v.toFixed(1),길:+(L/v).toFixed(2)});}
 // ⑤ 다음 발을 누르는 장면의 몸이 반동 없는 자리에 있다: 처음 쏘는 발(0)과 여섯 발 뒤 같은 발(6·0)의 자세가 같다
 for(const cd of [.5,.318]){const q=run(cd,60),a=q[first(q,1)+1],c=q[first(q,1+6*cd)+1],d={};for(const [ko,name] of Object.entries(PART))d[ko]=+gap(a,c,J(name)).toFixed(2);ok(max(...Object.values(d))<=1.5,`⑤ 간격 ${cd}초: 한 바퀴 뒤 같은 발을 겨눈 자리와 1.5픽셀 안`,d);}
 // ⑦ 센 발 말고는 발이 끌리지 않는다
 const f=[];for(let k=0;k<7;k++)if(k!==HEAVY){const i=first(r,1+k*.5)+1;for(const [z,foot] of ['Foot_L','Foot_R'].entries())if(r[i].foot[z][1]<.02)f.push(+push(r,i,foot,.1)[0]);}ok(max(...f)<=.8,'⑦ 보통 발에서 디딘 발은 제자리(픽셀)',max(...f));}
{// ⑥ 총구: 쏘는 장면과 메아리(.15초 뒤) 장면
 const cfg=S.HE.gunner,rig0=(cd)=>{const rig=S.RIG.create(M.def,M,cfg.body),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0],view:[.612,.5,.612]},o=[],e=[];let k=0;for(let i=0;i<(1+7*cd+.3)*60;i++){const t=i/60;if(k<7&&t>=1+k*cd-1e-6)I.attack={id:20+k++,lead:.012,cd};rig.step(1/60,I);const u=t-(1+(k-1)*cd),a=[0,0,0],c=[0,0,0];if(k&&(u<1/60-1e-6||abs(u-.15)<1/120)){rig.at(rig.ix.Weapon,cfg.gun.muzzle,a);rig.at(rig.ix.Weapon,cfg.gun.back,c);const v=atan2(a[0]-c[0],a[2]-c[2])*180/PI;(u<.02?o:M.echo?.[k-1]&&cd>.4?e:[]).push(+v.toFixed(1));}}return[o,e];};
 const [o,e]=rig0(.5);ok(o.length===7&&max(...o.map(abs))<=3,'⑥ 쏘는 장면의 총구는 표적을 봄(도)',o);ok(e.length>=2&&max(...e.map(abs))<=6,'⑥ 메아리 발의 총구도 표적을 봄(도)',e);}
{// ⑧ 달리며 쏠 때: 같은 걸음에서 쏜 것과 안 쏜 것의 차이. 허리 아래는 달리기 그대로다
 const go=[[.4,{moving:true,vel:[0,1]}]],T=1.7,p=S.play('gunner',M,go,T,60),out={};for(const [ko,name] of Object.entries(PART)){let v=[];for(let k=0;k<2;k++){const q=S.play('gunner',M,[...go,[1,{attack:{id:9,lead:.012,cd:.5}}]],T,60),i=first(q,1)+1;const [d]=push(q.map((a,x)=>({t:a.t,p:a.p.map((c,z)=>c-p[x].p[z])})),i,name);v.push(d);}out[ko]=v[0];}
 ok(out.머리>=3&&out.오른손>=4&&out.왼손>=5&&out.골반<.5/* 허리 아래는 달리기 그대로 */,'⑧ 달리며 쏴도 윗몸이 반동을 받음(픽셀)',out);}
console.log(`\n${n-fail}/${n}`);process.exit(fail?1:0);
