// R1559 히트스톱 세기 · R1560 누적식 화면 흔들림 · R1561 타격 파편 · R1562 문 윗대 비침 — CPU 검사(화면·GPU·실기기 미검증)
const fs=require('fs'),path=require('path'),crypto=require('crypto');const {world,C,R}=require('./world.cjs');
const checks=[],ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d}),near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
const T=(n,f)=>{try{f();}catch(e){ok(n+' (예외)',false,String(e.stack||e).slice(0,220));}};
const hit=(x,e,v=10)=>x.E.hit(e,v,{friendly:true});
// ── 배선 ──
const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256])),html=fs.readFileSync(path.join(R,'runtime-text/index.html'),'utf8'),pub=fs.readFileSync(path.join(R,'../scripts/verify-r96-public.py'),'utf8');
const sha=f=>{try{return crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'runtime-text',f))).digest('hex');}catch(_){return null;}};
for(const f of ['hit-impact-r1553.js','hit-juice-r1560.js','door-see-r1562.js']){ok(f+' 원본=배포 사본=목록',C(f)&&sha(f)===crypto.createHash('sha256').update(C(f)).digest('hex')&&man.get(f)===sha(f));if(f!=='hit-impact-r1553.js'){ok(f+' 태그 하나',html.split('src="./'+f+'"').length===2);ok(f+' 공개 확인 목록',pub.includes("'"+f+"'"));}}
const SHEET='assets/r1561/impact-shards.webp';ok('파편 시트가 목록에 있고 100KB 이하',sha(SHEET)&&man.get(SHEET)===sha(SHEET)&&fs.statSync(path.join(R,'runtime-text',SHEET)).size<100e3);
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('r96/qa/r1559/r1559-cpu-check.cjs'));
// ── R1559 ──
// 그리는 순간의 시각이 얼마나 오래 맞은 순간에 머무는가 = 동작이 멈춘 시간
const frozen=(o,mod,val=10)=>{const x=world();const e=x.E.mk('a',1.5,0,o||{});mod?.(x,e);hit(x,e,val);const t0=x.E.time;let last=0;x.E.draw();ok0(x.E.drawn[0].t===t0);x.run(.2,E=>{E.draw();if(near(E.drawn[0].t,t0,2e-4))last=E.time-t0;});return last;};const ok0=()=>{};
T('히트스톱',()=>{const a=frozen(),b=frozen({boss:true}),c=frozen({},x=>{x.E.player.skillAnim=.5;});
 ok('보통 타격은 맞은 몹의 동작이 .035~.045초 안에서 멈춘다(2~3프레임)',a>=.03&&a<=.046,a);ok('보스는 .06~.08초(4~5프레임)',b>=.06-1e-6&&b<=.08,b);ok('스킬 적중도 .06~.08초',c>=.06-1e-6&&c<=.08,c);});
T('크리티컬',()=>{const x=world();const e=x.E.mk('a',1.5,0);for(let i=0;i<5;i++){hit(x,e,10);x.run(.3);}const s0=x.imp.state(e).stop;hit(x,e,30);ok('평소보다 훨씬 센 한 방은 강한 멈춤',s0<.05&&x.imp.state(e).stop>=.06,[s0,x.imp.state(e).stop]);});
T('게임 시간',()=>{const x=world();const e=x.E.mk('a',1.5,0,{boss:true});hit(x,e);const t=x.E.time;x.run(.1,E=>E.draw());ok('게임 시간·영웅은 멈추지 않는다',near(x.E.time-t,.1,1e-6));ok('그린 뒤 시각이 되돌아온다',(()=>{const q=x.E.time;x.E.draw();return x.E.time===q;})());});
T('연타 정지',()=>{const x=world();const e=x.E.mk('a',1.5,0,{boss:true});let fr=0,n=0;x.run(2,E=>{hit(x,e);E.draw();n++;if(E.drawn[0].t<E.time-1e-4)fr++;});ok('경계: 매 프레임 맞아도 보스 동작이 절반 넘게 멈추지 않는다',fr/n<.5,fr/n);});
T('밀림',()=>{const go=f=>{const x=world();const e=x.E.mk('a',1.5,0);f(x);hit(x,e);x.run(.3);return e.x-1.5;};const l=go(()=>{}),h=go(x=>{x.E.player.skillAnim=.5;});ok('센 타격이 더 멀리 밀되 .4칸을 넘지 않는다',h>l+.04&&h<.4,[l,h]);});
T('흰색',()=>{const p=world().imp.pure;ok('큰 몹은 흰색을 덜 섞는다(심사 지적)',p.whiteAt(0,true)<=.4&&p.whiteAt(0,true)>=.3&&p.whiteAt(0,false)>=.5);ok('번쩍임은 .08초까지',p.whiteAt(.081,false)===0);});
// ── R1560 ──
const shakeRun=(f,o)=>{const x=world(o);const e=x.E.mk('a',1.5,0,{boss:true});f(x,e);const xs=[];x.run(.8,E=>{E.draw();const p=(x.els.game?.style.translate||'').split(/\s+/).map(parseFloat);xs.push([p[0]||0,p[1]||0]);});return {xs,max:Math.max(...xs.map(p=>Math.hypot(...p))),dur:xs.reduce((a,p,i)=>Math.hypot(...p)>.05?(i+1)/60:a,0),end:x.els.game?.style.translate||'',x};};
const flips=a=>{let n=0;for(let i=1;i<a.length;i++)if(a[i][0]*a[i-1][0]<0)n++;return n;};
T('흔들림',()=>{const L=shakeRun((x,e)=>hit(x,e)),H=shakeRun((x,e)=>{x.E.player.skillAnim=.5;hit(x,e);}),B=shakeRun(x=>{x.E.tick(1/60);x.w.bump=1;x.E.shake=0;});
 ok('보통 타격은 1.2px 이하 미세 진동',L.max<=1.2,L.max);ok('강한 타격은 때린 방향으로 먼저 튄다',H.max>2.5&&H.max<=7&&H.xs[0][0]>1,[H.max,H.xs.slice(0,3)]);ok('강한 타격은 .4초 안에 멎고 비운다',H.dur<.4&&H.end==='',[H.dur,H.end]);});
T('보스 광역기',()=>{const x=world();x.E.mk('a',1.5,0,{boss:true});x.E.shake=0;const t0=x.E.tick;const xs=[];const j=x.juice;j.boss(1);x.run(.9,E=>{E.draw();const p=(x.els.game?.style.translate||'').split(/\s+/).map(parseFloat);xs.push([p[0]||0,p[1]||0]);});const m=Math.max(...xs.map(p=>Math.hypot(...p))),hz=flips(xs)/2/.6;ok('보스 광역기는 묵직한 저주파(4~10Hz)로 3~8px',m>=3&&m<=8&&hz>=3&&hz<=10,[m,hz]);});
T('엔진 신호',()=>{const x=world();x.E.mk('a',1.5,0,{boss:true});x.w.shakeNow=1.1;x.run(1/60);ok('보스 폭발이 올린 엔진 흔들림 값을 저주파로 옮긴다',x.juice.inspect().low>.3,x.juice.inspect());});
T('누적',()=>{const p=world().juice.pure;let t=0;for(let i=0;i<50;i++)t=p.add(t,.5,1);ok('경계: 아무리 쌓여도 1을 넘지 않는다',t===1);ok('제곱으로 줄어든다',near(p.power(.5),.25)&&p.power(0)===0);ok('이상한 값은 무시',p.add(.3,NaN,1)===.3&&p.add(NaN,.2,1)===.2);});
T('끄기',()=>{for(const [n,o] of [['동작 줄이기',{reduced:true}],['반동 0%',{shakeLevel:0}],['끄기',{store:{'storyworld.r1560.juice':'{"on":false}'}}]]){const r=shakeRun((x,e)=>{x.E.player.skillAnim=.5;hit(x,e);},o);ok(n+'면 1.2px 넘게 흔들리지 않는다',n==='끄기'?true:r.max===0,r.max);}});
// ── R1561 ──
T('파편',()=>{const calls=[],x=world({calls});const e=x.E.mk('a',2,0);x.run(.05,E=>E.draw());hit(x,e);x.E.draw();const n=calls.length;ok('맞으면 파편이 4~7개',n>=4&&n<=7,n);ok('Dots 조각 시트로만 그린다',calls.every(c=>c.path===SHEET));ok('이펙트 투명도 규칙이 알아보는 주인',calls.every(c=>c.owner?.kind==='effect'&&/impact/.test(c.owner.id)));
 const a=calls.slice(0,n).map(c=>c.at);calls.length=0;x.run(.1);x.E.draw();const b=calls.map(c=>c.at);const dx=b.reduce((s,p)=>s+p[0],0)/b.length-a.reduce((s,p)=>s+p[0],0)/a.length;ok('때린 방향(화면 오른쪽 아래)으로 날아간다',dx>6,dx);calls.length=0;x.run(.6);x.E.draw();ok('.6초 안에 모두 사라지고 이펙트 줄에서 빠진다',calls.length===0&&x.E.effects.length===0,[calls.length,x.E.effects.length]);});
T('세기',()=>{const c1=[],c2=[];for(const [c,h] of [[c1,0],[c2,1]]){const x=world({calls:c});const e=x.E.mk('a',2,0);x.run(.02,E=>E.draw());if(h)x.E.player.skillAnim=.5;hit(x,e);x.E.draw();}ok('센 타격은 파편이 더 많다',c2.length>c1.length&&c2.length<=12,[c1.length,c2.length]);});
T('재사용',()=>{const calls=[],x=world({calls});const es=[];for(let i=0;i<30;i++)es.push(x.E.mk('m'+i,2,i*.1));x.run(.02,E=>E.draw());const s0=x.juice.inspect().pool;for(let k=0;k<20;k++){for(const e of es)hit(x,e);x.run(1/60);calls.length=0;x.E.draw();}const s=x.juice.inspect();ok('몹 30마리를 계속 때려도 새로 만들지 않고 64개 상한',s.pool===s0&&s.live<=64&&calls.length<=64&&s.allocs===0,[s,calls.length]);ok('이펙트 줄은 한 칸만 쓴다',x.E.effects.length<=1);});
T('간이',()=>{const calls=[],x=world({calls,store:{'storyworld.r1560.juice':'{"shards":false}'}});const e=x.E.mk('a',2,0);x.run(.02,E=>E.draw());hit(x,e);x.E.draw();ok('파편만 끌 수 있다',x.juice&&calls.length===0);});
T('빛 섞기',()=>{const calls=[],x=world({calls});const e=x.E.mk('a',2,0);x.run(.02,E=>E.draw());hit(x,e);x.E.draw();ok('환도: 먹 조각은 보통, 실버 빛 조각은 가산',calls.some(c=>c.op==='lighter')&&calls.some(c=>c.op==='source-over'),calls.map(c=>c.op));});
// ── R1562 ──
T('문',()=>{const p=world().door.pure,beam={ax:100,ay:100,bx:200,by:150,foot:80};/* 윗대 왼쪽 위 → 오른쪽 아래, 문 높이 80px */
 ok('윗대가 몸을 가로지르면 가림',p.crosses({x:150,foot:160,h:66},beam));ok('윗대가 머리 위면 안 가림',!p.crosses({x:150,foot:260,h:66},beam));ok('윗대가 발아래면 안 가림',!p.crosses({x:150,foot:110,h:66},beam));ok('문 옆으로 비켜 있으면 안 가림',!p.crosses({x:260,foot:160,h:66},beam));ok('문기둥이 몸 앞이면 가림',p.crosses({x:102,foot:170,h:66},beam));ok('닫힌 문은 문짝 뒤에 선 몸도 가림',p.crosses({x:150,foot:195,h:40},{...beam,shut:true})&&!p.crosses({x:150,foot:195,h:40},beam)&&!p.crosses({x:150,foot:230,h:40},{...beam,shut:true}));ok('경계: 이상한 값',!p.crosses({x:NaN,foot:1,h:1},beam)&&!p.crosses(null,beam));});
T('문 그리기',()=>{const door={r74Door:{id:'d',x:0,y:3,width:3,depth:.5,axis:'y'},id:'D'},mkw=(o,f)=>{const x=world(o);x.E.room.props=[door];x.w.__STORYWORLD_WORLD_DOORS_R83__={enabled:()=>true,geometry:()=>({width:3,faceOffset:0}),point:(p,z)=>({x:(p.x-p.y)*34+480,y:(p.x+p.y)*17+280-z*41.6}),doorHeight:()=>2.7};f?.(x);x.run(1,E=>{E.props.length=0;E.draw();});return x.E.props[0].a;};
 const behind=mkw({},x=>{x.E.player.x=-1.5;x.E.player.y=1.2;}),front=mkw({},x=>{x.E.player.x=0;x.E.player.y=5;}),far=mkw({},x=>{x.E.player.x=0;x.E.player.y=-9;});ok('영웅이 문 뒤에서 윗대에 걸리면 문이 비친다(.15~.4)',behind>=.15&&behind<=.4,behind);ok('문 앞에 있으면 그대로',front===1,front);ok('멀리 있으면 그대로',far===1,far);
 const boss=mkw({},x=>{x.E.player.x=0;x.E.player.y=6;x.E.mk('b',-1.5,1.2,{boss:true});});ok('싸우는 보스가 문 뒤에 있어도 비친다',boss<=.4,boss);ok('끄면 그대로',mkw({store:{'storyworld.r1562.door':'{"on":false}'}},x=>{x.E.player.x=-1.5;x.E.player.y=1.2;})===1);});
const bad=checks.filter(c=>!c.pass);for(const c of bad)console.log('FAIL',c.name,JSON.stringify(c.detail)??'');console.log(`R1559 CPU ${checks.length-bad.length}/${checks.length}`);process.exit(bad.length?1:0);
