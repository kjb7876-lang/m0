// R3581 난전에서 가려진 영웅 비쳐 보이기 CPU 검사. 실제 파일을 vm 에서 돌린다. 화면은 따로(헤드리스), GPU 실기기는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},eq=(a,b,m)=>ok(a===b,m+' '+a+'/'+b);
const FILE='client-source/hero-through-r3581.js';if(!fs.existsSync(path.join(R,FILE))){console.log('R3581 cpu-check FAIL 파일 없음 '+FILE);process.exit(1);}
function make({ls={},tower=false,trans=true,boom=false}={}){const win={},log=[];win.window=win;
 const mat=()=>({opacity:1,colorWrite:true,transparent:trans}),mesh=m=>({isMesh:true,visible:true,material:m,layers:{mask:4}}),meshes=[mesh(mat()),mesh([mat(),mat()])];meshes[1].material[0].opacity=.8;
 const shell=mesh(mat());shell.name='r1305-ink-shell';const hero={name:'r1305-hwando-3d-shared',visible:true,layers:{mask:4},traverse(f){f(hero);meshes.forEach(f);f(shell);}},lamp={isLight:true,layers:{mask:4}},sun={isLight:true,layers:{mask:-1}},mob={name:'mob',visible:true,layers:{mask:4}};
 const scene={children:[hero,lamp,sun,mob]};hero.parent=scene;const camera={layers:{mask:0}};
 const gl={autoClear:false,render(s,c){if(boom&&c.layers.mask>>>0>8)throw new Error('x');log.push({mask:c.layers.mask,op:[].concat(...meshes.map(m=>m.material)).map(m=>m.opacity),cw:meshes[0].material.colorWrite,shell:!!(shell.layers.mask&c.layers.mask),vis:scene.children.filter(o=>o.layers.mask&c.layers.mask).map(o=>o.name||(o===lamp?'lamp':'sun')),auto:gl.autoClear});},clearDepth(){log.push('clearDepth');}};
 win.__STORYWORLD_PHASE1__={controller:{state:{three:{scene,camera,renderer:gl}}}};const box=new Map();win.__STORYWORLD_HIT_CENTER_R259__={centreOf:e=>box.get(e)||null};
 const sb={window:win,localStorage:{getItem:k=>ls[k]??null,setItem(k,v){ls[k]=v;}},console,time:0,player:{x:10,y:10,hp:9},room:{enemies:[],towerR1431:tower},started:true,project:(x,y)=>({x:(x-y)*20+500,y:(x+y)*10+100}),actorHeight:()=>40,draw(){sb.passes();},W:1000,H:700,settings:{}};
 sb.passes=()=>{for(const m of [2,4,8]){camera.layers.mask=m;gl.render(scene,camera);}};
 vm.createContext(sb);vm.runInContext(rd(FILE),sb);const api=win.__STORYWORLD_HERO_THROUGH_R3581__;api?.install?.();
 return {sb,win,log,box,shell,meshes,hero,lamp,camera,api,run(s=.5){for(let t=0;t<s;t+=1/30){sb.time+=1/30;log.length=0;sb.draw();}return log.slice();}};}
// 영웅 발 (500,300), 몸 위 260
const mob=(w,o={})=>{const e={hp:5,x:10.6,y:10.6,...o};w.sb.room.enemies.push(e);const q=w.sb.project(e.x,e.y);w.box.set(e,{cx:q.x+(o.dx||0),top:q.y-60,bottom:q.y,h:60,w:o.w||40});return e;};
{const w=make();ok(w.api?.revision,'전역');eq(w.run().length,3,'적이 없으면 그리기 셋 그대로');mob(w,{x:9,y:9});eq(w.run().length,3,'영웅 뒤의 몹은 가리지 않음');}
{const w=make();mob(w);const L=w.run(.6);eq(L.length,6,'깊이 지우기 + 두 번 더');eq(L[3],'clearDepth','효과까지 다 그린 뒤');const [a,b]=[L[4],L[5]];eq(a.cw,false,'첫 번은 깊이만(몸 안쪽이 비치지 않게)');eq(b.cw,true,'둘째는 색');ok(b.op[0]>=.4&&b.op[0]<=.65,'옅은 비침 '+b.op[0]);ok(Math.abs(b.op[1]-.8*b.op[0])<1e-9,'원래 옅기에 곱함');eq(a.vis.join(),'r1305-hwando-3d-shared,lamp,sun','영웅과 빛만(빛 수가 같아야 셰이더를 다시 굽지 않음)');eq(b.auto,false,'지우지 않음');eq(a.shell+'/'+b.shell,'false/true','먹 테두리는 색을 그릴 때만');eq(w.shell.layers.mask,4,'테두리 층 되돌림');
 eq(w.meshes[0].material.opacity,1,'되돌림');eq(w.meshes[1].material[0].opacity,.8,'되돌림 2');eq(w.hero.layers.mask,4,'층 되돌림');eq(w.meshes[0].layers.mask,4,'그물 층 되돌림');eq(w.lamp.layers.mask,4,'빛 층 되돌림');eq(w.camera.layers.mask,8,'카메라 되돌림');}
{const w=make();mob(w,{dx:30});eq(w.run().length,3,'살짝 걸친 몹(3할 아래)은 그대로');const v=make();mob(v,{dx:-15,w:30});eq(v.run().length,3,'한쪽만');mob(v,{dx:15,w:30});eq(v.run().length,6,'둘이 나눠 가려도 셈');}
{const w=make(),e=mob(w);const s=[];for(let i=0;i<8;i++){const L=w.run(.02);s.push(L.length>3?L[5].op[0]:0);}ok(s.every((v,i)=>!i||v>=s[i-1]-1e-9)&&s[0]<s[7],'차츰 나타남 '+s.map(v=>+v.toFixed(2)));e.hp=0;const f=w.run(.034);ok(f.length>3&&f[5].op[0]<s[7],'차츰 사라짐');eq(w.run(1).length,3,'쓰러지면 없음');}
for(const [nm,o,f] of [['끔',{ls:{'storyworld.r3581.through':'off'}}],['완전 3D 탑',{tower:true}],['영웅 쓰러짐',{},w=>{w.sb.player.hp=0;}],['영웅이 안 보임',{},w=>{w.hero.visible=false;}],['불투명 재질뿐',{trans:false}]]){const w=make(o);mob(w);f?.(w);eq(w.run().length,3,nm);}
{const w=make({boom:true});mob(w);let bad=0;try{w.run();}catch(_){bad=1;}eq(bad,0,'그리다 틀어져도 게임은 계속');eq(w.camera.layers.mask,8,'틀어져도 카메라 되돌림');eq(w.meshes[0].material.colorWrite,true,'틀어져도 재질 되돌림');}
{const w=make(),e=mob(w);w.box.get(e).w=NaN;e.x=NaN;w.run();eq(w.api.inspect().stats.errors,0,'깨진 값');}
ok(fs.existsSync(path.join(R,'runtime-text/hero-through-r3581.js'))&&rd(FILE)===rd('runtime-text/hero-through-r3581.js'),'원본 = 사본');ok(rd('runtime-text/index.html').includes('<script src="./hero-through-r3581.js"></script>'),'태그');
ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r3580/r3581-cpu-check.cjs'),'CI 줄');ok(fs.readFileSync(path.join(ROOT,'scripts/verify-r96-public.py'),'utf8').includes("'hero-through-r3581.js'"),'공개 확인 목록');
if(fail){console.log('R3581 cpu-check FAIL '+fail+'/'+n);process.exit(1);}console.log('R3581 cpu-check PASS '+n);
