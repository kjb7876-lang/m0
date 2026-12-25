// R1835 보스 분신(R61: 17초마다 하나, 같은 때 둘까지)과 새 3D(Node, GPU 없음). 무대는 r1590 것을 그대로 쓴다.
//  분신은 본체와 이름이 같다. 새 3D 몸은 보스마다 하나뿐이라, 분신이 먼저 그려지는 장면에서는 분신이 본체의 3D 를 빼앗고 본체가 2D 그림으로 돌아갔다(실전 점검: 아르벨리아 720장면 가운데 273장면).
//  → 본체의 3D 는 언제나 본체 것이고, 분신은 그림과 모양을 본체와 나눠 쓰는 제 몸을 따로 가진다.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{stage,ROOT,KINDS:TABLES}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,K='fallenKnight';
const room=(o={})=>({id:'last301',layer:'STORY',enemies:[],...o}),tick=()=>new Promise(r=>setImmediate(r));
const clone=(S,o={})=>S.boss({id:'c1',name:'타락천사 기사',boss:false,r61Clone:true,r61Summon:{kind:'clone',owner:'b1'},r61CloneSource:'x',hp:60,maxHp:60,x:2,y:1,...o});
/** 한 장면: 적 여럿의 명령을 주어진 차례로 넣는다. 돌려주는 것은 2D 로 남은 적 */
const draw=(S,list)=>{S.W.time+=dt;S.pump();const c=list.flatMap(e=>S.cmds(e).filter(q=>String(q.key).includes(':'+e.id)||String(q.key)==='body:'+e.id));S.r.render({time:S.W.time,commands:c});S.frame++;return S.r.commands.drawn.map(q=>String(q.key)).filter(k=>k.startsWith('body:')).map(k=>k.slice(5));};
const run=async(S,list,m,every)=>{let l=[];for(let i=0;i<m;i++){l=draw(S,list);every?.(l,i);await tick();}return l;};
const live=(S,id)=>S.api.live(id),of=(S,eid)=>[K,K+'~1',K+'~2'].map(k=>live(S,k)).find(L=>L?.eid===eid&&L.state==='ready'&&L.quad?.visible);
const cards=S=>S.r.scene.children.filter(o=>o.name==='r1590-boss3d-card'&&o.visible).length;
const start=async(o={})=>{const S=await stage({kid:K,room:room(o.room),storage:o.storage||ON,tier:o.tier,...o.stage}),e=S.boss();await S.ready(e);return [S,e];};
(async()=>{
 // ① 분신이 먼저 그려져도 본체는 한 장면도 2D 로 돌아가지 않는다
 {const [S,e]=await start();await run(S,[e],20);const c=clone(S);let lost=0,moved=0;await run(S,[c,e],90,l=>{if(l.includes('b1'))lost++;if(live(S,K).eid!=='b1')moved++;});
  ok(lost===0,'분신이 먼저 그려져도 본체는 늘 3D',lost);ok(moved===0,'본체의 3D 몸은 주인이 바뀌지 않음',moved);
  // ② 분신도 제 3D 몸으로 나온다
  const l=await run(S,[c,e],5);ok(l.length===0,'분신도 2D 그림이 남지 않음',l);ok(!!of(S,'c1')&&of(S,'c1')!==of(S,'b1'),'분신은 본체와 다른 몸');ok(cards(S)===2,'그림판 두 장',cards(S));
  const B=of(S,'b1'),C=of(S,'c1')||{};ok(C.x===2&&C.y===1&&B.x===0&&B.y===0,'저마다 제자리',[C.x,C.y,B.x,B.y]);
  ok(C.mesh?.geometry===B.mesh.geometry&&C.mat?.map===B.mat.map,'모양과 그림은 본체와 나눠 씀');ok(C.mat&&C.mat!==B.mat&&C.mesh.skeleton!==B.mesh.skeleton,'물감 값과 뼈는 따로');ok(S.log.fetch===1,'모델은 한 번만 받음',S.log.fetch);
  // ③ 동작은 따로: 본체가 베는 동안 분신은 서 있고, 그 반대도
  e.attack={angle:0,elapsed:0,windup:.8,duration:1.6,castWindup150:.8};for(let i=0;i<20;i++){e.attack.elapsed+=dt;draw(S,[c,e]);}ok(!!B.act&&!C.act,'본체만 벤다',[B.pose,C.pose]);
  e.attack=null;await run(S,[e,c],200);c.attack={angle:0,elapsed:0,windup:.8,duration:1.6,castWindup150:.8};for(let i=0;i<20;i++){c.attack.elapsed+=dt;draw(S,[e,c]);}ok(!B.act&&!!C.act,'분신만 벤다',[B.pose,C.pose]);c.attack=null;
  // ④ 분신이 쓰러지면 제자리에서 3D 로 쓰러지고 본체는 그대로
  S.kill(c);let two=0;await run(S,[e],30,()=>{if(C.quad?.visible&&C.pose==='death')two++;});ok(two>=29,'분신도 3D 로 쓰러짐',two);ok(B.quad.visible&&B.pose!=='death'&&live(S,K).eid==='b1','본체는 그대로 서 있음',B.pose);
  await run(S,[e],400);ok(!C.quad?.visible&&cards(S)===1,'다 쓰러진 분신은 사라짐');
  // ⑤ 다음 분신은 비운 자리를 다시 쓴다(몸을 또 짓지 않음), 앞 분신의 자세가 남지 않는다
  const c2=clone(S,{id:'c2',x:-3,y:2});await run(S,[c2,e],20);ok(of(S,'c2')===C&&C.pose!=='death'&&C.deadAt==null,'다음 분신은 같은 자리에서 새로 섬',C.pose);
  // ⑥ 처치가 아니라 그냥 사라진 분신은 바로 사라진다
  S.W.room.enemies=S.W.room.enemies.filter(q=>q!==c2);await run(S,[e],2);ok(cards(S)===1,'그냥 사라진 분신은 바로 사라짐');
  // ⑦ 분신 둘은 저마다 3D, 셋째는 2D 로 남는다(같은 때 둘까지라는 게임 규칙의 경계)
  const a1=clone(S,{id:'a1',x:1}),a2=clone(S,{id:'a2',x:3}),a3=clone(S,{id:'a3',x:5});const l3=await run(S,[a1,a2,a3,e],60);ok(l3.join()==='a3','둘까지 3D, 셋째만 2D',l3);ok(cards(S)===3,'그림판 세 장',cards(S));
  // ⑧ 본체가 먼저 쓰러져도 분신은 제 몸 그대로
  S.kill(e);await run(S,[a1,a2,a3],20);ok(live(S,K).pose==='death'&&of(S,'a1')?.pose!=='death'&&!!of(S,'a2'),'본체가 쓰러져도 분신의 몸은 그대로',[live(S,K).pose,of(S,'a1')?.pose]);
  ok(S.finite()&&!S.api.inspect().lastError,'오류 없음',S.api.inspect().lastError);
  // ⑨ 지역을 떠나면 분신 몸을 먼저 치우고, 나눠 쓰던 그림·모양은 본체가 치워질 때 한 번만 돌려준다
  const M=live(S,K);let map=0,geo=0;M.mat.map.addEventListener('dispose',()=>map++);M.mesh.geometry.addEventListener('dispose',()=>geo++);S.W.room={id:'dist05',layer:'STORY',enemies:[]};await run(S,[],3);ok(cards(S)===0&&!live(S,K+'~1')&&!live(S,K+'~2'),'지역을 떠나면 분신 몸을 치움');ok(map===0&&geo===0,'그때 본체의 그림·모양은 남음',[map,geo]);
  S.W.time+=1e4;await run(S,[],3);ok(!live(S,K)&&map===1&&geo===1,'본체를 치울 때 한 번만 돌려줌',[map,geo]);}
 // ⑩ 이름 뒤에 '· 분신' 이 붙어 있어도 같다
 {const [S,e]=await start();const c=clone(S,{name:'타락천사 기사 · 분신'});const l=await run(S,[c,e],40);ok(l.length===0&&!!of(S,'c1')&&live(S,K).eid==='b1',"이름이 '· 분신' 이어도 3D",l);}
 // ⑪ 모델을 받기 전에 나온 분신: 멈추지 않고 2D 로 있다가, 본체와 함께 3D 가 된다
 {const S=await stage({kid:K,room:room(),storage:ON}),e=S.boss(),c=clone(S);let first=null;const l=await run(S,[c,e],90,q=>first??=q);ok(first.length===2,'받는 동안은 둘 다 2D',first);ok(l.length===0&&live(S,K).eid==='b1'&&!!of(S,'c1'),'받은 뒤에는 둘 다 3D',l);ok(!S.api.inspect().lastError,'오류 없음',S.api.inspect().lastError);}
 // ⑫ 이름이 같은 적 둘(분신이 아님): 먼저 잡은 쪽이 끝까지 지킨다
 {const [S,e]=await start();await run(S,[e],10);const o=S.boss({id:'z9',x:3});let lost=0;const l=await run(S,[o,e],40,q=>{if(q.includes('b1'))lost++;});ok(lost===0&&l.join()==='z9','이름이 같은 다른 적이 먼저 그려져도 자리를 지킴',[lost,l]);}
 // ⑬ 느린 기기(R1023 1단계): 이번 싸움을 2D 로 끝까지 가기로 했으면 분신이 나와도 그대로 2D, 기기가 나아져도 싸움 도중에는 바꾸지 않는다
 {const S=await stage({kid:K,room:room(),tier:1}),e=S.boss();await run(S,[e],20);const c=clone(S);S.W.tier90=3;const l=await run(S,[c,e],60);ok(l.includes('b1')&&l.includes('c1'),'느린 기기의 싸움은 둘 다 2D 로 끝까지',l);}
 // ⑭ 2D 단추를 누르면 둘 다 바로 2D, 다시 켜면 둘 다 3D
 {const [S,e]=await start(),c=clone(S);await run(S,[c,e],40);S.master.set(false);const off=await run(S,[c,e],2);S.master.set(true);const on=await run(S,[c,e],40);ok(off.length===2&&on.length===0,'2D·3D 단추는 분신에게도 같이',[off,on]);
  ok(S.api.takes(c)===true&&S.api.takes(e)===true,'다른 덧씌우기에게 분신도 맡았다고 알림');const q=S.api.inspect();ok(q.loaded.join()===K&&q.stats.loads===1,"단추의 '불러오는 중' 셈에는 분신을 넣지 않음",q.loaded);}
 // ⑮ 사몽 방의 이름은 적을 빌려 온 지역이 아니라 그 편이 빌린 터(host)다: 표에 빌려 온 지역을 적으면 실제 사몽에서는 한 번도 3D 로 나오지 않는다
 {const host=new Set([...fs.readFileSync(path.join(ROOT,'r96/client-source/samong-r103.js'),'utf8').matchAll(/host:'([^']+)'/g)].map(m=>m[1]));ok(host.size>10,'사몽 편마다의 터',host.size);
  const W={window:{}};W.window.window=W.window;const bad=[];let m=0;for(const f of TABLES)require('node:vm').runInNewContext(fs.readFileSync(f,'utf8'),W);for(const t of W.window.__STORYWORLD_BOSS3D_KINDS__)for(const [k,q] of Object.entries(t)){let d=false;try{d=typeof q.room==='function'&&!!q.room({samongR103:{}});}catch(e){}if(!d)continue;m++;for(const z of [].concat(q.zone))if(!host.has(z))bad.push(k+'@'+z);}ok(m>15&&!bad.length,'사몽 보스 표의 지역은 모두 실제 터',[m,bad]);}
 // ⑯ 불타는 보스가 재로 흩어질 때: 같은 높이라면 날개 끝이 몸통보다 먼저 사라진다(발록이 다 사라진 뒤 날개 조각 하나가 공중에 남던 것)
 {const src=fs.readFileSync(path.join(ROOT,'r96/client-source/boss3d-atelier-r1590.js'),'utf8'),m=src.match(/#ifdef HOT9\nif\(uDis9>0\.\)\{float q=[^,]+,([^;]*?)d9=([^;]+);/);ok(!!m,'흩어지는 식을 찾음');
  const js=x=>x.replace(/\bclamp\(/g,'C(').replace(/\babs\(/g,'Math.abs(').replace(/vP9\.x/g,'x').replace(/vH9/g,'h').replace(/uDis9/g,'u'),d=new Function('q','x','h','u','C',`${m[1]?'const '+js(m[1]).replace(/,$/,'')+';':''}return ${js(m[2])};`),D=(q,x,h,u)=>d(q,x,h,u,(v,a,b)=>Math.min(b,Math.max(a,v)));
  let all0=true,all1=true;for(let q=0;q<=1;q+=.05)for(let x=-3;x<=3;x+=.25)for(let h=0;h<=4;h+=.2){if(!(D(q,x,h,0)>=0))all0=false;if(D(q,x,h,1)>=0)all1=false;}ok(all0,'흩어지기 전에는 빠진 자리가 없음');ok(all1,'끝나면 한 조각도 남지 않음');
  const gone=(q,x,h)=>{for(let u=0;u<=1.0001;u+=.01)if(D(q,x,h,u)<0)return u;return 9;};const W=[.4,.9,1.5].map(h=>[gone(.72,2.1,h),gone(.28,0,h)]);ok(W.every(([w,b])=>w<b),'가장 질긴 날개 끝도 같은 높이의 가장 여린 몸통보다 먼저',W);}
 console.log(fail?`\nr1835 분신: FAIL ${fail}/${n}`:`\nr1835 분신: ALL PASS ${n}`);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
