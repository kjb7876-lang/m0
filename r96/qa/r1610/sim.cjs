// R1610 무대: 영웅 아홉(환도 말고 새 3D 몸 모두)의 실제 동작·뼈대 코드를 게임과 같은 순서로 돌려(Node, GPU 없음) 동작과 동작 사이를 잰다.
//  몸이 도는 길은 본편 파일(hero-motion-r1600.js)의 turnTo 를 그대로 쓴다. 그 함수가 없는 예전 판이면 예전 방식(초당 9배로 다가감)으로 돈다.
//  SRC=<폴더> 를 주면 그 폴더의 코드로 돌린다(고치기 전 코드로 먼저 실패하는지 볼 때).
const fs=require('fs'),vm=require('vm'),path=require('path'),ROOT=path.join(__dirname,'../../..'),SRC=process.env.SRC||ROOT+'/r96/client-source',MOT=ROOT+'/r96/runtime-text/assets/r1600';
const {hypot,abs,max,min,PI,sin,cos,acos,atan2,floor,round,sqrt}=Math,D=180/PI,wrap=a=>atan2(sin(a),cos(a));
const win=()=>{const g={console,Math,Object,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,JSON,Number,String,Error,Map,Set,WeakMap,WeakSet,Symbol,Reflect,Promise,Proxy,isFinite,parseInt,parseFloat,performance,Date,setTimeout:()=>0,setInterval:()=>0,clearInterval(){},clearTimeout(){},requestAnimationFrame:()=>0,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},document:{querySelector:()=>null,addEventListener(){}},location:{search:'',href:'http://x/'},addEventListener(){},fetch:()=>Promise.resolve({ok:false}),player:{hero:'slayer',hp:1},time:0};g.window=g;return g;};
const g=win();for(const f of ['hero-rig-r1600.js','hero-look-r1600.js','hero-motion-r1600.js'])vm.runInNewContext(fs.readFileSync(SRC+'/'+f,'utf8'),g,{filename:f});
const RIG=g.__STORYWORLD_HERO_RIG_R1600__,HE=g.__STORYWORLD_HERO_LOOK_R1600__.HEROES,PURE=g.__STORYWORLD_HERO_R1600__.pure,NEW=!!PURE.turnTo;
const html=fs.readFileSync(ROOT+'/r96/runtime-text/index.html','utf8'),interval=id=>+new RegExp('^ '+({persona:'lauren',ego:'hwando'}[id]||id)+':\\{name:.*?interval:([\\d.]+)','m').exec(html)[1];
const LEAD={slayer:.25,hunter:.12,ego:.25,gunner:.012},lead=id=>LEAD[id]||.16;
const JN=['Pelvis','Spine_Chest','Head','Forearm_L','Forearm_R','Weapon_Socket_L','Weapon_Socket_R','Shin_L','Shin_R','Foot_L','Foot_R'],QN=['Pelvis','Spine_Low','Spine_Chest','Head','Arm_L','Forearm_L','Arm_R','Forearm_R','Thigh_L','Shin_L','Foot_L','Thigh_R','Shin_R','Foot_R'];
const load=id=>{const b=fs.readFileSync(MOT+'/'+id+'-motion.bin');return RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
// ev = [[때, 바뀌는 입력], …] 를 T 초 동안. 장면마다 뼈와 발을 적는다. 발은 '뜻한 자리'가 아니라 보이는 자리다
function play(id,m,ev,T,fps=60){const rig=RIG.create(m.def,m,HE[id].body||{}),V=m.speed,I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0],view:[.612,.5,.612]},A={body:0,yv:0},rows=[],e=ev.slice().sort((a,b)=>a[0]-b[0]),ji=JN.map(n=>rig.ix[n]),qi=QN.map(n=>rig.ix[n]);let goal=0,k=0,hit=-1,on=false;
 for(let i=0;i<round(T*fps);i++){const t=i/fps;while(k<e.length&&e[k][0]<=t+1e-9){const c=e[k++][1];if(c.yaw!==undefined)goal=c.yaw;if(c.jump){I.x+=c.jump[0];I.z+=c.jump[1];}if(c.attack){hit=t;on=true;}if(c.skill)on=false;for(const q of ['moving','vel','attack','skill','guard','dead','hurt','fend','calm','cast'])if(q in c)I[q]=c[q];}
  if(NEW){const w=max(I.moving?PURE.TURN.walk:PURE.TURN.rest,on&&t-hit<(I.attack.lead||.16)+.1?PURE.SETTLE/max(.05,I.attack.lead||.16):0);if(id==='gunner'&&!I.moving){A.yv=0;I.yaw+=wrap(goal-I.yaw)*min(1,9/fps);}else{A.body=I.yaw;I.yaw=PURE.turnTo(A,I.yaw+wrap(goal-I.yaw),w,1/fps);}I.turn=w;}else I.yaw+=wrap(goal-I.yaw)*min(1,9/fps);
  if(I.moving){I.x+=I.vel[0]*V/fps;I.z+=I.vel[1]*V/fps;}rig.step(1/fps,I);
  const p=new Float64Array(ji.length*3),c=cos(I.yaw),s=sin(I.yaw);ji.forEach((b,n)=>{const x=rig.GP[b*3],y=rig.GP[b*3+1],z=rig.GP[b*3+2];p[n*3]=c*x+s*z;p[n*3+1]=y;p[n*3+2]=-s*x+c*z;});
  rows.push({t,p,q:qi.map(b=>rig.GQ.slice(b*4,b*4+4)),yaw:I.yaw,goal,foot:rig.feet.map(f=>{const w=[0,0,0];rig.at(f.i,f.ball,w);return[w[0],w[1],w[2],f.mode,f.u,f.dur,f.clr];}),st:rig.state.kind+':'+rig.state.clip+(rig.state.layered?'+run':''),x:I.x,z:I.z,mv:I.moving});}
 return rows;}
// 땅에 붙은 발(2cm 아래)이 이어서 끌린 가장 긴 길이(cm). 점멸로 옮겨진 장면은 뺀다
const far=(a,b)=>hypot(a.x-b.x,a.z-b.z)>.55;
function drag(rows,t0=0,t1=1e9){let worst=0,at=0,st='';for(const f of [0,1]){let s=0;for(let i=1;i<rows.length;i++){const a=rows[i],b=rows[i-1],p=a.foot[f],q=b.foot[f];if(a.t<t0-1e-6||a.t>t1||far(a,b)||p[1]>=.02||q[1]>=.02){s=0;continue;}s+=hypot(p[0]-q[0],p[2]-q[2])*100;if(s>worst){worst=s;at=a.t;st=a.st;}}}return{v:worst,at,st};}
// 한 장면에 관절이 돈 가장 큰 각(60장면으로 고쳐 셈)
function turn(rows,fps,names,t0=0,t1=1e9){let v=0,j='',at=0,st='';const n=names.map(x=>QN.indexOf(x));for(let i=1;i<rows.length;i++){const a=rows[i],b=rows[i-1];if(a.t<t0-1e-6||a.t>t1)continue;for(const k of n){const x=a.q[k],y=b.q[k],w=2*acos(min(1,abs(x[0]*y[0]+x[1]*y[1]+x[2]*y[2]+x[3]*y[3])))*D*fps/60;if(w>v){v=w;j=QN[k];at=a.t;st=a.st;}}}return{v,j,at,st};}
// 두 발이 함께 3cm 넘게 떠 있는 가장 긴 시간(몸이 서 있을 때)
function hover(rows,fps,t0=0,t1=1e9){let v=0,s=0,at=0,st='';for(const a of rows){if(a.t<t0-1e-6||a.t>t1||a.mv||/Dash/.test(a.st)||min(a.foot[0][1],a.foot[1][1])<=.03){s=0;continue;}s+=1/fps;if(s>v){v=s;at=a.t;st=a.st;}}return{v,at,st};}
// 씨앗을 둔 자동 플레이: 걷기·꺾기·멈춤·이어 베기·기술·점멸·막기·맞기·협주탄을 아무 때나 누른다. 같은 씨앗은 늘 같은 줄거리다
const rnd=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
function script(id,m,seed,T){const r=rnd(seed*7919+id.length*31+id.charCodeAt(0)),cd=interval(id),sk=['Q','W','E','R','F'].filter(s=>m.clips[s]),cast=id==='ego'||id==='persona'?['lance','seed']:[];let n=100,t=.4,mv=false,dir=0,foe=r()*2*PI-PI;const ev=[],go=a=>{dir=a;mv=true;return{moving:true,vel:[sin(a),cos(a)],yaw:a};},put=(p,w)=>{ev.push([+t.toFixed(4),p]);t+=w;},ang=()=>r()*2*PI-PI;
 while(t<T){const q=r();
  if(q<.20)put(go(ang()),.05+r()*r()*1.1);
  else if(q<.31){if(!mv)continue;put(go(wrap(dir+(r()<.5?-1:1)*(40+140*r())/D)),.05+r()*.5);}
  else if(q<.43){if(!mv)continue;mv=false;put({moving:false},.04+r()*r()*1.2);}
  else if(q<.70){const k=1+floor(r()*7);let first=true;for(let i=0;i<k&&t<T;i++){if(r()<.3)foe=ang();const c=r()<.2?cd*(.62+.38*r()):cd,p={yaw:foe,attack:{id:++n,lead:min(lead(id),c*.6),cd:c}};if(first&&(mv&&r()<.8)){mv=false;p.moving=false;}first=false;put(p,i===k-1?c*(.15+r()*1.1):c);if(mv)ev.push([+(t-.02).toFixed(4),{yaw:dir}]);}}
  else if(q<.85){const p={yaw:r()<.5?foe:(foe=ang()),skill:{id:++n,name:sk[floor(r()*sk.length)]}};if(mv&&r()<.6){mv=false;p.moving=false;}else if(mv&&r()<.5)p.yaw=dir;put(p,.03+r()*.8);if(mv)ev.push([+(t-.02).toFixed(4),{yaw:dir}]);}
  else if(q<.93){const a=r()<.5&&mv?dir:ang();put({yaw:a,jump:[3.8*sin(a),3.8*cos(a)],skill:{id:++n,name:'Dash'},...(mv?{vel:[sin(dir=a),cos(a)]}:{})},.02+r()*.45);}
  else if(q<.955){put({guard:true},.15+r()*.6);put({guard:false},.02+r()*.2);}
  else if(q<.985){const a=ang();put({hurt:{id:++n,dx:sin(a),dz:cos(a),k:.5+r()*.8}},.05+r()*.3);}
  else if(cast.length)put({cast:{id:++n,name:cast[floor(r()*cast.length)]}},.05+r()*.5);}
 return ev;}
module.exports={ROOT,SRC,RIG,HE,PURE,NEW,JN,QN,D,wrap,load,play,drag,turn,hover,far,script,interval,lead};
