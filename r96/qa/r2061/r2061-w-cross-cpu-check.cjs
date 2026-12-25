// R2062 EGO W '월섬 회천': 화면 한가운데의 큰 먹 십자가(R1034)가 시전 뒤 0.7초 동안 3D 몸 위에 그려져, 온몸을 도는 베기가 뿌옇게 묻히던 것.
//  완료 조건: 3D EGO 가 보일 때 영웅 자리의 먹 십자가는 처음부터 끝까지 바닥에 눕힌 그림(groundAligned)으로 나간다 = 몸 뒤에 보인다. 화면 자리·크기·진하기는 그대로.
//   분신 일곱의 십자가, 기본 공격의 먹 획, 2D EGO, 끈 상태는 예전 그대로다. (환도는 R1614 에서 EGO 와 같게 바꿈)
//  진짜 파일 둘(R1034 먹 획, R1336 3D 영웅 이펙트 거르기)을 이어 돌린다. R2061_SRC=<폴더> 로 고치기 전 파일을 넣어 견준다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'../..'),OLD=process.env.R2061_SRC;
const src=f=>{const o=OLD&&path.join(OLD,f);return fs.readFileSync(o&&fs.existsSync(o)?o:path.join(R,'client-source',f),'utf8');};
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x).slice(0,360)));};
// 그리기 기록기: 엔진처럼 그림마다 네 꼭짓점과 진하기를 남긴다
function recorder(){let m=[1,0,0,1,0,0],a=1;const st=[],c={commands:[],owner:{kind:'scene',id:'scene'},globalCompositeOperation:'source-over',filter:'none',
  save(){st.push([m.slice(),a]);},restore(){const s=st.pop();if(s)[m,a]=s;},get globalAlpha(){return a;},set globalAlpha(v){a=v;},
  translate(x,y){m[4]+=m[0]*x+m[2]*y;m[5]+=m[1]*x+m[3]*y;},rotate(r){const k=Math.cos(r),s=Math.sin(r),[p,q,u,v]=m;m[0]=p*k+u*s;m[1]=q*k+v*s;m[2]=u*k-p*s;m[3]=v*k-q*s;},scale(x,y){m[0]*=x;m[1]*=x;m[2]*=y;m[3]*=y;},
  drawImage(image,sx,sy,sw,sh,x,y,w,h){const P=(u,v)=>[m[0]*u+m[2]*v+m[4],m[1]*u+m[3]*v+m[5]];c.commands.push({kind:'image',key:'i'+c.commands.length,order:c.commands.length,image,sourcePath:image.src,sourceRect:[sx,sy,sw,sh],owner:c.owner,points:[P(x,y),P(x+w,y),P(x+w,y+h),P(x,y+h)],style:{globalAlpha:a,filter:'none'},spatialRole:null});}};return c;}
const HERO_ART={ego:'r1048:ego:walk',hwando:'https://x.test/m0/assets/r283/hwando/walk-e.webp'},SENT_KEY='r1034-hwando-ink-trace';
function world({who='ego',ready=true,on3d=true,fxOn=true}={}){
 const box={console,URL,WeakSet,WeakMap,Set,Map,Math,Number,String,Array,Object,JSON,RegExp,Date,Infinity,NaN,Symbol,isNaN,decodeURIComponent,Promise,document:{baseURI:'https://x.test/m0/'},setInterval(){},setTimeout(){},time:10,TILE:32,zoom:1,
  localStorage:{getItem:k=>k==='storyworld.r1336.heroFx3d'&&!fxOn?'off':null,setItem(){}},player:{hero:'hwando',id:2,hp:100,x:60,y:66,attackCD:0,egoSovereignR1046:who==='ego'},HEROES:{hwando:{range:3}},room:{},target:null,effects:[],settings:{},
  foes:[],actorHeight:()=>64,project:(x,y)=>({x:480+(x-y)*22,y:270+(x+y-126)*11}),readyImage:p=>({image:{src:p,naturalWidth:2048,naturalHeight:512}}),ensureImages:()=>Promise.resolve()};
 box.liveEnemies=()=>box.foes;box.performance={now:()=>box.time*1000};box.window=box;box.ctx=recorder();vm.createContext(box);
 box.fx=()=>{};box.drawEffect=()=>{};box.tick=()=>{};box.basicAttack=()=>{box.player.attackCD=.5;};box.enterRegion=async()=>{};
 const clones=[[5.2,-1],[3.4,4],[-1,5.3],[-5,1.4],[-3.6,-3.8],[1.2,-5.2],[4.6,-3.4]].map(([x,y],i)=>({x:60+x,y:66+y,i}));
 box.__STORYWORLD_HWANDO_W_CROSS_R348__={config:{cloneIn:.2,hold:.7,ringCell:115/384*10,splash:1.5},inspect:()=>({casts:[{id:'w1',clones}]})};
 vm.runInContext(src('hwando-ink-trace-r1034.js'),box);
 const scene={render(c){box.seen=(c||[]).slice();}};scene.render.__r1304=true;box.__STORYWORLD_PHASE1__={controller:{state:{three:{commands:scene}}}};
 box.__STORYWORLD_HWANDO3D_R1302__={on:()=>on3d,inspect:()=>({ready,hero:who})};vm.runInContext(src('hero-fx-3d-r1336.js'),box);
 // 한 장면: 영웅 몸 한 장을 그리고 효과를 그린 뒤 화면에 낸다
 box.frame=dt=>{box.time+=dt;box.tick();const c=box.ctx=recorder(),p=box.player,q=box.project(p.x,p.y);
  c.commands.push({kind:'image',key:'body',order:0,sourcePath:HERO_ART[who],mutable:true,image:{},owner:{kind:'hero',id:'hero:2',x:p.x,y:p.y},points:[[q.x-16,q.y-64],[q.x+16,q.y-64],[q.x+16,q.y],[q.x-16,q.y]],style:{globalAlpha:1},spatialRole:null});
  for(const e of box.effects.slice())if(e.type===SENT_KEY)box.drawEffect(e);const raw=c.commands.map(k=>({points:JSON.stringify(k.points),alpha:k.style.globalAlpha,image:k.image,rect:String(k.sourceRect)}));scene.render(c.commands);return{raw,ink:box.seen.filter(k=>/ink-sweep/.test(k.sourcePath)),all:box.seen};};
 box.castW=()=>box.fx('storySourceSkill',box.player.x,box.player.y,{storyWER:true,sourceHero:'hwando',sourceSlot:'w',stage:'release',castId:'w1'});return box;}
// 영웅 자리 십자가는 크기로 가린다(긴 쪽: 영웅 자리 가로 획 190·세로 획 285px, 분신 93·140px, 기본 공격 157px)
const main=k=>{const xs=k.points.map(p=>p[0]),ys=k.points.map(p=>p[1]);return Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))>172;};
const flat=k=>k.owner.groundAligned===true;
function run(opt={},{move=null,fps=60}={}){const w=world(opt),rows=[];for(let i=0;i<4;i++)w.frame(1/fps);w.castW();for(let t=0;t<1.7;t+=1/fps){if(move)move(w,t);const f=w.frame(1/fps);rows.push({t:+t.toFixed(3),main:f.ink.filter(main),rest:f.ink.filter(k=>!main(k)),f});}return{w,rows};}
const tell=r=>{const M=r.rows.filter(x=>x.main.length);return{십자가장면:M.length,처음:M[0]?.t,끝:M.at(-1)?.t,눕힌장면:M.filter(x=>x.main.every(flat)).length};};
for(const fps of [60,30,144]){const r=run({},{fps}),M=r.rows.filter(x=>x.main.length);
 ok(M.length>.5*fps&&M.some(x=>x.main.length===2),`(재는 틀) ${fps}fps EGO W: 영웅 자리에 먹 획 둘이 나옴`,tell(r));
 ok(M.length&&M.every(x=>x.main.every(flat)),`${fps}fps EGO W: 영웅 자리 먹 십자가는 처음부터 끝까지 바닥에 눕혀 몸 뒤에 둠`,tell(r));}
{const r=run(),same=r.rows.every(x=>x.main.every(k=>x.f.raw.some(o=>o.points===JSON.stringify(k.points)&&o.alpha===k.style.globalAlpha&&o.image===k.image&&o.rect===String(k.sourceRect))));ok(same,'화면 자리·크기·칸·진하기는 그대로(놓는 깊이만 바뀜)');
 const C=r.rows.filter(x=>x.rest.length);ok(C.length>10&&C.some(x=>x.rest.length>=7)&&C.every(x=>x.rest.every(k=>!flat(k))),'분신 일곱의 십자가는 예전처럼 앞에 그림',{장면:C.length,최대:Math.max(...C.map(x=>x.rest.length))});
 ok(r.rows.every(x=>x.f.all.filter(k=>k.key==='body').every(k=>!flat(k))),'영웅 몸 그림은 건드리지 않음');}
{const r=run({},{move:(w,t)=>{if(t>.15){w.player.x=60+(t-.15)*6;w.player.y=66-(t-.15)*3;}}}),M=r.rows.filter(x=>x.main.length);ok(M.length>30&&M.every(x=>x.main.every(flat)),'경계: 시전하고 바로 걸어 나가도 남은 십자가가 앞뒤로 튀지 않음',tell(r));}
{const w=world();w.castW();for(let i=0;i<20;i++)w.frame(1/60);w.player.x+=2;w.fx('storySourceSkill',w.player.x,w.player.y,{storyWER:true,sourceHero:'hwando',sourceSlot:'w',stage:'release',castId:'w2'});let four=0,front=0;for(let i=0;i<40;i++){const L=w.frame(1/60).ink.filter(main);if(L.length===4)four++;front+=L.filter(k=>!flat(k)).length;}ok(four>10&&!front,'경계: 십자가가 사라지기 전에 자리를 옮겨 다시 써도 둘 다 바닥에',{둘다보이는장면:four,앞에남은획:front});}
// 그대로여야 하는 것
{const r=run({who:'hwando'}),M=r.rows.filter(x=>x.main.length);ok(M.length>30&&M.every(x=>x.main.every(flat)),'환도 W 도 몸 뒤에(R1614 에서 바꿈. 그 전에는 예전 그대로 앞이었다. 자세한 검사는 qa/r1614)',tell(r));}
for(const [nm,opt] of [['3D 를 끈 EGO(2D)는 예전 그대로',{on3d:false}],['3D 몸이 아직 안 뜬 EGO 는 예전 그대로',{ready:false}],['R1336 을 끄면 예전 그대로',{fxOn:false}]]){const r=run(opt),M=r.rows.filter(x=>x.main.length);ok(M.length>30&&M.every(x=>x.main.every(k=>!flat(k))),'회귀: '+nm,tell(r));}
{const w=world();w.foes=[{id:'e',hp:10,x:62,y:66}];let seen=0,laid=0;for(let j=0;j<3;j++){w.player.attackCD=0;w.basicAttack();for(let i=0;i<50;i++){const f=w.frame(1/60);seen+=f.ink.length;laid+=f.ink.filter(flat).length;}}ok(seen>60&&!laid,'회귀: 기본 공격의 먹 획은 적 앞에 그대로',{장면:seen,눕힘:laid});}
{const w=world();let e=null;try{w.castW();for(let i=0;i<10;i++)w.frame(1/60);w.player.x=NaN;w.frame(1/60);const s=w.__STORYWORLD_PHASE1__.controller.state.three.commands;s.render([null,{},{kind:'image'},{kind:'image',owner:null,r1034Main:true},{kind:'image',owner:{},r1034Main:true}]);s.render(undefined);}catch(x){e=String(x);}ok(!e&&w.__STORYWORLD_HERO_FX3D_R1336__.inspect().errors===0,'경계: 자리 값이나 명령이 이상해도 멈추지 않음',e||w.__STORYWORLD_HERO_FX3D_R1336__.inspect().lastError);}
console.log(JSON.stringify({n,fail:bad}));process.exitCode=bad?1:0;
