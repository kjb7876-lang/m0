// R1423 번쩍임 전수(qa/r1423/flash-census.mjs, 헤드리스 소프트웨어 렌더 — GPU·실기기 미검증) 결과로 기준(동시 섬광 넓이 10%, 1초 3회)을 넘은
//  라우렌(3번 재어 4·4·5회)만 R1267 밝기 기울기 제한 대상에 넣는다. 나머지 영웅(환도1·슬레이어0·윤서하2·네온3·헌터2·기억사수0·미카엘라0)은 그대로.
//  사용자 2026-12-02 "안전하게 다 개선적용". 하네스는 qa/r1267/r1267-cpu-check.cjs 에서 복사.
//  완료 조건: ① 라우렌 큰 덧셈 이펙트(R101·R102·R106 D2S)가 툭 켜지면 첫 프레임 밝기 ≤ 기울기 한도, 10Hz 깜빡임 출력 오름 1초 3회 이하.
//  ② 작은 적중 불꽃·후광·몸 그림·라우렌 창(R425 spear)·R160 레이저는 그대로. ③ 다른 영웅(환도·네온·헌터 등)은 그대로(회귀).
//  ④ 제네시스 고리(미카엘라 전용)는 라우렌에게 생기지 않음. ⑤ 끄기 storyworld.r1267.flashGuard=off 면 라우렌도 그대로.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
const C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
let pass=0,fail=0;const ok=(n,c,info)=>{if(c){pass++;console.log('PASS',n);}else{fail++;console.log('FAIL',n,info===undefined?'':JSON.stringify(info).slice(0,400));}};
const src=C('michaela-flashguard-r1267.js');
ok('runtime copy matches source',src===fs.readFileSync(path.join(R,'runtime-text','michaela-flashguard-r1267.js'),'utf8'));
ok('CI runs this check',/qa\/r1423\/r1423-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8')));
function env(hero='michaela',store={}){const g={localStorage:{_s:{...store},getItem(k){return this._s[k]??null;},setItem(k,v){this._s[k]=String(v);}},console,Math,Date,Number,String,Array,Map,Set,WeakSet,Object,JSON,Infinity,NaN,isFinite};g.window=g;vm.createContext(g);
 vm.runInContext(`var time=0,started=true,zoom=1;var player={hero:${JSON.stringify(hero)},x:10,y:10,hp:100};var room={id:'z1'};var effects=[];
 var drawn=[],scopes=[];var IMG_ON=true;function readyImage(p){return IMG_ON?{image:{src:p}}:null;}function addImage(){}
 function project(x,y){return{x:(x-y)*34+480,y:(x+y)*17};}function actorHeight(){return 66;}
 var ctx={globalAlpha:1,globalCompositeOperation:'source-over',save(){this._s=[this.globalAlpha,this.globalCompositeOperation];},restore(){[this.globalAlpha,this.globalCompositeOperation]=this._s;},
  drawImage(im,sx,sy,sw,sh,dx,dy,dw,dh){drawn.push({src:im.src,sx,sy,sw,sh,dx,dy,dw,dh,a:this.globalAlpha,op:this.globalCompositeOperation,scope:this._scope});},scope(o,f){scopes.push(o);const p=this._scope;this._scope=o;try{f();}finally{this._scope=p;}}};
 function tick(){}function drawEffect(e){if(window.__fd)window.__fd(e);}
 var G563={rCasts:0};window.__STORYWORLD_MICHAELA_GENESIS_R563__={inspect:()=>({stats:{rCasts:G563.rCasts}})};
 var renders=[];window.StoryPhase1={ThreeRenderer:function(){}};window.StoryPhase1.ThreeRenderer.prototype.render=function(frame){renders.push(frame.commands.map(c=>c.style.globalAlpha));};`,g);
 vm.runInContext(src,g);return g;}
const API=g=>g.__STORYWORLD_FLASH_GUARD_R1267__;
const W=960,H=540,VA=W*H;
// 화면 넓이 비 a 를 덮는 정사각 명령
function cmd(id,frac,alpha=1,op='lighter',kind='image'){const s=Math.sqrt(frac*VA);const P=[[100,100],[100+s,100],[100+s,100+s],[100,100+s]];return {kind,owner:{id,kind:'effect'},points:kind==='image'?P:undefined,paths:kind==='fill'?[{points:P}]:undefined,style:{globalAlpha:alpha,globalCompositeOperation:op}};}
// 프레임 하나를 기록기→렌더로: time 을 올리고 render(frame) 를 부른다(엔진처럼). 돌려준 값 = 렌더가 받은 알파.
function frame(g,cmds,dt=1/60,dpr=1,vp=true){g.time=+(g.time+dt).toFixed(6);vm.runInContext('time='+g.time+';tick()',g);const fr={commands:cmds};if(vp)fr.viewport={width:W,height:H,dpr};const r=new g.StoryPhase1.ThreeRenderer();r.renderer={domElement:{width:W*dpr,height:H*dpr}};g.devicePixelRatio=dpr;r.render(fr);return cmds.map(c=>c.style.globalAlpha);}
const energy=(cmds)=>cmds.reduce((s,c)=>{const P=c.points||c.paths[0].points;const a=(P[1][0]-P[0][0])*(P[2][1]-P[1][1])/VA;return s+a*c.style.globalAlpha*(/lighter|screen/.test(c.style.globalCompositeOperation)?1:.5);},0);

let g;
// ① 라우렌: 큰 이펙트 툭 켜짐 → 기울기 한도
for(const id of ['r101:9','r102:4','r106d2s:5']){g=env('lauren');const seq=[];for(let i=0;i<30;i++){const c=[cmd(id,.3,1)];frame(g,c);seq.push(energy(c));}
 const T1=API(g).tuning,lim=.3/60/T1.OWN_RAMP*1.001+1e-9;
 ok(`① lauren ${id}: first frame energy ≤ slew limit (was full .3)`,seq[0]<=lim,{first:seq[0],lim});
 ok(`① lauren ${id}: reaches ≥90% within 0.5 s (still visible)`,seq[29]>=.3*.9,{at30:seq[29]});}
{g=env('lauren');const seq=[];for(let i=0;i<120;i++){const on=Math.floor(i/3)%2===0;const c=on?[cmd('r106d2s:1',.25,1)]:[];frame(g,c);seq.push(energy(c));}
 let rises=0;for(let i=1;i<seq.length;i++)if(seq[i]-seq[i-1]>=.1)rises++;ok('① lauren strobe 10 Hz: output rises ≥.1 view ≤ 3/s',rises<=6,{rises});}
// ② 대상 아님
{g=env('lauren');const c=[cmd('r101:77',.005,1),cmd('r101:aura-front:hero',.3),cmd('hero',.3,1,'source-over'),cmd('r425:spear-tip:1',.2),cmd('r160:laser:1:0',.3)];frame(g,c);
 ok('② lauren small spark / aura / body / spear / R160 laser untouched',c.every(x=>x.style.globalAlpha===1),c.map(x=>x.style.globalAlpha));}
// ③ 다른 영웅 그대로
for(const h of ['hwando','neon','hunter','slayer','seoha','gunner']){g=env(h);const c=[cmd('r106d2s:1',.4),cmd('r101:9',.3)];frame(g,c);ok(`③ ${h} untouched`,c.every(x=>x.style.globalAlpha===1));}
// ③b 미카엘라는 예전처럼 제한
{g=env('michaela');const c=[cmd('r106d2s:1',.4)];frame(g,c);ok('③ michaela still guarded',c[0].style.globalAlpha<1);}
// ④ 제네시스 고리 없음
{g=env('lauren');vm.runInContext('G563.rCasts=1',g);frame(g,[]);vm.runInContext('G563.rCasts=2',g);for(let i=0;i<40;i++)frame(g,[]);ok('④ genesis ring: none for lauren',API(g).inspect().stats.genesisRings===0);}
// ⑤ 끄기
{g=env('lauren',{'storyworld.r1267.flashGuard':'off'});const c=[cmd('r106d2s:1',.4)];frame(g,c);ok('⑤ guard off → lauren untouched',c[0].style.globalAlpha===1);}
console.log(JSON.stringify({pass,fail}));process.exit(fail?1:0);
