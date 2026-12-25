// R1612 페르소나 앞자락이 칼집처럼 보이지 않는다 — 완료 조건 검사(Node, 그래픽 없음). 진짜 뼈대 코드·동작 파일·모델의 꼭짓점으로 잰다.
//  7분야 심사(R1607 2차)의 다음 권고: "싸울 자세에서 화면 오른쪽 앞자락이 칼집처럼 읽힌다. 면을 20~30도 카메라 쪽으로."
//  ① 서 있을 때와 막을 때, 앞이나 옆이 보이는 모든 쪽에서 두 앞자락이 화면에서 한 뼘 반의 천으로 보인다 ② 제자리에서 돌아도 자락이 홱 뒤집히지 않는다 ③ 달리기·쓰러짐은 그대로, 보는 쪽을 모르면 계산도 그대로 ④ 다리를 더 뚫지 않는다 ⑤ 페르소나에만 있다
//  예전 코드로 재 보기: SRC=<예전 hero-*-r1600.js 폴더> node …
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'../..'),SRC=process.env.SRC||R+'/client-source',{hypot,abs,max,min,PI,sin,cos,acos,round,SQRT1_2}=Math;
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;},r1=v=>+v.toFixed(1);
const g={console,Math,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,JSON,Promise,Error,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,Symbol,RegExp};g.window=g;for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInNewContext(fs.readFileSync(path.join(SRC,f),'utf8'),g);
const RIG=g.__STORYWORLD_HERO_RIG_R1600__,HE=g.__STORYWORLD_HERO_LOOK_R1600__.HEROES,CFG=HE.persona.body,FREE=JSON.parse(JSON.stringify(CFG));delete FREE.coat.show;const b=fs.readFileSync(R+'/runtime-text/assets/r1600/persona-motion.bin'),M=RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
const VIEW=[.612,.5,.612]/* 본편의 비스듬한 카메라 */,RT=[SQRT1_2,0,-SQRT1_2],UP=[-.5*SQRT1_2,.866,-.5*SQRT1_2],WIDE=6;/* cm */
const make=(body,yaw,view=VIEW)=>{const rig=RIG.create(M.def,M,body),I={x:0,y:0,z:0,yaw,moving:false,vel:[0,0]};if(view)I.view=view;return{rig,I,go(sec,fps=60,f){for(let i=0;i<round(sec*fps);i++){if(I.moving){I.x+=I.vel[0]/fps;I.z+=I.vel[1]/fps;}rig.step(1/fps,I);f?.(i/fps);}return this;}};};
(async()=>{const s=(await require('./skin.cjs')(R)).mesh('persona'),pick={L:[],R:[]};
 // 앞자락 = 맨 앞 갈래의 아래 두 마디에 가장 크게 매인 꼭짓점
 s.parts.forEach((p,q)=>{for(let i=0;i<p.n;i++){let t=0,J=0;for(let e=0;e<4;e++)if(p.W[i*4+e]>t){t=p.W[i*4+e];J=p.J[i*4+e];}const h=/^Skirt_([LR])0_[23]$/.exec(s.joints[J]);if(h)pick[h[1]].push([p,i]);}});ok(pick.L.length>200&&pick.R.length>200,'앞자락의 꼭짓점을 찾음',[pick.L.length,pick.R.length]);
 const v=[0,0,0],w=[0,0,0],skin=(rig,k)=>pick[k].map(([p,i])=>{const o=[0,0,0];for(let e=0;e<4;e++){const c=p.W[i*4+e]/255;if(!c)continue;const J=p.J[i*4+e],a=J*16,d=rig.ix[s.joints[J]];for(let j=0;j<3;j++)v[j]=s.inv[a+j]*p.X[i*3]+s.inv[a+4+j]*p.X[i*3+1]+s.inv[a+8+j]*p.X[i*3+2]+s.inv[a+12+j];RIG.math.rot(w,0,rig.GQ,d*4,v,0);for(let j=0;j<3;j++)o[j]+=c*(w[j]+rig.GP[d*3+j]);}return o;});
 // 화면에서 본 폭(cm): 길이를 여덟으로 잘라 가운데 여섯 토막의 폭을 고른 값
 const wide=(rig,k)=>{const c=cos(rig.root.yaw),z=sin(rig.root.yaw),P=skin(rig,k).map(p=>{const x=c*p[0]+z*p[2],q=c*p[2]-z*p[0];return[x*RT[0]+q*RT[2],x*UP[0]+p[1]*UP[1]+q*UP[2]];}),lo=min(...P.map(p=>p[1])),hi=max(...P.map(p=>p[1])),W=[];for(let a=1;a<7;a++){const Q=P.filter(p=>p[1]>=lo+(hi-lo)*a/8&&p[1]<lo+(hi-lo)*(a+1)/8).map(p=>p[0]);if(Q.length>3)W.push(max(...Q)-min(...Q));}return W.reduce((a,b)=>a+b,0)/W.length*100;};
 const round48=(body,set,fps=60,step=7.5)=>{const o={L:[99,0],R:[99,0]};for(let y=0;y<360;y+=step){if(cos((45-y)*PI/180)<-.17)continue;/* 등 뒤에서 보면 앞자락은 몸과 망토에 가린다 */const t=make(body,y*PI/180);set?.(t.I);t.go(1.6,fps);for(const k of 'LR'){const x=wide(t.rig,k);if(x<o[k][0])o[k]=[r1(x),y];}}return o;};
 // ── ① 보이는 폭
 for(const [nm,set,fps,st] of [['싸울 자세',null,60,7.5],['막는 자세',I=>I.guard=true,60,15],['싸울 자세 20장면',null,20,30],['싸울 자세 144장면',null,144,30]]){const o=round48(CFG,set,fps,st);ok(o.L[0]>=WIDE&&o.R[0]>=WIDE,nm+': 앞이나 옆이 보이는 모든 쪽에서 두 앞자락이 화면에서 '+WIDE+'cm 넘게 넓어 보인다 [가장 가는 폭 cm, 그때 보는 쪽 도]',o);}
 // 어느 쪽에서 돌아서 왔든, 멈춘 뒤에는 넓어 보인다(돌아온 길에 따라 가는 쪽으로 열린 채 굳지 않는다)
 for(const [nm,guard,st] of [['싸울 자세',false,15],['막는 자세',true,45]]){const thin={L:[99],R:[99]};let lost=[9];for(let to=0;to<360;to+=st){if(cos((45-to)*PI/180)<-.17)continue;for(let from=0;from<360;from+=45){if(from===to)continue;const turn=body=>{const t=make(body,from*PI/180),d=(to-from+540)%360-180,q=round(abs(d)/12);t.I.guard=guard;t.go(.5);for(let i=1;i<=q;i++){t.I.yaw=(from+d*i/q)*PI/180;t.rig.step(1/60,t.I);}return t.go(1.2);},a=turn(CFG),c=turn(FREE);
   for(const k of 'LR'){const x=wide(a.rig,k),w=x/min(wide(c.rig,k),9);if(x<thin[k][0])thin[k]=[r1(x),from,to];if(w<lost[0])lost=[+w.toFixed(2),k,from,to];}}}
  ok(thin.L[0]>=WIDE&&thin.R[0]>=WIDE,`${nm}: 여덟 쪽 어디에서 돌아서 멈춰도 두 앞자락이 ${WIDE}cm 넘게 넓어 보인다 [가장 가는 폭 cm, 돌기 전, 돈 뒤]`,thin);ok(lost[0]>=.8,`${nm}: 돌아서 멈춘 자락이 손대지 않은 자락(9cm 까지)보다 눈에 띄게 가늘어지지 않는다 [몇 배, 자락, 돌기 전, 돈 뒤]`,lost);}
 // 가만히 숨쉬는 동안 자락이 안팎으로 오가지 않는다
 {let worst=[0];for(let y=0;y<360;y+=7.5){if(cos((45-y)*PI/180)<-.17)continue;const t=make(CFG,y*PI/180).go(1.6),S=t.rig.cloth.st,F=[S[0],S[S.length-1]];let was=F.map(q=>q.show?.side),c=[0,0];t.go(6,60,()=>F.forEach((q,i)=>{if(q.show?.side!==was[i]){was[i]=q.show?.side;c[i]++;}}));const m=max(...c);if(m>worst[0])worst=[m,y];}ok(worst[0]<=1,'가만히 서 있는 6초 동안 앞자락이 안팎으로 오가지 않는다 [오간 횟수, 그때 보는 쪽]',worst);}
 // ── ② 제자리에서 돌 때: 더한 비틀림이 한 장면에 얼마나 바뀌나(돌지 않은 몸과 견준 각)
 const extra=(a,c)=>['L','R'].flatMap(k=>[1,2,3].map(i=>{const j=a.rig.ix['Skirt_'+k+'0_'+i]*4;let d=0;for(let e=0;e<4;e++)d+=a.rig.GQ[j+e]*c.rig.GQ[j+e];return 2*acos(min(1,abs(d)))*180/PI;}));
 for(const [nm,rate] of [['천천히(초당 60도)',60],['홱(초당 720도)',720]])for(const fps of [60,30]){const a=make(CFG,0),c=make(FREE,0);let was=null,jump=0,top=0;for(let i=0;i<round((rate>300?1.5:6.5)*fps);i++){const t=i/fps,y=(rate>300?min(max(0,t-.4)*rate,540):max(0,t-.4)*rate)*PI/180;for(const q of [a,c]){q.I.yaw=y;q.rig.step(1/fps,q.I);}const e=extra(a,c);if(was&&t>.3)e.forEach((x,j)=>jump=max(jump,abs(x-was[j])));top=max(top,...e);was=e;}
  ok(jump<=(fps>=60?8.5:16)&&top>12,`제자리에서 ${nm} 도는 동안 ${fps}장면: 앞자락이 홱 뒤집히지 않는다 [한 장면에 바뀐 각, 가장 크게 돈 각 도]`,[r1(jump),r1(top)]);}
 // ── ③ 그대로여야 할 것
 {let run=0,fall=0,blind=0;for(const y of [0,45,90,250]){const Y=y*PI/180,a=make(CFG,Y),c=make(FREE,Y);for(const q of [a,c]){q.go(.6);q.I.moving=true;q.I.vel=[sin(Y)*M.speed,cos(Y)*M.speed];}for(let i=0;i<72;i++){a.go(1/60);c.go(1/60);if(i>30)run=max(run,...extra(a,c));}for(const q of [a,c]){q.I.moving=false;q.I.vel=[0,0];q.go(.7);q.I.dead=true;}for(let i=0;i<120;i++){a.go(1/60);c.go(1/60);if(i>45)fall=max(fall,...extra(a,c));}
   const d=make(CFG,Y,null),e=make(FREE,Y,null);d.go(1);e.go(1);blind=max(blind,...extra(d,e));}
  ok(run<=1.5,'달리는 동안 앞자락은 예전 그대로다(도)',r1(run));ok(fall<=4,'쓰러져 누운 앞자락은 예전 그대로다(도)',r1(fall));ok(blind<.001,'보는 쪽을 모르면 돌리지 않는다',r1(blind));}
 // ── ④ 다리: 허벅지·정강이 심에서 6.5cm 안으로 들어간 앞자락 꼭짓점 수
 {const inside=t=>{let c=0;for(const k of 'LR'){const P=skin(t.rig,k);for(const [a,b] of [['Thigh_','Shin_'],['Shin_','Foot_']])for(const q of 'LR'){const A=t.rig.ix[a+q]*3,B=t.rig.ix[b+q]*3,G=t.rig.GP,d=[0,1,2].map(j=>G[B+j]-G[A+j]),l=d.reduce((s,x)=>s+x*x,0);for(const p of P){const u=min(1,max(0,d.reduce((s,x,j)=>s+x*(p[j]-G[A+j]),0)/l));if(hypot(...d.map((x,j)=>G[A+j]+x*u-p[j]))<.065)c++;}}}return c;};let worst=[0,0,0];for(let y=0;y<360;y+=15)for(const gd of [false,true]){const [a,c]=[CFG,FREE].map(o=>{const t=make(o,y*PI/180);t.I.guard=gd;return inside(t.go(1.4));});if(a-c>worst[0]-worst[1])worst=[a,c,y];}
  ok(worst[0]-worst[1]<=6,'앞자락이 예전보다 다리를 더 뚫지 않는다 [지금 뚫은 점, 예전, 그때 보는 쪽]',worst);}
 {const has=Object.keys(HE).filter(k=>HE[k].body?.coat?.show);ok(has.length===1&&has[0]==='persona','이 규칙은 페르소나에만 있다(다른 영웅의 옷은 그대로)',has);}
 console.log('R1612 앞자락 검사 '+(n-fail)+' 통과, 실패 '+fail+' / 모두 '+n);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
