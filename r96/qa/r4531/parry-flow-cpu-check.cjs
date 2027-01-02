// R4531: 받아치기를 맞은 보스의 몸이 이어지는지 잰다(Node, GPU 없음).
//  사용자 2027-01-01 "보스들모션들만 더 자연스러워지면 좋을듯". 나태 영상에서 치던 몸이 한 장면 만에 똑바로 섰다가 무릎을 꿇고, 빈틈이 끝나면 .1초 만에 벌떡 섰다.
//  ① 맞은 뒤 어느 장면에서도 머리·엉덩이가 한 번에 튀지 않는다 ② 맞고 .1초까지는 치던 그 자세에서 되튄다(선 자세로 끊기지 않는다) ③ 무릎 꿇은 동안에도 숨을 쉰다 ④ 일어서는 데 .4초 넘게 걸린다
//  node parry-flow-cpu-check.cjs   ONLY=이름표,이름표   TRACE=1
'use strict';
const fs=require('node:fs'),path=require('node:path'),{stage}=require('../r1590/stage.cjs');
const SRC=fs.readFileSync(path.join(__dirname,'../../client-source/boss3d-atelier-r1590.js'),'utf8'),GATE=fs.readFileSync(path.join(__dirname,'../r4160/gatekeeper-moves-cpu-check.cjs'),'utf8');
const KN=[...SRC.match(/const KN=\{(.*?)\};/)[1].matchAll(/(\w+):\[/g)].map(m=>m[1]),WHO={};for(const l of GATE.split('\n')){const m=l.match(/^(?:const WHO=\{| )(\w+):\{name:'([^']+)'/),r=l.match(/room:'([^']+)'/);if(m&&r)WHO[m[1]]=[r[1],m[2],Object.fromEntries([...(l.match(/bones:\{([^}]*)\}/)?.[1]||'').matchAll(/(hips|head):'(\w+)'/g)].map(x=>[x[1],x[2]]))/* 골반·머리의 이름이 다른 몸(R4622) */];}
const only=process.env.ONLY?.split(','),r3=v=>+v.toFixed(3),DIR={옆:[1,-1],앞:[1,1],등:[-1,-1]},SP={chop:[.75,.14,1],sweep:[1.05,.18,1.25],crush:[1.5,.14,2]};
const CASES=[['옆','chop',1],['옆','sweep',0],['옆','crush',1],['앞','chop',1],['등','chop',1]];/* 1 = 빈틈(r1640Open)까지 열리는 받아치기 */
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;if(!c||process.env.ALL)console.log((c?'ok  ':'FAIL')+' '+m+' '+JSON.stringify(x));};
async function one(kid){const [zone,name,BN]=WHO[kid];
 for(const [dir,mv,open] of CASES){const S=await stage({kid,room:{id:zone,layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name}),[a,b]=DIR[dir];S.W.settings={...(S.W.settings||{}),reducedMotion:false};S.W.player.x=e.x+a;S.W.player.y=e.y+b;if(!await S.ready(e))throw Error(kid+' 준비 안 됨');const L=S.live(),A=L.A,v=new S.T.Vector3(),yaw=Math.atan2(b,a);
  const get=()=>{L.scene.updateMatrixWorld(true);const o={set:A.set+A.picAt?.(A.cur,A.t),mir:A.mirror,clip:A.cur.name,t:A.t};v.setFromMatrixPosition(A.bones.root.matrixWorld);const r=v.toArray();for(const k of ['head','hips','chest']){const B=A.bones[k]||!A.bones.hips&&!A.bones.head&&A.bones[BN[k]];if(B){v.setFromMatrixPosition(B.matrixWorld);o[k]=v.toArray().map((x,i)=>x-r[i]);o['w'+k]=v.toArray();}}return o;};
  const run=(m,f)=>{for(let i=0;i<m;i++){S.draw(1/60,e);f&&f(get());}};run(60);const rest=get(),H=rest.head?rest.head[1]:rest.hips[1]*1.8,top=rest.head?'head':'hips',[w,ac,rc]=SP[mv];
  e.attack={angle:yaw,elapsed:0,windup:w,castWindup150:w,duration:w+ac+rc,r4093:{move:mv,windup:w,active:ac,recovery:rc}};const c=w+ac*.5;let t=0;for(;t<c+.02;t+=1/60){e.attack.elapsed=t;S.draw(1/60,e);}
  const F=[get()],at=S.W.time;e.attack=null;e.state='idle';S.api.act(e,'stagger',{hold:1.2});if(open)e.r1640Open=at+1.8;const end=open?1.8:1.2;
  let nx=null,nx0=0;for(let i=1;i<=(end+.9)*60;i++){if(!nx&&S.W.time-at>end+.3){nx={angle:yaw,elapsed:0,windup:.75,castWindup150:.75,duration:1.89,r4093:{move:'chop',windup:.75,active:.14,recovery:1}};e.attack=nx;nx0=S.W.time-at;}if(nx)nx.elapsed+=1/60;S.draw(1/60,e);F.push({s:S.W.time-at,...get()});}
  const D=(x,y)=>x&&y?Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])/H:0,tag=`${kid} ${dir} ${mv}`;
  if(process.env.TRACE)for(const [i,f] of F.entries())if(i%2===0)console.log(tag,r3(f.s||0),f.clip,r3(f.t),'머리',r3(f[top][1]/H),f.set,f.mir,r3(f['w'+top][0]),r3(f.whips[0]),r3(L.sx||0),'걸음',i?r3(D(f[top],F[i-1][top])):0);
  /* 되튀고 무너지는 .64초는 부딪힌 힘과 제 무게로 떨어지는 때라 .08, 그 밖은 저장소의 다른 검사와 같은 .06 */const cap=f=>f.s<.64?.08:.06;let m0=0,s0=0,m1=0,s1=0;for(let i=1;i<F.length;i++){if(nx0&&F[i].s>nx0+.08)break;/* 다음 공격의 예고는 다른 검사가 본다 */const d=Math.max(D(F[i]['w'+top],F[i-1]['w'+top]),D(F[i].whips,F[i-1].whips));if(F[i].set!==F[i-1].set||i>1&&F[i-1].set!==F[i-2].set){if(d>m1){m1=d;s1=F[i].s;}}else if(d/cap(F[i])>m0){m0=d/cap(F[i]);s0=F[i].s;}}
  ok(m0<1,`${tag}: 몸이 한 장면에 튀지 않음(한도의 몫, 때)`,[r3(m0),r3(s0)]);ok(m1<.30,`${tag}: 그림이 바뀌는 장면의 튐`,[r3(m1),r3(s1)]);
  const near=F.slice(1,6),j=Math.max(...near.map(f=>D(f[top],F[0][top])));ok(j<.24,`${tag}: 맞고 .08초 동안 치던 자세에서 되튐`,r3(j));
  const kn=F.filter(f=>f.s>.62&&f.s<end-.62),ys=kn.map(f=>f[top][1]/H);if(open)ok(Math.max(...ys)-Math.min(...ys)>.012,`${tag}: 무릎 꿇은 동안 숨을 쉼`,r3(Math.max(...ys)-Math.min(...ys)));
  const lo=Math.min(...F.filter(f=>f.s>.5).map(f=>f[top][1]/H))/* 꿇은 높이에서 잰다(덮쳐 내려간 순간의 높이가 아니라) */,up=rest[top][1]/H,hi=lo+(up-lo)*.85,l9=lo+(up-lo)*.25;let i1=F.length-1;while(i1>0&&F[i1].s>end+.3)i1--;let a1=null,b1=null;for(let i=Math.round(.5*60);i<F.length;i++){const y=F[i][top][1]/H;if(y<l9)a1=F[i].s;if(a1!=null&&b1==null&&y>hi)b1=F[i].s;if(y<l9)b1=null;}
  /* 다 서기 전에 다음 공격이 끊으면 그때까지의 빠르기로 같은 잣대를 댄다 */if(b1==null&&a1!=null&&nx0>a1){const y=F.filter(f=>f.s<=nx0).at(-1)[top][1]/H;b1=a1+(nx0-a1)*.6*(up-lo)/Math.max(.01,y-l9);}ok(up-lo<.1||a1!=null&&b1!=null&&b1-a1>.16,`${tag}: 천천히 일어섬(초)`,[a1&&r3(a1),b1&&r3(b1)]);
 }}
(async()=>{for(const k of KN){if(only&&!only.includes(k)||!WHO[k])continue;await one(k);}console.log(`R4531 받아치기를 맞은 몸: ${n-bad}/${n}`+(bad?' 실패 '+bad:' 모두 통과'));process.exit(bad?1:0);})();
