// R2062 EGO R '환수 소환'으로 부른 영웅(윤서하 등)이 내 뒤에 서면 큰 이펙트 아래가 발 높이에서 가로로 반듯하게 잘려 화면을 가로지르는 선이 생기던 것.
//  원인: R1787 이 '뒤에 선 영웅에 붙은 이펙트'를 그 몸과 같은 깊이의 선 그림(spatialRole body)으로 바꾼다. 선 그림은 발 아래로 내려온 만큼 땅속에 들어가 안 보인다.
//  완료 조건: 발 아래까지 내려오는 이펙트는 선 그림이 되지 않고 바닥 그림(groundAligned)으로 나가 잘리지 않는다. 자리·크기·진하기는 그대로.
//   지팡이 끝 빛처럼 발 위에만 있는 이펙트, 이름표·글자, 날아간 탄, 앞에 선 영웅, 내 이펙트는 예전 그대로다. 내 3D 몸은 여전히 이펙트에 덮이지 않는다.
//  R2061_SRC=<폴더> 로 고치기 전 파일을 넣어 견준다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'../..'),OLD=process.env.R2061_SRC;
const file=OLD&&fs.existsSync(path.join(OLD,'hero-fx-3d-r1336.js'))?path.join(OLD,'hero-fx-3d-r1336.js'):path.join(R,'client-source/hero-fx-3d-r1336.js');
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x).slice(0,420)));};
const U='https://x.test/m0/',ME={hero:'hwando',id:2,hp:100,x:60,y:66},H=100;
const box=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],spin=(P,a)=>{const cx=(P[0][0]+P[2][0])/2,cy=(P[0][1]+P[2][1])/2,k=Math.cos(a),s=Math.sin(a);return P.map(([x,y])=>[cx+(x-cx)*k-(y-cy)*s,cy+(x-cx)*s+(y-cy)*k]);};
const img=(tag,points,owner,o={})=>({tag,kind:'image',image:{},points,sourceRect:[0,0,64,64],sourcePath:o.path||U+'assets/r102/smoke.webp',style:{globalAlpha:.2,filter:'none',globalCompositeOperation:'source-over'},owner,spatialRole:null,...o});
// 부른 영웅: 발이 (gx,gy), 키 100
const ally=(tag,x,y,gx,gy)=>img(tag,box(gx-30,gy-H,gx+30,gy),{kind:'hero',id:'hero:'+tag,x,y,r720Ally:true,r945Clone:true},{path:U+'assets/r130/seoha/idle-e.webp:576,0,192,256:15:hero:seoha'});
const mine=()=>img('몸',box(450,170,510,270),{kind:'hero',id:'hero:2',x:ME.x,y:ME.y},{path:'r1048:ego:walk',mutable:true});
const fx=(tag,points,x,y,o={},w={})=>img(tag,points,{kind:'effect',id:'r102:'+tag,x,y,...w},o);
const line=(tag,kind,pts,x,y,w={})=>({tag,kind,paths:[{points:pts,closed:kind==='fill'}],lineWidth:2,style:{globalAlpha:.4,strokeStyle:'#fff',fillStyle:'#fff'},owner:{kind:'effect',id:'r564:'+tag,x,y,...w},spatialRole:null});
function run(cmds,{hero='ego',on3d=true,fxOn=true,player=ME}={}){const b={console,URL,WeakSet,WeakMap,Set,Map,Math,Number,String,Array,Object,JSON,RegExp,Infinity,NaN,isNaN,decodeURIComponent,document:{baseURI:U},performance:{now:()=>1e4},setInterval(){},setTimeout(){},player,localStorage:{getItem:k=>k==='storyworld.r1336.heroFx3d'&&!fxOn?'off':null,setItem(){}}};
 b.window=b;const scene={render(c){b.seen=(c||[]).slice();}};scene.render.__r1304=true;b.__STORYWORLD_PHASE1__={controller:{state:{three:{commands:scene}}}};b.__STORYWORLD_HWANDO3D_R1302__={on:()=>on3d,inspect:()=>({ready:true,hero})};
 vm.createContext(b);vm.runInContext(fs.readFileSync(file,'utf8'),b);const was=cmds.map(c=>JSON.stringify([c.points,c.paths,c.style,c.sourceRect]));scene.render(cmds);
 const at=t=>cmds.find(c=>c.tag===t),how=t=>{const c=at(t);return c?.spatialRole==='body'?'선 그림':c?.owner?.groundAligned===true?'바닥':'앞';};
 return{how,seen:b.seen,same:cmds.every((c,i)=>JSON.stringify([c.points,c.paths,c.style,c.sourceRect])===was[i]),err:b.__STORYWORLD_HERO_FX3D_R1336__.inspect()};}
// 선 그림이 발(그 영웅 몸 그림의 아래 끝) 밑으로 얼마나 잘리나
const lowest=c=>Math.max(...(c.points||c.paths.flatMap(p=>p.points)).map(p=>p[1])),cut=(L,foot)=>Math.max(0,...L.filter(c=>c.owner.kind==='effect'&&c.spatialRole==='body').map(c=>lowest(c)-foot));
const FX=300,FY=230;// 부른 영웅 발(화면)
{const L=[ally('서하',57,64,FX,FY),fx('큰 연기',box(FX-300,FY-190,FX+300,FY+150),57,64),fx('폭발',box(FX-160,FY-160,FX+160,FY+160),57,64),fx('서리 가시',box(FX-60,FY-140,FX+60,FY+20),57,64),mine()],r=run(L);
 ok(cut(L,FY)<=H*.06,'윤서하의 큰 연기·폭발·서리 가시가 발 높이에서 잘리지 않음',{잘린높이:cut(L,FY)});
 ok(r.how('큰 연기')==='바닥'&&r.how('폭발')==='바닥'&&r.how('서리 가시')==='바닥','발 아래로 내려오는 그림은 바닥 그림으로(내 3D 몸을 덮지 않음)',['큰 연기','폭발','서리 가시'].map(t=>[t,r.how(t)]));
 ok(r.how('서하')==='선 그림'&&r.how('몸')==='앞'&&r.same&&r.seen.length===L.length,'부른 영웅 몸은 예전처럼 제 깊이, 화면 자리·크기·진하기·장수는 그대로');}
{const L=[ally('서하',57,64,FX,FY),line('금 간 고리','stroke',Array.from({length:24},(_,i)=>[FX+80*Math.cos(i*Math.PI/12),FY+40*Math.sin(i*Math.PI/12)]),57,64),line('둥근 빛','fill',Array.from({length:24},(_,i)=>[FX+50*Math.cos(i*Math.PI/12),FY-20+50*Math.sin(i*Math.PI/12)]),57,64),line('머리 위 바늘','stroke',[[FX,FY-120],[FX+10,FY-140]],57,64),mine()],r=run(L);
 ok(r.how('금 간 고리')==='바닥'&&r.how('둥근 빛')==='바닥'&&cut(L,FY)<=H*.06,'선·면으로 그린 이펙트도 발 아래까지 오면 바닥 그림',['금 간 고리','둥근 빛'].map(t=>[t,r.how(t)]));
 ok(r.how('머리 위 바늘')==='선 그림','회귀: 머리 위 바늘 같은 선은 예전처럼 그 몸과 같은 깊이');}
{const tilt=spin(box(FX-120,FY-60,FX+120,FY-20),Math.PI/4),L=[ally('서하',57,64,FX,FY),fx('비스듬한 칼빛',tilt,57,64),mine()],r=run(L);ok(r.how('비스듬한 칼빛')==='바닥','경계: 비스듬히 돌린 그림도 가장 낮은 꼭짓점으로 잼',{아래끝:Math.round(lowest(L[1])-FY)});}
{const L=[ally('서하',57,64,FX,FY),fx('딱 발끝',box(FX-20,FY-60,FX+20,FY),57,64),fx('조금 아래',box(FX-20,FY-60,FX+20,FY+4),57,64),fx('제법 아래',box(FX-20,FY-60,FX+20,FY+9),57,64),mine()],r=run(L);
 ok(r.how('딱 발끝')==='선 그림'&&r.how('조금 아래')==='선 그림'&&r.how('제법 아래')==='바닥','경계: 발끝에 닿거나 몸 키의 6% 안으로 내려온 것은 그대로, 넘으면 바닥 그림',['딱 발끝','조금 아래','제법 아래'].map(t=>[t,r.how(t)]));}
{const L=[fx('발밑 고리',box(FX-50,FY-25,FX+50,FY+25),57,64),ally('서하',57,64,FX,FY),fx('지팡이 끝 빛',box(FX+20,FY-110,FX+50,FY-80),57,64),fx('이름표 막대',box(FX-40,FY-130,FX+40,FY+30),57,64,{kind:'fill',paths:[{points:box(FX-40,FY-130,FX+40,FY+30),closed:true}]},{id:'r1157:tag:1'}),{...fx('글자',box(0,0,1,1),57,64),kind:'text'},fx('날아간 탄',box(FX+100,FY-20,FX+140,FY+40),58.4,64.2),fx('내 이펙트',box(420,150,540,330),ME.x,ME.y),mine(),ally('앞 영웅',63,69,650,330),fx('앞 영웅 폭발',box(500,200,800,460),63,69)],r=run(L);
 ok(r.how('발밑 고리')==='바닥'&&r.how('지팡이 끝 빛')==='선 그림','회귀(R1787): 발밑 고리는 바닥, 지팡이 끝 빛은 그 몸과 같은 깊이');
 ok(['이름표 막대','글자','날아간 탄','내 이펙트','앞 영웅','앞 영웅 폭발'].every(t=>r.how(t)==='앞'),'회귀: 이름표·글자·날아간 탄·내 이펙트·앞에 선 영웅의 것은 손대지 않음',['이름표 막대','글자','날아간 탄','내 이펙트','앞 영웅','앞 영웅 폭발'].map(t=>[t,r.how(t)]));}
{// 두 영웅이 함께 뒤에 설 때(윤서하 '겹친 시간', 헌터 분대) 저마다 제 발로 잰다
 const L=[ally('먼 영웅',54,61,200,170),fx('먼 영웅 빛',box(180,90,220,166),54,61),fx('먼 영웅 연기',box(100,60,300,240),54,61),ally('가까운 영웅',58,65,380,250),fx('가까운 영웅 빛',box(360,170,400,246),58,65),mine()],r=run(L);
 ok(r.how('먼 영웅 빛')==='선 그림'&&r.how('먼 영웅 연기')==='바닥'&&r.how('가까운 영웅 빛')==='선 그림','경계: 여럿이 뒤에 서도 저마다 제 발 높이로 잼',['먼 영웅 빛','먼 영웅 연기','가까운 영웅 빛'].map(t=>[t,r.how(t)]));}
{// 커지는 폭발: 앞뒤가 여러 번 오가지 않는다
 const seq=[];for(let i=0;i<40;i++){const s=10+i*5,L=[ally('서하',57,64,FX,FY),fx('폭발',box(FX-s,FY-50-s,FX+s,FY-50+s),57,64),mine()];seq.push(run(L).how('폭발'));}
 const turns=seq.filter((v,i)=>i&&v!==seq[i-1]).length;ok(turns===1&&seq[0]==='선 그림'&&seq.at(-1)==='바닥','경계: 커지는 폭발은 발 아래로 내려온 순간 한 번만 바닥 그림으로 바뀜',{바뀐횟수:turns});}
for(const [nm,opt] of [['R1336 을 끄면',{fxOn:false}],['3D 몸이 꺼져 있으면',{on3d:false}]]){const L=[ally('서하',57,64,FX,FY),fx('큰 연기',box(FX-300,FY-190,FX+300,FY+150),57,64),mine()],r=run(L,opt);ok(r.how('큰 연기')==='앞'&&r.how('서하')==='앞','회귀: '+nm+' 아무것도 바꾸지 않음');}
{const L=[ally('서하',57,64,FX,FY),fx('빈 점',[],57,64),{...fx('점 없음',[],57,64),points:undefined},fx('이상한 점',box(NaN,NaN,NaN,NaN),57,64),line('빈 길','stroke',[],57,64),{...line('길 없음','fill',[],57,64),paths:undefined},mine()];let e=null,r=null;try{r=run(L);}catch(x){e=String(x);}ok(!e&&r.err.errors===0&&r.seen.length===L.length,'경계: 점이 비었거나 이상한 명령이 섞여도 멈추지 않음',e||r.err.lastError);}
console.log(JSON.stringify({n,fail:bad}));process.exitCode=bad?1:0;
