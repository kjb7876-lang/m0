// R1590 타락천사 기사 새 3D(2D 원화 조각으로 지은 모델)를 공개판 기본으로 켜는 덧씌우기 검사(Node, GPU 없음).
//  사용자 2026-12-23 결정: 기본으로 켜기, 설정에서 2D 로 되돌리기(설정 키는 R1396 하나). 맵·전투 판정·서사는 그대로.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{stage,ROOT,RT,SRC,OTHER}=require('./stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const F='boss3d-atelier-r1590.js',GLB='assets/r1590/l301-boss-fallen-knight.glb',SHA='622a6431c65578d6ffe24bb68c3c8ac7e976b87289fc086ede652bd7d574469e',KEY='storyworld.r1396.mob3d',dt=1/60;
const has=(l,k)=>l.includes(k),BODY='body:b1',OVER='r448:over:body:b1';
const visible=S=>!!S.card()?.visible;
(async()=>{
 // ① 파일과 연결
 const src=fs.existsSync(SRC)?fs.readFileSync(SRC,'utf8'):'';ok(!!src,'덧씌우기 파일이 있음');
 if(src){const rt=path.join(RT,F),html=fs.readFileSync(path.join(RT,'index.html'),'utf8'),at=s=>html.indexOf('"./'+s+'"');
  ok(fs.existsSync(rt)&&fs.readFileSync(rt,'utf8')===src,'runtime-text 사본 같음');ok(html.split('<script src="./'+F+'"></script>').length===2,'index.html 태그 1개');
  ok(at('mob3d-master-r1396.js')>0&&at(F)>at('mob3d-master-r1396.js')&&at(F)>at('mob-3d-hf-r1410.js'),'3D 몹 설정(R1396)과 예전 3D(R1410) 뒤에 실림');
  ok(fs.readFileSync(path.join(ROOT,'scripts/verify-r96-public.py'),'utf8').includes("'"+F+"'"),'공개 확인 목록');
  const y=fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8');ok(y.includes('qa/r1590/r1590-cpu-check.cjs'),'배포 검사 목록');
  for(const j of ['runtime-inputs.json','runtime-manifest.json']){const t=fs.readFileSync(path.join(ROOT,'r96',j),'utf8');ok(t.includes(F)&&t.includes(GLB),j+' 에 코드와 모델');}
  const b=fs.existsSync(path.join(RT,GLB))?fs.readFileSync(path.join(RT,GLB)):Buffer.alloc(0);ok(crypto.createHash('sha256').update(b).digest('hex')===SHA&&b.length<2e6,'심사받은 모델 그대로, 2MB 아래',b.length);}
 else{console.log(JSON.stringify({n,fail}));process.exitCode=1;return;}
 // ② 켜짐 규칙: 2D·3D 설정 키는 R1396 하나. 정한 적이 있으면 그 값, 없으면 3D
 const onOf=async o=>{const S=await stage(o);return S.api.on();};
 ok(await onOf({})===true,'정한 적이 없으면 켜짐(사용자 결정: 기본으로 켜기)');
 ok(await onOf({storage:{[KEY]:'off'}})===false,'2D 로 정했으면 꺼짐');ok(await onOf({storage:{[KEY]:'on'}})===true,'3D 로 정했으면 켜짐');
 ok(await onOf({storage:{[KEY]:'이상한 값'}})===true,'알 수 없는 저장값은 기본값');ok(await onOf({noStore:true})===true,'저장소가 막혀도 켜짐');
 ok(await onOf({search:'?mob3d96=0'})===false&&await onOf({search:'?a=1&mob3d96=1',storage:{[KEY]:'off'}})===true,'주소로 켜고 끔');ok(await onOf({search:'?mob3d96=2',storage:{[KEY]:'off'}})===false,'주소 값이 이상하면 저장값');
 ok(await onOf({webdriver:true})===false&&await onOf({webdriver:true,storage:{[KEY]:'on'}})===true,'자동 검사 브라우저는 저장값이 있을 때만(예전 장면 검사 그대로)');
 ok(await onOf({master:false})===true&&await onOf({master:false,webdriver:true})===false,'설정 덧씌우기가 없어도 기본값은 같음');
 ok(!/localStorage|storyworld\.r1590/.test(src.replace(/\/\/.*$/gm,'')),'따로 저장하는 키가 없음(단추 하나)');
 // 2D·3D 단추(R1780)의 등록 함수가 있으면 한 번 등록하고, 그릴 때마다 단추에 묻는다
 {const reg=[];let want=true,asked=0;const S=await stage({master:W=>{W.__STORYWORLD_MOB3D_MASTER_R1396__={explicit:()=>false,on:()=>false,prefer3d:p=>{reg.push(p);return true;},want3d:()=>{asked++;return want;}};}}),e=S.boss();
  const kn=reg.filter(p=>p.zone==='last301'||p.name==='타락천사 기사');   // 다른 보스의 기본값은 r1591 표가 본다(사용자 2026-12-24 발록·루시퍼도 기본 3D)
  ok(kn.length===1&&kn[0].zone==='last301'&&kn[0].name==='타락천사 기사'&&kn[0].replaces==='r1410:fallenKnight','기본 3D 보스로 한 번 등록',reg);
  await S.ready(e);ok(!has(S.draw(dt,e),BODY),'단추가 3D 면 3D');const n0=asked;want=false;ok(has(S.draw(dt,e),BODY)&&!visible(S)&&asked>n0,'단추를 누른 바로 다음 장면부터 2D');}
 // ③ 보스가 2D 대신 새 3D 로 나옴
 {const S=await stage({}),e=S.boss();const first=S.draw(dt,e);ok(has(first,BODY)&&has(first,OVER)&&!visible(S),'모델을 받는 동안은 2D 그대로');
  {const R=await stage({master:false,old3d:true}),q=R.boss(),U=()=>R.W.__STORYWORLD_MOB_DIM_R1385__;R.draw(dt,q);ok(U().use('r1410','fallenKnight',true)===true&&R.log.asked.at(-1)==='r1410:fallenKnight','받는 동안 예전 3D 물음은 원래 규칙에 넘김');}
  ok(await S.ready(e),'모델 준비됨');const l=S.draw(dt,e);ok(!has(l,BODY)&&!has(l,OVER)&&visible(S),'2D 몸과 복사본이 빠지고 3D 카드가 보임');ok(['floor','fx1','hero','body:other'].every(k=>has(l,k)),'바닥·이펙트·영웅·다른 몹은 그대로');
  ok(S.log.compiled>0,'처음 나타나기 전에 셰이더를 미리 만듦');ok(S.finite()&&S.api.inspect().stats.errors===0,'뼈 자리가 모두 정상, 오류 0',S.api.inspect().lastError);
  // 크기: 2D 그림 키 190px 과 맞음(엔진 1칸 높이 60px, 모델 기준 키 2.70)
  ok(Math.abs(S.live().scale-190/60/2.70)<.02,'크기는 2D 그림 키에 맞춤',+S.live().scale.toFixed(3));
  // 크기 재기: 엔진은 몹이 처음 그려질 때 2D 몸을 1초쯤에 걸쳐 제 크기로 키운다(R1435). 모델이 먼저 준비돼 그 자라는 동안 재면 보스가 17% 작아지던 것
  {const G=await stage({}),g=G.boss();ok(await G.ready(g),'크기 재기: 모델 준비됨');const f=G.boss({id:'b2',x:0,y:0});G.W.room.enemies=[f];const want=190/60/2.70,Q=[];for(let i=0;i<240;i++){const u=Math.min(1,i/66);G.draw(dt,f,{h:158+32*u});Q.push(G.live().scale);}
   ok(Math.abs(Q[0]-158/60/2.70)<.02,'처음 한 장은 그때의 2D 크기로 시작',+Q[0].toFixed(3));ok(Math.abs(Q.at(-1)-want)<.02,'자라는 동안 재기 시작해도 다 자란 크기에 맞춤',[Q.at(-1),want].map(v=>+v.toFixed(3)));ok(Q.every((v,i)=>!i||Math.abs(v-Q[i-1])<.012),'크기가 툭 튀지 않고 이어짐',+Math.max(...Q.map((v,i)=>i?Math.abs(v-Q[i-1]):0)).toFixed(4));
   for(let i=0;i<90;i++)G.draw(dt,f,{h:236});ok(Math.abs(G.live().scale-want)<.02,'다 잰 뒤에는 칼을 치켜든 2D 그림이 와도 크기가 바뀌지 않음',+G.live().scale.toFixed(3));}
  // 엔진이 남긴 기준 키(R1377)가 있으면 그것을 쓴다: 자세가 달라도 같고, 일반 몹을 본 뒤에 늦게 붙는 보스 배율(R1435)도 따라간다. 켤 때마다 2D 와 크기가 최대 1.3배 어긋나던 것
  {const G=await stage({}),g=G.boss(),W9=r=>1.05*r/60/2.70,sc=()=>G.live().scale;for(let i=0;i<200&&G.live()?.state!=='ready';i++){G.draw(dt,g,{h:240,ref:160});await new Promise(r=>setImmediate(r));}G.draw(dt,g,{h:240,ref:160});
   ok(Math.abs(sc()/W9(160)-1)<.02,'칼을 치켜든 그림부터 나와도 기준 키로 크기를 정함',[sc(),W9(160)].map(v=>+v.toFixed(3)));
   let hi=0,lo=9;for(let i=0;i<300;i++){const b=1+.012*Math.sin(i/9),s=i%100<9?.96:1;G.draw(dt,g,{h:[190,176,196,240][(i/7|0)%4]*b*s,h0:[190,176,196,240][(i/7|0)%4],ref:160});hi=Math.max(hi,sc());lo=Math.min(lo,sc());}ok(hi/lo<1.02,'숨쉬기나 맞아 눌리는 순간에 3D 크기가 울렁이지 않음',+(hi/lo).toFixed(4));
   let j=0,q=sc();for(let i=0;i<150;i++){const k=1+.3*Math.min(1,i/40);G.draw(dt,g,{h:200*k,ref:160*k});j=Math.max(j,Math.abs(sc()-q));q=sc();}ok(Math.abs(sc()/W9(208)-1)<.02,'싸움 도중 보스 배율이 붙으면 3D 도 같이 커짐',[sc(),W9(208)].map(v=>+v.toFixed(3)));ok(j<.03,'커질 때 툭 튀지 않음',+j.toFixed(4));
   for(let i=0;i<150;i++)G.draw(dt,g,{h:280,h0:200,ref:160});ok(Math.abs(sc()/W9(224)-1)<.02,'뒤 단계가 그림을 다시 키우면(발록 크기 고정) 그 배율까지',[sc(),W9(224)].map(v=>+v.toFixed(3)));
   for(let i=0;i<60;i++)G.draw(dt,g,{h:200,ref:NaN});ok(G.finite()&&Math.abs(sc()/W9(224)-1)<.02,'기준 키가 잠깐 없거나 깨져도 크기를 지킴',+sc().toFixed(3));}
  {const G=await stage({}),g=G.boss();for(let i=0;i<120;i++)G.draw(dt,g,{h:190});await G.ready(g);for(let i=0;i<200;i++)G.draw(dt,g,{h:[190,176,196,182][(i/7|0)%4]});ok(Math.abs(G.live().scale-190/60/2.70)<.09,'걷는 그림마다 키가 조금씩 달라도 가운데 값',+G.live().scale.toFixed(3));}
  // 끄면 바로 2D, 켜면 다시 3D
  S.master.set(false);const off=S.draw(dt,e);ok(has(off,BODY)&&has(off,OVER)&&!visible(S),'설정을 끄면 바로 다음 장면부터 2D');S.master.set(true);const on=S.draw(dt,e);ok(!has(on,BODY)&&visible(S),'켜면 바로 3D');
  // 그림판이 여러 개로 늘지 않음
  for(let i=0;i<30;i++)S.draw(dt,e);let k=0;S.r.scene.traverse(o=>{if(o.name==='r1590-boss3d-card')k++;});ok(k===1,'카드는 하나만',k);}
 // 3D 로 정한 사람: 예전 3D(R1410)와 두 겹이 되지 않게
 {const S=await stage({storage:{[KEY]:'on'}}),e=S.boss(),U=()=>S.W.__STORYWORLD_MOB_DIM_R1385__;S.draw(dt,e);const newBtn=typeof S.master.prefer3d==='function';ok(U().use('r1410','fallenKnight',true)===!newBtn,'새 모델이 아직이면 예전 규칙 그대로(새 단추 R1780 이 있으면 처음부터 쉼)',{newBtn});await S.ready(e);S.draw(dt,e);
  ok(U().use('r1410','fallenKnight',true)===false,'새 모델이 나오면 예전 3D 는 쉼(두 겹 방지)');ok(U().use('r1410','hanLian',true)===true&&U().active('r1410')===true&&/^R1396/.test(U().revision96),'다른 3D 몹과 나머지 규칙은 그대로');S.master.set(false);ok(U().use('r1410','fallenKnight',true)===false&&U().use('r1410','hanLian',true)===false,'2D 로 정하면 모두 2D');}
 // ④ 나오지 않아야 하는 곳
 const twoD=async(m,o,b={})=>{const S=await stage(o),e=S.boss(b);for(let i=0;i<40;i++){S.draw(dt,e);await new Promise(r=>setImmediate(r));}const l=S.draw(dt,e);ok(has(l,BODY)&&!visible(S)&&S.log.fetch===0,m,{fetch:S.log.fetch});};
 await twoD('다른 지역에서는 2D, 모델도 받지 않음',{room:{id:OTHER,layer:'STORY',enemies:[]}});await twoD('사몽에서는 2D',{room:{id:'last301',layer:'STORY',samongR103:{},enemies:[]}});await twoD('무한생존에서는 2D',{room:{id:'last301',layer:'STORY',survivalR600:{},enemies:[]}});
 await twoD('성능 가장 낮은 단계에서는 2D',{tier:0});await twoD('성능 둘째로 낮은 단계에서도 2D',{tier:1});
 // ④-2 무한의 탑 쿼터뷰: 탑 방은 이야기 방의 이름과 보스 이름을 그대로 쓴다. 보스 98종이 모두 심사를 통과해 탑에서도 새 모델을 쓴다(탑은 단추와 상관없이 늘 3D — 사용자 2026-12-23)
 {const tr=(x={})=>({id:'last301',layer:'STORY',towerR1431:true,towerInfoR1431:{floor:1,entry:{zone:'last301',name:'타락천사 기사',key:'r1410:fallenKnight'}},enemies:[],...x}),KEY9=['r1410','fallenKnight',true],dim=S=>S.W.__STORYWORLD_MOB_DIM_R1385__;
  for(const [m,storage] of [['고른 적 없음',{}],['3D 로 고름',{[KEY]:'on'}],['2D 로 고름',{[KEY]:'off'}]]){const S=await stage({room:tr(),storage}),e=S.boss();S.draw(dt,e);ok(dim(S).use(...KEY9)===false,'탑('+m+'): 받는 동안에도 같은 보스의 옛 3D 는 나오지 않음(옛 모델이 보였다가 바뀌지 않게)');ok(await S.ready(e)&&!has(S.draw(dt,e),BODY)&&visible(S),'탑('+m+'): 새 3D 가 나옴');ok(dim(S).use(...KEY9)===false&&dim(S).use('r1410','hanLian',true)===true,'탑('+m+'): 두 겹이 되지 않고, 다른 3D 는 탑 규칙 그대로');}
  {const S=await stage({room:tr({towerInfoR1431:{floor:1,entry:{zone:'last301',name:'타락천사 기사',key:'r1410:twB99'}}}),old3d:true,master:false}),e=S.boss();await S.ready(e);S.draw(dt,e);ok(dim(S).use('r1410','twB99',true)===false&&dim(S).use('r1410','twB98',true)===true,'탑: 표에 짝을 적지 않은 탑 전용 옛 모델도 그 층 보스의 것이면 쉼');S.W.room.enemies.length=0;const o=S.boss({id:'b7',name:'새 모델이 없는 보스'});S.draw(dt,o);ok(dim(S).use('r1410','twB99',true)===true,'탑: 새 모델이 없는 보스는 옛 3D 그대로');}
  {const S=await stage({room:tr(),fetchFail:99}),e=S.boss();for(let i=0;i<60;i++){S.W.time+=1;S.draw(dt,e);await new Promise(r=>setImmediate(r));}ok(S.live().state==='failed'&&dim(S).use(...KEY9)===true&&!visible(S),'탑: 새 모델을 끝내 못 받으면 옛 3D 로 돌아감');}
  await twoD('탑: 그래픽 연결이 끊겨 2D 로 대신하는 동안에는 새 모델도 쉼',{room:tr({tower2dR1431:true})});await twoD('탑: 무한생존 표시가 같이 있으면 나오지 않음',{room:tr({survivalR600:{}})});await twoD('탑: 표시가 참이 아닌 값이면 이야기 방 규칙도 탑 규칙도 아님',{room:tr({towerR1431:1,samongR103:{}})});
  await twoD('탑: 자동 검사 브라우저는 고른 값이 있을 때만',{room:tr(),webdriver:true});await twoD('탑: 성능 가장 낮은 단계에서는 옛 규칙 그대로',{room:tr(),tier:0});
  {const S=await stage({room:tr(),tier:0}),e=S.boss();S.draw(dt,e);ok(dim(S).use(...KEY9)===true,'탑: 성능 가장 낮은 단계에서는 옛 3D 가 그대로 나옴');}
  {const S=await stage({room:tr()});let full=true;S.W.__STORYWORLD_TOWER_FULL3D_R1487__={state:()=>({active:full})};const e=S.boss();for(let i=0;i<30;i++){S.draw(dt,e);await new Promise(r=>setImmediate(r));}ok(S.log.fetch===0&&!visible(S)&&dim(S).use(...KEY9)===true,'탑 완전 3D 로 싸우는 동안은 받지도 그리지도 않음');full=false;ok(await S.ready(e)&&!has(S.draw(dt,e),BODY),'쿼터뷰로 돌아오면 새 3D');}
  {const S=await stage({room:tr()}),A=S.api;ok(typeof A.glbFor==='function'&&A.glbFor('타락천사 기사','last301')===GLB&&A.glbFor('보스 · 타락천사 기사','last301')===GLB&&A.glbFor('타락천사 기사','dist01')===null&&A.glbFor('없는 보스','last301')===null&&A.glbFor(null,null)===null,'다음 층을 미리 받을 때 쓸 새 모델 길을 알려 줌');}}
 {const S=await stage({}),e=S.boss({name:'타락천사 기사단원'});for(let i=0;i<20;i++){S.draw(dt,e);await new Promise(r=>setImmediate(r));}ok(has(S.draw(dt,e),BODY),'이름이 비슷한 다른 몹은 2D');}
 {const S=await stage({tier:2}),e=S.boss();ok(await S.ready(e)&&!has(S.draw(dt,e),BODY),'셋째 성능 단계부터 3D');S.W.tier90=1;ok(has(S.draw(dt,e),BODY)&&!visible(S),'싸우다 성능 단계가 떨어지면 2D 로 가벼워짐');S.W.tier90=3;ok(has(S.draw(dt,e),BODY),'같은 싸움에서 다시 3D 로 왔다 갔다 하지 않음');
  S.W.room.enemies.length=0;const e2=S.boss({id:'b2'});ok(!S.draw(dt,e2).includes('body:b2'),'다음 싸움에서는 다시 3D');}
 {const S=await stage({tier:0,storage:{[KEY]:'on'}}),e=S.boss();ok(await S.ready(e)&&!has(S.draw(dt,e),BODY),'직접 켠 사람은 성능 단계와 상관없이 3D');}
 // ⑤ 받기 실패
 {const S=await stage({fetchFail:99}),e=S.boss();for(let i=0;i<60;i++){S.W.time+=1;S.draw(dt,e);await new Promise(r=>setImmediate(r));}const l=S.draw(dt,e);ok(has(l,BODY)&&has(l,OVER)&&!visible(S),'모델을 못 받으면 2D 그대로');ok(S.log.fetch>=2&&S.log.fetch<=3,'받기는 세 번까지만',S.log.fetch);}
 {const S=await stage({fetchFail:1}),e=S.boss();let good=false;for(let i=0;i<60&&!good;i++){S.W.time+=1;S.draw(dt,e);await new Promise(r=>setImmediate(r));good=S.live()?.state==='ready';}ok(good&&!has(S.draw(dt,e),BODY),'한 번 실패해도 다시 받아 3D 가 나옴');}
 // ⑥ 공격: 엔진이 때리는 순간 = 칼이 닿는 순간
 {const S=await stage({}),e=S.boss();const at=S.W.__STORYWORLD_BOSS3D_R1590__;await S.ready(e);const C=S.live().A.clips;
  for(const c of ['atk1','atk2','atk3','cast'])for(const W of [.3,.6,.92,1.4,2.2]){const m=C[c].m;let last=-1,mono=true;for(let t=0;t<=W+.5;t+=.01){const v=at.warp(m,t,W);if(!(v>=last-1e-9))mono=false;last=v;}if(!mono||Math.abs(at.warp(m,W,W)-m.hit)>.012){ok(false,'동작 시간 맞춤 '+c+' 준비 '+W+'초',+at.warp(m,W,W).toFixed(3));}}
  ok(true,'준비 시간이 0.3~2.2초로 달라도 맞는 순간이 같음');
  const swing=(W,rec=.35)=>{const a={elapsed:0,angle:Math.PI/4,shape154:{windup:W}};e.attack=a;const seen=[];let hit=null;for(let i=0;i<Math.round((W+rec)/dt);i++){a.elapsed+=dt;S.draw(dt,e);seen.push(S.live().pose);if(hit===null&&a.elapsed>=W)hit=S.live().A.t;}e.attack=null;return {clip:S.live().act?.clip||seen.at(-1),hit,seen};};
  const a=swing(.7);for(let i=0;i<150;i++)S.draw(dt,e);const b=swing(.7);for(let i=0;i<150;i++)S.draw(dt,e);ok(a.seen.includes('atk1')&&b.seen.includes('atk2'),'두 가지 베기를 번갈아 씀');
  ok(Math.abs(a.hit-C.atk1.m.hit)<.05&&Math.abs(b.hit-C.atk2.m.hit)<.05,'엔진이 때리는 순간 동작도 맞는 순간',[+a.hit.toFixed(3),C.atk1.m.hit]);ok(S.live().pose==='idle','베기가 끝나면 선 자세로 돌아옴',S.live().pose);
  // 화면 왼쪽으로 벨 때는 칼이 몸에 가리지 않는 되돌려 베기를 섞는다
  const left=()=>{const a={elapsed:0,angle:Math.PI*3/4,shape154:{windup:.7}};e.attack=a;const seen=new Set();for(let i=0;i<63;i++){a.elapsed+=dt;S.draw(dt,e);seen.add(S.live().pose);}e.attack=null;for(let i=0;i<150;i++)S.draw(dt,e);return seen;};const l1=left(),l2=left();ok([l1,l2].some(x=>x.has('atk3'))&&[l1,l2].some(x=>x.has('atk1'))&&!l1.has('atk2')&&!l2.has('atk2'),'왼쪽으로 벨 때는 내려베기와 되돌려 베기');
  // 끝난 공격 기록이 엔진에 남아 있어도 다시 휘두르지 않음
  const stale={elapsed:.7,angle:0,shape154:{windup:.7}};e.attack=stale;let starts=0,prev=null;for(let i=0;i<240;i++){stale.elapsed+=dt;S.draw(dt,e);if(S.live().act&&S.live().act!==prev)starts++;prev=S.live().act;}ok(starts<=1,'한 번의 공격은 한 번만 휘두름',starts);e.attack=null;
  // 모델 교체는 공격 도중에 하지 않음
  const S2=await stage({}),e2=S2.boss();e2.attack={elapsed:0,angle:0,shape154:{windup:3}};S2.draw(dt,e2);for(let i=0;i<60;i++){e2.attack.elapsed+=dt;S2.draw(dt,e2);await new Promise(r=>setImmediate(r));}ok(S2.live().state==='ready'&&has(S2.draw(dt,e2),BODY),'휘두르는 도중에는 2D 에서 3D 로 바꾸지 않음');e2.attack=null;ok(!has(S2.draw(dt,e2),BODY),'공격이 끝나면 3D 로 바뀜');}
 // ⑦ 걷기: 디딘 발이 미끄러지지 않음 (진짜 모델, 게임 속도)
 {const S=await stage({}),e=S.boss();await S.ready(e);const v=1.5,F=[];e.moving=true;e.state='chase';S.W.player.x=60;S.W.player.y=60;
  for(let i=0;i<260;i++){const s=v*dt/Math.SQRT2;e.x+=s;e.y+=s;e.moveDX=s;e.moveDY=s;S.draw(dt,e);if(i>90)F.push(['L','R'].map(k=>S.bone('foot'+k)||null));}
  ok(S.live().pose==='walk','움직이면 걷기');let slide=[];for(let k=0;k<2;k++){const lo=Math.min(...F.map(f=>f[k].y));for(let i=1;i<F.length;i++)if(F[i][k].y<lo+.03*S.live().scale)slide.push(Math.hypot(F[i][k].x-F[i-1][k].x,F[i][k].z-F[i-1][k].z)/dt);}const mean=slide.reduce((a,b)=>a+b,0)/slide.length;ok(mean<v*.30,'디딘 발의 평균 미끄러짐이 걷는 속도의 30% 아래',+(mean/v).toFixed(3));
  e.moving=false;e.moveDX=e.moveDY=0;e.state='idle';for(let i=0;i<90;i++)S.draw(dt,e);ok(['idle','turn'].includes(S.live().pose),'멈추면 선 자세');}
 // ⑧ 피격·죽음·이상한 값
 {const S=await stage({}),e=S.boss();await S.ready(e);for(let i=0;i<30;i++)S.draw(dt,e);e.hp=900;e.flash=.14;S.draw(dt,e);e.flash=.12;ok(S.live().pose==='hit','센 한 방에 휘청');for(let i=0;i<120;i++)S.draw(dt,e);ok(S.live().pose==='idle','휘청인 뒤 선 자세');
  S.draw(5,e);S.draw(0,e);e.x=NaN;S.draw(dt,e);e.x=0;S.draw(dt,e);ok(S.finite(),'오래 멈췄다 돌아오거나 자리 값이 깨져도 뼈가 정상');
  e.hp=0;e.deadAt=S.W.time;S.draw(dt,e);ok(S.live().pose==='death'&&visible(S),'죽으면 쓰러지는 동작');for(let i=0;i<120;i++)S.draw(dt,e);ok(S.live().pose==='death','쓰러진 뒤 다시 일어나지 않음');for(let i=0;i<90;i++)S.draw(dt,e);ok(!visible(S)&&!has(S.draw(dt,e),BODY),'3초 뒤 사라지고 2D 시체가 다시 나오지 않음');}
 // ⑧-2 실제 처치: 엔진은 처치한 그 순간 적을 방에서 뺀다(2026-12-25 발견: 그래서 새 3D 보스가 쓰러지는 동작 없이 사라지고 검은 2D 그림만 남았다)
 {const C='corpse:b1',go=async(o={},b={})=>{const S=await stage(o),e=S.boss(b);await S.ready(e);for(let i=0;i<30;i++)S.draw(dt,e);return [S,e];};
  {const [S,e]=await go();const x0=S.card().position.x,L=S.live();S.kill(e);let k=S.after(dt);ok(visible(S)&&L.pose==='death','처치한 바로 다음 장면부터 쓰러지는 동작',[visible(S),L.pose]);ok(!has(k,C),'그때 검은 2D 그림은 그리지 않음',k);
   let pose=0,two=0,t0=L.A.t;for(let i=0;i<150;i++){k=S.after(dt);if(!visible(S)||L.pose!=='death')pose++;if(has(k,C))two++;}ok(pose===0,'2.5초 동안 끊기지 않고 쓰러짐',pose);ok(two===0,'그동안 2D 그림 없음',two);ok(L.A.t>t0+1,'동작이 앞으로 감',[t0,L.A.t]);ok(S.finite(),'뼈가 정상');ok(Math.abs(S.card().position.x-x0)<.6,'서 있던 자리에서 쓰러짐',[x0,S.card().position.x]);
   for(let i=0;i<60;i++)k=S.after(dt);ok(!visible(S)&&!has(k,C),'다 쓰러지면 사라지고 아무것도 다시 나오지 않음');for(let i=0;i<60;i++)S.after(dt);ok(!visible(S)&&!S.api.inspect().lastError,'그 뒤로도 조용함',S.api.inspect().lastError);}
  {const [S,e]=await go();e.r1346CastT=S.W.time;for(let i=0;i<8;i++)S.draw(dt,e);S.kill(e);S.after(dt);ok(S.live().pose==='death','시전하다가 처치돼도 쓰러짐',S.live().pose);}
  {const [S,e]=await go();S.kill(e,{defeated:false});S.fx=null;S.after(dt);ok(!visible(S),'처치가 아니라 그냥 사라진 적은 쓰러지지 않고 사라짐');}
  {const [S,e]=await go();S.W.room.defeatedActorIds=new Set(['다른적']);const f=S.kill(e,{defeated:false});S.fx=null;S.after(dt);ok(!visible(S),'다른 적이 처치된 기록으로 쓰러지지 않음');}
  {const S=await stage({}),e=S.boss();S.draw(dt,e);S.kill(e);const k=S.after(dt);ok(!visible(S)&&has(k,C),'모델을 받기 전에 처치하면 예전처럼 2D 그림',k);await new Promise(r=>setTimeout(r,60));let v=0;for(let i=0;i<20;i++){S.after(dt);if(visible(S))v++;}ok(v===0,'받은 뒤에 뒤늦게 나오지 않음',v);}
  {const [S,e]=await go();S.master.set(false);S.draw(dt,e);S.kill(e);const k=S.after(dt);if(!S.api.on())ok(!visible(S)&&has(k,C),'3D 를 끄면 2D 그림',k);else ok(false,'3D 끄기가 듣지 않음(검사 준비 잘못)');}
  {const [S,e]=await go();S.W.room.enemies.push({id:'m7',name:'떠도는 병사',x:2,y:2,hp:0,maxHp:10});S.fx={type:'enemyBurnDeath',sourceId:'m7',age:0,life:.72};const k=S.after(dt);ok(has(k,'corpse:m7'),'다른 몹의 죽음 그림은 그대로',k);ok(S.W.drawBurnDeath3({sourceId:null})==='r462'&&S.W.drawBurnDeath3(undefined??{})==='r462','이름 없는 효과도 그대로 넘김');}
  {const [S,e]=await go();S.kill(e);for(let i=0;i<20;i++)S.after(dt);const e2=S.boss();S.fx=null;for(let i=0;i<40;i++)S.draw(dt,e2);ok(visible(S)&&S.live().pose!=='death'&&S.live().deadAt==null,'같은 이름으로 다시 나타나면 선 자세',S.live().pose);e2.hp=0;S.kill(e2);S.after(dt);ok(S.live().pose==='death'&&visible(S),'두 번째 처치에도 쓰러짐');}
  {const [S,e]=await go();S.kill(e);for(let i=0;i<20;i++)S.after(dt);S.W.room={id:OTHER,layer:'STORY',enemies:[]};S.after(dt);ok(!visible(S),'쓰러지는 사이 다른 지역으로 가면 남지 않음');}
  {/* 다른 덧씌우기가 나중에 그 바깥을 또 감싸도(R1336·R981 은 몇 초 뒤에 감싼다) 2D 그림이 되살아나지 않고, 서로 끝없이 감싸지도 않음 */const [S,e]=await go();const b=S.W.drawBurnDeath3;ok(b.__r462===true,'먼저 감싼 표식을 이어받음(다른 덧씌우기가 또 감싸지 않게)');S.W.drawBurnDeath3=Object.assign(function(fx){b(fx);S.W.corpse90.push({kind:'image',key:'corpse:'+fx.sourceId,owner:{kind:'scene'},order:10});},b);for(let i=0;i<30;i++)S.draw(dt,e);const f1=S.W.drawBurnDeath3;for(let i=0;i<30;i++)S.draw(dt,e);ok(S.W.drawBurnDeath3===f1,'더 감싸지 않음');S.kill(e);const k=S.after(dt);ok(!has(k,C)&&visible(S),'바깥에서 또 감싸도 2D 그림 없음',k);}
  {const [S,e]=await go({burn:false});S.kill(e);S.after(dt);ok(visible(S)&&S.live().pose==='death'&&!S.api.inspect().lastError,'죽음 효과가 없는 화면에서도 쓰러짐',S.api.inspect().lastError);}}
 // ⑨ 지역을 떠나면 그래픽 메모리를 돌려줌, 다시 오면 또 나옴
 {const S=await stage({}),e=S.boss();await S.ready(e);S.draw(dt,e);const L=S.live();let gone=0;L.mesh.geometry.addEventListener('dispose',()=>gone++);L.mat.map.addEventListener('dispose',()=>gone++);L.rt.addEventListener('dispose',()=>gone++);
  S.W.room={id:'restLast2',layer:'STORY',enemies:[]};for(let i=0;i<5;i++){S.W.time+=1;S.pump();}ok(gone===0&&!visible(S),'떠난 직후에는 숨기기만');for(let i=0;i<40;i++){S.W.time+=1;S.pump();}ok(gone===3&&!S.live(),'얼마 뒤 모양·그림·그림판을 모두 돌려줌',gone);
  S.W.room={id:'last301',layer:'STORY',enemies:[]};const e2=S.boss();ok(await S.ready(e2)&&!has(S.draw(dt,e2),BODY),'다시 들어오면 3D 로 나옴');}
 // 그래픽 장치가 끊겼다 새로 만들어져도 다시 나옴
 {const S=await stage({}),e=S.boss();await S.ready(e);S.draw(dt,e);S.newRenderer();ok(await S.ready(e)&&!has(S.draw(dt,e),BODY)&&visible(S),'그래픽 장치가 새로 만들어져도 다시 3D');}
 // ⑩ 설정 창: 3D 단추는 하나뿐이고, 누르면 바로 바뀐다
 {const S=await stage({}),e=S.boss();await S.ready(e);const host=S.settings(),ids=host.children.map(c=>c.id);ok(ids.length===1&&ids[0]==='mob3dMasterR1396Row','설정 줄은 R1396 하나',ids);
  const box=host.children[0].querySelector('#mob3dMasterR1396Toggle');box.checked=false;box.onchange();ok(has(S.draw(dt,e),BODY)&&!visible(S),'체크를 풀면 2D 로');box.checked=true;box.onchange();ok(!has(S.draw(dt,e),BODY)&&visible(S),'체크하면 3D 로');}
 // ⑪ 화면의 2D·3D 단추(R1780): 이 보스 방에서 누르면 안내말이 실제 화면과 맞다
 {const S=await stage({dom:true}),e=S.boss();S.draw(dt,e);ok(S.button()?.getAttribute('aria-pressed')==='true','단추가 처음부터 3D 로 보임');await S.ready(e);S.draw(dt,e);
  S.button().click();S.draw(dt,e);ok(/2D로 바꿨/.test(S.tip())&&has(S.draw(dt,e),BODY)&&!visible(S),'한 번 누르면 2D',S.tip());S.button().click();for(let i=0;i<3;i++)S.draw(dt,e);ok(/3D로 바꿨/.test(S.tip())&&!S.busy()&&visible(S),'다시 누르면 3D, 안내도 바꿨다고 함',S.tip());}
 {const S=await stage({dom:true,storage:{[KEY]:'off'}}),e=S.boss();for(let i=0;i<5;i++)S.draw(dt,e);S.button().click();S.draw(dt,e);ok(S.busy()&&/불러오는 중/.test(S.tip()),'모델을 받는 동안은 불러오는 중',S.tip());
  S.W.time+=4;S.draw(dt,e);ok(S.live().state==='ready'||S.busy(),'받는 데 오래 걸려도 모델이 없다고 하지 않음',S.tip());await S.ready(e);for(let i=0;i<3;i++)S.draw(dt,e);ok(!S.busy()&&/3D로 바꿨/.test(S.tip())&&visible(S),'다 받아 나오면 바꿨다고 함',S.tip());}
 {const S=await stage({dom:true,storage:{[KEY]:'off'}}),e=S.boss();S.draw(dt,e);e.attack={elapsed:0,angle:0,shape154:{windup:3}};S.button().click();for(let i=0;i<200;i++){e.attack.elapsed+=dt;S.draw(dt,e);await new Promise(r=>setImmediate(r));}
  ok(S.live().state==='ready'&&!visible(S)&&S.busy()&&!/없어요/.test(S.tip()),'휘두르던 공격이 끝나기를 기다리는 동안은 계속 바꾸는 중',S.tip());e.attack=null;for(let i=0;i<3;i++)S.draw(dt,e);ok(visible(S)&&!S.busy()&&/3D로 바꿨/.test(S.tip()),'끝나면 3D',S.tip());}
 {const S=await stage({dom:true,storage:{[KEY]:'off'},fetchFail:99}),e=S.boss();S.draw(dt,e);S.button().click();for(let i=0;i<60;i++){S.W.time+=.5;S.draw(dt,e);await new Promise(r=>setImmediate(r));if(!S.busy())break;}ok(/받지 못해/.test(S.tip())&&!S.busy()&&has(S.draw(dt,e),BODY),'끝내 못 받으면 그렇게 알리고 2D',S.tip());}
 {const S=await stage({dom:true,storage:{[KEY]:'off'}/* R2920: 2D 를 고른 사람에서 시작 */,room:{id:'last300',layer:'STORY',enemies:[]}}),e=S.boss({name:'다른 몹'});S.draw(dt,e);S.button().click();S.W.time+=3;S.draw(dt,e);ok(!S.busy()&&/모델이 없어/.test(S.tip()),'다른 방의 안내는 그대로',S.tip());
  // 드나든 뒤에도 '불러오는 중'이 끝없이 남지 않음
  S.button().click();S.W.room={id:'last301',layer:'STORY',enemies:[]};S.button().click();let q=S.boss();await S.ready(q);S.W.room={id:'restLast2',layer:'STORY',enemies:[]};for(let i=0;i<40;i++){S.W.time+=1;S.pump();}S.W.room={id:'last301',layer:'STORY',enemies:[]};q=S.boss();await S.ready(q);S.draw(dt,q);
  S.button().click();S.draw(dt,q);S.button().click();for(let i=0;i<3;i++)S.draw(dt,q);ok(!S.busy()&&/3D로 바꿨/.test(S.tip()),'방을 드나든 뒤에도 바로 바꿨다고 함',S.tip());}
 console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
