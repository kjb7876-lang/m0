// R1588 환도 누운 몸 밑의 그늘 — 완료 조건 검사(Node, GPU 없음). 실제 GLB·실제 동작(qa/r1580/stage.cjs)이 그려지는 장면마다, 진짜 기록기·투영(dist/phase1.js)과 진짜 hero-feet-r1582.js 가 적는 그늘을 잰다.
//  진짜 게임을 찍어 보니 다른 3D 영웅은 누우면 몸 둘레에 그늘이 고이는데 환도만 없어 땅에서 떠 보였다. 본편은 체력 0 에서 발밑 그림자를 그리지 않는다.
//  쓰기: HWANDO_BODY=r1583 node r96/qa/r1588/r1588-shade-cpu-check.cjs    고치기 전과 견주기: SW_OLD=<예전 hwando-motion-r1581.js·hero-feet-r1582.js 가 든 폴더>
const fs=require('fs'),path=require('path'),vm=require('vm'),{stage,ALL,MOTION,eye,FACE}=require('../r1585/eye.cjs');
const R=path.join(__dirname,'../..'),OLD=process.env.SW_OLD,read=n=>{const o=OLD&&path.join(OLD,n);return fs.readFileSync(o&&fs.existsSync(o)?o:path.join(R,'client-source',n),'utf8');},FEET=read('hero-feet-r1582.js'),SRC={[MOTION]:read(MOTION)},PHASE1=fs.readFileSync(path.join(R,'runtime-text/dist/phase1.js'),'utf8');
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};const r2=v=>+(+v).toFixed(2),{max,min,hypot}=Math,K=.96;
// 그리는 쪽: 게임의 기록기와 투영. 살아 있을 때의 발밑 그림자는 한 벌만 흉내 낸다(체력 0 이면 본편처럼 안 그린다)
function page(o={}){const g={console,Math,Number,Object,JSON,Map,WeakMap,WeakSet,Set,String,Array,Error,performance,setTimeout:()=>0,setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,localStorage:{getItem:()=>null,setItem(){}},document:{getElementById:()=>null},L:[],addEventListener(k,f){if(k==='load')g.L.push(f);},location:{search:o.q||''}};
 g.window=g;vm.createContext(g);vm.runInContext(PHASE1,g);const S=g.StoryPhase1,P=new S.Projection().configure({width:1280,height:720,zoom:o.zoom||1,camX:0,camY:0}),canvas=()=>({width:64,height:64,getContext:()=>({setTransform(){},drawImage(){}})});
 Object.assign(g,{P,S,ctx:new S.DrawCommands({canvas:canvas(),makeCanvas:canvas}),zoom:o.zoom||1,time:5,player:{hero:o.hero||'hwando',x:0,y:0,hp:100},room:{enemies:[]},project:(x,y)=>P.worldToScreen(x,y)});g.ctx.reset(1);
 vm.runInContext("var drawHero=function(){if(!(player.hp>0))return;const q=project(player.x,player.y);ctx.scope({id:'hero:2',kind:'hero',x:player.x,y:player.y,alive:true},()=>{ctx.fillStyle='rgba(2,3,5,.62)';ctx.beginPath();ctx.ellipse(q.x,q.y,16,5,0,0,Math.PI*2);ctx.fill();});};",g);
 vm.runInContext(FEET,g);for(const f of g.L)f();
 g.shoot=(api,p,time)=>{g.__STORYWORLD_HWANDO_MOTION_R1581__=api;Object.assign(g.player,{x:p.x,y:p.y,hp:p.hp,...o.player});g.time=time;g.ctx.reset(1);g.drawHero();return g.ctx.commands.slice();};return g;}
const alpha=c=>{const m=/rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/.exec(String(c.style?.fillStyle));return m&&max(+m[1],+m[2],+m[3])<=16?+m[4]*c.style.globalAlpha:0;};
const inside=(c,x,y)=>c.paths.some(p=>{let r=false;const a=p.points;for(let i=0,j=a.length-1;i<a.length;j=i++)if((a[i][1]>y)!==(a[j][1]>y)&&x<(a[j][0]-a[i][0])*(y-a[i][1])/(a[j][1]-a[i][1])+a[i][0])r=!r;return r;});
// 땅의 한 점(모델 m)이 얼마나 어두운가
const dark=(g,cs,x,z)=>{const q=g.project(x*K,z*K);return 1-cs.filter(c=>c.kind==='fill'&&alpha(c)>0&&inside(c,q.x,q.y)).reduce((t,c)=>t*(1-alpha(c)),1);};
const BODY=['Pelvis','Spine_Chest','Head_Hood','Shin_L','Shin_R','Sole_L','Sole_R'],HANDS=['Weapon_SocketHand_L','Weapon_SocketHand_R'],mine=cs=>cs.filter(c=>/^r1582:/.test(String(c.owner?.id)));
// [이름, 쓰러지는 때, 그 앞에 하던 일]
const CASES=[['서 있다가',.2,()=>({foe:FACE[0]})],['달리다가',.6,t=>({move:t>=0?[4.6,4.6]:null,foe:null})],['베다가',.25,(t,i)=>({foe:FACE[2],attack:i===0})],['R 도중',.7,(t,i,S)=>({foe:FACE[0],cast:i===0?{k:'r',still:true}:null})]];
const RISE=2.6,END=1.7;
async function run(T,fn,hz,o={}){const S=await stage({files:ALL,passes:true,lunge:true,src:SRC}),g=page(o),F=[];let look=null;
 for(let i=-Math.round(.6*hz);i<=Math.round((T+RISE+END)*hz);i++){const t=i/hz,u=t-T,foe=fn(max(0,T-1/hz),1,S)?.foe??null,inp=u<-1e-9?fn(t,i,S):u<RISE-1e-9?{dead:true,foe}:{alive:true,foe};
  S.step(1/hz,inp,s=>{look=look||eye(s);const f=look();f.t=t;f.u=u;F.push(f);});const f=F[F.length-1];if(!f||i<0)continue;f.cs=g.shoot(S.W.__STORYWORLD_HWANDO_MOTION_R1581__,{x:f.root[0]*K,y:f.root[1]*K,hp:S.player.hp}/* 게임은 베며 내딛은 자리에 영웅을 그린다(R1553): 발밑 그림자도 그 자리 */,S.W.time);f.hp=S.player.hp;}
 F.g=g;F.S=S;F.hz=hz;return F.filter?Object.assign(F.filter(f=>f.cs),{g,S,hz}):F;}
(async()=>{
 for(const [nm0,T,fn] of CASES)for(const hz of [60,30]){const F=await run(T,fn,hz),g=F.g,nm=nm0+' '+hz+'장면: ',D=F.filter(f=>f.u>=-1e-9&&f.u<RISE-1e-9),at=u=>D.reduce((a,b)=>Math.abs(b.u-u)<Math.abs(a.u-u)?b:a),d=(f,k)=>dark(g,f.cs,f.J[k][0],f.J[k][2]);
  // 내내: 골반·가슴·두 발 가운데 적어도 한 곳의 밑은 어둡다
  let w=[9,0];for(const f of D){const v=max(...['Pelvis','Spine_Chest','Sole_L','Sole_R'].map(k=>d(f,k)));if(v<w[0])w=[r2(v),r2(f.u)];}ok(w[0]>=.25,nm+'쓰러지는 내내 몸 밑에 그늘이 있다 [가장 옅은 때의 어둠, 초]',w);
  const f=at(1.7),b=Object.fromEntries(BODY.map(k=>[k,r2(d(f,k))])),h=HANDS.map(k=>r2(d(f,k)));ok(min(...Object.values(b))>=.35,nm+'누운 몸의 골반·가슴·머리·다리 밑이 모두 어둡다(35%)',b);ok(min(...h)>=.12,nm+'늘어뜨린 두 손 밑에도 옅은 그늘',h);
  ok(dark(g,f.cs,f.J.tip[0],f.J.tip[2])>=.12,nm+'꽂힌 칼끝 둘레의 땅도 어둡다',r2(dark(g,f.cs,f.J.tip[0],f.J.tip[2])));
  // 몸에서 먼 곳은 그대로, 가장자리는 부드럽게, 너무 까맣지 않게 — 몸 둘레를 5cm 눈금으로 훑는다
  const P=f.J.Pelvis,bones=[...BODY,...HANDS,'grip','tip'].map(k=>f.J[k]);let far=0,top=0,step=0;for(let x=-1.8;x<=1.8;x+=.05){let was=null;for(let z=-1.8;z<=1.8;z+=.05){const X=P[0]+x,Z=P[2]+z,v=dark(g,f.cs,X,Z);if(min(...bones.map(q=>hypot(q[0]-X,q[2]-Z)))>.75)far=max(far,v);top=max(top,v);if(was!==null)step=max(step,Math.abs(v-was));was=v;}}
  ok(far<=.02,nm+'몸에서 75cm 넘게 떨어진 땅은 그대로',r2(far));ok(top>=.45&&top<=.70,nm+'가장 어두운 곳이 45~70%(다른 3D 영웅의 누운 그늘과 같은 진하기)',r2(top));ok(step<=.38,nm+'가장자리가 부드럽다: 5cm 사이 어둠 차이(다른 3D 영웅의 가는 팔 그늘에서 .32)',r2(step));
  // 이어짐: 쓰러지는 순간과 되살아나는 순간을 넣어, 골반·두 발 밑의 어둠이 한 장면에 뛰지 않는다
  let j=[0,0,''];for(let i=1;i<F.length;i++)if(F[i].u>=-1e-9)for(const k of ['Pelvis','Sole_L','Sole_R']){const v=Math.abs(d(F[i],k)-dark(g,F[i-1].cs,F[i].J[k][0],F[i].J[k][2]));if(v>j[0])j=[r2(v),r2(F[i].u),k];}ok(j[0]<=(hz>=60?.34:.45),nm+'그늘이 한 장면에 번쩍이지 않는다 [어둠 차이, 초, 자리]',j);
  // 되살아나는 순간: 누운 자리에서 일어나기 시작한다(베다가 쓰러졌다 되살아나면 한 장면 동안 서서 베던 자세가 번쩍 보였다 — 그늘이 튀어서 찾은 버그)
  {let v=[0,0];for(let i=1;i<F.length;i++)if(F[i].u>=RISE-1e-9&&F[i].u<RISE+.2){const a=F[i].J.Pelvis,b=F[i-1].J.Pelvis,q=hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);if(q>v[0])v=[r2(q),r2(F[i].u)];}ok(v[0]<=(hz>=60?.06:.12),nm+'되살아나는 순간 누운 자리에서 일어나기 시작한다: 골반이 한 장면에 간 거리 [m, 초]',v);}
  // 모두 땅에 눕힌 겹
  const m=D.flatMap(f=>mine(f.cs)),pts=m.slice(0,40).flatMap(c=>c.paths.flatMap(p=>p.points).map(p=>g.S.CommandScene.prototype.worldPoint.call({projection:g.P,T:{Vector3:class{constructor(x,y,z){Object.assign(this,{x,y,z});}}}},p,c.owner)));ok(m.length>0&&m.every(c=>c.owner.kind==='contact'&&c.owner.groundAligned===true)&&pts.every(p=>Math.abs(p.y-.012)<1e-6),nm+'그늘은 모두 땅에 눕힌 겹(몸이 앞을 가린다)',m.length);
  const e=F[F.length-1],s=F[0];ok(e.u>=RISE+1.5&&mine(e.cs).length===mine(s.cs).length,nm+'다 일어서면 쓰러지기 전과 같은 발 그늘만 남는다',[mine(s.cs).length,mine(e.cs).length]);const I=g.__STORYWORLD_HERO_FEET_R1582__.inspect();ok(I.errors===0,nm+'오류 0',I.lastError);}
 // 경계: 자리를 모르거나, 지난 장소의 자리이거나, 숫자가 아니거나, 다른 영웅이거나, 끄면 아무것도 더하지 않는다
 {const F=await run(.2,CASES[0][2],30),S=F.S,A=S.W.__STORYWORLD_HWANDO_MOTION_R1581__,f=F.reduce((a,b)=>Math.abs(b.u-1.7)<Math.abs(a.u-1.7)?b:a),low=f.low;
  const S2=await stage({files:ALL,passes:true,lunge:true,src:SRC});for(let i=0;i<70;i++)S2.step(1/30,i<10?{foe:FACE[0]}:{dead:true,foe:FACE[0]});const B=S2.W.__STORYWORLD_HWANDO_MOTION_R1581__,L=B.lying?.(),p={x:S2.player.x,y:S2.player.y,hp:0},cnt=(api,o={},q=p)=>{const g=page(o),c=mine(g.shoot(api,q,S2.W.time)).length;return g.__STORYWORLD_HERO_FEET_R1582__.inspect().errors?-1:c;},soles=()=>null;
  ok(!!L&&cnt({soles,lying:()=>L})>0,'(앞 확인) 누운 자리를 알면 그늘을 더한다',L?cnt({soles,lying:()=>L}):null);ok(!!L&&cnt({soles,lying:()=>null})===0&&cnt({soles})===0,'누운 자리를 모르면 더하지 않는다');ok(!!L&&cnt({soles,lying:()=>L},{},{...p,x:p.x+6})===0,'영웅과 떨어진(지난 장소의) 자리는 쓰지 않는다');
  ok(!!L&&cnt({soles,lying:()=>({...L,rods:L.rods.map(r=>r.map(()=>NaN))})})===0&&cnt({soles,lying:()=>({lie:1})})===0,'숫자가 아닌 자리는 쓰지 않고 오류도 없다');ok(!!L&&cnt({soles,lying:()=>L},{hero:'lauren'})===0,'다른 영웅에는 더하지 않는다');ok(!!L&&cnt({soles,lying:()=>L},{q:'?feet82=0'})===0,'주소 ?feet82=0 이면 더하지 않는다');
  ok(!!L&&cnt({soles,lying:()=>L},{player:{visible:false}})===0&&cnt({soles,lying:()=>L},{player:{disabled:true}})===0,'영웅을 그리지 않는 때에는 더하지 않는다');ok(!!L&&cnt({soles:()=>B.soles(),lying:()=>L},{player:{r720Ally:true}})===0,'곁에 배치·소환한 2D 환도를 그릴 때에는 같은 그늘을 한 벌 더 깔지 않는다');
  for(let i=0;i<3;i++)S2.step(1/30,{alive:true,foe:FACE[0]});ok(typeof B.lying==='function'&&B.lying()!==null,'되살아나 일어나는 동안에도 자리를 알려 준다');for(let i=0;i<60;i++)S2.step(1/30,{foe:FACE[0]});ok(typeof B.lying==='function'&&B.lying()===null,'다 일어서면 자리를 거둔다');ok(typeof A.lying==='function'&&(S.step(1/30,{move:[4,0],foe:null}),A.lying()===null),'걷는 동안에는 누운 자리가 없다');}
 console.log('R1588 누운 그늘 검사 '+(n-fail)+' 통과, 실패 '+fail+' / 모두 '+n);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
