// R4160: 맞았을 때 보스의 몸이 반응하는지 게임 흐름 그대로 잰다(Node, GPU 없음).
//  대표 장면 심사(12-31)에서 "치명타를 맞는 장면에서도 몸이 거의 그대로"가 가장 낮은 점수(40)였다. 사용자 같은 날 "응 1,3,4 70이상목표로 진행".
//  같은 상황을 맞은 판과 안 맞은 판으로 두 번 돌려, 머리와 가슴의 자리 차이(보스 키에 대한 몫)를 잰다.
//  ① 서 있을 때·걸을 때 보통 한 대에도 머리가 눈에 띄게 젖혀진다 ② 센 한 대(평소의 두 배 피해)는 더 크게 ③ 공격을 준비하는 중에도 흔들리지만 치는 때와 치는 손의 자리는 그대로
//  ④ .9초 안에 제자세로 ⑤ 잇달아 맞아도 몸이 접히지 않음 ⑥ 불에 타는 작은 피해가 이어질 때는 거의 안 흔들림 ⑦ 발은 제자리 ⑧ 쓰러지는 중에는 얹지 않음
//  node reel-cpu-check.cjs      ONLY=이름표
'use strict';
const {stage}=require('../r1590/stage.cjs');let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,r3=v=>+v.toFixed(3);
const WHO={'rootkeeper': ['뿌리의 문지기', 'dist00'],'balrog': ['발록 · 지옥의 문지기', 'dist06'],'lucifer': ['루시퍼 · 가면 벗은 초천사', 'ep1a11'],'violetangel': ['보라검천사', 'dist01'],'swamplord': ['늪의 뿔악마 군주', 'dist02'],'bloodhunter': ['핏빛 수호로 추격자', 'dist03'],'stabilizer': ['백의 안정화 감독', 'ep1a08'],'rian': ['이단의목사 한리안', 'cult03']};
async function open(k){const [name,zone]=WHO[k],S=await stage({kid:k,room:{id:zone,layer:'STORY',enemies:[]},storage:ON}),e=S.boss({name});S.W.settings={...(S.W.settings||{}),reducedMotion:false};S.W.player.x=e.x+1;S.W.player.y=e.y-1;await S.ready(e);S.run=(m,f)=>{for(let i=0;i<m;i++){f&&f(i);S.draw(dt,e);}};S.run(60);return [S,e,S.live()];}
const PK={};
/** 한 판: 상황 st 에서 hit(i) 가 돌려준 만큼 체력이 깎인다. 매 장면 뼈 자리(보스 자리 기준, 키로 나눔) */
async function play(k,st,hit,m=70){const [S,e,L]=await open(k),v=new S.T.Vector3(),H=()=>{L.scene.updateMatrixWorld(true);return 1;},spot=b=>{const B=L.A.bones[b];if(!B)return null;v.setFromMatrixPosition(B.matrixWorld);return [v.x,v.y,v.z];};
 e.maxHp=e.hp=100000;S.run(30);/* 평소 피해를 알려 준다 */for(let i=0;i<6;i++){e.hp-=400;e.flash=.2;S.run(2);e.flash=0;S.run(28);}S.run(170);if(st!=='stand2')L.cool=99;/* 온몸 휘청(예전부터 있던 것)은 빼고 잰다 */
 if(st==='walk'){let i=0;const o=e.x;S.run(50,()=>{e.moving=true;e.x+=1.1*dt;S.W.player.x=e.x+1;});}
 if(st==='windup')e.attack={angle:-Math.PI/4,elapsed:0,windup:.8,duration:1.9,castWindup150:.8};
 const o=[];let tall=0;S.run(m,i=>{if(st==='walk'){e.moving=true;e.x+=1.1*dt;S.W.player.x=e.x+1;}if(i&&e.attack)e.attack.elapsed+=dt;const d=hit?hit(i):0;if(d>0){e.hp-=d;e.flash=.2;}else e.flash=Math.max(0,(e.flash||0)-dt*2);
  if(i){H();o.push({chest:spot('neck')||spot('head'),head:spot('head')||spot('chest'),handR:spot('handR'),handL:spot('handL'),ftR:spot('ftR'),ftL:spot('ftL'),t:L.A.t,clip:L.A.cur.name});}});
 PK[k]=r3(L.A.reelPeak||0);const w=o[0];tall=(w.head[1]-(w.ftR?Math.min(w.ftR[1],w.ftL[1]):0))||1;return {o,tall,L,S,e};}
const gap=(a,b,k,i)=>a.o[i][k]&&b.o[i][k]?Math.hypot(...a.o[i][k].map((q,j)=>q-b.o[i][k][j]))/a.tall:0;
const most=(a,b,k,i0=0,i1=a.o.length)=>{let m=0;for(let i=i0;i<i1;i++)m=Math.max(m,gap(a,b,k,i));return m;};
(async()=>{const T=S=>S;const first=await stage({kid:'rootkeeper',room:{id:'dist00',layer:'STORY',enemies:[]},storage:ON}),has=first.api.kinds;
 for(const k of (process.env.ONLY?process.env.ONLY.split(','):Object.keys(WHO))){if(!has[k]){ok(false,k+' 표에 없음');continue;}const name=WHO[k][0];
  const at=(i0,d)=>i=>i===i0?d:0;
  for(const st of ['stand','walk']){const c=await play(k,st,null),a=await play(k,st,at(4,400)),b=await play(k,st,at(4,900)),q=most(a,c,'head'),p=most(b,c,'head');
   const qc=most(a,c,'chest'),pc=most(b,c,'chest');ok(qc>.008&&pc>.02&&pc>qc*1.3,`${name} ${st==='stand'?'서 있을 때':'걸을 때'} 머리만이 아니라 몸통도 밀림(보통, 센)`,[r3(qc),r3(pc)]);ok(q>.022,`${name} ${st==='stand'?'서 있을 때':'걸을 때'} 보통 한 대에 머리가 젖혀짐(키의 몫)`,r3(q));ok(p>.05&&p>q*1.4,`${name} ${st==='stand'?'서 있을 때':'걸을 때'} 센 한 대에는 더 크게`,r3(p));ok(p<.26,`${name} 넘치지 않음`,r3(p));
   if(st==='stand'){let m=0;for(let i=0;i<b.o.length;i++)if(gap(b,c,'chest',i)>=pc*.85)m++;ok(m*dt>=.13&&m*dt<.3,`${name} 센 한 대의 가장 젖혀진 자세를 붙듦(초)`,r3(m*dt));ok(pc>.034,`${name} 서 있을 때 센 한 대에 몸통이 크게 젖혀짐`,r3(pc));}
   ok(gap(b,c,'head',b.o.length-1)<.012,`${name} 1초 뒤에는 제자세`,r3(gap(b,c,'head',b.o.length-1)));if(st==='stand')ok(Math.max(most(b,c,'ftR'),most(b,c,'ftL'))<.03,`${name} 발은 제자리`,r3(Math.max(most(b,c,'ftR'),most(b,c,'ftL'))));}
  {const c=await play(k,'windup',null),a=await play(k,'windup',at(14,900)),i=a.o.findIndex((x,j)=>j>=47),lag=Math.max(...a.o.map((x,j)=>Math.abs(x.t-c.o[j].t)));ok(most(a,c,'head',0,40)>.02,`${name} 공격을 준비하는 중에도 흔들림`,r3(most(a,c,'head',0,40)));ok(lag<1e-6,`${name} 치는 때는 그대로(초)`,lag);
   ok(Math.max(gap(a,c,'handR',i),gap(a,c,'handL',i))<.03,`${name} 닿는 순간 손의 자리도 그대로`,r3(Math.max(gap(a,c,'handR',i),gap(a,c,'handL',i))));}
  {const c=await play(k,'stand',null,120),a=await play(k,'stand',i=>i%7===3&&i<100?700:0,120);ok(most(a,c,'head')<.26&&a.S.finite(),`${name} 잇달아 맞아도 접히지 않음`,r3(most(a,c,'head')));}
  {const c=await play(k,'stand',null,90),a=await play(k,'stand',i=>i%12===3?40:0,90);ok(most(a,c,'head')<.03,`${name} 타는 피해에는 거의 안 흔들림`,r3(most(a,c,'head')));}
 }
 if(process.env.PROBE)console.log('각',PK);console.log(`\nR4160 맞은 몸: ${n-fail}/${n}${fail?' 실패 '+fail:' 모두 통과'}`);process.exit(fail?1:0);})().catch(e=>{console.log(String(e?.stack||e));process.exit(1);});
