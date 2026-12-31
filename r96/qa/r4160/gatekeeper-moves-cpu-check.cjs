// R4165: 뿌리의 문지기 네 공격(chop·sweep·twin·crush)과 자세 무너짐(stagger)을 게임 흐름 그대로 잰다(Node, GPU 없음).
//  사용자 2026-12-31 "다크소울이나 하데스쪽느낌으로 가자 … 모델모션은 극한으로 개선해야해". 박자는 싸움 쪽이 e.attack.r4093={move,windup,active,recovery} 로 준다.
//  ① 예고의 앞 1/3 안에 넷의 윤곽이 서로 다르다 ② 예고 끝 .12초는 멈춰 힘을 모은다 ③ 그 뒤 한 번에 터져 닿기 구간 안에 닿는다 ④ 빈틈 동안 몸이 낮고, 걷기가 끊지 않고, 끝나면 선 자세로
//  ⑤ twin 은 두 번 닿는다 ⑥ 예고 중에 맞으면 흔들리되 닿는 자세는 그대로 ⑦ 길이를 늘이고 줄여도, 30장으로 그려도 같다 ⑧ 값이 없거나 모르는 이름이면 예전 동작 ⑨ 무너짐은 부른 길이만큼
//  node gatekeeper-moves-cpu-check.cjs     PART=0..3 (나눠 돌리기)  TRACE=chop (장면마다 적기)
'use strict';
const {stage}=require('../r1590/stage.cjs');let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},r3=v=>+v.toFixed(3),PART=process.env.PART==null?null:+process.env.PART,part=i=>PART==null||PART===i;
const SPEC={chop:{windup:.65,active:.14,recovery:.75},sweep:{windup:1,active:.18,recovery:1.1},twin:{windup:.8,active:.14,recovery:1.2},crush:{windup:1.5,active:.16,recovery:1.9}},GAP=.55,M=Object.keys(SPEC);
const DIR={옆:[1,-1],왼쪽:[-1,1],앞:[1,1],등:[-1,-1]};// 화면에서 영웅이 선 쪽
async function open(dir){const S=await stage({kid:'rootkeeper',room:{id:'dist00',layer:'STORY',enemies:[]},storage:ON}),e=S.boss({name:'뿌리의 문지기'});S.W.settings={...(S.W.settings||{}),reducedMotion:false};const [a,b]=DIR[dir];S.W.player.x=e.x+a;S.W.player.y=e.y+b;await S.ready(e);S.dir=Math.atan2(b,a);S.run=(m,dt)=>{for(let i=0;i<m;i++)S.draw(dt,e);};S.run(90,1/60);return [S,e];}
const probe=S=>{const L=S.live(),v=new S.T.Vector3();return ()=>{L.scene.updateMatrixWorld(true);const o={};for(const b of ['head','hips','handR','handL','ftR','ftL','chest']){const B=L.A.bones[b];if(B){v.setFromMatrixPosition(B.matrixWorld);o[b]=[v.x,v.y,v.z];}}return {...o,clip:L.A.cur.name,t:L.A.t,set:L.A.set,walk:/walk/.test(L.A.cur.name)};};};
/** 한 번의 공격을 처음부터 끝까지. keep=false 면 엔진이 닿은 뒤 공격 기록을 지운 경우 */
async function play(move,o={}){const sp={...SPEC[move]||SPEC.chop,...o.spec},dt=o.dt||1/60,[S,e]=await open(o.dir||'옆'),get=probe(S),idle=get(),tall=idle.head[1]-Math.min(idle.ftR[1],idle.ftL[1]);
 e.maxHp=e.hp=100000;for(let i=0;i<5;i++){e.hp-=400;e.flash=.2;S.run(2,1/60);e.flash=0;S.run(28,1/60);}S.run(150,1/60);const rest=get(),gap=move==='twin'?GAP:0,end=sp.windup+sp.active+gap+sp.recovery,F=[];
 e.attack={angle:S.dir,elapsed:0,windup:sp.windup,castWindup150:sp.windup,duration:end,...(o.plain?{}:{r4093:{move,...sp}})};let hit=o.hit;
 for(let i=0;i*dt<end+.5;i++){const t=i*dt;if(e.attack){e.attack.elapsed=t;if(t>=end||o.keep===false&&t>sp.windup+sp.active+gap)e.attack=null;}if(o.walk&&t>sp.windup+sp.active)e.moving=true;if(o.tired&&t>sp.windup+sp.active+gap)e.r2360Open=1e9;e.flash=Math.max(0,(e.flash||0)-dt*2);if(hit&&t>=hit){hit=0;e.hp-=900;e.flash=.2;}S.draw(dt,e);F.push({s:t,...get()});}
 return {S,F,rest,tall,sp,end,at:t=>F.reduce((a,b)=>Math.abs(b.s-t)<Math.abs(a.s-t)?b:a),info:S.api.moveR4165?.(move,sp),off:f=>Math.abs(f.t-(S.live().A.clips[f.clip]?.m.hit??-9))};}
const d3=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i])),hands=(a,b)=>Math.max(d3(a.handR,b.handR),d3(a.handL,b.handL));
/** 윤곽의 차이: 엉덩이에서 본 머리와 두 손 */
const shape=(a,b,H)=>Math.max(...['head','handR','handL'].map(k=>d3(a[k].map((x,i)=>x-a.hips[i]),b[k].map((x,i)=>x-b.hips[i]))))/H;
(async()=>{const R={};for(const m of M)R[m]=await play(m);
 if(process.env.TRACE){const r=R[process.env.TRACE];for(const f of r.F.filter((_,i)=>i%3===0))console.log(r3(f.s),f.clip,r3(f.t),'머리',r3(f.head[1]/r.tall),'손',r3(f.handR[1]/r.tall),r3(f.handL[1]/r.tall));}
 if(part(0))for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const a=R[M[i]],b=R[M[j]],x=shape(a.at(a.sp.windup/3),b.at(b.sp.windup/3),a.tall);ok(x>.18,`예고 앞 1/3 에서 ${M[i]} 와 ${M[j]} 의 윤곽이 다름(키의 몫)`,r3(x));}
 /* 앞이나 등을 보일 때도 당긴 자세가 서로 달라야 예고를 읽는다 */for(const [di,dir] of [[2,'앞'],[3,'등']])if(part(di)){const Q={};for(const m of M)Q[m]=await play(m,{dir});for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const a=Q[M[i]],b=Q[M[j]],x=shape(a.at(a.sp.windup*(M[i]==='crush'?.45:.8)),b.at(b.sp.windup*(M[j]==='crush'?.45:.8)),a.tall);ok(x>.16,`${dir}: 당긴 자세에서 ${M[i]} 와 ${M[j]} 가 다름(키의 몫)`,r3(x));}}
 for(const [di,dir] of Object.keys(DIR).entries())if(part(di))for(const m of M){const r=di?await play(m,{dir}):R[m],{sp,tall}=r,nm=`${m} ${dir}`,c1=sp.windup+sp.active/2;
  ok(!!r.info&&Math.abs(r.info.contacts[0]-c1)<1e-6&&Math.abs(r.info.dur-r.end)<1e-6,`${nm}: 닿는 때와 길이를 알려 줌`,r.info&&[r.info.contacts,r.info.dur]);
  const w=r.F.filter(f=>f.s>=sp.windup-.105&&f.s<=sp.windup-.01),hold=Math.max(...w.map(f=>hands(f,w[0])))/tall;ok(hold<.045,`${nm}: 예고 끝에 멈춰 힘을 모음`,r3(hold));
  const a=r.at(sp.windup),b=r.at(c1),go=hands(a,b)/tall/(b.s-a.s),slow=hands(r.at(sp.windup*.5),a)/tall/(sp.windup*.5);ok(go>3.2&&go>slow*4,`${nm}: 한 번에 터짐(초당 키의 몇 배, 모을 때)`,[r3(go),r3(slow)]);
  ok(r.off(b)<.035,`${nm}: 닿는 순간의 자세로 닿음`,[b.clip,r3(b.t)]);
  const s0=r.end-sp.recovery,low=r.F.filter(f=>f.s>s0+sp.recovery*.08&&f.s<s0+sp.recovery*.5),drop=(r.rest.head[1]-low.reduce((q,f)=>q+f.head[1],0)/low.length)/tall;ok(drop>.05,`${nm}: 빈틈의 앞 절반 동안 머리가 낮음(키의 몫)`,r3(drop));
  const z=r.F.at(-1);ok(hands(z,r.rest)/tall<.2&&Math.abs(z.head[1]-r.rest.head[1])/tall<.05,`${nm}: 끝나면 선 자세로`,[r3(hands(z,r.rest)/tall),r3((z.head[1]-r.rest.head[1])/tall)]);
  let jump=0,jt=0;for(let i=1;i<r.F.length;i++){const f=r.F[i],g=r.F[i-1];if(f.s>sp.windup-.02&&f.s<c1+.05||m==='twin'&&Math.abs(f.s-c1-GAP)<.12||f.set!==g.set/* 그림이 바뀌며 겹쳐 넘어가는 장면 */)continue;const q=d3(f.head,g.head)/tall;if(q>jump){jump=q;jt=f.s;}}ok(jump<.06,`${nm}: 머리가 한 장면에 튀지 않음(키의 몫, 때)`,[r3(jump),r3(jt)]);}
 if(part(1)){const r=R.twin,c1=r.sp.windup+r.sp.active/2,c2=c1+GAP,f=r.at(c2),g=r.at(c2-.12);ok(r.info?.contacts.length===2&&Math.abs(r.info.contacts[1]-c2)<1e-6&&r.off(f)<.035&&f.clip!==r.at(c1).clip,'twin: 둘째도 제때 다른 손짓으로 닿음',[f.clip,r3(f.t)]);ok(hands(g,f)/r.tall>.25,'twin: 둘째도 들었다가 친다',r3(hands(g,f)/r.tall));}
 for(const [i,m] of M.entries())if(part(i)){const {sp,end,tall}=R[m],c1=sp.windup+sp.active/2,r=await play(m,{walk:true}),w=r.F.find(f=>f.s>sp.windup&&f.walk);ok(!w||w.s>end-sp.recovery*.2,`${m}: 걸으려 해도 빈틈이 끝나기 전에는 안 걸음`,w&&r3(w.s));
  const q=await play(m,{keep:false}),x=Math.max(...q.F.map((f,i)=>f.s<end?d3(f.head,R[m].F[i].head)/tall:0));ok(x<.02,`${m}: 엔진이 공격 기록을 먼저 지워도 끝까지`,r3(x));
  {const z=await play(m,{keep:false,tired:true}),y=Math.max(...z.F.map((f,i)=>f.s<end-.02?d3(f.head,R[m].F[i].head)/tall:0));ok(y<.02,`${m}: 지친 자세(R2360)가 빈틈을 자르지 않음`,r3(y));}
  const h=await play(m,{hit:sp.windup*.45}),sh=Math.max(...h.F.map((f,i)=>f.s<sp.windup?d3(f.head,R[m].F[i].head)/tall:0)),y=hands(h.at(c1),R[m].at(c1))/tall;ok(sh>.02,`${m}: 예고 중에 맞으면 흔들림`,r3(sh));ok(y<.03,`${m}: 그래도 닿는 자세는 그대로`,r3(y));
  const k3=await play(m,{dt:1/30}),v=hands(k3.at(c1),R[m].at(k3.at(c1).s))/tall;ok(v<.12,`${m}: 30장으로 그려도 닿는 자세가 같음`,r3(v));
  for(const k of [.6,1.6]){const s9=Object.fromEntries(Object.entries(SPEC[m]).map(([a,b])=>[a,b*k])),z=await play(m,{spec:s9}),f=z.at(s9.windup+s9.active/2);ok(z.off(f)<.05&&z.S.finite(),`${m}: 길이 ${k}배에도 제때 닿음`,[f.clip,r3(f.t)]);}}
 if(part(0)){/* 멈칫: 벤 순간 문지기 몸만 .04~.07초 굳는다 */const fr=async(cut,every)=>{const [S,e]=await open('옆'),get=probe(S);e.maxHp=e.hp=100000;for(let i=0;i<6;i++){e.hp-=400;e.flash=.2;S.run(2,1/60);e.flash=0;S.run(28,1/60);}S.run(170,1/60);let n=0,p=get().t,run=0,most=0;for(let i=0;i<60;i++){e.flash=Math.max(0,(e.flash||0)-1/30);if(cut&&(every?i%every===3:i===3)){e.hp-=cut;e.flash=.2;}S.draw(1/60,e);const t=get().t;if(Math.abs(t-p)<1e-5){n++;most=Math.max(most,++run);}else run=0;p=t;}return [r3(n/60),r3(most/60)];};
  const a=await fr(400),b=await fr(900),c=await fr(40,12),z=await fr(0),m=await fr(400,5);ok(a[0]>=.03&&a[0]<=.067,'가볍게 베이면 몸이 잠깐 굳음(초)',a);ok(b[0]>=a[0]&&b[0]<=.1,'세게 베이면 조금 더',b);ok(c[0]===0&&z[0]===0,'타는 피해와 안 맞을 때는 안 굳음',[c,z]);ok(m[0]<.34&&m[1]<.1,'잇달아 맞아도 굳어 버리지 않음',m);}
 for(const [i,m] of M.entries())if(part(i)){const {sp,end,tall}=R[m],h=await play(m,{hit:end-sp.recovery*.8}),q=h.F.filter((f,i)=>i&&f.s>end-sp.recovery*.8&&f.s<end-.05&&Math.abs(f.t-h.F[i-1].t)<1e-6).length/60/* 자세가 멈춰 있던 시간 */,z=h.at(end-.02);ok(q>.03&&q<.1,`${m}: 빈틈에 베이면 그 자리에서 굳었다 이어짐`,r3(q));ok(Math.abs(z.t-R[m].at(end-.02).t)<.02&&h.F.every((f,i)=>!i||f.clip!==h.F[i-1].clip||f.s>end-.02||f.t>=h.F[i-1].t-1e-6),`${m}: 굳어도 빈틈이 끝나는 때는 그대로, 되감기지 않음`,r3(z.t-R[m].at(end-.02).t));}
 if(part(2)){const a=await play('chop',{plain:true}),b=await play('없는이름');ok(/atk[12]/.test(a.at(.6).clip)&&a.F.every((f,i)=>f.clip===b.F[i].clip&&Math.abs(f.t-b.F[i].t)<1e-6),'값이 없거나 모르는 이름이면 예전 동작 그대로',a.at(.6).clip);}
 if(part(3)){const [S,e]=await open('옆'),get=probe(S),r0=get(),H=r0.head[1]-Math.min(r0.ftR[1],r0.ftL[1]),i=S.api.act(e,'stagger',{hold:1.2}),F=[];for(let k=0;k<96;k++){S.draw(1/60,e);F.push(get());}const lo=Math.min(...F.slice(12,54).map(f=>f.head[1])),back=Math.max(...F.slice(2,14).map(f=>d3(f.head,r0.head)));
  ok(i&&Math.abs(i.dur-1.2)<1e-6,'stagger: 1.2초',i&&i.dur);ok(back/H>.08,'stagger: 맞는 순간 크게 젖혀짐',r3(back/H));ok((r0.head[1]-lo)/H>.16,'stagger: 무릎이 꺾이며 낮아짐',r3((r0.head[1]-lo)/H));ok(Math.abs(F[80].head[1]-r0.head[1])/H<.06,'stagger: 끝나면 다시 섬',r3((F[80].head[1]-r0.head[1])/H));}
 console.log(`\nR4165 문지기 동작: ${n-fail}/${n}${fail?' 실패 '+fail:' 모두 통과'}`);process.exit(fail?1:0);})().catch(e=>{console.log(String(e?.stack||e));process.exit(1);});
