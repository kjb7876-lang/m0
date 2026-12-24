// R1582 CPU 검사: 3D 영웅의 두 발이 발밑 그림자·위치 고리에 가려지지 않는다.
//  진짜 기록기(DrawCommands)·겹 규칙(applySpatialPolicy)·투영(Projection)은 dist/phase1.js, 그림자는 R115, 겹 그림자는 R1030·R1553, 위치 고리는 R143 을 그대로 싣는다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),NEW='hero-feet-r1582.js',src=n=>fs.readFileSync(path.join(R,'client-source',n),'utf8'),HAS=fs.existsSync(path.join(R,'client-source',NEW));
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const TAU=Math.PI*2,near=(a,b,e)=>Math.abs(a-b)<=e,PHASE1=fs.readFileSync(path.join(R,'runtime-text','dist','phase1.js'),'utf8');
const LIGHT=/function installLight\(\)\{[\s\S]*?\n(?=\n\/\/ ---- ⑦)/.exec(src('play-r115.js'))[0];
// 게임 페이지에 적힌 순서 그대로 싣는다(R143 고리는 새 파일보다 뒤에 온다)
const PAGE=fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8'),at=f=>{const i=PAGE.indexOf('"./'+f+'"');return i<0?1e9:i;},ORDER=['feet-r143.js','hero-harmony-r1030.js','hit-impact-r1553.js',NEW].sort((a,b)=>at(a)-at(b));
function world(o={}){const store={...(o.store||{})},g={console,Math,Number,Object,JSON,Map,WeakMap,WeakSet,Set,String,Array,Error,performance,setTimeout:()=>0,setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},document:{getElementById:()=>null},listeners:[],addEventListener(k,f){if(k==='load')g.listeners.push(f);},location:{search:o.q||''}};
 g.window=g;vm.createContext(g);vm.runInContext(PHASE1,g);const S=g.StoryPhase1,P=new S.Projection().configure({width:1280,height:720,zoom:o.zoom||1,camX:12,camY:12});
 const canvas=()=>({width:64,height:64,getContext:()=>({setTransform(){},drawImage(){}})});
 Object.assign(g,{P,ctx:new S.DrawCommands({canvas:canvas(),makeCanvas:canvas}),zoom:o.zoom||1,time:5,TILE:P.tile,started:true,loading:false,modal:false,TAU,player:{hero:o.hero||'hwando',x:12,y:12,hp:o.hp??100},room:{enemies:[]},img:{width:40,height:60,src:'assets/hero.webp'},extra:null,
  project:(x,y)=>P.worldToScreen(x,y)});g.ctx.reset(o.dpr||1);if(o.dpr)g.ctx.setTransform(o.dpr,0,0,o.dpr,0,0);
 if(o.soles)g.__STORYWORLD_HWANDO_MOTION_R1581__={soles:()=>typeof o.soles==='function'?o.soles():o.soles};
 if(o.dark)g.__STORYWORLD_HERO_GROUND_R821__={active:()=>true};
 vm.runInContext(`const finite=(v,d=0)=>Number.isFinite(v)?v:d,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  var shadow=function(x,y,r=18,opt={}){ctx.scope({...ctx.owner,kind:'contact'},()=>{ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(x,y,r*.66,r*.2,0,0,TAU);ctx.fill();});};
  {const prefs={frontLight:true},stats={},fail=e=>{throw e;};${LIGHT};installLight();}
  var hitEnemy=function(){return true;},tick=function(){},draw=function(){},drawHero=function(){const q=project(player.x,player.y);ctx.scope({id:'hero:2',kind:'hero',x:player.x,y:player.y,bodyPath:'assets/hero.webp',alive:true},()=>{shadow(q.x,q.y,23,{lift:player.lift||0});ctx.drawImage(img,q.x-20,q.y-60,40,60);extra&&extra(q);});};`,g);
 for(const f of ORDER)if(f!==NEW||HAS&&!o.bare)vm.runInContext(src(f),g);for(const f of g.listeners)f();
 g.S=S;return g;}
// 진짜 겹 규칙: 겹 3 은 깊이를 안 보고 맨 위, 겹 2 는 깊이를 보고(몸·벽이 앞을 가림), 겹 1 은 바닥에도 덮일 수 있는 맨 아래
const T3={Vector3:class{constructor(x,y,z){this.x=x;this.y=y;this.z=z;}}};
function place(g,c,first){const m={layers:{set(v){this.n=v;}},userData:{},material:{opacity:1}};g.S.CommandScene.prototype.applySpatialPolicy.call({spatial:true},{mesh:m},{...c,spatialRole:c.kind==='image'?'body':null},first);return {layer:m.layers.n,depth:m.material.depthTest};}
// 게임처럼 뒤쪽 조형물의 몸이 먼저 적힌 다음 영웅을 그린다
const run=g=>{vm.runInContext("ctx.scope({id:'p1',kind:'prop',x:9,y:9,bodyPath:'assets/prop.webp'},()=>ctx.drawImage(img,500,200,40,60));drawHero()",g);return g.ctx.commands;};
const alpha=c=>{const m=/rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(String(c.style.fillStyle));return m&&Math.max(+m[1],+m[2],+m[3])<=16?+m[4]*c.style.globalAlpha:0;};
const inside=(c,x,y)=>c.paths.some(p=>{let r=false;const a=p.points;for(let i=0,j=a.length-1;i<a.length;j=i++)if((a[i][1]>y)!==(a[j][1]>y)&&x<(a[j][0]-a[i][0])*(y-a[i][1])/(a[j][1]-a[i][1])+a[i][0])r=!r;return r;});
const dark=(cs,x,y)=>1-cs.filter(c=>c.kind==='fill'&&alpha(c)>0&&inside(c,x,y)).reduce((t,c)=>t*(1-alpha(c)),1);
const isRing=c=>c.kind==='stroke'&&/c4e3db/i.test(c.style.strokeStyle),first=cs=>cs.findIndex(c=>c.kind==='image'),body=cs=>cs.filter(c=>c.kind==='image'&&c.owner.kind==='hero');
const box=c=>{const a=c.paths.flatMap(p=>p.points),x=a.map(p=>p[0]),y=a.map(p=>p[1]);return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];},mid=c=>{const b=box(c);return [(b[0]+b[2])/2,(b[1]+b[3])/2];};

for(const zoom of [.6,1,2.2]){const g=world({zoom}),cs=run(g),q=g.project(12,12),f=first(cs),sh=cs.filter(c=>c.kind==='fill'),ring=cs.filter(isRing);
 ok(sh.length===9&&ring.length===1,`배율 ${zoom}: 발밑 그림자와 위치 고리는 그대로 있음`,[sh.length,ring.length]);
 ok(sh.every(c=>{const p=place(g,c,f);return p.layer===2&&p.depth===true;}),`배율 ${zoom}: 그림자가 모두 깊이를 보는 땅 겹(몸이 앞을 가림)`,sh.map(c=>place(g,c,f).layer));
 ok(ring.every(c=>{const p=place(g,c,f);return p.layer===2&&p.depth===true;}),`배율 ${zoom}: 위치 고리도 땅 겹`,ring.map(c=>place(g,c,f).layer));
 const pts=[...sh,...ring].flatMap(c=>c.paths.flatMap(p=>p.points).map(p=>[p,c.owner.groundAligned?g.S.CommandScene.prototype.worldPoint.call({projection:g.P,T:T3},p,c.owner):{x:99,y:9,z:99}]));
 ok(pts.length>50&&pts.every(([p,w])=>near(w.y,.012,1e-6)&&Math.hypot(w.x-12,w.z-12)<2.2),`배율 ${zoom}: 그림자·고리의 모든 점이 영웅 발밑 땅에 놓임`,[pts.length,+Math.max(...pts.map(([,w])=>w.y)).toFixed(3)]);
 const d=dark(cs,q.x,q.y);ok(d>=.45&&d<=.72,`배율 ${zoom}: 발 가운데 어둠 45~72%(검은 구멍이 아님)`,+d.toFixed(3));}
{const g=world({bare:true}),cs=run(g),q=g.project(12,12);ok(dark(cs,q.x,q.y)>.85,'(앞 확인) 고치기 전 게임은 발 가운데가 85% 넘게 어두움',+dark(cs,q.x,q.y).toFixed(3));}
{const g=world(),b=world({bare:true}),a=body(run(g)),z=body(run(b));ok(a.length===1&&JSON.stringify([a[0].owner,a[0].points,a[0].style,a[0].key])===JSON.stringify([z[0].owner,z[0].points,z[0].style,z[0].key]),'영웅 몸 그림은 주인·자리·밝기까지 그대로');}
{// 그림자가 아닌 것은 건드리지 않는다: 밝은 채움, 몸통 높이의 어두운 채움, 세로로 긴 어두운 채움, 다른 색 고리
 const draw=g=>{g.extra=q=>{const c=g.ctx,e=(s,x,y,a,b)=>{c.fillStyle=s;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill();};e('rgba(240,240,255,.5)',q.x,q.y,20,7);e('rgba(4,4,8,.5)',q.x,q.y-40,18,6);e('rgba(4,4,8,.5)',q.x,q.y-6,5,30);c.strokeStyle='#ff5544';c.beginPath();c.ellipse(q.x,q.y,9,4,0,0,TAU);c.stroke();};return run(g).slice(-4);};
 const a=draw(world()),b=draw(world({bare:true}));ok(a.length===4&&a.every((c,i)=>JSON.stringify([c.owner,c.style])===JSON.stringify([b[i].owner,b[i].style])),'그림자가 아닌 채움과 다른 색 고리는 그대로',a.map(c=>c.owner.kind));}
{const g=world();vm.runInContext("ctx.scope({id:'e1',kind:'enemy',x:13,y:12},()=>{const q=project(13,12);shadow(q.x,q.y,18,{});});",g);run(g);const e=g.ctx.commands.filter(c=>c.owner.id==='e1');ok(e.length===3&&e.every(c=>c.owner.kind==='enemy'&&c.style.globalAlpha===1),'몹 그림자는 건드리지 않음',e.map(c=>c.owner.kind));}
{const g=world({store:{'storyworld.r1582.heroFeet':'off'}}),b=world({bare:true}),s=cs=>JSON.stringify(cs.map(c=>[c.kind,c.owner,c.style,c.paths]));ok(HAS&&s(run(g))===s(run(b)),'끄면 예전 명령과 똑같음');
 ok(HAS&&s(run(world({q:'?feet82=0'})))===s(run(world({bare:true}))),'주소 ?feet82=0 으로도 끔');}
{const g=world();g.player.lift=.9;const cs=run(g),q=g.project(12,12);ok(dark(cs,q.x,q.y)<.5&&cs.filter(c=>c.kind==='fill').every(c=>c.owner.kind==='contact'),'뛰어오르면 그림자가 옅어지고 여전히 땅 겹',+dark(cs,q.x,q.y).toFixed(3));}
{// 기록기가 아닌 보통 2D 화면에서는 아무 일도 하지 않는다
 const g=world();const log=[];g.ctx=new Proxy({globalAlpha:1},{get:(o,k)=>k in o?o[k]:typeof k==='string'?(...a)=>{log.push(k);}:undefined,set:(o,k,v)=>{o[k]=v;return true;}});g.ctx.scope=undefined;let e=null;try{vm.runInContext("drawHero=(f=>f)(drawHero);{const q=project(12,12);ctx.scope=(o,f)=>f();drawHero();}",g);}catch(x){e=String(x);}ok(!e&&log.includes('fill'),'기록 중이 아닌 화면에서도 오류 없이 그대로 그림',e);}
{// 공격하며 내딛는 동안(진짜 R1553 이 영웅을 그리는 동안만 자리를 12px 앞으로 옮긴다)에도 고리와 그림자가 땅 겹, 옮긴 자리에
 const g=world({hero:'slayer'});g.__STORYWORLD_HIT_SYNC_R1552__={swing:()=>({hero:'slayer',at:4.75,lead:.25,angle:0,target:null})};const cs=run(g),f=first(cs),r=cs.filter(isRing),sh=cs.filter(c=>c.kind==='fill'),dx=Math.min(...body(cs).map(c=>Math.hypot(c.owner.x-12,c.owner.y-12)));
 ok(dx>.15&&sh.length===9&&r.length===1,'(앞 확인) R1553 이 영웅을 앞으로 옮겨 그림(칸)',[+dx.toFixed(3),sh.length,r.length]);ok([...sh,...r].every(c=>{const p=place(g,c,f);return p.layer===2&&p.depth===true;}),'내딛느라 자리가 옮겨져도 그림자와 위치 고리는 땅 겹',[...sh,...r].map(c=>place(g,c,f).layer));}
{// 분신을 그리려고 자리를 옮겨 다시 부르는 drawHero 도 저마다 제 발밑
 const g=world();vm.runInContext("const h0=drawHero;drawHero=function(){h0();const x=player.x;player.x=14;try{h0();}finally{player.x=x;}};",g);const cs=run(g).filter(c=>c.kind==='fill'),far=cs.filter(c=>c.owner.x===14);ok(far.length>=3&&cs.every(c=>c.owner.kind==='contact'&&c.owner.groundAligned===true),'분신 그림자도 저마다 제 발밑 땅에',[cs.length,far.length]);}
{const g=world();ok(HAS&&vm.runInContext('drawHero.__r1030===true',g),'다른 덧씌우기의 표시를 물려받음(끝없이 다시 감싸지 않음)');}
{const g=world();for(let i=0;i<200;i++){g.ctx.reset(1);run(g);}const L=g.ctx.commands.length;g.ctx.reset(1);run(world());ok(L<=24,'200번 그려도 한 번에 적는 명령 수가 늘지 않음',L);
 const I=HAS&&g.__STORYWORLD_HERO_FEET_R1582__?.inspect();ok(!!I&&I.errors===0,'오류 0',I&&I.lastError);}
{const g=world();g.player.x=NaN;let e=null;try{run(g);}catch(x){e=String(x);}ok(!e,'자리가 숫자가 아니어도 그리기를 깨지 않음',e);}

// 발마다 닿은 그늘(환도 3D 몸): 디딘 발 밑에만, 발 자리에
const S2=[{x:12.32,y:11.9,h:0,yaw:.5},{x:11.74,y:12.2,h:0,yaw:-.3}],mine=cs=>cs.filter(c=>String(c.owner.id).startsWith('r1582:'));
for(const dpr of [1,2]){const g=world({soles:S2,dpr}),cs=run(g),m=mine(cs),f=first(cs);
 ok(m.length>=2&&m.every(c=>c.owner.kind==='contact'&&place(g,c,f).layer===2),`발 그늘이 땅 겹에 있음(dpr ${dpr})`,m.length);
 ok(S2.every(s=>{const q=g.project(s.x,s.y);return m.some(c=>{const a=mid(c);return Math.hypot(a[0]-q.x,a[1]-q.y)<1.5;});}),`두 발 자리에 하나씩(어긋남 1.5px 안, dpr ${dpr})`,m.map(c=>mid(c).map(v=>+v.toFixed(1))));}
{const g=world({soles:S2}),m=mine(run(g));ok(m.length>0&&m.every(c=>{const b=box(c);return b[2]-b[0]<34&&b[3]-b[1]<20&&alpha(c)<=.4;}),'발 그늘은 작고 옅음(폭 34px 안, 한 겹 40% 안)',m.map(c=>[+(box(c)[2]-box(c)[0]).toFixed(1),+alpha(c).toFixed(2)]));
 const s=S2[0],q=g.project(s.x,s.y),d=dark(g.ctx.commands,q.x,q.y);ok(d>=.3&&d<=.72,'디딘 발 바로 밑 어둠 30~72%',+d.toFixed(3));}
{const g=world({soles:S2}),m=mine(run(g));ok(m.length===6,'발 그늘은 발마다 세 겹 한 벌(두 번 감싸도 한 번만)',m.length);}
{const at=h=>{const g=world({soles:[{...S2[0],h},{...S2[1],h:0}]}),q=g.project(S2[0].x,S2[0].y);return dark(mine(run(g)),q.x,q.y);},a=[0,.04,.08,.2].map(at);ok(a[0]>.25&&a[0]>a[1]&&a[1]>a[2]&&a[3]===0,'발을 들수록 옅어지고 20cm 들면 없음',a.map(v=>+v.toFixed(3)));}
{const cnt=o=>mine(run(world(o))).length;ok(HAS&&cnt({soles:null})===0&&cnt({soles:()=>null})===0,'발 자리를 모르면 더하지 않음');ok(HAS&&cnt({soles:S2,hero:'lauren'})===0,'다른 영웅에는 더하지 않음');
 ok(HAS&&cnt({soles:S2.map(s=>({...s,x:s.x+6}))})===0,'영웅과 떨어진(지난 장소의) 발 자리는 쓰지 않음');ok(HAS&&cnt({soles:[{x:NaN,y:1,h:0},{x:12,y:12}]})===0,'숫자가 아닌 발 자리는 쓰지 않음');ok(HAS&&cnt({soles:()=>{throw Error('x');}})===0,'발 자리를 읽다 오류가 나도 그림자는 그대로');}

// 게임이 영웅을 그리지 않는 때(쓰러짐·꺼 둠·숨김)에는 발 그늘만 땅에 남지 않는다(2026-12-24 화면에서 봄: 쓰러진 자리에 발 그림자 두 개)
{const left=over=>{const g=world({soles:S2});Object.assign(g.player,over);return mine(run(g)).length;};
 for(const [t,over] of [['체력 0',{hp:0}],['체력이 0 아래',{hp:-3}],['꺼 둠',{disabled:true}],['숨김',{visible:false}]])ok(HAS&&left(over)===0,`영웅을 그리지 않을 때(${t}) 발 그늘도 없음`,left(over));
 for(const [t,over] of [['체력 1',{hp:1}],['꺼 둠 표시가 거짓',{disabled:false}],['숨김 표시가 없음',{visible:undefined}]])ok(left(over)===6,`영웅을 그릴 때(${t}) 발 그늘은 그대로`,left(over));}

// 새 몸(R1600 슬레이어·서하·네온)이 서 있을 때는 그 묶음이 제 발밑을 스스로 돌본다: 검은 원반을 걷고(진짜 clearFeet) 제 그림자를 깐다.
//  여기서 먼저 땅 겹으로 돌려 놓으면 저쪽이 못 알아봐, 없어졌던 검은 원반이 달릴 때 발 아래에 다시 나타난다(2026-12-24 화면에서 봄).
{const with16=(hero,o={})=>{const g=world({hero,...o});g.__STORYWORLD_HERO_LOOK_R1600__={ORDER:{ring:-2}};vm.runInContext(src('hero-motion-r1600.js'),g);g.__STORYWORLD_HERO_R1600__={...g.__STORYWORLD_HERO_R1600__,ownHero:o.own||(id=>id===hero)};if(o.ally)g.player.r720Ally=true;return g;};
 const seen=g=>{const cs=run(g),q=g.project(12,12);return g.__STORYWORLD_HERO_R1600__.pure.clearFeet(cs,{x:12,y:12},{x:q.x,y:q.y,unit:g.P.tile*g.zoom});},say=cs=>JSON.stringify(cs.map(c=>[c.kind,c.owner,c.style,c.paths,c.points]));
 for(const hero of ['slayer','seoha','neon'])for(const zoom of [.6,1,2.2]){const g=with16(hero,{zoom}),b=with16(hero,{zoom,bare:true}),a=seen(g),z=seen(b),q=g.project(12,12);
  // 배율 .6 에서는 넓고 옅은 얼룩 한 겹(어둠 15%)이 저쪽 걷기의 크기 문턱을 넘어 남는다(이 덧씌우기가 없을 때도 같음)
  ok(dark(a,q.x,q.y)<=.15&&dark(a,q.x,q.y)<=dark(z,q.x,q.y)+1e-9,`새 몸(${hero}, 배율 ${zoom}): 발 가운데 검은 원반이 걷힘(어둠 15% 안, 덧씌우기가 없을 때보다 어둡지 않음)`,[+dark(a,q.x,q.y).toFixed(3),+dark(z,q.x,q.y).toFixed(3)]);
  ok(say(a)===say(z),`새 몸(${hero}, 배율 ${zoom}): 화면에 남는 명령이 이 덧씌우기가 없을 때와 똑같음`,[a.length,z.length]);
  const r=a.filter(isRing);ok(r.length===1&&r[0].owner.groundAligned===true&&r[0].owner.x===12,`새 몸(${hero}, 배율 ${zoom}): 위치 고리는 하나, 바닥에 누움`,r.length);}
 // 새 몸이 아직 없거나(받는 중·꺼 둠) 물어보다 오류가 나면, 또는 같은 영웅의 배치·소환 분신(2D)이면 여기서 땅 겹으로 돌린다
 for(const [t,o] of [['새 몸을 아직 못 받음',{own:()=>false}],['물어보다 오류',{own:()=>{throw Error('x');}}],['같은 영웅을 배치·소환한 2D 몸',{ally:true}],['물음이 없는 옛 판',{own:null,bareApi:true}]]){const g=with16('slayer',o);if(o.bareApi)g.__STORYWORLD_HERO_R1600__={};const cs=run(g),q=g.project(12,12),d=dark(cs,q.x,q.y),sh=cs.filter(c=>c.kind==='fill');
  ok(HAS&&sh.length===9&&sh.every(c=>c.owner.kind==='contact'&&c.owner.groundAligned===true)&&d>=.45&&d<=.72,t+': 그림자를 땅 겹으로, 어둠 45~72%',[sh.length,+d.toFixed(3)]);}
 {const g=with16('hwando',{own:id=>id==='slayer',soles:S2}),m=mine(run(g));ok(m.length===6,'환도는 그대로 발마다 그늘을 더함',m.length);}}

// 연결
{const rd=f=>fs.readFileSync(path.join(R,f),'utf8'),html=rd('runtime-text/index.html'),tag='<script src="./'+NEW+'"></script>';
 ok(html.split(tag).length===2&&html.indexOf(tag)>html.indexOf('hwando-motion-r1581.js'),'index.html 이 새 동작 바로 뒤에서 한 번 부름');
 ok(HAS&&fs.existsSync(path.join(R,'runtime-text',NEW))&&rd('runtime-text/'+NEW)===rd('client-source/'+NEW),'묶음 사본이 원본과 같음');
 const M=JSON.parse(rd('runtime-manifest.json')).files.find(f=>f.path===NEW);ok(HAS&&!!M&&M.sha256===require('crypto').createHash('sha256').update(rd('client-source/'+NEW)).digest('hex'),'목록의 해시가 같음');
 ok(JSON.parse(rd('runtime-inputs.json')).textPaths.includes(NEW),'묶음 입력 목록에 있음');ok(rd('../scripts/verify-r96-public.py').includes(NEW),'공개 확인 목록에 있음');ok(rd('../.github/workflows/pages.yml').includes('r96/qa/r1582/r1582-cpu-check.cjs'),'자동 검사에 연결됨');}
// 발 그늘이 있으면 두 발 사이의 몸 그림자는 옅다(까만 구멍으로 보이지 않게). 발 그늘이 없는 영웅·끈 동작에서는 몸 그림자가 땅을 잡아 준다
{const two=k=>[{x:12+k,y:12-k,y0:0,h:0,yaw:.8,l:.15},{x:12-k,y:12+k,h:0,yaw:.8,l:.15}],mid=o=>{const g=world(o),q=g.project(12,12),cs=run(g);return +dark(cs,q.x,q.y).toFixed(3);};
 for(const k of [.24,.45])for(const zoom of [.6,1,2.2]){const d=mid({zoom,soles:two(k)});ok(d>=.3&&d<=.46,`발 그늘 있음(벌린 폭 ${(k*2.83).toFixed(2)}칸, 배율 ${zoom}): 두 발 사이 어둠 30~46%`,d);}
 for(const [t,o] of [['다른 영웅',{hero:'slayer',soles:two(.3)}],['발 자리를 모름',{soles:()=>null}],['발 자리가 틀림',{soles:[{x:NaN,y:12,h:0},{x:12,y:12,h:0}]}]]){const d=mid(o);ok(d>=.45&&d<=.72,t+': 몸 그림자 45~72% 그대로',d);}
 // 흑백 마름모 바닥(사몽 '찻잔 안의 집')에서는 R821 이 일부러 짙게 깐 그림자를 지킨다(발은 땅 겹이라 안 가려진다)
 for(const soles of [two(.3),null]){const d=mid({soles,dark:true});ok(d>=.66&&d<=.8,'R821 이 짙게 하는 바닥: 몸 그림자 66~80%'+(soles?'(발 그늘 있음)':''),d);}
 const up=two(.3).map(s=>({...s,h:.4})),d=mid({soles:up});ok(d>=.3&&d<=.72,'두 발이 다 떠도 몸 그림자는 남음',d);}
console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);
