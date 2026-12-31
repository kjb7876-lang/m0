// R4095 숙인 3D 보스가 영웅을 덮으면 비쳐 보이기 CPU 검사. 실제 파일을 vm 에서 돌린다. 화면은 헤드리스로 따로, GPU 실기기는 미검증.
//  까닭: R3581 은 보스를 서 있는 상자(R259 centreOf)로만 세어, 뿌리의 문지기가 앞으로 숙이면 환도가 통째로 사라져도 덮인 몫이 0 이었다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},eq=(a,b,m)=>ok(a===b,m+' '+a+'/'+b);
const FILE='client-source/hero-through-r3581.js';
function make({ls={},tower=false,trans=true,boom=false}={}){const win={},log=[];win.window=win;
 const mat=()=>({opacity:1,colorWrite:true,transparent:trans}),mesh=m=>({isMesh:true,visible:true,material:m,layers:{mask:4}}),meshes=[mesh(mat()),mesh([mat(),mat()])];meshes[1].material[0].opacity=.8;
 const shell=mesh(mat());shell.name='r1305-ink-shell';const hero={name:'r1305-hwando-3d-shared',visible:true,layers:{mask:4},traverse(f){f(hero);meshes.forEach(f);f(shell);}},lamp={isLight:true,layers:{mask:4}},sun={isLight:true,layers:{mask:-1}},mob={name:'mob',visible:true,layers:{mask:4}};
 const scene={children:[hero,lamp,sun,mob]};hero.parent=scene;const camera={layers:{mask:0},projectionMatrix:{elements:[0,0,0,0,0,.1]},matrixWorldInverse:{elements:[0,0,0,0,0,.87]}};
 const gl={autoClear:false,render(s,c){if(boom&&c.layers.mask>>>0>8)throw new Error('x');log.push({mask:c.layers.mask,op:[].concat(...meshes.map(m=>m.material)).map(m=>m.opacity),cw:meshes[0].material.colorWrite,shell:!!(shell.layers.mask&c.layers.mask),vis:scene.children.filter(o=>o.layers.mask&c.layers.mask).map(o=>o.name||(o===lamp?'lamp':'sun')),auto:gl.autoClear});},clearDepth(){log.push('clearDepth');}};
 win.__STORYWORLD_PHASE1__={controller:{state:{three:{scene,camera,renderer:gl}}}};const box=new Map();win.__STORYWORLD_HIT_CENTER_R259__={centreOf:e=>box.get(e)||null};
 const sb={window:win,localStorage:{getItem:k=>ls[k]??null,setItem(k,v){ls[k]=v;}},console,time:0,player:{x:10,y:10,hp:9},room:{enemies:[],towerR1431:tower},started:true,project:(x,y)=>({x:(x-y)*20+500,y:(x+y)*10+100}),actorHeight:()=>40,draw(){sb.passes();},W:1000,H:700,settings:{}};
 sb.passes=()=>{for(const m of [2,4,8]){camera.layers.mask=m;gl.render(scene,camera);}};
 vm.createContext(sb);vm.runInContext(rd(FILE),sb);const api=win.__STORYWORLD_HERO_THROUGH_R3581__;api?.install?.();
 return {sb,win,log,box,shell,meshes,hero,lamp,camera,api,run(s=.5){for(let t=0;t<s;t+=1/30){sb.time+=1/30;log.length=0;sb.draw();}return log.slice();}};}
const PX=.1*.87*350;// 높이 1 이 화면에서 차지하는 px(세로 700)
// 영웅 발 (500,300), 몸 위 260, 폭 ±8. 보스는 오른쪽에 서서(발 536,322) 서 있는 상자로는 영웅에 닿지 않는다
function boss(w,bones,o={}){const e={hp:5,x:12,y:10.2,...o.e};w.sb.room.enemies.push(e);const q=w.sb.project(e.x,e.y);w.box.set(e,{cx:q.x,top:q.y-90,bottom:q.y,h:90,w:o.w||40});w.calls=0;
 w.win.__STORYWORLD_BOSS3D_R1590__={takes:x=>x===e&&o.takes!==false,at(x,b){w.calls++;if(o.boom)throw new Error('뼈');const p=bones[b];if(!p)return null;/* 화면 자리 → 게임 자리와 높이 */const s=(p[0]-500)/40;return {x:11+s,y:11-s,h:(320-p[1])/PX,floor:0};}};return e;}
const stand={head:[536,238],chest:[536,256],spine:[536,270],hips:[536,284],armR:[546,256],foreR:[552,272],handR:[554,286],armL:[528,256],foreL:[526,272],handL:[526,286],thR:[540,290],shR:[542,304],ftR:[544,320],thL:[532,290],shL:[530,304],ftL:[530,320]};
const bow={...stand,head:[498,256],chest:[508,264],spine:[520,272],armR:[504,270],foreR:[494,282],handR:[492,296],armL:[512,270],foreL:[506,284],handL:[504,298]};
{const w=make();boss(w,stand);eq(w.run().length,3,'곧게 선 보스는 옆의 영웅을 덮지 않음');eq(w.api.inspect().cover,0,'덮인 몫 0');}
{const w=make();boss(w,bow);const L=w.run();eq(L.length,6,'앞으로 숙인 보스에 덮이면 비쳐 보임');ok(w.api.inspect().cover>=.6,'덮인 몫 '+w.api.inspect().cover);ok(w.api.inspect().alpha>=.4,'세기 '+w.api.inspect().alpha);eq(w.api.inspect().stats.errors,0,'오류 없음');}
{const w=make();const e=boss(w,bow);w.run();w.win.__STORYWORLD_BOSS3D_R1590__.at=(x,b)=>null;eq(w.run(1).length,3,'다시 서면 사라짐');}
// 경계: 처음에는 팔뚝이 몸(492~508)을 끝까지 가로지르는 값을 '손끝만'이라 적었는데, 그것은 실제로 3할을 넘게 덮는다 → 두 경우를 따로 둔다
{const w=make();boss(w,{...stand,handR:[507,298],foreR:[530,286]});eq(w.run().length,3,'손끝만 걸치면(3할 아래) 그대로');ok(w.api.inspect().cover>0,'걸친 것은 셈 '+w.api.inspect().cover);}
{const w=make();boss(w,{...stand,handR:[492,298],foreR:[520,286]});eq(w.run().length,6,'팔뚝이 몸을 가로지르면 비침');}
{const w=make();boss(w,bow,{e:{x:9.2,y:9.2}});eq(w.run().length,3,'보스가 영웅보다 뒤면 그대로');}
{const w=make();boss(w,bow,{e:{x:15.5,y:14.5}});w.calls=0;w.run();eq(w.calls,0,'멀리 있으면 뼈를 묻지 않음');}
{const w=make();boss(w,bow,{takes:false});eq(w.run().length,3,'3D 가 그리지 않는 적은 예전 상자로');eq(w.calls,0,'뼈를 묻지 않음');}
for(const [nm,b,o] of [['뼈가 틀어짐',bow,{boom:true}],['뼈가 없음',{},{}],['깨진 값',{head:[NaN,1],chest:[NaN,NaN]},{}]]){const w=make();boss(w,b,o);eq(w.run().length,3,nm+': 예전 상자로');const v=make();boss(v,b,{...o,w:120});eq(v.run().length,6,nm+': 상자가 덮으면 예전대로 비침');}
{const w=make();boss(w,bow);w.camera.projectionMatrix=undefined;let bad=0;try{w.run();}catch(_){bad=1;}eq(bad,0,'카메라 값이 없어도 계속');}
{const w=make();delete w.win.__STORYWORLD_BOSS3D_R1590__;const e={hp:5,x:10.6,y:10.6};w.sb.room.enemies.push(e);const q=w.sb.project(e.x,e.y);w.box.set(e,{cx:q.x,top:q.y-60,bottom:q.y,h:60,w:40});eq(w.run().length,6,'일반 몹은 예전 그대로');}
ok(rd(FILE)===rd('runtime-text/hero-through-r3581.js'),'원본 = 사본');ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r4095/r4095-cpu-check.cjs'),'CI 줄');
if(fail){console.log('R4095 cpu-check FAIL '+fail+'/'+n);process.exit(1);}console.log('R4095 cpu-check PASS '+n);
