// R1672 지역마다 다른 적의 접근 방식 — 진짜 게임(빌드된 site)을 Node 안에서 켜서 도는 검사. 그림·GPU·손맛 검증은 아니다.
//  · 정상 입장(777 지역 이동)으로 들어가 대형이 실제 지도에서 서는지, 다가가면 깨어나 때리는지, 뒤에서 나타나는지, 집결이 그 지역 모양인지 본다.
//  · 회귀: 분대가 흩어지지 않는다(R170), 끄면 R373 분대 그대로, 맘몬의 금고(표에 없음)는 손대지 않는다.
const fs=require('fs'),path=require('path'),{createHarness}=require('../harness.cjs');
const checks=[],ok=(n,p,d)=>{checks.push({n,p:!!p});console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,500)));};
const hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),KEY='storyworld.r1672.press';
(async()=>{
 const h=createHarness({timeoutMs:900000}),run=s=>h.run(s);
 // 하네스의 가짜 그림은 모두 1024×1024 라, 그보다 큰 원화 시트를 쓰는 적은 자세 칸이 그림 밖으로 나가 '공격 그림 없음'으로 막힌다 → 진짜 파일 머리에서 크기를 읽어 준다
 const sizeOf=file=>{let fd;try{fd=fs.openSync(file,'r');const b=Buffer.alloc(64);fs.readSync(fd,b,0,64,0);const k=b.toString('latin1',12,16);if(b.toString('latin1',1,4)==='PNG')return[b.readUInt32BE(16),b.readUInt32BE(20)];if(k==='VP8X')return[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(k==='VP8 ')return[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];if(k==='VP8L'){const v=b.readUInt32LE(21);return[1+(v&16383),1+((v>>>14)&16383)];}}catch(_){}finally{if(fd!==undefined)fs.closeSync(fd);}return null;};
 {const I=h.context.Image,seen=new Map();h.context.Image=class extends I{get src(){return super.src;}set src(s){const f=decodeURIComponent(String(s).replace(/^https?:\/\/[^/]+\//,'').replace(/^\.\//,'').split(/[?#]/)[0]);if(!seen.has(f))seen.set(f,/^(data|blob):/.test(f)?null:sizeOf(path.join(h.site,f)));const d=seen.get(f);if(d){this.naturalWidth=this.width=d[0];this.naturalHeight=this.height=d[1];}super.src=s;}};}
 const boot=await h.boot();if(!boot.booted)throw Error('boot '+JSON.stringify(boot.errors));
 // 브라우저처럼 모두 실린 뒤 load 를 알린다(하네스는 알리지 않는다). 늦게 감싸는 파일 50여 개가 이때 선다
 h.context.document.readyState='complete';for(const f of [...(h.context._events?.load||[])])f({type:'load'});
 // 예약 함수는 게임 시간만큼 직접 돌린다(하네스는 모아 두기만 한다)
 let clock=0;const pump=dt=>{clock+=dt*1000;for(const [id,t] of [...h.timerTasks]){t.due??=clock+(+t.ms||0);if(clock>=t.due){h.timerTasks.delete(id);try{t.f();}catch(_){}}}};
 const skip=()=>run('for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);');
 await run("newGame('hwando')");skip();await run("__STORYWORLD_CHEAT777__.activate('777')");skip();
 run("(()=>{let s=11;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};})()");
 const T=()=>run('window.__STORYWORLD_PRESS_R1672__');ok('빌드된 게임에 모듈이 실려 있다',!!T());if(!T()){console.log('R1672 play 0/'+checks.length);process.exit(1);}
 const go=async z=>{h.context.__z=z;await run("__STORYWORLD_CHEAT777__.go(__z,'STORY')");if(run('__STORYWORLD_PROGRESSION_R71__.difficultyState().open')){run("__STORYWORLD_PROGRESSION_R71__.selectDifficulty('normal')");await run('__STORYWORLD_PROGRESSION_R71__.confirmDifficulty()');}skip();return run('zone');};
 // 그림은 약속(Promise)으로 준비되므로 틈틈이 쉬어 준다(안 쉬면 자세 그림이 끝내 준비되지 않아 적이 못 때리는 것처럼 보인다)
 const rest=()=>new Promise(r=>setImmediate(r)),step=async(sec,each)=>{const n=Math.max(1,Math.round(sec*30));for(let i=0;i<n;i++){run('player.hp=typeof maxHP==="function"?maxHP():player.hp;tick(1/30)');pump(1/30);skip();if(i%5===4)await rest();if(each&&each(i)===false)return i;}await rest();return n;};
 const squads=()=>{const I=T().inspect(),all=run('room.enemies');return I.squads.filter(q=>!String(q.id).startsWith('rally')).map(q=>{const l=all.filter(e=>e.squadR373===q.id&&e.hp>0&&!e.r170Tower&&e.r446Pillar===undefined);return{...q,l,ab:l.map(e=>({a:(e.x-q.x)*q.tx+(e.y-q.y)*q.ty,b:-(e.x-q.x)*q.ty+(e.y-q.y)*q.tx,s:e.spawnState}))};});};
 const hero=()=>run('({x:player.x,y:player.y})'),
  // 영웅을 옮긴다. 군무(R706)가 막 끝나며 제자리로 되돌려 놓으면 다시 옮긴다
  warp=async(x,y)=>{for(let k=0;k<8;k++){run(`player.x=${x};player.y=${y};player.nav=[]`);await step(1/30);if(hyp(hero(),{x,y})<2)return true;}return false;};
 const free=(x,y,r=.3)=>!run(`blocked(${x},${y},${r},room)`),reach=e=>run(`(()=>{const a=room.exploration.entry,b={x:${e.x},y:${e.y}};if(clearLine(a,b,room))return true;const p=findPath({x:a.x,y:a.y},b,room,.3);return !!(p&&p.length);})()`);
 // 늦게 서는 감싸기(R1547 등)까지 한 번 세워 둔다
 await go('dist02');for(let i=0;i<120;i++)pump(.25);await step(.5);

 const span=(l,k)=>Math.max(...l.map(p=>p[k]))-Math.min(...l.map(p=>p[k]));
 const SIGN={ring:q=>q.ab.filter(p=>Math.hypot(p.a,p.b)>1.9).length>=5&&!q.ab.some(p=>p.a<-1.2&&Math.abs(p.b)<.9),noose:q=>q.ab.filter(p=>Math.hypot(p.a,p.b)>3).length>=5,pincer:q=>q.ab.filter(p=>p.b<-1).length>=2&&q.ab.filter(p=>p.b>1).length>=2&&!q.ab.some(p=>Math.abs(p.b)<.4),front:q=>span(q.ab,'b')>=2.4&&span(q.ab,'b')>span(q.ab,'a')*1.6,rear:q=>q.l.filter(e=>e.spawnState==='hidden').length===3,
  file:q=>span(q.ab,'a')>=4.2&&span(q.ab,'b')<=1.3,ahead:q=>span(q.ab,'a')<=2.4&&span(q.ab,'b')<=3.4,wind:q=>q.ab.every(p=>p.b>.8)||q.ab.every(p=>p.b<-.8),swirl:q=>q.ab.filter(p=>Math.hypot(p.a,p.b)>1.8).length>=5&&q.ab.some(p=>p.a<-1.2),guard:q=>Math.max(...q.ab.map(p=>p.a))-Math.min(...q.ab.map(p=>p.a))>=3,near:q=>q.ab.every(p=>Math.hypot(p.a,p.b)<=3.2),late:q=>q.ab.every(p=>Math.hypot(p.a,p.b)<=3.2)};
 // ① 대형이 진짜 지도에 선다
 const plan=[['dist01','ring'],['kair07','noose'],['dist03','pincer'],['dist05','front'],['murder02','rear'],['cult02','file'],['ep1b09','ahead'],['kair01','wind'],['murder03','swirl'],['kair04','guard'],['cult01','near']];const seen={};
 for(const [z,form] of plan){const got=await go(z);await step(.6);const q=squads().filter(q=>q.l.length>=4);const hit=q.filter(q=>q.form===form&&SIGN[form](q));seen[z]=q.length;
  ok(`① ${z}: 분대가 '${form}' 모양으로 선다`,got===z&&q.length>=3&&q.every(s=>s.placed)&&hit.length>=Math.ceil(q.length/2),{got,squads:q.map(s=>[s.form,+s.half.toFixed(1),s.ab.map(p=>[+p.a.toFixed(1),+p.b.toFixed(1)].join(','))]).slice(0,4)});
  const bad=q.flatMap(s=>s.l).filter(e=>!free(e.x,e.y,.27)||!reach(e));ok(`① ${z}: 모두 빈 바닥이고 입구에서 걸어갈 수 있다`,!bad.length,bad.map(e=>[e.name,+e.x.toFixed(1),+e.y.toFixed(1)]));
  const en=run('room.exploration.entry'),dn=Math.min(...run('room.enemies').filter(e=>e.hp>0&&e.squadR373&&!e.boss).map(e=>hyp(e,en)));ok(`① ${z}: 입구 바로 앞(4칸)에는 서지 않는다`,dn>=4,+dn.toFixed(1));}
 {await go('cult05');await step(.6);const f=new Set(squads().map(q=>q.form));ok('① cult05(만화경): 한 지역에 여러 대형이 섞여 있다',f.size>=3,[...f]);}

 // ② 다가가면 깨어나 때린다(서서 구경만 하는 적이 되지 않는다)
 h.context.__hk=1e-6;run('(()=>{const b=hitEnemy;hitEnemy=function(e,a,...r){return b.call(this,e,(+a||0)*__hk,...r);};})()');/* 777 영웅은 한 방에 다 쓰러뜨리므로, 때리는지 볼 때만 영웅 피해를 거의 0 으로 */
 for(const z of ['dist01','kair07','cult02','u204','kair02']){await go(z);await step(.6);const q=squads().filter(q=>q.l.length>=4).sort((a,b)=>hyp(a,run('room.exploration.entry'))-hyp(b,run('room.exploration.entry')))[0];const b=q.l.map(e=>[e.x,e.y]);
  await step(1);const still=q.l.every((e,i)=>Math.hypot(e.x-b[i][0],e.y-b[i][1])<.35);
  await warp(q.x,q.y);let starts=0;const lastA=new Set();await step(9,()=>{for(const e of q.l){if(e.hp>0)e.hp=e.maxHp;}for(const e of q.l){const on=!!(e.attack||e.rangedWindup>0||e.r1210?.mode);if(on&&!lastA.has(e)){starts++;lastA.add(e);}else if(!on)lastA.delete(e);}});
  const awake=T().inspect().squads.find(s=>s.id===q.id)?.awake,moved=q.l.filter((e,i)=>e.hp<=0||Math.hypot(e.x-b[i][0],e.y-b[i][1])>.4||Math.hypot(e.x-q.x,e.y-q.y)<=1.7).length;ok(`② ${z}: 깨기 전엔 제자리, 다가가면 모두 나서서 9초 안에 여섯 번 넘게 공격을 시작한다`,still&&awake===true&&moved>=q.l.length-1&&starts>=6,{still,awake,moved,starts});}
 h.context.__hk=1;
 // ③ 뒤에서 나타남
 {await go('murder02');await step(.6);const q=squads().filter(q=>q.form==='rear'&&q.l.filter(e=>e.spawnState==='hidden').length===3)[0];if(!q)ok('③ 숨은 셋이 있는 분대',false);else{const p={x:q.x-q.tx*3.6,y:q.y-q.ty*3.6},w=free(p.x,p.y)?p:q;const hid=q.l.filter(e=>e.spawnState==='hidden');await warp(w.x,w.y);const t0=run('time');await step(.2);const H=hero();
   ok('③ 숨은 셋이 나타나되 붙어서 나오지 않고, 나타난 뒤 .5초는 치지 않는다',hid.every(e=>e.spawnState==='active'&&e.graceUntil>t0+.5)&&hid.every(e=>hyp(e,H)>=2.2),hid.map(e=>[e.spawnState,+hyp(e,H).toFixed(1),+(e.graceUntil-t0).toFixed(2)]));
   const behind=hid.filter(e=>(e.x-H.x)*q.tx+(e.y-H.y)*q.ty<.5).length;ok('③ 적어도 둘은 영웅이 걸어온 쪽이나 옆에서 나온다',behind>=2,hid.map(e=>+((e.x-H.x)*q.tx+(e.y-H.y)*q.ty).toFixed(1)));}}
 // ④ 집결
 for(const [z,test] of [['dist01',(l,H)=>new Set(l.map(e=>Math.floor((Math.atan2(e.y-H.y,e.x-H.x)+Math.PI)/(Math.PI/2))%4)).size>=3],['dist03',(l,H,u)=>{const s=l.map(e=>-(e.x-H.x)*u.y+(e.y-H.y)*u.x);return s.filter(v=>v>1).length>=2&&s.filter(v=>v<-1).length>=2;}],['dist05',(l,H,u)=>l.filter(e=>(e.x-H.x)*u.x+(e.y-H.y)*u.y>.5).length>=l.length*.75]]){
  await go(z);await step(.5);const before=run('room.enemies').filter(e=>e.hp>0&&!e.boss&&!e.midboss).length,g=run('room.exploration.worldWardR81.gatherAnchor');h.context.__toasts=[];run('if(!window.__t0){window.__t0=toast;toast=function(t){__toasts.push(String(t));return window.__t0.apply(this,arguments);};}');await warp(g.x,g.y);const n=await step(3,()=>run("__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase")!=='rally');await step(.1);
  const phase=run("__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase"),H=hero(),d=run("room.exploration.worldR74.doors.find(d=>d.id===(room.exploration.bossDoorId||'door-0'))"),k=hyp(d,H)||1,u={x:(d.x-H.x)/k,y:(d.y-H.y)/k},l=run('room.enemies').filter(e=>e.hp>0&&e.spawnState==='active'&&!e.boss&&!e.midboss&&!e.wardChampionR81&&!e.persona);
  ok(`④ ${z}: 집결이 그 지역 모양으로 선다`,phase==='rally'&&l.length>=4&&test(l,H,u),{phase,n,l:l.map(e=>[+(e.x-H.x).toFixed(1),+(e.y-H.y).toFixed(1)]),u});
  ok(`④ ${z}: 집결한 적은 빈 바닥이고 영웅에 붙어 나오지 않으며 수가 줄거나 늘지 않는다`,l.every(e=>free(e.x,e.y,.26)&&hyp(e,H)>=2.2)&&run('room.enemies').filter(e=>e.hp>0&&!e.boss&&!e.midboss).length===before,{min:+Math.min(...l.map(e=>hyp(e,H))).toFixed(2),before});
  ok(`④ ${z}: 집결 안내 글은 한 번`,h.context.__toasts.filter(t=>/집결했습니다|둘러쌌|양옆|막아섰/.test(t)).length===1,h.context.__toasts);
  // 다 쓰러뜨리면 문으로 넘어간다(숨은 적이 남아 진행이 막히지 않는다)
  let done=false;await step(40,i=>{if(i%6===0)run("room.enemies.forEach(e=>{if(e.hp>0&&!e.boss&&!e.midboss&&e.spawnState==='active'&&!(time<e.graceUntil)){e.hp=0;killEnemy(e);}})");done=run("__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase")==='door';return !done;});ok(`④ ${z}: 적을 다 쓰러뜨리면 문 단계로 넘어간다`,done,run('room.enemies').filter(e=>e.hp>0&&!e.boss).map(e=>[e.name,e.spawnState]).slice(0,6));}

 // ⑤ 회귀: 손대지 않는 곳과 끈 상태
 {await go('ep1b06');await step(.6);const I=T().inspect();ok('⑤ 맘몬의 금고(표에 없는 지역)는 손대지 않는다',I.zone===null&&!I.squads.length,I.zone);}
 {T().set({on:false});await go('ep1b04');await step(.6);const by=new Map();for(const e of run('room.enemies'))if(e.squadR373&&e.hp>0&&!e.r446Pillar){if(!by.has(e.squadR373))by.set(e.squadR373,[]);by.get(e.squadR373).push(e);}const wide=[...by.values()].filter(l=>l.length>=4).map(l=>{const c={x:l.reduce((s,e)=>s+e.x,0)/l.length,y:l.reduce((s,e)=>s+e.y,0)/l.length};return Math.max(...l.map(e=>hyp(e,c)));});
  ok('⑤ 끄면 R373 분대가 뭉친 그대로다(여섯이 4.2칸 안, 흩어지지 않음)',wide.length>=3&&wide.every(v=>v<=4.2)&&!T().inspect().squads.length,wide.map(v=>+v.toFixed(1)));T().set({on:true});}
 const I=T().inspect();ok('⑥ 도는 동안 모듈 오류 0',I.stats.errors===0,I.lastError);
 const bad=h.logs.filter(l=>/press-pattern-r1672|PRESS_R1672/.test(JSON.stringify(l)));ok('⑥ 게임 기록에도 이 파일의 오류가 없다',!bad.length,bad.slice(0,2));
 const f=checks.filter(c=>!c.p).length;console.log(`R1672 play ${checks.length-f}/${checks.length} 통과`);process.exit(f?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
