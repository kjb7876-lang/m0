// R1591 새 3D 보스 덧씌우기에 더한 보스들(발록 …) 검사(Node, GPU 없음). 무대는 r1590 것을 그대로 쓴다.
//  사용자 2026-12-23 "타락천사 새 3d퀄리티 좋네 저런식으로하면됨" → 같은 방식의 다음 보스. 기본으로 켤지는 보스마다 사용자가 정한다(정하기 전에는 설정에서 3D 를 고른 사람에게만).
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{stage,ROOT,RT,SRC}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const KEY='storyworld.r1396.mob3d',dt=1/60,BODY='body:b1',OVER='r448:over:body:b1',has=(l,k)=>l.includes(k),ON={[KEY]:'on'},OFF={[KEY]:'off'};
/** 보스 표: zones 나오는 지역, def 정한 적이 없을 때 3D 인가(사용자 결정), feet 디딤발이 있는 몸, hold 쓰러진 뒤 남아 있는 시간, hover 늘 떠 있는 높이(m), dark 단계가 넘어가면 검게 물드는 몸 */
const B={
 balrog:{name:'발록 · 지옥의 문지기',zones:['dist06','ep1a09b'],glb:'assets/r1590/dist06-boss-balrog.glb',sha:'d4dfdede1788eef4b4ead56f865d140bd044e4be84ece9813b4f69002126437e',max:1.2e6,art:'assets/r1454/balrog/walk_down4.webp',old:['r1338','balrog'],def:false,feet:true,melee:['atk1','atk2'],hold:4.4},
 lucifer:{name:'루시퍼 · 가면 벗은 초천사',zones:['ep1a11'],glb:'assets/r1590/ep1a11-boss-lucifer.glb',sha:'446bc2361f58eab33d1a130e9a8d76f750cd26ef028545dd830a6382360d779a',max:1.1e6,art:'assets/r1395/003-lucifer-unmasked-first-angel/walk_down4.webp',old:['r1382','lucifer'],def:false,feet:false,melee:['atk1','atk2'],hold:3.7,hover:.22,dark:true}
};
const room=z=>({id:z,layer:'STORY',enemies:[]});
(async()=>{
 const src=fs.readFileSync(SRC,'utf8'),man=['runtime-inputs.json','runtime-manifest.json'].map(j=>fs.readFileSync(path.join(ROOT,'r96',j),'utf8')),ver=fs.readFileSync(path.join(ROOT,'scripts/verify-r96-public.py'),'utf8');
 ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('qa/r1591/r1591-cpu-check.cjs'),'배포 검사 목록');ok(ver.includes("assets/r1590/"),'공개 확인 목록에 모델 자리');
 for(const [kid,k] of Object.entries(B)){const t=m=>k.name.split(' ')[0]+': '+m,open=async(o={},b={})=>{const S=await stage({kid,room:room(o.zone||k.zones[0]),storage:ON,...o}),e=S.boss({name:k.name,...b});const d=S.draw;S.draw=(q,x,y={})=>d(q,x,{path:k.art,...y});return {S,e,vis:()=>!!S.card()?.visible};};
  // ① 파일
  const f=path.join(RT,k.glb),b=fs.existsSync(f)?fs.readFileSync(f):Buffer.alloc(0);ok(crypto.createHash('sha256').update(b).digest('hex')===k.sha&&b.length>1e5&&b.length<k.max,t('심사받은 모델 그대로, 크기 한도 안'),b.length);ok(man.every(m=>m.includes(k.glb)),t('내려받기 목록 두 곳에 모델'));
  ok(src.includes(k.glb)&&src.includes("name:'"+k.name+"'"),t('보스 표에 있음'));if(!src.includes(k.glb))continue;
  // ② 켜짐 규칙
  for(const z of k.zones){const {S,e,vis}=await open({zone:z});ok(await S.ready(e)&&!has(S.draw(dt,e),BODY)&&!has(S.draw(dt,e),OVER)&&vis(),t(z+' 에서 3D 를 고르면 새 3D')); }
  {const {S,e,vis}=await open({storage:{}});for(let i=0;i<40;i++){S.draw(dt,e);await new Promise(r=>setImmediate(r));}const l=S.draw(dt,e);ok(k.def?!has(l,BODY)&&vis():has(l,BODY)&&has(l,OVER)&&!vis()&&S.log.fetch===0,t(k.def?'정한 적이 없으면 3D(사용자 결정)':'정한 적이 없으면 지금처럼 2D, 모델도 받지 않음'),{fetch:S.log.fetch});}
  {const reg=[];await stage({kid,room:room(k.zones[0]),master:W=>{W.__STORYWORLD_MOB3D_MASTER_R1396__={explicit:()=>false,on:()=>false,want3d:()=>true,prefer3d:p=>{reg.push(p);return true;}};}});const q=reg.filter(p=>p.name===k.name).map(p=>p.zone);ok(k.def?k.zones.every(z=>q.includes(z)):q.length===0,t(k.def?'나오는 지역마다 기본 3D 로 등록':'기본 3D 로 등록하지 않음(단추가 처음에 2D 로 보임)'),q);}
  const flatIn=async(m,o)=>{const {S,e,vis}=await open(o);for(let i=0;i<30;i++){S.draw(dt,e);await new Promise(r=>setImmediate(r));}ok(has(S.draw(dt,e),BODY)&&!vis()&&S.log.fetch===0,t(m));};
  await flatIn('2D 를 고르면 2D',{storage:OFF});await flatIn('다른 지역에서는 2D',{zone:'last302'});await flatIn('사몽에서는 2D',{room:{...room(k.zones[0]),samongR103:{}}});await flatIn('자동 검사 브라우저는 저장값이 없으면 예전 그대로',{storage:{},webdriver:true});
  {const {S,e,vis}=await open();await S.ready(e);S.draw(dt,e);S.master.set(false);ok(has(S.draw(dt,e),BODY)&&!vis(),t('끄면 바로 다음 장면부터 2D'));S.master.set(true);ok(!has(S.draw(dt,e),BODY)&&vis(),t('켜면 바로 3D'));
   const U=S.W.__STORYWORLD_MOB_DIM_R1385__;ok(U.use(...k.old,true)===false,t('예전 3D 와 두 겹이 되지 않음'));ok(S.finite()&&S.api.inspect().stats.errors===0,t('뼈 자리 정상, 오류 0'),S.api.inspect().lastError);}
  // ③ 엔진이 때리는 순간 = 닿는 순간
  {const {S,e}=await open();await S.ready(e);const C=S.live().A.clips,w=S.api.warp;let bad=[];for(const c of [...k.melee,'cast'])for(const v of S.live().card?['S','F','B']:[''])for(const W of [.3,.6,.92,1.4,2.2]){const m=C[c+v].m;let last=-1,mono=true;for(let q=0;q<=W+.5;q+=.01){const y=w(m,q,W);if(!(y>=last-1e-9))mono=false;last=y;}if(!mono||Math.abs(w(m,W,W)-m.hit)>.012)bad.push(c+v+W);}ok(!bad.length,t('준비 시간이 0.3~2.2초로 달라도 맞는 순간이 같음'),bad);
   const swing=W=>{const a={elapsed:0,angle:Math.PI/4,shape154:{windup:W}};e.attack=a;const seen=new Set();let hit=null,m=null;for(let i=0;i<Math.round((W+.4)/dt);i++){a.elapsed+=dt;S.draw(dt,e);seen.add(S.live().pose);if(hit===null&&a.elapsed>=W){hit=S.live().A.t;m=S.live().A.cur.m;}}e.attack=null;for(let i=0;i<170;i++)S.draw(dt,e);return {seen,d:Math.abs(hit-m.hit)};};const p=swing(.7),q=swing(.7);
   ok(p.seen.has(k.melee[0])&&q.seen.has(k.melee[1]),t('두 가지 공격을 번갈아 씀'),[[...p.seen],[...q.seen]]);ok(p.d<.05&&q.d<.05,t('엔진이 때리는 순간 동작도 닿는 순간'),[p.d,q.d].map(x=>+x.toFixed(3)));ok(S.live().pose==='idle',t('공격이 끝나면 선 자세'));
   e.r61Action={start:S.W.time,releaseAt:S.W.time+.9,endAt:S.W.time+1.6,angle:0};let cast=false;for(let i=0;i<60;i++){S.draw(dt,e);cast=cast||S.live().pose==='cast';}ok(cast,t('기술을 쓸 때는 시전 동작'));e.r61Action=null;for(let i=0;i<200;i++)S.draw(dt,e);}
  // ④ 걷기
  if(k.feet){const {S,e}=await open();await S.ready(e);const v=1.5,F=[];e.moving=true;e.state='chase';S.W.player.x=60;S.W.player.y=60;for(let i=0;i<260;i++){const s=v*dt/Math.SQRT2;e.x+=s;e.y+=s;e.moveDX=s;e.moveDY=s;S.draw(dt,e);if(i>90)F.push(['L','R'].map(q=>S.bone('foot'+q)));}
   ok(S.live().pose==='walk',t('움직이면 걷기'));const sl=[];for(let q=0;q<2;q++){const lo=Math.min(...F.map(f=>f[q].y));for(let i=1;i<F.length;i++)if(F[i][q].y<lo+.03*S.live().scale)sl.push(Math.hypot(F[i][q].x-F[i-1][q].x,F[i][q].z-F[i-1][q].z)/dt);}const mean=sl.reduce((a,b)=>a+b,0)/sl.length;ok(mean<v*.35,t('디딘 발의 평균 미끄러짐이 걷는 속도의 35% 아래'),+(mean/v).toFixed(3));}
  // ⑤ 피격, 빈틈(R1640), 죽음
  {const {S,e,vis}=await open();await S.ready(e);for(let i=0;i<30;i++)S.draw(dt,e);e.hp=900;e.flash=.14;S.draw(dt,e);e.flash=0;ok(S.live().pose==='hit',t('센 한 방에 휘청'));for(let i=0;i<150;i++)S.draw(dt,e);ok(S.live().pose==='idle',t('휘청인 뒤 선 자세'));
   e.r1640Open=S.W.time+1.6;const P=[],T9=[];for(let i=0;i<92;i++){S.draw(dt,e);P.push(S.live().pose);T9.push(S.live().A.t);}ok(P.every(p=>p==='hit'),t('기믹을 풀어 빈틈이 난 동안 내내 비틀거림'),[...new Set(P)]);const D=S.live().A.clips[S.live().card?'hitS':'hit'].dur;ok(Math.max(...T9)<D*.55&&Math.max(...T9.slice(40))-Math.min(...T9.slice(40))>.005,t('비틀거리는 자세가 얼어붙지도, 일찍 일어서지도 않음'),+Math.max(...T9).toFixed(3));for(let i=0;i<120;i++)S.draw(dt,e);ok(S.live().pose==='idle',t('빈틈이 끝나면 일어섬'),S.live().pose);
   e.r1640Open=NaN;S.draw(dt,e);e.r1640Open=S.W.time-3;for(let i=0;i<5;i++)S.draw(dt,e);ok(S.live().pose==='idle',t('지난 빈틈이나 깨진 값에는 반응하지 않음'));
   e.r1640Open=S.W.time+3;for(let i=0;i<20;i++)S.draw(dt,e);const a={elapsed:0,angle:0,shape154:{windup:.7}};e.attack=a;for(let i=0;i<20;i++){a.elapsed+=dt;S.draw(dt,e);}ok(k.melee.includes(S.live().pose),t('빈틈 중에도 엔진이 공격을 시작하면 공격 동작'),S.live().pose);e.attack=null;e.r1640Open=0;for(let i=0;i<200;i++)S.draw(dt,e);
   S.draw(5,e);S.draw(0,e);e.x=NaN;S.draw(dt,e);e.x=0;S.draw(dt,e);ok(S.finite(),t('멈췄다 돌아오거나 자리 값이 깨져도 뼈가 정상'));
   e.hp=0;e.deadAt=S.W.time;S.draw(dt,e);ok(S.live().pose==='death'&&vis(),t('죽으면 쓰러지는 동작'));for(let i=0;i<Math.round((k.hold-.4)/dt);i++)S.draw(dt,e);ok(S.live().pose==='death'&&vis(),t('다 사라질 때까지 쓰러진 모습'));for(let i=0;i<50;i++)S.draw(dt,e);ok(!vis()&&!has(S.draw(dt,e),BODY),t('사라진 뒤 2D 시체가 다시 나오지 않음'));}
  // ⑥ 색만 바꾼 두 번째 등장(결전의 날)과 거르개
  {const {S,e}=await open();await S.ready(e);const u=()=>S.card().material.uniforms;S.draw(dt,e);ok(u().uHue.value.x===1&&u().uHue.value.y===0,t('색조를 돌리지 않으면 그대로'));S.draw(dt,e,{filter:'hue-rotate(-45deg) saturate(1.35) brightness(1.08)'});ok(Math.abs(u().uHue.value.x-Math.SQRT1_2)<1e-6&&Math.abs(u().uHue.value.y+Math.SQRT1_2)<1e-6&&Math.abs(u().uF.value.x-1.08)<1e-6,t('엔진이 색조를 돌리면 새 3D 도 같은 색으로'),[u().uHue.value.x,u().uHue.value.y]);S.draw(dt,e,{filter:'hue-rotate(abc)'});ok(u().uHue.value.x===1,t('깨진 거르개는 무시'));}
  // ⑧ 카드 인형(원화 여러 장을 한 뼈대에 단 몸): 보기 고르기, 좌우, 그림 묶음, 뜬 높이, 검게 물들기
  {const {S,e}=await open();await S.ready(e);for(let i=0;i<5;i++)S.draw(dt,e);const L=()=>S.live();if(L().card){const C=L().A.clips,V3=['S','F','B'],all=['idle','walk',...k.melee,'cast','hit','death'].flatMap(c=>V3.map(v=>c+v)),sig=c=>C[c].tr.map(q=>q.n+(q.q?' 돌기':' 자리')).sort().join();
    ok(all.every(c=>C[c]),t('일곱 동작이 앞·옆·뒤 모두에 있음'),all.filter(c=>!C[c]));ok(all.every(c=>sig(c)===sig('idleS')),t('모든 동작이 같은 뼈를 모두 정함(공격이 끊겨도 날개가 어긋난 채 남지 않음)'),all.filter(c=>sig(c)!==sig('idleS')));
    // 화면에서 가는 쪽(도): 0 = 보는 사람 쪽, 90 = 오른쪽, 180 = 멀어지는 쪽
    const walk=(deg,n=100)=>{const a=(45-deg)*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a),s=1.2*dt;e.moving=true;e.state='chase';let sw=0,was=L().A.cur.name;for(let i=0;i<n;i++){e.x+=dx*s;e.y+=dy*s;e.moveDX=dx*s;e.moveDY=dy*s;S.W.player.x=e.x+dx*30;S.W.player.y=e.y+dy*30;S.draw(dt,e);if(L().A.cur.name!==was){sw++;was=L().A.cur.name;}}return [was,L().A.mirror,sw];};
    const w=Object.fromEntries([90,-90,0,180,45,-45,135].map(d=>[d,walk(d)]));ok(w[90][0]==='walkS'&&w[90][1]===1&&w[-90][0]==='walkS'&&w[-90][1]===-1&&L().mat.userData.u9.uMir9.value===L().A.mirror,t('오른쪽·왼쪽으로 가면 옆 그림을 그쪽으로'),w);ok(w[0][0]==='walkF'&&w[180][0]==='walkB'&&w[45][0]==='walkS'&&w[-45][1]===-1&&w[135][0]==='walkB',t('다가오면 앞 그림, 멀어지면 뒤 그림'));
    walk(90);let sw=0;for(let i=0;i<12;i++)sw+=walk(i%2?13:19,10)[2];ok(sw<=2,t('방향이 경계에서 떨려도 그림이 깜빡이지 않음'),sw);walk(90);e.moving=false;e.state='idle';e.moveDX=e.moveDY=0;for(let i=0;i<120;i++)S.draw(dt,e);
    const vis=()=>[...L().A.vis].map((v,i)=>v>.5?i:-1).filter(i=>i>=0).join(),std=vis(),a={elapsed:0,angle:-Math.PI/4,shape154:{windup:.7}},seen=new Set();e.attack=a;for(let i=0;i<70;i++){a.elapsed+=dt;S.draw(dt,e);seen.add(vis());}e.attack=null;for(let i=0;i<200;i++)S.draw(dt,e);ok(seen.size>1&&vis()===std,t('공격하는 순간 공격 원화로 바뀌었다가 제 그림으로 돌아옴'),[...seen]);
    ok(Math.abs(L().hv-k.hover*L().scale)<1e-6&&L().scale>.2,t('늘 바닥에서 떠 있음'),+(L().hv/L().scale).toFixed(3));
    if(k.dark){const dk=()=>L().mat.userData.u9.uDark9.value,run=n=>{for(let i=0;i<n;i++)S.draw(dt,e);return dk();};ok(run(5)===0,t('첫 단계에서는 제 색'));e.phase=1;const mid=run(12),full=run(40);ok(mid>.1&&mid<.9&&full===1,t('단계가 넘어가면 차츰 검게 물듦'),[mid,full].map(x=>+x.toFixed(2)));e.phase=0;ok(run(50)===0,t('첫 단계로 돌아오면 다시 제 색'));e.phase=NaN;ok(run(5)===0,t('깨진 단계 값은 제 색'));e.phase=2;run(50);e.hp=0;e.deadAt=S.W.time;e.phase=0;ok(run(30)===1,t('검게 물든 채 쓰러지면 끝까지 검은 몸'),dk());}}}
  // ⑦ 지역을 떠나면 그래픽 메모리를 모두 돌려줌
  {const {S,e,vis}=await open();await S.ready(e);S.draw(dt,e);const L=S.live(),own=[L.mesh.geometry,L.mat.map,L.mat,L.rt,...['sm','fe','gr','fi','li'].map(q=>L[q]?.mesh?.geometry).filter(Boolean)];let gone=0;for(const o of own)o.addEventListener('dispose',()=>gone++);S.W.room=room('restLast2');for(let i=0;i<45;i++){S.W.time+=1;S.pump();}ok(gone===own.length&&!S.live(),t('떠나고 얼마 뒤 모두 돌려줌'),[gone,own.length]);S.W.room=room(k.zones[0]);const e2=S.boss({name:k.name});ok(await S.ready(e2)&&!has(S.draw(dt,e2),BODY)&&vis(),t('다시 들어오면 또 3D'));}
  {const {S,e}=await open({fetchFail:99});for(let i=0;i<60;i++){S.W.time+=1;S.draw(dt,e);await new Promise(r=>setImmediate(r));}ok(has(S.draw(dt,e),BODY)&&S.log.fetch<=4,t('모델을 끝내 못 받으면 2D 그대로'),S.log.fetch);}
 }
 // 타락천사 기사는 예전 결정 그대로 기본 3D, 빈틈 자세도 같이 씀
 {const S=await stage({}),e=S.boss();ok(await S.ready(e)&&!has(S.draw(dt,e),BODY),'타락천사 기사는 정한 적이 없어도 3D 그대로');e.r1640Open=S.W.time+1;for(let i=0;i<40;i++)S.draw(dt,e);ok(S.live().pose==='hit','타락천사 기사도 빈틈에 비틀거림',S.live().pose);}
 console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
