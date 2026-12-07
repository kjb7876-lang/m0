// R1432 — 3D 몹 설정을 켜면 한 번 나온 3D 몹·보스 모델의 GPU 자원(텍스처·형상)이 끝까지 안 풀리던 것 CPU 검사.
//  실측(헤드리스, 3D 켬): 보스·중간보스 17종을 차례로 본 뒤 쉼터로 돌아와 95 게임초가 지나도 GL 텍스처 54MB → 496MB, 버퍼 4MB → 59MB.
//  원인: 3D 몹 오버레이 12개(r1312…r1410)가 kinds[...] 에 원본 장면·재질을 계속 들고 있고, 몹이 사라져도 GPU 쪽을 놓지 않는다.
//  완료 조건: ① 화면에 보이는 3D 몹의 자원은 건드리지 않는다 ② 다른 지역으로 떠난 뒤 awayMs 넘게 안 보인 자원은 GPU 쪽만 놓는다(dispose — 다시 보이면 three 가 다시 올린다)
//  ③ 같은 지역에서는 idleMs 넘게 안 보일 때만 놓는다(무리 사이 되올리기 방지) ④ 숨긴 묶음(visible=false)·숨긴 부모 아래는 '안 보임' ⑤ 3D 몹 묶음이 아닌 것(영웅·지형)은 절대 안 건드림
//  ⑥ 두 몹이 같이 쓰는 자원은 하나라도 보이면 유지 ⑦ 재질(셰이더)은 놓지 않는다 ⑧ 놓은 뒤 다시 보이면 다시 추적·다시 놓기 ⑨ dispose 가 던져도 멈추지 않음 ⑩ 경계값 ⑪ 빌드 연결.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
let fail=0,n=0;const ok=(name,pass,detail)=>{n++;console.log(pass?'PASS':'FAIL',name,pass||detail===undefined?'':JSON.stringify(detail).slice(0,400));if(!pass)fail++;};
const FILE='mob3d-gpu-release-r1432.js',srcPath=path.join(R,'client-source',FILE);
const src=fs.existsSync(srcPath)?fs.readFileSync(srcPath,'utf8'):null;
ok('오버레이 파일이 있음',!!src);
ok('실행본이 원본과 같음',!!src&&fs.existsSync(path.join(R,'runtime-text',FILE))&&fs.readFileSync(path.join(R,'runtime-text',FILE),'utf8')===src);
const html=fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8');
ok('⑪ index.html 스크립트 태그 1개',html.split('<script src="./'+FILE+'"></script>').length===2);
ok('⑪ 3D 몹 오버레이들 뒤에 실림',html.indexOf('./'+FILE)>html.indexOf('./mob-3d-hf-r1410.js')&&html.indexOf('./mob-3d-hf-r1410.js')>0);
ok('⑪ 공개 확인 목록에 있음',fs.readFileSync(path.join(R,'..','scripts','verify-r96-public.py'),'utf8').includes("'"+FILE+"'"));
ok('⑪ runtime-inputs 에 있음',fs.readFileSync(path.join(R,'runtime-inputs.json'),'utf8').includes(FILE));
ok('⑪ pages.yml 에 이 검사가 있음',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('node r96/qa/r1432/r1432-cpu-check.cjs'));
function world(){
 let now=0,timers=0;const log=[];
 const res=(kind,tag,o={})=>({kind,tag,disposed:0,isTexture:kind==='tex',isBufferGeometry:kind==='geo',dispose(){if(o.boom)throw Error('boom');this.disposed++;log.push(tag);}});
 const mat=(tag,maps)=>Object.assign({tag,isMaterial:true,disposed:0,dispose(){this.disposed++;}},maps);
 const node=(name,children=[],extra={})=>{const o=Object.assign({name,visible:true,children,parent:null},extra);for(const c of children)c.parent=o;return o;};
 const mesh=(geometry,material)=>node('',[],{isMesh:true,geometry,material});
 const scene=node('scene',[]);const add=o=>{o.parent=scene;scene.children.push(o);return o;};
 const three={scene,renderer:{}};
 const ctx={console,Math,JSON,Object,Array,Number,String,Set,Map,WeakMap,RegExp,Error,isFinite,performance:{now:()=>now},setInterval:()=>{timers++;return 1;},room:{id:'A'}};
 ctx.window=ctx;ctx.__STORYWORLD_PHASE1__={controller:{state:{three}}};vm.createContext(ctx);if(src)vm.runInContext(src,ctx);
 const api=ctx.__STORYWORLD_MOB3D_GPU_RELEASE_R1432__;
 // 한 번 훑기: dt ms 지난 뒤 오버레이의 주기 함수를 부른다(시계·지역은 오버레이가 스스로 읽는다)
 const step=(dt=1000)=>{now+=dt;api.scan();};const run=(ms,dt=1000)=>{for(let t=0;t<ms;t+=dt)step(dt);};
 // 3D 몹 한 마리: 묶음 'rNNNN-mob3d:<id>' > 모델 > 메시(형상 1 + 재질 1(map·emissiveMap))
 const mob=(tag,prefix='r1410',shared)=>{const g=shared?.g||res('geo',tag+'.geo'),t=shared?.t||res('tex',tag+'.map'),e=res('tex',tag+'.emissive'),m=mat(tag+'.mat',{map:t,emissiveMap:e});
  const grp=add(node(prefix+'-mob3d:'+tag,[node(prefix+'-'+tag,[mesh(g,m)])]));return{grp,g,t,e,m,all:[g,t,e]};};
 return{ctx,api,scene,add,node,mesh,res,mat,mob,step,run,log,timers:()=>timers,setRoom:id=>{ctx.room={id};},clock:()=>now};}
if(!src){console.log(`R1432 cpu ${n-fail}/${n} (오버레이 없음 — 나머지 검사는 건너뛰지 않고 실패로 셈)`);for(let i=0;i<24;i++)ok('오버레이 동작 검사 '+(i+1),false);console.log(`R1432 cpu FAIL ${fail}/${n}`);process.exit(1);}
{const w=world(),C=w.api.config;
 ok('설정 값: awayMs < idleMs, 훑기 주기 ≤ 2초',C.awayMs>=5000&&C.awayMs<C.idleMs&&C.idleMs<=300000&&C.scanMs>0&&C.scanMs<=2000,C);
 ok('주기 타이머를 한 번만 건다',w.timers()===1,w.timers());
 ok('inspect 가 통계를 준다',typeof w.api.inspect().stats.released==='number'&&w.api.inspect().lastError===null,w.api.inspect());}
// ① 정상 경로: 보이는 동안은 10분이 지나도 그대로
{const w=world(),a=w.mob('boss');w.run(600000);ok('① 화면에 보이는 3D 몹 자원은 10분 뒤에도 그대로',a.all.every(r=>r.disposed===0)&&w.api.inspect().stats.released===0,w.log);
 ok('① 추적 수 = 형상 1 + 텍스처 2',w.api.inspect().stats.tracked===3,w.api.inspect().stats);}
// ② 회귀(실측 상황): 보스를 본 뒤 다른 지역으로 떠나면 awayMs 뒤에 GPU 쪽을 놓는다
{const w=world(),C=w.api.config,a=w.mob('boss');w.run(5000);a.grp.visible=false;w.setRoom('hub');
 w.run(C.awayMs-1000);ok('② 떠난 지 awayMs 전에는 유지',a.all.every(r=>r.disposed===0),w.log);
 w.run(3000);ok('② 떠난 지 awayMs 넘으면 형상·텍스처를 한 번씩 놓음',a.all.every(r=>r.disposed===1),a.all.map(r=>r.disposed));
 ok('⑦ 재질은 놓지 않음(셰이더 다시 만들기 방지)',a.m.disposed===0);
 w.run(600000);ok('② 놓은 것은 다시 놓지 않음(한 번만)',a.all.every(r=>r.disposed===1)&&w.api.inspect().stats.tracked===0,w.api.inspect().stats);
 ok('② 통계 released=3(형상 1·텍스처 2)',w.api.inspect().stats.released===3&&w.api.inspect().stats.geoReleased===1&&w.api.inspect().stats.texReleased===2,w.api.inspect().stats);}
// ② 묶음이 장면에서 빠진 경우(몹이 사라져 오버레이가 removeFromParent)도 같다
{const w=world(),C=w.api.config,a=w.mob('gone');w.run(3000);w.scene.children.splice(w.scene.children.indexOf(a.grp),1);w.setRoom('B');w.run(C.awayMs+2000);
 ok('② 장면에서 빠진 몹의 자원도 떠난 뒤 놓음',a.all.every(r=>r.disposed===1),a.all.map(r=>r.disposed));}
// ③ 같은 지역: 무리 사이 짧게 안 보이는 것은 유지, idleMs 넘으면 놓음
{const w=world(),C=w.api.config,a=w.mob('wave');w.run(3000);a.grp.visible=false;
 w.run(C.awayMs*2);ok('③ 같은 지역에서는 awayMs 의 두 배가 지나도 유지',a.all.every(r=>r.disposed===0),w.log);
 w.run(C.idleMs-C.awayMs*2-1000);ok('⑩ 같은 지역 idleMs 직전까지 유지',a.all.every(r=>r.disposed===0),w.log);
 w.run(3000);ok('③ 같은 지역에서 idleMs 넘게 안 보이면 놓음(사몽처럼 지역 이름이 안 바뀌는 경우)',a.all.every(r=>r.disposed===1),a.all.map(r=>r.disposed));}
// ③ 다시 보이면 시계가 처음부터
{const w=world(),C=w.api.config,a=w.mob('blink');for(let k=0;k<5;k++){a.grp.visible=false;w.run(C.idleMs-5000);a.grp.visible=true;w.run(2000);}
 ok('③ idleMs 안에 다시 보이기를 되풀이하면 계속 유지',a.all.every(r=>r.disposed===0),w.log);}
// ④ 숨긴 부모 아래 메시는 안 보이는 것으로 친다
{const w=world(),C=w.api.config,a=w.mob('inner');w.run(2000);a.grp.children[0].visible=false;w.setRoom('B');w.run(C.awayMs+2000);
 ok('④ 묶음은 보여도 안쪽 모델이 숨겨져 있으면 놓음',a.all.every(r=>r.disposed===1),a.all.map(r=>r.disposed));}
// ⑤ 3D 몹 묶음이 아닌 것은 손대지 않는다(영웅·무기·지형·이름 비슷한 것)
{const w=world(),C=w.api.config;const mk=name=>{const g=w.res('geo',name+'.geo'),t=w.res('tex',name+'.map');const grp=w.add(w.node(name,[w.mesh(g,w.mat(name,{map:t}))]));return{grp,g,t};};
 const others=['r1302-hwando','hero-3d','terrain','r1410-ink-shell','mob3d:fake','xr1410-mob3d:1','r1410-mob3d'].map(mk);w.run(3000);for(const o of others)o.grp.visible=false;w.setRoom('B');w.run(C.idleMs+C.awayMs+5000);
 ok('⑤ 3D 몹 묶음이 아닌 것은 숨겨도·떠나도 그대로',others.every(o=>o.g.disposed===0&&o.t.disposed===0)&&w.api.inspect().stats.tracked===0,w.log);}
// ⑤ 옛 오버레이 이름(r1312·r1322c 등)도 모두 대상
{const w=world(),C=w.api.config,ms=['r1312','r1315','r1316','r1317','r1322','r1322c','r1329','r1330','r1338','r1343','r1382','r1410'].map(p=>w.mob('m-'+p,p));w.run(2000);for(const m of ms)m.grp.visible=false;w.setRoom('B');w.run(C.awayMs+2000);
 ok('⑤ 3D 몹 오버레이 12개 이름 모두 대상',ms.every(m=>m.all.every(r=>r.disposed===1)),ms.filter(m=>!m.all.every(r=>r.disposed===1)).map(m=>m.grp.name));}
// ⑥ 같이 쓰는 자원: 한 마리라도 보이면 유지
{const w=world(),C=w.api.config,a=w.mob('twinA'),b=w.mob('twinB','r1410',{g:a.g,t:a.t});w.run(2000);a.grp.visible=false;w.run(C.idleMs+5000);
 ok('⑥ 같은 모델 두 마리 중 하나가 보이면 같이 쓰는 형상·텍스처 유지',a.g.disposed===0&&a.t.disposed===0,w.log);
 ok('⑥ 안 보이는 쪽만 쓰던 텍스처는 놓음',a.e.disposed===1&&b.e.disposed===0,[a.e.disposed,b.e.disposed]);}
// 재질 배열 · 여러 맵
{const w=world(),C=w.api.config,g=w.res('geo','arr.geo'),t=['map','normalMap','roughnessMap','metalnessMap','aoMap','alphaMap'].map(k=>[k,w.res('tex','arr.'+k)]);
 const m1=w.mat('m1',Object.fromEntries(t.slice(0,3))),m2=w.mat('m2',Object.fromEntries(t.slice(3)));const grp=w.add(w.node('r1316-mob3d:arr',[w.mesh(g,[m1,m2])]));w.run(2000);grp.visible=false;w.setRoom('B');w.run(C.awayMs+2000);
 ok('재질 배열의 여러 맵도 모두 놓음',g.disposed===1&&t.every(([,x])=>x.disposed===1),t.filter(([,x])=>x.disposed!==1).map(([k])=>k));}
// ⑧ 놓은 뒤 다시 나타나면 다시 추적하고, 다시 떠나면 다시 놓는다
{const w=world(),C=w.api.config,a=w.mob('again');w.run(2000);a.grp.visible=false;w.setRoom('B');w.run(C.awayMs+2000);w.setRoom('A');a.grp.visible=true;w.run(5000);
 ok('⑧ 다시 보이는 동안은 유지(추적 3)',a.all.every(r=>r.disposed===1)&&w.api.inspect().stats.tracked===3,w.api.inspect().stats);
 a.grp.visible=false;w.setRoom('C');w.run(C.awayMs+2000);ok('⑧ 다시 떠나면 다시 놓음',a.all.every(r=>r.disposed===2),a.all.map(r=>r.disposed));}
// ⑨ dispose 가 던져도 나머지는 놓고 다음 훑기도 계속
{const w=world(),C=w.api.config,bad=w.res('tex','bad',{boom:true}),g=w.res('geo','ok.geo'),t=w.res('tex','ok.map');const grp=w.add(w.node('r1410-mob3d:x',[w.mesh(g,w.mat('m',{map:bad,emissiveMap:t}))]));
 w.run(2000);grp.visible=false;w.setRoom('B');let threw=false;try{w.run(C.awayMs+2000);}catch(_){threw=true;}
 ok('⑨ dispose 오류가 밖으로 새지 않음',!threw);ok('⑨ 나머지 자원은 놓음',g.disposed===1&&t.disposed===1,[g.disposed,t.disposed]);
 ok('⑨ 오류가 기록되고 같은 자원을 되풀이해 건드리지 않음',w.api.inspect().stats.errors===1&&!!w.api.inspect().lastError,w.api.inspect().stats);}
// ⑩ 경계값: 정확히 awayMs 는 유지, 1ms 넘으면 놓음. 긴 멈춤(탭 숨김) 뒤에도 보이는 것은 유지
{const w=world(),C=w.api.config,a=w.mob('edge');w.step(1000);a.grp.visible=false;w.setRoom('B');w.step(C.awayMs);ok('⑩ 정확히 awayMs 는 유지',a.all.every(r=>r.disposed===0),w.log);w.step(1);ok('⑩ awayMs + 1ms 는 놓음',a.all.every(r=>r.disposed===1),a.all.map(r=>r.disposed));}
{const w=world(),C=w.api.config,a=w.mob('tab');w.step(1000);w.step(C.idleMs*10);ok('⑩ 훑기가 오래 멈췄다 돌아와도 지금 보이는 것은 유지',a.all.every(r=>r.disposed===0),w.log);}
// 장면·three 가 아직 없을 때
{const w=world();w.ctx.__STORYWORLD_PHASE1__.controller.state.three=null;let threw=false;try{w.run(5000);}catch(_){threw=true;}ok('three 가 아직 없어도 오류 없음',!threw&&w.api.inspect().stats.errors===0,w.api.inspect());}
console.log(fail?`R1432 cpu FAIL ${fail}/${n}`:`R1432 cpu PASS ${n}/${n}`);process.exit(fail?1:0);
