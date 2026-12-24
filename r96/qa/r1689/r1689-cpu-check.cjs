'use strict';
// R1689 검사: 영웅 뒤에 선 2D 몹은 3D 영웅과 같은 깊이 층으로 가고(영웅이 앞을 가림), 그 밖의 그림은 손대지 않는다.
//  원인: 새 몹 그림(R1377 뒤)은 엔진이 아는 원래 그림 경로와 달라 '몸'으로 세지 않고, 깊이를 안 보는 맨 위 층에 그려졌다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'../../..'),R96=path.join(ROOT,'r96'),NAME='mob-depth-r1689.js';
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,400)));};
const file=path.join(R96,'client-source',NAME);ok('파일이 있다',fs.existsSync(file));if(!fs.existsSync(file)){console.log(`R1689 cpu: ${n-bad}/${n}`);process.exit(1);}
const TILE=30,project=(x,y)=>({x:320+(x-y-(PX-PY))*TILE,y:215+(x+y-(PX+PY))*TILE*.5});const PX=50,PY=60,H=66;
function world(over={}){const store={...(over.store||{})};const scene={calls:0,seen:null,render(c){this.calls++;this.seen=c;return 'drawn';}};scene.render.__r1304=true;scene.render.keepMe=7;
 const w={console,setInterval:()=>0,clearInterval(){},location:{search:''},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},
  player:{x:PX,y:PY,hp:100,...(over.player||{})},room:{id:'dist00',enemies:[]},project,actorHeight:()=>H,zoom:1,
  __STORYWORLD_HWANDO3D_R1302__:{on:()=>over.hero3d!==false},__STORYWORLD_PHASE1__:{controller:{state:{three:{commands:scene}}}},...(over.extra||{})};
 w.window=w;w.globalThis=w;vm.createContext(w);vm.runInContext(fs.readFileSync(file,'utf8'),w,{filename:NAME});return {w,scene,store,api:w.__STORYWORLD_MOB_DEPTH_R1689__};}
let seq=0;
const mob=(dx,dy,o={})=>{const x=PX+dx,y=PY+dy,q=project(x,y),hw=(o.w||90)/2,h=o.h||100;return {kind:'image',key:'k'+(++seq),order:o.order??Math.round((x+y)*10),spatialRole:null,r1377:true,sourcePath:'assets/r1395/a.webp',style:{globalAlpha:o.alpha??1},clips:[],
 points:[[q.x-hw,q.y-h],[q.x+hw,q.y-h],[q.x+hw,q.y],[q.x-hw,q.y]],sourceRect:[0,0,512,512],imageSize:[512,512],owner:{id:'enemy:'+(o.id||'e'+seq),kind:'enemy',x,y,alive:true,groundAligned:false},...(o.c||{})};};
const fx=(m,d,o={})=>({kind:'image',key:'f'+(++seq),order:m.order+d,spatialRole:null,sourcePath:'assets/fx/a.webp',style:{globalAlpha:.5},clips:[],points:m.points.map(p=>[...p]),owner:{id:'aura:'+seq,kind:'effect',x:m.owner.x,y:m.owner.y,groundAligned:false,...(o.owner||{})},...(o.c||{})});
const run=(W,list)=>{const r=W.scene.render(list);return r;};

{const W=world();ok('창구와 감싸기',!!W.api&&W.scene.render.__r1689===true&&W.scene.render.__r1304===true&&W.scene.render.keepMe===7);
 const m=mob(-.5,-.5);const r=run(W,[m]);ok('뒤에 선 몹은 몸 층으로 간다',r==='drawn'&&m.spatialRole==='body',m.spatialRole);
 ok('화면 자리·크기·진하기·순서는 그대로다',m.style.globalAlpha===1&&m.points.length===4&&m.owner.id==='enemy:'+'e1'&&m.order===Math.round((PX+PY-1)*10),m.owner);
 const p=m.owner.r83DoorPlane;ok('곧게 선 판에 싣는다(뒷벽에 머리가 묻히지 않게)',!!p&&Math.abs((p.ax+p.ay)-(m.owner.x+m.owner.y))<1e-9&&Math.abs((p.bx+p.by)-(m.owner.x+m.owner.y))<1e-9&&project(p.ax,p.ay).x!==project(p.bx,p.by).x,p);}
{const W=world(),m=mob(-.12,-.02);run(W,[m]);ok('거의 나란히 선 몹도 뒤면 몸 층, 판은 제 발에서 그대로(발이 바닥에 잘리지 않게)',m.spatialRole==='body'&&!m.owner.r83DoorPlane,m);}
{const W=world(),a=mob(.4,.4),b=mob(.02,.02),c=mob(.5,-.5);run(W,[a,b,c]);ok('앞에 선 몹·같은 깊이의 몹은 그대로다',!a.spatialRole&&!b.spatialRole&&!c.spatialRole);}
{const W=world(),far=mob(-6,-6),side=mob(-3,2.9);run(W,[far,side]);ok('영웅과 겹치지 않는 몹은 그대로다',!far.spatialRole&&!side.spatialRole);}
{const W=world(),a=mob(-.6,-.6,{w:120}),b=mob(-3.2,-2.2,{w:120,h:110}),c=mob(-4.2,-1.4,{w:140,h:110}),d=mob(-9,-9);
 const hits=(p,q)=>!(p.points[1][0]<=q.points[0][0]||p.points[0][0]>=q.points[1][0]||p.points[2][1]<=q.points[0][1]||p.points[0][1]>=q.points[2][1]);
 ok('(준비) b 는 a 와, c 는 b 와 겹친다',hits(a,b)&&hits(b,c)&&!hits(a,d));
 run(W,[d,c,b,a]);ok('내려간 몹보다 더 뒤에서 겹치는 몹도 차례로 함께 내려간다(뒤 몹이 앞 몹 위에 서지 않게)',a.spatialRole==='body'&&b.spatialRole==='body'&&c.spatialRole==='body'&&!d.spatialRole,[a,b,c,d].map(v=>v.spatialRole));}
{const W=world(),m=mob(-.6,-.6),under=fx(m,-1),over=fx(m,1),elsewhere=fx(m,-1,{owner:{x:PX+3}}),txt=fx(m,-1,{c:{kind:'text'}}),flat=fx(m,-1,{owner:{groundAligned:true}});
 run(W,[under,elsewhere,txt,flat,m,over]);ok('몹 밑에 깔리던 제 이펙트는 바닥으로 함께 내려간다',under.owner.groundAligned===true);
 ok('몹 위 이펙트·딴 자리 이펙트·글자는 그대로다',!over.owner.groundAligned&&!over.spatialRole&&!elsewhere.owner.groundAligned&&!txt.owner.groundAligned);}
{const W=world(),hero={kind:'image',key:'h',order:1,spatialRole:null,points:mob(0,0).points,owner:{id:'hero',kind:'hero',x:PX-1,y:PY-1},style:{}},prop={kind:'image',key:'p',order:1,spatialRole:'body',points:mob(0,0).points,owner:{id:'prop:1',kind:'prop',x:PX-1,y:PY-1},style:{}},
 ghost=mob(-.6,-.6,{c:{owner:{id:'r350:ghost',kind:'enemy',r350:true,x:PX-.6,y:PY-.6}}}),plain=mob(-.6,-.6,{c:{r1377:undefined}}),lined=mob(-.6,-.6,{c:{r1377:undefined,r409Outlined:'enemy'}}),done=mob(-.6,-.6,{c:{spatialRole:'body'}}),nan=mob(-.6,-.6);nan.owner.x=NaN;const od=done.owner,op=prop.owner;
 run(W,[hero,prop,ghost,plain,lined,done,nan]);ok('영웅·조형물·유령·몸이 아닌 몹 그림은 그대로다',!hero.spatialRole&&prop.owner===op&&!ghost.spatialRole&&!plain.spatialRole&&!nan.spatialRole);
 ok('테두리 두른 몹 몸도 고른다, 이미 몸인 것은 손대지 않는다',lined.spatialRole==='body'&&done.owner===od);}
{const W=world({hero3d:false}),m=mob(-.6,-.6);run(W,[m]);ok('2D 영웅일 때는 원래 순서가 맞으므로 쉰다',!m.spatialRole);}
{const W=world({player:{visible:false}}),m=mob(-.6,-.6);run(W,[m]);ok('영웅이 안 보일 때는 쉰다',!m.spatialRole);}
{const W=world({extra:{room:null}}),m=mob(-.6,-.6);ok('방이 없어도 그리기는 이어진다',run(W,[m])==='drawn'&&W.api.inspect().stats.errors===0);}
{const W=world();ok('이상한 명령에도 그리기는 이어진다',run(W,[null,{},{kind:'image'},{kind:'image',owner:{kind:'enemy',x:1,y:1},r1377:1,points:[]}])==='drawn'&&run(W,undefined)==='drawn'&&W.api.inspect().stats.errors===0,W.api.inspect());}
{const W=world({store:{'storyworld.r1689.mobDepth':'off'}}),m=mob(-.6,-.6);run(W,[m]);ok('끄면 예전 그대로',!m.spatialRole&&W.api.on()===false);W.api.set(true);run(W,[m]);ok('다시 켜면 돌아온다',m.spatialRole==='body'&&W.store['storyworld.r1689.mobDepth']==='on');}
{const W=world(),sc=W.scene,inner=sc.render;const w2=function(...a){return inner.apply(this,a);};w2.__r1304=true;sc.render=w2;W.api.hook();const once=sc.render;W.api.hook();ok('바깥에 다른 감싸기가 서도 한 번만 감싼다',sc.render===once&&once===w2);}
// ---- 실제 연결 ----
{const html=fs.readFileSync(path.join(R96,'runtime-text/index.html'),'utf8'),tags=[...html.matchAll(/<script src="\.\/([^"]+)"><\/script>/g)].map(m=>m[1]);
 ok('게임 페이지에 한 번, 영웅 3D 감싸기 뒤에 실린다',tags.filter(t=>t===NAME).length===1&&tags.indexOf(NAME)>tags.indexOf('hero-fx-3d-r1336.js')&&tags.indexOf(NAME)>tags.indexOf('hwando-3d-r1302.js'));
 ok('배포본 사본이 원본과 같다',fs.readFileSync(path.join(R96,'runtime-text',NAME),'utf8')===fs.readFileSync(file,'utf8'));
 for(const f of ['runtime-inputs.json','runtime-manifest.json'])ok(f+' 에 들어 있다',fs.readFileSync(path.join(R96,f),'utf8').includes(NAME));
 ok('공개 검사 목록에 있다',fs.readFileSync(path.join(ROOT,'scripts/verify-r96-public.py'),'utf8').includes(NAME));
 const eng=fs.readFileSync(path.join(R96,'runtime-text/dist/phase1.js'),'utf8');ok('엔진이 몸 층(2)·위 층(3)과 세로 판을 그대로 쓴다',/mesh\.layers\.set\(body\|\|groundFX\?2:background\?1:3\)/.test(eng)&&/owner\?\.r83DoorPlane\)\{const d=owner\.r83DoorPlane/.test(eng));}
console.log(`R1689 cpu: ${n-bad}/${n}`);process.exit(bad?1:0);
