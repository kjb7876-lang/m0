// R1739 CPU check: 3D 몹이 카메라 쪽 언덕·벽 뒤에 서면 그리는 동안만 깊이를 당겨 온몸이 보인다(2D 와 같은 읽힘). 화면 자리는 그대로, 그린 뒤 되돌린다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),F='terrain-over-r1739.js',API='__STORYWORLD_TERRAIN_OVER_R1739__';
let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL '+m+(d!==undefined?' '+JSON.stringify(d):''));}};
const file=path.join(R,'client-source',F),src=fs.existsSync(file)?fs.readFileSync(file,'utf8'):'';
ok(src&&fs.existsSync(path.join(R,'runtime-text',F))&&src===fs.readFileSync(path.join(R,'runtime-text',F),'utf8'),'실행본이 원본과 같은 바이트');
ok(new RegExp('<script src="\\./'+F.replace(/\./g,'\\.')+'"></script>').test(fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8')),'index.html 에 걸려 있다');
ok(fs.readFileSync(path.join(R,'..','scripts','verify-r96-public.py'),'utf8').includes("'"+F+"'"),'공개판 확인 목록에 있다');
// 가짜 장면: 직교 카메라(남동 45°·위 30°), 1칸 격자 지형
const DIR=[.6124,.5,.6124],vec=(x,y,z)=>({x,y,z,set(a,b,c){this.x=a;this.y=b;this.z=c;}});
function world({solid=()=>false,mobs=[],hero=[50,50],over={}}={}){const drawn=[];const scene={children:mobs.map(m=>({name:m.name??'r1410-mob3d:e',visible:m.visible!==false,position:vec(m.x,m.h||0,m.y)}))},camera={isOrthographicCamera:true,matrixWorld:{elements:[1,0,0,0,0,1,0,0,...DIR,0,0,0,0,1]}};
 const renderer={render(s,c){drawn.push(s.children.map(g=>({x:g.position.x,y:g.position.y,z:g.position.z})));if(over.boom)throw new Error('boom');return 'r';}},three={renderer,scene,camera};
 const w={console,setInterval:()=>0,localStorage:{getItem:()=>over.saved||null,setItem(){}},room:{exploration:{}},player:{x:hero[0],y:hero[1]},StoryPhase1:{explorationBlocked:(L,x,y)=>solid(x,y)},__STORYWORLD_PHASE1__:{controller:{state:{three}}}};w.window=w;
 vm.runInNewContext(src||'',w);const A=w[API];A?.hook();A?.hook();return{A,three,scene,camera,drawn,w,draw(){let e=null,r=null;try{r=three.renderer.render(scene,camera);}catch(x){e=x;}return{r,e,p:drawn[drawn.length-1]};}};}
const depth=p=>p.x*DIR[0]+p.y*DIR[1]+p.z*DIR[2],scr=p=>[(p.x-p.z)*.7071,p.y*.866-(p.x+p.z)*.7071*.5];
const near=(a,b,e=2e-3)=>Math.abs(a-b)<e;
const wall=(x,y)=>x+y>21&&x+y<24;// 몹(10,10) 앞 대각선 벽
{const w=world({solid:wall,mobs:[{x:10,y:10}]}),q=w.draw(),p=q.p[0],o={x:10,y:0,z:10};
 ok(depth(p)>depth(o)+2.4,'벽 뒤 몹의 깊이가 벽 앞까지 당겨진다',depth(p)-depth(o));ok(near(scr(p)[0],scr(o)[0])&&near(scr(p)[1],scr(o)[1],5e-3),'화면 자리는 그대로',[scr(p),scr(o)]);
 // 벽의 카메라 쪽 끝(몹에서 far 칸)보다 앞선다: 겹치는 점끼리의 깊이 차 = 거리/cos30
 const far=w.A?.reach(10,10,.7071,.7071,wall);ok(far>2&&far<3,'벽이 끝나는 거리',far);ok(depth(p)-depth(o)>far/.866,'지형이 끝나는 곳보다 앞선다');
 const g=w.scene.children[0].position;ok(near(g.x,10,1e-9)&&near(g.y,0,1e-9)&&near(g.z,10,1e-9),'그린 뒤 자리를 되돌린다');ok(q.r==='r','원래 그리기의 답을 그대로 돌려준다');}
{const p=world({mobs:[{x:10,y:10,h:.4}]}).draw().p[0];ok(p.x===10&&p.y===.4&&p.z===10,'앞에 지형이 없으면 그대로');}
{const p=world({solid:(x,y)=>x+y<19&&x+y>16,mobs:[{x:10,y:10}]}).draw().p[0];ok(p.x===10&&p.z===10,'뒤쪽(카메라 반대편) 벽은 상관없다');}
{const p=world({solid:(x,y)=>x+y>28.5,mobs:[{x:10,y:10}]}).draw().p[0];ok(p.x===10&&p.z===10,'가릴 수 없을 만큼 먼 벽은 상관없다');}
{const p=world({solid:(x,y)=>x+y>25&&x+y<30,mobs:[{x:10,y:10}]}).draw().p[0];ok((p.x-10)/.7071>7,'가까이서 시작해 넓게 이어지는 숲은 끝까지 벗어난다',(p.x-10)/.7071);}
{const w=world({solid:wall,mobs:[{x:10,y:10}]});w.w.room.towerR1431=true;ok(w.draw().p[0].x===10,'탑 방은 그대로');}
{const w=world({solid:wall,mobs:[{x:10,y:10}],hero:[12.4,12.4]}),p=w.draw().p[0],dh=depth({x:12.4,y:0,z:12.4})-depth({x:10,y:0,z:10});const d=(p.x-10)/.7071,h=2.4*1.41421;ok(d<h&&d>2.6,'벽 앞에 선 영웅보다는 뒤에 남는다',{d,h,dh});}
{const w=world({solid:wall,mobs:[{x:10,y:10}],hero:[10.6,10.6]}),p=w.draw().p[0],d=(p.x-10)/.7071;ok(d<.85,'바로 앞에 선 영웅을 덮지 않는다',d);}
{const p=world({solid:wall,mobs:[{x:10,y:10}],hero:[15,9]}).draw().p[0];ok((p.x-10)/.7071>2.4,'옆으로 비켜선 영웅은 막지 않는다');}
{const p=world({solid:wall,mobs:[{x:10,y:10}],hero:[8,8]}).draw().p[0];ok((p.x-10)/.7071>2.4,'뒤에 선 영웅은 막지 않는다');}
{const p=world({solid:wall,mobs:[{x:10,y:10},{x:12.4,y:12.4}]}).draw().p;const d=(p[0].x-10)/.7071;ok(d<2.4*1.41421&&d>2.6&&p[1].x===12.4,'벽 앞의 다른 3D 몹도 덮지 않는다',d);}
for(const nm of['r1312-mob3d:a','r1322c-mob3d:b','r1590-boss3d:c'])ok(world({solid:wall,mobs:[{x:10,y:10,name:nm}]}).draw().p[0].x>10.5,'대상: '+nm);
for(const nm of['r1305-hwando-3d-shared','r1590-boss3d-card','r300-fog-0',''])ok(world({solid:wall,mobs:[{x:10,y:10,name:nm}]}).draw().p[0].x===10,'대상 아님: '+(nm||'이름 없음'));
ok(world({solid:wall,mobs:[{x:10,y:10,visible:false}]}).draw().p[0].x===10,'숨은 몸은 건드리지 않는다');
{const w=world({solid:wall,mobs:[{x:10,y:10}],over:{boom:true}}),q=w.draw();ok(q.e&&w.scene.children[0].position.x===10,'그리다 오류가 나도 자리를 되돌린다');}
{const w=world({solid:wall,mobs:[{x:10,y:10}]});w.draw();const c2={isOrthographicCamera:true,matrixWorld:w.camera.matrixWorld};w.three.renderer.render(w.scene,c2);ok(w.drawn[1][0].x===10,'다른 카메라로 그릴 때(그림자·구운 그림)는 그대로');}
ok(world({solid:wall,mobs:[{x:10,y:10}],over:{saved:'{"on":false}'}}).draw().p[0].x===10,'끄기 설정');
{const w=world({solid:wall,mobs:[{x:NaN,y:10},{x:10,y:10}]}),q=w.draw();ok(!q.e&&q.p[1].x>10.5&&w.A.inspect().lastError===null,'자리가 아직 없는 몸이 있어도 나머지는 된다');}
{let k=0;const w=world({solid:(x,y)=>{k++;return wall(x,y);},mobs:[{x:10,y:10}]});w.draw();const a=k;w.draw();w.draw();ok(k===a&&a>0&&a<=33,'제자리면 다시 재지 않는다',{a,k});w.scene.children[0].position.x=11;w.draw();ok(k>a,'움직이면 다시 잰다');}
console.log((bad?'FAIL ':'PASS ')+(n-bad)+'/'+n);process.exit(bad?1:0);
