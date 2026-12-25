// R1821 새 3D 보스 표를 부별 파일로 나누기(Node, GPU 없음). 무대는 r1590 것을 그대로 쓴다.
//  보스 98종을 여러 갈래에서 동시에 만들므로, 표 한 파일에 모두 줄을 더하면 병합할 때마다 부딪힌다 → 부별 표(boss3d-kinds-*.js)를 덧씌우기가 읽어 합친다.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{stage,ROOT,SRC}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const FILES=['a','b','c','d','e'].map(x=>`boss3d-kinds-${x}.js`),R=f=>path.join(ROOT,f),read=f=>fs.existsSync(R(f))?fs.readFileSync(R(f),'utf8'):'';
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,BODY='body:b1',ART='assets/r1395/458-crimson-path-pursuer/walk_side6.webp',GLB='assets/r1590/dist03-boss-bloodhunter.glb';
const row=(o={})=>({name:'시험 보스',zone:'zz1',glb:GLB,fit:2.5,pace:.9,size:/458-crimson-path-pursuer/,melee:['atk1','atk2'],cast:'cast',box:5.8,mid:1.3,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,...o});
const room=(id,o={})=>({id,layer:'STORY',enemies:[],...o});
const shown=async(S,e,kid)=>{for(let i=0;i<80;i++){S.draw(dt,e,{path:ART});await new Promise(r=>setImmediate(r));}const l=S.draw(dt,e,{path:ART}),V=Object.entries(S.api.inspect().live).filter(([,q])=>q.visible).map(([k])=>k);return !l.includes(BODY)&&V.join()===kid;};
(async()=>{
 // ① 파일과 목록
 const html=read('r96/runtime-text/index.html'),tag=f=>html.indexOf(`<script src="./${f}"></script>`),man=['r96/runtime-inputs.json','r96/runtime-manifest.json'].map(read),ver=read('scripts/verify-r96-public.py');
 ok(FILES.every(f=>read('r96/client-source/'+f)),'부별 표 파일 다섯');ok(FILES.every(f=>read('r96/client-source/'+f)===read('r96/runtime-text/'+f)),'실행본이 원본과 같음');
 ok(FILES.every(f=>tag(f)>0&&tag(f)<tag('boss3d-atelier-r1590.js')),'표가 덧씌우기보다 먼저 실림');ok(man.every(m=>FILES.every(f=>m.includes(f))),'내려받기 목록 두 곳에 있음');ok(ver.includes("startswith('boss3d-kinds-')"),'공개 확인 목록에 있음');
 ok(read('.github/workflows/pages.yml').includes('qa/r1821/r1821-cpu-check.cjs'),'배포 검사 목록');
 // ② 부별 표의 보스가 원래 표의 보스와 똑같이 나온다
 {const S=await stage({kid:'zzTest',room:room('zz1'),storage:ON,kinds:[{zzTest:row()}]}),e=S.boss({name:'시험 보스'});ok(await shown(S,e,'zzTest'),'부별 표에 적은 보스가 새 3D 로 나옴');ok(S.api.kinds.zzTest===GLB&&Object.keys(S.api.kinds).length>7,'원래 표도 그대로 있음',Object.keys(S.api.kinds).length);}
 // ③ 사몽 같은 다른 방: 표에 room 을 적은 보스만, 그 방에서만
 {const dream={zzDream:row({name:'꿈 보스',room:r=>!!r.samongR103})},kinds=[dream,{zzTest:row()}];
  const D=await stage({kid:'zzDream',room:room('zz1',{samongR103:{}}),storage:ON,kinds}),d=D.boss({name:'꿈 보스'});ok(await shown(D,d,'zzDream'),'room 을 적은 보스는 사몽 방에서 3D');
  const flat=async(kid,name,o)=>{const S=await stage({kid,room:room('zz1',o),storage:ON,kinds:kinds.filter(q=>q[kid])}),e=S.boss({name});for(let i=0;i<30;i++){S.draw(dt,e,{path:ART});await new Promise(r=>setImmediate(r));}return S.draw(dt,e,{path:ART}).includes(BODY)&&S.log.fetch===0;};
  ok(await flat('zzDream','꿈 보스',{}),'그 보스는 이야기 방에서는 2D');ok(await flat('zzTest','시험 보스',{samongR103:{}}),'room 을 안 적은 보스는 사몽 방에서 2D');}
 // ④ 이름이 같은 두 보스(이야기와 사몽): 있는 방에 맞는 쪽
 {const kinds=[{zzA:row({name:'같은 이름'}),zzB:row({name:'같은 이름',room:r=>!!r.samongR103})}];
  for(const [kid,o] of [['zzA',{}],['zzB',{samongR103:{}}]]){const S=await stage({kid,room:room('zz1',o),storage:ON,kinds}),e=S.boss({name:'같은 이름'});ok(await shown(S,e,kid),'이름이 같아도 방에 맞는 쪽: '+kid);}}
 // 이름 끝의 숫자로만 갈리는 보스(상위수문장 49·50 …): 숫자까지 같은 줄이 먼저, 없으면 숫자를 뗀 이름
 {const kinds=[{zzN49:row({name:'수문장 49'}),zzN50:row({name:'수문장 50'}),zzN:row({name:'수문장'})}];
  for(const [kid,name] of [['zzN49','수문장 49'],['zzN50','중간보스 · 수문장 50'],['zzN','수문장 7'],['zzN','수문장']]){const S=await stage({kid,room:room('zz1'),storage:ON,kinds}),e=S.boss({name});ok(await shown(S,e,kid),name+' → '+kid);}}
 // 이름이 보스와 똑같은 일반 몹이 함께 나오는 지역: 표에 who 를 적으면 그 적만 보스로 본다. 일반 몹이 먼저 보여도 보스 자리를 빼앗지 않는다
 {const who=e=>!/^h101-/.test(String(e.nativeId||'')),kinds=[{zzTest:row({name:'같은 이름',who})}],S=await stage({kid:'zzTest',room:room('zz1'),storage:ON,kinds}),m=S.boss({id:'m1',name:'같은 이름',nativeId:'h101-s2',boss:false}),l=()=>S.draw(dt,m,{path:ART}).includes('body:m1');
  let flat=true;for(let i=0;i<40;i++){flat=l()&&flat;await new Promise(r=>setImmediate(r));}ok(flat,'이름만 같은 일반 몹은 먼저 보여도 2D 그대로');
  const e=S.boss({name:'중간보스 · 같은 이름',nativeId:'mb-zz1',boss:false,midboss:true});ok(await shown(S,e,'zzTest'),'뒤에 나온 진짜 중간보스가 새 3D');ok(l(),'보스가 3D 인 동안에도 그 일반 몹은 2D');ok(S.api.takes(e)&&!S.api.takes(m),'다른 덧씌우기에도 보스만 맡는다고 답함');}
 // 사몽 보스 이름 앞뒤에 붙는 말('보스격 ·', '보스 ·', '준보스 ·', '· 짙은 형상')을 떼고 찾는다. 이름 속의 '·' 는 그대로 둔다
 {const kinds=[{zzDream:row({name:'꿈 · 두 이름 보스',room:r=>!!r.samongR103})}];
  for(const name of ['보스 · 꿈 · 두 이름 보스','보스격 · 꿈 · 두 이름 보스','준보스 · 꿈 · 두 이름 보스 · 짙은 형상','중간보스 · 보스 · 꿈 · 두 이름 보스']){const S=await stage({kid:'zzDream',room:room('zz1',{samongR103:{}}),storage:ON,kinds}),e=S.boss({name});ok(await shown(S,e,'zzDream'),name);}
  {const S=await stage({kid:'zzDream',room:room('zz1',{samongR103:{}}),storage:ON,kinds}),e=S.boss({name:'두 이름 보스'});for(let i=0;i<30;i++){S.draw(dt,e,{path:ART});await new Promise(r=>setImmediate(r));}ok(S.draw(dt,e,{path:ART}).includes(BODY),'이름 일부만 같은 다른 보스는 2D 그대로');}}
 // 고유 스킬(R1346)은 e.attack·e.r61Action 없이 e.r1346CastT(쓴 시각)만 남긴다 → 몸도 시전 자세를 한 번 한다
 {const kinds=[{zzTest:row()}],go=async()=>{const S=await stage({kid:'zzTest',room:room('zz1'),storage:ON,kinds}),e=S.boss({name:'시험 보스'});e.r1346CastT=S.W.time-30;await shown(S,e,'zzTest');return [S,e];},run=(S,e,n,f)=>{const P=[];for(let i=0;i<n;i++){f?.(i);S.draw(dt,e,{path:ART});P.push(S.live().pose);}return P;};
  {const [S,e]=await go();ok(!run(S,e,40).includes('cast'),'오래전에 쓴 스킬로는 시전하지 않음');e.r1346CastT=S.W.time;const P=run(S,e,240),i=P.indexOf('cast'),j=P.lastIndexOf('cast');ok(i>=0&&i<4,'고유 스킬을 쓰는 순간 시전 자세',i);ok(j>40&&j<170&&!P.slice(i,j).some(q=>q!=='cast'),'한 번 끝까지 하고',[i,j]);ok(!P.slice(j+1).includes('cast')&&P.at(-1)==='idle','선 자세로 돌아와 되풀이하지 않음',P.at(-1));
   e.r1346CastT=S.W.time;ok(run(S,e,20).includes('cast'),'다음에 또 쓰면 다시 시전');}
  {const [S,e]=await go();e.r1346CastT=S.W.time;const A=run(S,e,90);const at=S.live().A;ok(A.includes('cast')&&Number.isFinite(at.t),'시전 자세가 도는 중에도 값이 멀쩡함');}
  {const [S,e]=await go();e.attack={elapsed:0,angle:0,castWindup150:.8};e.r1346CastT=S.W.time;const P=run(S,e,70,()=>{e.attack.elapsed+=dt;});ok(!P.includes('cast')&&P.some(q=>/^atk/.test(q)),'때리는 중에 쓰면 때리는 동작을 끊지 않음',[...new Set(P)]);}
  {const [S,e]=await go();e.r1346CastT=S.W.time;run(S,e,12);e.attack={elapsed:0,angle:0,castWindup150:.8};const P=run(S,e,50,()=>{e.attack.elapsed+=dt;});ok(/^atk/.test(P.at(-1)),'시전 중에 때리기 시작하면 때리는 동작으로',P.at(-1));}
  {const [S,e]=await go(),w=()=>{e.moving=true;e.state='chase';e.x+=1.2*dt;e.y+=1.2*dt;};run(S,e,60,w);e.r1346CastT=S.W.time;const P=run(S,e,60,w);ok(P.at(-1)==='walk'&&!P.includes('cast'),'걷는 중에 쓰면 발이 미끄러지지 않게 걷기를 잇는다',[...new Set(P)]);}
  {const [S,e]=await go();e.r1346CastT=S.W.time;run(S,e,8);e.hp=0;e.deadAt=S.W.time;ok(run(S,e,20).at(-1)==='death','시전 중에 쓰러지면 쓰러지는 동작');}
  {const [S,e]=await go();e.r1346CastT=NaN;run(S,e,5);e.r1346CastT='x';run(S,e,5);e.r1346CastT=S.W.time+99;const P=run(S,e,30);ok(!P.includes('cast'),'깨진 값이나 앞날의 시각은 무시',[...new Set(P)]);}}
 // 옆으로 때릴 때 무기가 영웅 머리 위로 지나가지 않게 몸을 더 숙이는 각도(표의 low, 라디안): 큰 보스는 미리보기에서 겨눈 높이보다 게임 옆모습에서 약 13도 높게 나왔다
 {const CARD='assets/r1590/dist05-boss-messenger.glb',go=async(o,clip='atk1',px=1,py=-1)=>{const S=await stage({kid:'zzTest',room:room('zz1'),storage:ON,kinds:[{zzTest:row({glb:CARD,melee:[clip],...o})}]}),e=S.boss({name:'시험 보스'});S.W.player.x=px;S.W.player.y=py;await shown(S,e,'zzTest');
   const L=S.live(),h=()=>(S.bone('handN').y-(L.A.at?.[1]||0))/L.scale,foot=()=>(S.bone('chest').y-(L.A.at?.[1]||0))/L.scale,rest=h();e.attack={elapsed:0,angle:Math.atan2(py,px),castWindup150:.8};let y=NaN,c=NaN,set='',back=NaN;for(let i=0;i<200;i++){e.attack&&(e.attack.elapsed+=dt);S.draw(dt,e,{path:ART});if(L.A.t<=.9&&L.pose===clip){y=h();c=foot();set=L.A.set;}if(e.attack?.elapsed>1.9)e.attack=null;}back=h();return {y,c,set,rest,back};};
  const base=await go({}),low=await go({low:.23});ok(base.set==='SA'&&low.set==='SA','옆으로 때리는 모습',[base.set,low.set]);ok(base.y-low.y>.18&&base.y-low.y<.6,'low 를 적으면 닿는 손이 낮아짐',[base.y,low.y]);ok(Math.abs(base.rest-low.rest)<.03&&Math.abs(base.back-low.back)<.05,'서 있을 때와 끝난 뒤는 그대로',[base.rest,low.rest,base.back,low.back]);
  const one=await go({low:{atk1:.23}}),two=await go({low:{atk2:.23}});ok(Math.abs(one.y-low.y)<.02,'동작마다 따로 적을 수 있음',[one.y,low.y]);ok(Math.abs(two.y-base.y)<.02,'적지 않은 동작은 그대로',[two.y,base.y]);
  for(const v of [NaN,'낮게',null,{atk1:NaN},{atk1:'x'}]){const q=await go({low:v});ok(Math.abs(q.y-base.y)<.02,'잘못 적은 값은 없는 것과 같음 '+String(JSON.stringify(v)),q.y);}
  const big=await go({low:9});ok(Number.isFinite(big.y)&&base.y-big.y<.9,'지나치게 큰 값은 묶임',big.y);const f0=await go({},'atk1',-1,1),f1=await go({low:.23},'atk1',-1,1);ok(f0.y-f1.y>.18,'왼쪽으로 때릴 때도 같음',[f0.y,f1.y,f0.set]);}
 // 제자리에서 멀리 때리는 보스(소환진 검은기둥)는 e.attack 없이 e.rangedWindup 만 센다. 표에 shot 을 적으면 그때마다 적은 동작을 차례로 하고, 적지 않으면 지금처럼 늘 시전 동작
 {const go=async(o,n=5)=>{const S=await stage({kid:'zzTest',room:room('zz1'),storage:ON,kinds:[{zzTest:row(o)}]}),e=S.boss({name:'시험 보스'});await shown(S,e,'zzTest');const P=[];let hit=null;for(let i=0;i<n;i++){const W=1.2;let q='';for(let r=W;r>0;r-=dt){e.rangedWindup=r;S.draw(dt,e,{path:ART});q=S.live().pose;}hit=S.live().A.t;e.rangedWindup=0;P.push(q);for(let j=0;j<150;j++)S.draw(dt,e,{path:ART});}return {P,hit,end:S.live().pose,m:S.live().A.clips};};
  {const {P,end}=await go({});ok(P.join()==='cast,cast,cast,cast,cast'&&end==='idle','적지 않으면 늘 시전 동작',P);}
  {const {P,end}=await go({shot:['atk1','atk2','cast']});ok(P.join()==='atk1,atk2,cast,atk1,atk2'&&end==='idle','적은 차례대로 하고 선 자세로 돌아옴',P);}
  {const {P,hit,m}=await go({shot:['atk1']},1);ok(Math.abs(hit-m.atk1.m.hit)<.05,'세는 시간이 끝나는 때와 닿는 순간이 같음',[P,hit,m.atk1.m.hit]);}
  for(const shot of [[],['없는동작'],'atk1',null,[null,'atk2']]){const {P}=await go({shot},2);ok(P.every(q=>q===(Array.isArray(shot)&&shot.includes('atk2')?'atk2':'cast')),'잘못 적은 값은 건너뜀 '+JSON.stringify(shot),P);}}
 // 그리는 층: 엔진은 1층(먼 바닥)을 그린 뒤 2층(바닥에 누운 그림자와 가구)을, 그 위에 3층(2D 몸과 이펙트)을 그린다. 3D 몸이 2층에 있으면 차례 번호가 더 큰 바닥 그림자가 몸 위에 덧그려진다 → 2D 몸과 같은 3층
 {const S=await stage({kid:'zzTest',room:room('zz1'),storage:ON,kinds:[{zzTest:row()}]}),e=S.boss({name:'시험 보스'});await shown(S,e,'zzTest');const q=S.card();ok(q.visible&&q.layers.mask===1<<3,'3D 몸은 2D 몸과 같은 층(바닥 그림자 위)',q.layers.mask);ok(q.renderOrder===10,'층 안의 차례도 2D 몸 그대로',q.renderOrder);
  let g=null;const go=(n,s)=>{e.moving=true;e.state='chase';for(let i=0;i<n;i++){e.x+=s*1.2*dt;e.y-=s*1.2*dt;S.draw(dt,e,{path:ART});const o=S.r.scene.getObjectByName('r1590-boss3d-ghost');if(o?.visible)g={mask:o.layers.mask,under:o.renderOrder<q.renderOrder};}};go(90,1);go(90,-1);ok(g&&g.mask===1<<3&&g.under,'좌우를 바꿀 때 잠깐 남는 앞 그림도 같은 층에서 몸 바로 밑',g);}
 // 앞뒤 순서: 영웅이 보스보다 카메라에 가까이 서면 영웅이 앞에 보여야 한다. 카드는 깊이를 재지 않고 덧그리므로, 그때만 영웅 바로 뒤 깊이로 재고 영웅 둘레 밖에서는 지금처럼 늘 위에 그린다
 {const S=await stage({kid:'zzTest',room:room('zz1'),storage:ON,kinds:[{zzTest:row()}]}),e=S.boss({name:'시험 보스'}),T=S.T;e.x=6;e.y=6;const P=S.W.player;Object.assign(P,{x:7.2,y:4.8});await shown(S,e,'zzTest');
  const q=S.card(),cam=S.r.camera,ndc=(x,h,y)=>{const v=new T.Vector3(x,h,y).project(cam);return [v.x,v.y,v.z*.5+.5];},at=(x,y)=>{P.x=x;P.y=y;S.draw(dt,e,{path:ART});},
   deep=n=>{const b=q.material.uniforms.uHb?.value,d=q.material.uniforms.uHz?.value;if(!b||!d)return 0;return n[0]>b.x&&n[0]<b.z&&n[1]>b.y&&n[1]<b.w?Math.min(1,Math.max(0,d.x+Math.min(0,(n[1]-d.y)*d.z))):0;},hides=p=>q.material.depthTest===true&&ndc(...p)[2]<deep(ndc(...p));
  // 거의 같은 줄에 나란히 서면 영웅 몸은 온전히 앞에 보이고, 보스 그림은 영웅 가슴 위에만 옅게 겹쳐 무기가 닿은 것이 읽힌다(반듯한 금 없이 서서히)
  const over=()=>S.r.scene.getObjectByName('r1590-boss3d-over'),veil=(x,h,y)=>{const o=over();if(!o?.visible)return 0;const v=o.material.uniforms.uOv.value,n=ndc(x,h,y);if(!(n[2]<deep(n)))return 0;const t=Math.min(1,Math.max(0,(n[1]-v.x)/(v.y-v.x)));return v.z*t*t*(3-2*t);};
  {const x=7.2,y=4.8,H=[.05,.5,.9,1.2,1.4,1.7],V=H.map(h=>veil(x,h,y));ok(H.every(h=>hides([x,h,y])),'옆에 선 영웅: 머리까지 온전히 앞에 보임',H.map(h=>hides([x,h,y])));
   ok(V[0]===0&&V[1]===0&&V[2]<.06&&V[5]>.3&&V[5]<=.6&&V.every((v,i)=>!i||v>=V[i-1]),'무기는 가슴 위에만 옅게, 위로 갈수록 서서히',V.map(v=>+v.toFixed(3)));
   let m=0;for(let h=.05;h<1.8;h+=.02)m=Math.max(m,Math.abs(veil(x,h+.02,y)-veil(x,h,y)));ok(m<.04,'반듯한 금이 없음',m);
   const o=over();ok(o.material.depthTest===true&&o.material.depthFunc===T.GreaterDepth&&o.material.depthWrite===false,'영웅이 가린 자리에만 덧그림',[o.material.depthTest,o.material.depthFunc]);ok(o.layers.mask===q.layers.mask&&o.renderOrder>q.renderOrder&&o.renderOrder<q.renderOrder+1,'같은 층에서 몸 바로 위',[o.layers.mask,o.renderOrder]);ok(o.material.uniforms.tM.value===q.material.uniforms.tM.value&&o.position.equals(q.position)&&o.scale.equals(q.scale)&&q.material.uniforms.uOv.value.z<0,'같은 그림을 같은 자리에, 본디 카드는 그대로');
   const floor=[];for(let i=-3;i<=3;i+=.5)for(let j=-3;j<=3;j+=.5)floor.push([x+i,0,y+j]);ok(!floor.some(hides)&&!floor.some(f=>veil(...f)>0),'옆일 때도 바닥은 보스를 자르지 않음',floor.filter(hides).length);
   at(4.8,7.2);ok(hides([4.8,.4,7.2])&&hides([4.8,1.6,7.2])&&veil(4.8,1.7,7.2)>.3,'왼쪽 옆도 같음');}
  at(4.8,4.8);ok(q.material.depthTest===false&&!over()?.visible,'보스 뒤에 선 영웅: 보스가 위');
  for(const g of [.7,1.2,2.4]){at(6+g,6+g);ok(!over()?.visible,'앞에 선 영웅에는 겹치는 그림이 없음 '+g);const x=6+g,y=6+g,body=[[x,.05,y],[x,.9,y],[x,1.75,y],[x-.2,1.2,y-.2],[x+.25,.05,y+.25],[x+.4,1.1,y-.4],[x-.5,.8,y+.5]];ok(body.every(hides),'앞에 선 영웅의 몸이 보스를 가림 '+g,body.map(hides));
   const D=q.material.uniforms.uHz?.value.x;ok(D>0&&D<=ndc(6,0,6)[2]+1e-3||g<.7,'재는 깊이가 보스 자리보다 멀지 않음 '+g,D);
   const floor=[];for(let i=-3;i<=3;i+=.5)for(let j=-3;j<=3;j+=.5)floor.push([x+i,0,y+j]);ok(!floor.some(hides),'바닥은 보스를 자르지 않음 '+g,floor.filter(hides).length);
   ok(!hides([x+3,2,y-3])&&!hides([x-3,2,y+3]),'영웅 둘레 밖의 벽은 보스를 자르지 않음 '+g);}
  const chest=g=>hides([6+g,1.4,6+g]),thin=()=>!!over()?.visible;at(6.35,6.35);ok(chest(.35)&&!thin(),'조금만 앞이어도 영웅이 앞');at(6.16,6.16);ok(chest(.16)&&!thin(),'경계에서 앞뒤가 깜빡이지 않음(들어간 뒤)');at(6.05,6.05);ok(chest(.05)&&thin(),'거의 같은 줄이면 영웅 앞에 무기가 옅게 겹침');at(6.16,6.16);ok(thin(),'경계에서 앞뒤가 깜빡이지 않음(나온 뒤)');
  at(5.9,5.9);ok(chest(-.1)&&thin(),'아주 조금 뒤여도 영웅이 앞');at(5.7,5.7);ok(!chest(-.3)&&!thin()&&q.material.depthTest===false,'뒤로 물러나면 모두 보스가 위');at(5.86,5.86);ok(q.material.depthTest===false&&!thin(),'뒤쪽 경계도 깜빡이지 않음');at(6,6);ok(chest(0)&&thin(),'같은 자리');
  at(7,7);const h=S.W.player;for(const bad of [null,{x:NaN,y:7},{x:7,y:7,visible:false}]){S.W.player=bad;S.draw(dt,e,{path:ART});ok(q.visible&&q.material.depthTest===false&&!thin(),'영웅 자리를 모르거나 숨은 영웅이면 지금처럼',bad);}S.W.player=h;at(7,7);
  let g=null;const go=(n,s)=>{e.moving=true;e.state='chase';for(let i=0;i<n;i++){e.x+=s*1.2*dt;e.y-=s*1.2*dt;at(e.x+1,e.y+1);const o=S.r.scene.getObjectByName('r1590-boss3d-ghost');if(o?.visible)g=o.material;}};go(90,1);go(90,-1);ok(g&&g.depthTest===true&&g.uniforms.uHz?.value.x===q.material.uniforms.uHz?.value.x,'좌우를 바꿀 때 남는 앞 그림도 영웅 뒤');
  at(6,6);const o9=over();ok(o9.visible,'나란히 서 있음');for(let i=0;i<3;i++){S.W.time+=dt;S.pump();S.r.render({time:S.W.time,commands:[]});}ok(!q.visible&&!o9.visible,'보스가 그려지지 않으면 겹친 그림도 사라짐',[q.visible,o9.visible]);at(6,6);ok(q.visible&&o9.visible,'다시 그려지면 돌아옴');S.W.player=h;
  ok(/gl_FragDepth/.test(q.material.fragmentShader)&&q.material.depthWrite===false,'깊이는 재기만 하고 남기지 않음');ok(!S.api.inspect().lastError,'오류 없음',S.api.inspect().lastError);}
 // 바닥 그림자: 보스 몸은 바닥에 아무 그늘도 드리우지 않아 붙인 종이처럼 떠 보였다. 지금 자세 그대로의 몸 모양을 영웅 그림자(R1600)와 같은 쪽(화면 오른쪽 .50, 뒤 .10~.25)으로 바닥에 눕힌다
 {const go=async(o={},b={})=>{const S=await stage({kid:'zzTest',room:room('zz1'),storage:ON,kinds:[{zzTest:row(o)}]}),e=S.boss({name:'시험 보스',...b});await shown(S,e,'zzTest');return [S,e,()=>S.r.scene.getObjectByName('r1590-boss3d-shade')];};
  const [S,e,shade]=await go(),T=S.T,q=S.card(),d=()=>S.draw(dt,e,{path:ART}),m=shade();ok(m?.visible===true,'3D 보스가 서 있으면 바닥 그림자가 있음',!!m);
  if(m){const u=m.material.uniforms,V=(x,y,z=0)=>new T.Vector3(x,y,z).applyMatrix4(m.matrixWorld);m.updateMatrixWorld(true);
   const up=new T.Vector3(0,0,1).applyQuaternion(m.quaternion),C=[V(-.5,-.5),V(.5,-.5),V(.5,.5),V(-.5,.5)];ok(up.y>.9999,'바닥에 반듯하게 누움',up.toArray());ok(C.every(c=>c.y>0&&c.y<.05),'바닥 바로 위',C.map(c=>c.y));
   ok(m.layers.mask===1<<2&&m.renderOrder<0,'바닥 층에서 몸·가구보다 먼저 그림(몸 위로 올라오지 않음)',[m.layers.mask,m.renderOrder]);ok(m.material.depthTest===true&&m.material.depthWrite===false,'벽 뒤는 가려지고 깊이는 남기지 않음');
   ok(u.tM.value===q.material.uniforms.tM.value,'몸 그림과 같은 그림(동작 그대로)');ok(m.userData.r1055Skip===true&&m.userData.r451===true,'수묵·조명 덧씌우기에서 빠짐');
   // 화면에서의 방향: 키 1 만큼의 그늘이 오른쪽 .5, 뒤 .1~.25
   const cam=S.r.camera,R=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion),x=V(.5,0).sub(V(-.5,0)).normalize(),y=V(0,.5).sub(V(0,-.5)).normalize();ok(x.dot(R)>.9999,'그림판의 가로는 화면 오른쪽',x.toArray());ok(y.dot(new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion))>.5&&Math.abs(y.dot(R))<1e-6,'세로는 화면 뒤쪽',y.toArray());
   ok(Math.abs(u.uL.value.x-.5)<1e-9&&u.uL.value.y>=.1&&u.uL.value.y<=.25,'영웅 그림자와 같은 쪽·같은 길이(뒤로는 조금 더)',u.uL.value.toArray());ok(u.uK.value>.2&&u.uK.value<=.55,'영웅 그림자와 비슷한 짙기',u.uK.value);
   // 그림판이 그림자를 다 담음: 발(0)에서 머리 그림자(키×.5)까지
   const W=Math.abs(q.scale.x),top=u.uG.value.y;ok(top>1.5&&top<=W+.01,'머리까지의 높이',[top,W]);const box=u.uB.value;ok(box.x<=-W*.3&&box.y>=W*.3+.5*top-1e-6&&box.z<0&&box.w>=u.uL.value.y*top,'그림자가 잘리지 않음',box.toArray());
   const foot=V(0,0).sub(new T.Vector3(e.x,0,e.y));ok(Math.abs(foot.dot(R)-(box.x+box.y)/2)<1e-3,'발밑에서 시작',[foot.dot(R),(box.x+box.y)/2]);
   e.x=3;e.y=1;d();m.updateMatrixWorld(true);ok(Math.abs(V(0,0).sub(new T.Vector3(3,0,1)).dot(R)-(u.uB.value.x+u.uB.value.y)/2)<1e-3,'보스를 따라감');
   // 좌우 거울: 그림이 뒤집혀도 그림자는 화면과 같은 모양
   ok(u.uG.value.w===Math.sign(q.scale.x),'그림의 좌우를 따름',[u.uG.value.w,q.scale.x]);
   S.draw(dt,e,{path:ART,alpha:.4});ok(Math.abs(u.uA.value-q.material.uniforms.uA.value)<1e-9&&u.uA.value<.5,'몸이 옅어지면 그림자도',u.uA.value);d();ok(u.uA.value===1,'다시 또렷');
   for(let i=0;i<3;i++){S.W.time+=dt;S.pump();S.r.render({time:S.W.time,commands:[]});}ok(!q.visible&&!m.visible,'보스가 그려지지 않으면 사라짐');d();ok(m.visible,'다시 그려지면 돌아옴');
   e.hp=0;e.deadAt=S.W.time;for(let i=0;i<20;i++)d();ok(m.visible,'쓰러지는 동안에도 있음');for(let i=0;i<400;i++){S.W.time+=dt;S.pump();S.r.render({time:S.W.time,commands:[]});}ok(!q.visible&&!m.visible,'몸이 사라지면 함께 사라짐');ok(!S.api.inspect().lastError,'오류 없음',S.api.inspect().lastError);
   {const src=m.material.fragmentShader;ok(!/for\s*\([^;]*;\s*i\s*<\s*(2[1-9]|[3-9]\d|\d{3})/.test(src),'훑는 횟수는 20 이하');/* 셰이더 말에서 쓸 수 없는 낱말을 이름으로 쓰면 그림자가 통째로 안 나온다(처음에 cast 를 이름으로 써서 게임에서 보이지 않았음) */ok(!/\b(cast|active|filter|input|output|sample|common|partition|half|fixed|goto|inline|noinline|public|static|extern|external|interface|long|short|double|unsigned|superp|union|enum|typedef|template|this|resource|sizeof|namespace|using|asm|class|volatile|patch|subroutine)\b/.test(src+m.material.vertexShader),'셰이더에서 막힌 낱말을 이름으로 쓰지 않음',(src+m.material.vertexShader).match(/\b(cast|active|filter|input|output|sample|common|half|fixed)\b/)?.[0]);}}
  {const [S,e,sh]=await go({hover:.6}),u=sh()?.material.uniforms;ok(u&&Math.abs(u.uG.value.x-.6*S.live().scale)<1e-6,'떠 있는 보스는 뜬 만큼 옆으로 비껴 누움',u?.uG.value.toArray());ok(sh().position.y<.05,'그림자는 그래도 바닥에');}
  for(const [v,k] of [[0,false],[.5,true],[NaN,true],['x',true],[-1,false],[99,true]]){const [S,e,sh]=await go({shade:v}),m=sh();ok(!!m?.visible===k,'표의 shade '+String(v),m?.visible);if(k)ok(m.material.uniforms.uK.value<=.6&&m.material.uniforms.uK.value>0,'짙기는 묶임 '+String(v),m.material.uniforms.uK.value);}
  {const [S,e,sh]=await go({glb:'assets/r1590/dist05-boss-messenger.glb'});const q=S.card(),same=()=>sh().material.uniforms.tM.value===q.material.uniforms.tM.value&&sh().material.uniforms.uG.value.w===Math.sign(q.scale.x),B=[];const w=(n,s)=>{e.moving=true;e.state='chase';for(let i=0;i<n;i++){e.x+=s*1.2*dt;e.y-=s*1.2*dt;S.draw(dt,e,{path:ART});B.push(same());}};w(90,1);w(90,-1);ok(B.every(Boolean),'그림판이 바뀌는 순간에도 늘 지금 몸의 그림자',B.filter(x=>!x).length);
   const m=sh();e.hp=0;S.W.room=room('zz9')?{...S.W.room,id:'elsewhere',enemies:[]}:S.W.room;for(let i=0;i<5;i++){S.W.time+=dt;S.pump();S.r.render({time:S.W.time,commands:[]});}ok(!m.visible,'다른 지역으로 가면 남지 않음');}}
 // 가는 무기(도끼·갈고리·메스)는 옅으면 영웅 뒤에 숨어 보인다. 표에 over 를 적은 보스만 허리부터 더 진하게 겹친다
 {const go=async o=>{const S=await stage({kid:'zzTest',room:room('zz1'),storage:ON,kinds:[{zzTest:row(o)}]}),e=S.boss({name:'시험 보스'}),T=S.T;e.x=6;e.y=6;Object.assign(S.W.player,{x:7.2,y:4.8});await shown(S,e,'zzTest');S.draw(dt,e,{path:ART});const u=S.r.scene.getObjectByName('r1590-boss3d-over').material.uniforms.uOv.value,y=h=>new T.Vector3(7.2,h,4.8).project(S.r.camera).y;return {k:u.z,at:h=>{const t=Math.min(1,Math.max(0,(y(h)-u.x)/(u.y-u.x)));return u.z*t*t*(3-2*t);}};};
  const d=await go({}),o=await go({over:.7});ok(Math.abs(d.k-.35)<1e-9&&d.at(.8)===0,'적지 않으면 가슴 위에만 .35',[d.k,d.at(.8)]);ok(Math.abs(o.k-.7)<1e-9&&o.at(.4)===0&&o.at(.8)>.2&&o.at(1.2)>.69,'적으면 허리부터 적은 세기로',[o.k,o.at(.4),o.at(.8),o.at(1.2)]);
  for(const [v,w] of [[2,.9],[-1,.35],[0,.35],[NaN,.35],['.7',.35],[null,.35]]){const q=await go({over:v});ok(Math.abs(q.k-w)<1e-9,'잘못 적은 값 '+String(v),q.k);}}
 // ⑤ 잘못 적은 줄은 건너뛰고 나머지는 살린다. 원래 표의 보스를 덮어쓰지 못한다
 {const kinds=[null,'x',{zzBad:null,zzNoGlb:row({glb:''}),zzNoName:row({name:''}),zzNoFit:row({fit:NaN}),zzNoSize:row({size:null}),balrog:row({glb:'assets/none.glb'}),zzThrow:row({name:'던지는 방',room:()=>{throw Error('방');}}),zzTest:row()}],S=await stage({kid:'zzTest',room:room('zz1'),storage:ON,kinds}),e=S.boss({name:'시험 보스'}),K=S.api.kinds;
  ok(await shown(S,e,'zzTest'),'망가진 줄이 섞여 있어도 성한 보스는 나옴');ok(!['zzBad','zzNoGlb','zzNoName','zzNoFit','zzNoSize'].some(k=>k in K),'망가진 줄은 빠짐',Object.keys(K).filter(k=>k.startsWith('zz')));ok(K.balrog==='assets/r1590/dist06-boss-balrog.glb','원래 보스는 덮어쓰지 못함');}
 // ⑥ 부별 표 파일 자체: 이름표가 서로 겹치지 않고, 모델 파일과 검사 표가 짝을 이룬다
 {const vm=require('node:vm'),W={};W.window=W;vm.createContext(W);for(const f of FILES)vm.runInContext(read('r96/client-source/'+f)||'0',W);const L=W.__STORYWORLD_BOSS3D_KINDS__||[],ids=[...L].flatMap(q=>Object.keys(q)),dir=R('r96/qa/r1591/kinds'),B=Object.assign({},...(fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>f.endsWith('.cjs')).map(f=>require(path.join(dir,f))):[]));
  ok(L.length===FILES.length,'파일마다 표 하나',L.length);ok(new Set(ids).size===ids.length,'같은 이름표를 두 부에서 쓰지 않음');{const A=Object.assign({},...L),seen=new Map(),dup=[];/* 페르소나처럼 지금 영웅에 따라 얼굴이 바뀌는 보스만 같은 이름을 나눠 가질 수 있다: 어느 영웅이든 둘이 함께 맞는 일이 없고, 서로 자기만 맞는 영웅이 있어야 한다 */const apart=(p,q)=>{if(typeof p.room!=='function'||typeof q.room!=='function')return false;const V=['hwando','slayer','neon','seoha','michaela','lauren','hunter','gunner','ego','persona',''].map(h=>{W.player={hero:h};return [!!p.room({id:'cult03',samongR103:true}),!!q.room({id:'cult03',samongR103:true})];});return !V.some(v=>v[0]&&v[1])&&V.some(v=>v[0])&&V.some(v=>v[1]);};ok(!apart({room:r=>!!r.samongR103},{room:r=>!!r.samongR103})&&!apart({},{})&&!apart({room:()=>false},{room:()=>true}),'같은 곳에 함께 나올 두 줄은 여전히 걸러 냄');for(const id of ids)for(const z of [].concat(A[id].zone)){const k=[z,A[id].name,typeof A[id].room].join('|');const B0=(seen.get(k)||[]).filter(o=>!apart(A[o],A[id]));if(B0.length)dup.push([B0[0],id]);seen.set(k,[...(seen.get(k)||[]),id]);}ok(!dup.length,'한 지역에 같은 이름의 보스가 두 줄로 적히지 않음',dup);}ok(ids.every(id=>fs.existsSync(R('r96/runtime-text/'+Object.assign({},...L)[id].glb))),'모델 파일이 있음');ok(ids.every(id=>B[id]),'보스마다 검사 줄이 있음',ids.filter(id=>!B[id]));}
 console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
