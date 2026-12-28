'use strict';
// R3103 궁극기(R) 뒤에 서던 거인(R1617 먹 형상)을 빼기 — 사용자 2026-12-28 "일단은 뺴줘봐". node r96/qa/r3103/r3103-no-giant-cpu-check.cjs
//  ① 설정이 없거나 비었거나 이상하거나 읽을 수 없어도 열 영웅의 R 에서 안 선다 ② 꺼진 동안 그림판·셰이더를 만들지도 그리지도 않는다
//  ③ 코드는 남아, 켜면(set(true)) 다시 서고 그 선택을 기억한다 ④ 같은 자리를 빌려 쓰는 다른 겹(점멸 허물·발밑 먹·꽃잎…)은 그대로 불린다
//  R3103_SRC=폴더 로 옛 파일을 넣어 견줄 수 있다. 그림은 그리지 않는다(렌더러는 흉내).
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url');
const R=path.resolve(__dirname,'../..'),FILE='hero-shade-r1617.js',KEY='storyworld.r1617.shade',HEROES=['slayer','hwando','ego','lauren','neon','persona','seoha','michaela','hunter','gunner'];
let n=0,fail=0;const ok=(c,m,v)=>{n++;if(!c)fail++;console.log((c?'ok   ':'FAIL ')+m+(v===undefined?'':' '+JSON.stringify(v)));};
const src=fs.readFileSync(path.join(process.env.R3103_SRC||path.join(R,'client-source'),FILE),'utf8');
(async()=>{
const T=await import(pathToFileURL(path.join(R,'hospital-three-pc/site/vendor/three/build/three.module.js')).href);
function world(id,store={},deny=false){
 const scene=new T.Scene(),calls={render:0,compile:0,rt:0,each:0};class RT extends T.WebGLRenderTarget{constructor(...a){super(...a);calls.rt++;}}
 const cam=new T.PerspectiveCamera(30,1.6,.1,200);cam.position.set(24,20,24);cam.lookAt(0,0,0);
 const renderer={autoClear:true,capabilities:{maxSamples:4},getRenderTarget:()=>null,setRenderTarget(){},getClearColor:c=>c,getClearAlpha:()=>1,setClearColor(){},clear(){},render(){calls.render++;},compile(){calls.compile++;}};
 const g=new T.Group();g.name=`r1305-${id}-3d-shared`;for(const [k,s] of [['body',.6],['blade',.2]]){const m=new T.Mesh(new T.BoxGeometry(s,1.6,s,4,4,4),new T.MeshStandardMaterial());m.name=id+'-'+k;g.add(m);}scene.add(g);
 const state={kind:'idle',clip:'idle',t:0},A={id,g,dead:false,look:{rig:{state,motion:{clips:{R:{T:1.4}}}}}};let act=null;const rafs=[];
 const w={console,performance:{now:()=>w.time*1000},requestAnimationFrame:f=>rafs.push(f),time:10,room:{id:'dist00'},settings:{lowFx:false},player:{hero:id==='ego'?'hwando':id,egoSovereignR1046:id==='ego',hp:100},
  localStorage:{getItem(k){if(deny)throw Error('막힘');return store[k]??null;},setItem(k,v){if(deny)throw Error('막힘');store[k]=String(v);}}};w.window=w;
 w.__STORYWORLD_PHASE1__={controller:{state:{three:{scene,T:{...T,WebGLRenderTarget:RT},camera:cam,renderer}}}};if(id!=='hwando')w.__STORYWORLD_HERO_R1600__={actor:()=>A};w.__STORYWORLD_HWANDO_ACTS_R1585__={inspect:()=>({act})};
 vm.createContext(w);vm.runInContext(src,w,{filename:FILE});const S={w,store,calls,api:w.__STORYWORLD_HERO_SHADE_R1617__,seen:0,
  cast(){Object.assign(state,{kind:'skill',clip:'R',t:0});act={name:'r',at:w.time};},
  run(s){for(let i=0;i<Math.round(s*60);i++){w.time+=1/60;state.t+=1/60;if(state.kind==='skill'&&state.t>=1.4){Object.assign(state,{kind:'idle',clip:'idle',t:0});act=null;}for(const f of rafs.splice(0))f(0);scene.onBeforeRender(renderer,scene,cam,null);scene.traverse(o=>{if(o.name==='r1617-hero-shade'&&o.visible)S.seen++;});}}};
 S.api.kit.each(()=>{calls.each++;});return S;}
const play=(...a)=>{const s=world(...a);s.run(1.5);s.cast();s.run(2.2);return s;};
// ── ① 기본은 안 선다 ──
{const rows=HEROES.map(id=>{const s=play(id);return[id,s.seen,s.api.inspect().errors];});ok(rows.every(r=>r[1]===0&&r[2]===0),'열 영웅 모두 R 을 써도 거인이 안 선다 [영웅, 보인 장면 수, 오류]',rows);}
{const rows=[['끔','off'],['빈 글자',''],['이상한 값','1']].map(([k,v])=>[k,play('slayer',{[KEY]:v}).seen]);rows.push(['저장소가 막힘',play('slayer',{},true).seen]);ok(rows.every(r=>r[1]===0),'설정값이 이상하거나 읽을 수 없어도 안 선다',rows);}
// ── ② 꺼진 동안 일을 하지 않는다 ──
{const rows=HEROES.map(id=>{const c=play(id).calls;return[id,c.rt,c.compile,c.render];});ok(rows.every(r=>!r[1]&&!r[2]&&!r[3]),'그림판·셰이더를 미리 만들지도, 그리지도 않는다 [영웅, 그림판, 셰이더, 그리기]',rows);}
// ── ③ 다시 켤 수 있다 ──
{const rows=HEROES.map(id=>{const s=world(id);s.api.set(true);s.run(1.5);s.cast();s.run(.6);const a=s.seen,t=play(id,s.store);return[id,a>20,t.seen>60,t.api.inspect().errors];});ok(rows.every(r=>r[1]&&r[2]&&!r[3]),'켜면 다시 서고, 다음에 들어와도 켜져 있다 [영웅, 켠 뒤, 다음 접속, 오류]',rows);
 const s=world('ego');s.api.set(true);s.run(1.5);s.cast();s.run(.5);const a=s.seen;s.api.set(false);s.run(.1);ok(a>0&&s.seen===a&&play('ego',s.store).seen===0,'다시 끄면 곧바로 사라지고 기억한다');}
// ── ④ 다른 겹 ──
{const s=play('hunter');ok(s.calls.each>=200&&s.api.inspect().hooks===1&&['actor','casting','usable','floors','decor','weak','level'].every(k=>typeof s.api.kit[k]==='function'),'같은 자리를 빌려 쓰는 겹은 장면마다 그대로 불린다 [불린 수]',s.calls.each);}
{const y=fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8');ok(y.includes('r96/qa/r3103/r3103-no-giant-cpu-check.cjs'),'CI 가 이 검사를 돈다');
 ok(String(fs.readFileSync(path.join(R,'runtime-text',FILE)))===String(fs.readFileSync(path.join(R,'client-source',FILE))),'게임에 드는 사본이 원본과 같다');}
console.log(fail?`실패 ${fail}/${n}`:`통과 ${n}/${n}`);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
