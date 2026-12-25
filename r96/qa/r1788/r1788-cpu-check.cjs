// R1788 계산 검사: 때릴 때 내딛기(R1553)는 조종 영웅 몸만 옮긴다.
//  전수조사(무한생존, 환도): 배치 영웅도 drawHero 로 그리므로 조종 영웅이 때릴 때마다 배치 영웅 넷이 한꺼번에 같은 쪽으로 최대 0.7칸 미끄러졌다.
//  내딛은 동안에는 그림 자리가 player 자리와 달라, 이펙트 정리(R1336)가 '내 몸'을 자리로 못 찾고 소환·배치 영웅까지 모두 내 몸으로 보았다 → 내딛은 자리(lunged)로 찾는다.
//  화면 검증 아님(브라우저 검사는 r1788-census.mjs).
const fs=require('fs'),path=require('path'),vm=require('vm');
const {world,C,R}=require('../r1559/world.cjs');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,300)));};
const FILES=['hit-sync-r1552.js','hit-impact-r1553.js'];
// 한 번 때리는 동안 칸마다 조종 영웅과 배치 영웅을 번갈아 그린다(무한생존 R720 과 같은 차례: player 를 바꿔 끼우고 drawHero)
function fight(hero,{ally={},order=0,...o}={}){const x=world({hero,files:FILES,...o}),E=x.E,me=E.player,a=Object.assign(Object.create(null),me,{hero:'neon',x:-2,y:1,...ally});
 Object.defineProperty(a,'r720Ally',{value:true,enumerable:false});E.mk('a',2.5,0);E.attack();const out=[];
 const one=p=>{E.player=p;E.draw();const d=E.drawn.filter(v=>v.id==='hero').at(-1);E.player=me;return [d.x-p.x,d.y-p.y];};
 x.run(.5,()=>{let m,b;if(order){b=one(a);m=one(me);}else{m=one(me);b=one(a);}out.push({m,b,said:x.imp.lunged?.()??null,still:[a.x,a.y,me.x,me.y]});});return {out,x,a,me};}
const len=v=>Math.hypot(v[0],v[1]),top=(L,k)=>Math.max(...L.map(r=>len(r[k])));
for(const [hero,nm] of [['hwando','환도'],['lauren','라우렌'],['slayer','슬레이어']])for(const order of [0,1]){const {out}=fight(hero,{order});
 ok(`정상: ${nm}가 때리며 내딛는 동안 배치 영웅은 제자리다(${order?'배치 먼저':'조종 먼저'} 그린 때)`,top(out,'m')>.2&&top(out,'b')===0,[top(out,'m'),top(out,'b')]);
 ok(`정상: ${nm} — 내딛은 만큼을 그리기 쪽에 알려 준다`,out.every(r=>len(r.m)<1e-9?r.said===null:r.said&&Math.hypot(r.said[0]-r.m[0],r.said[1]-r.m[1])<1e-9),out.find(r=>len(r.m)>.1));}
{const {out}=fight('hwando',{ally:{hero:'lauren'}});ok('경계: 배치된 영웅이 내딛는 영웅(라우렌)이어도 제자리다',top(out,'b')===0,top(out,'b'));}
{const {out}=fight('hwando',{ally:{x:0,y:0}});ok('경계: 배치 영웅이 조종 영웅과 같은 자리여도 배치 영웅은 제자리다',top(out,'b')===0&&top(out,'m')>.2,[top(out,'m'),top(out,'b')]);}
{const {out}=fight('neon');ok('회귀: 내딛지 않는 영웅은 둘 다 제자리이고 알릴 것이 없다',top(out,'m')===0&&top(out,'b')===0&&out.every(r=>r.said===null));}
{const {out}=fight('hwando',{reduced:true});ok('회귀: 움직임 줄이기에서는 내딛지 않는다',top(out,'m')===0&&out.every(r=>r.said===null));}
{const {out}=fight('hwando');ok('회귀: 판정 자리는 바뀌지 않는다',out.every(r=>r.still.join()==='-2,1,0,0'),out.at(-1).still);ok('경계: 다 때리고 나면 알림도 지워진다',out.at(-1).said===null&&len(out.at(-1).m)===0,out.at(-1));}
// 배치 영웅의 탄은 몸 밖(조종 영웅 차례)에서 맞는다 → 조각·먹 튐이 조종 영웅에게서 멀어지는 쪽으로 튀어, 배치 헌터가 왼쪽에서 쏜 화살의 조각이 헌터 쪽으로 되돌아왔다
function shot({who='neon',at={x:1,y:-6},foe={x:2,y:0},api=true,bodies=null}={}){const x=world({hero:'hwando',files:FILES}),E=x.E,rec=[],b={x:at.x,y:at.y};x.w.__STORYWORLD_HIT_JUICE_R1560__={camera:()=>true,onHit:(e,h)=>rec.push([h.dx,h.dy,h.own,h.heavy])};
 if(api)x.w.__STORYWORLD_HERO_DEFENSE_R720__={bodies:()=>bodies||[{x:90,y:90,who:'slayer'},Object.assign(b,{who})],heroOf:v=>v?.who||null};const e=E.mk('a',foe.x,foe.y);E.draw();x.w.__STORYWORLD_ACTING_ALLY_R720__=who;try{E.hit(e,10,{friendly:true,r720Hero:who});}finally{x.w.__STORYWORLD_ACTING_ALLY_R720__=null;}
 const hp=e.hp;x.run(.4);return {dir:rec[0]?.slice(0,2)??null,n:rec.length,push:[e.x-foe.x,e.y-foe.y],hp,err:x.imp.inspect().lastError};}
const unit=(a,b)=>{const d=Math.hypot(b.x-a.x,b.y-a.y);return [(b.x-a.x)/d,(b.y-a.y)/d];},near=(a,b,e=1e-6)=>!!a&&Math.hypot(a[0]-b[0],a[1]-b[1])<e,LEAD={x:0,y:0},was=shot({who:null});
for(const [nm,at] of [['위',{x:1,y:-6}],['반대쪽',{x:8,y:0}],['옆',{x:2,y:5}]])ok(`정상: ${nm}에서 쏜 배치 영웅의 탄이 맞으면 조각은 그 영웅에게서 멀어지는 쪽으로 튄다`,near(shot({at}).dir,unit(at,{x:2,y:0})),shot({at}).dir);
{const v=shot(),r=was;ok('회귀: 밀려나는 쪽과 거리·피해는 예전 그대로다(그림의 방향만 바뀐다)',near(v.push,r.push)&&Math.hypot(...r.push)>.05&&v.hp===r.hp&&v.n===r.n,[v.push,r.push,v.hp,r.hp]);}
ok('회귀: 조종 영웅이 맞힌 조각의 방향은 예전 그대로다',near(was.dir,unit(LEAD,{x:2,y:0})),was.dir);
for(const [nm,o] of [['배치 영웅이 적과 같은 자리에 있어도',{at:{x:2,y:0}}],['그 이름의 몸이 판에 없어도',{bodies:[]}],['몸의 자리가 숫자가 아니어도',{at:{x:NaN,y:1}}],['R720 이 없어도',{api:false}]]){const v=shot(o);ok(`경계: ${nm} 예전 방향으로 튄다(오류 없음)`,near(v.dir,was.dir)&&!v.err,[v.dir,v.err]);}
// R1336: 내딛은 동안에도 내 몸을 자리로 찾는다
const FX=C('hero-fx-3d-r1336.js'),SRC=C('hwando-3d-r1302.js'),A=SRC.indexOf('const commandArea='),Z=SRC.indexOf('let caught=null',A);
function pick(hero,cmds,{off=null,player={x:5,y:5},api=true,hint=null}={}){const sb={HERO:hero,URL,WeakSet,Set,Math,Number,String,Array,Object,JSON,RegExp,Infinity,decodeURIComponent,document:{baseURI:'https://x.test/m0/'},performance:{now:()=>1000},localStorage:{getItem:()=>null,setItem(){}},setInterval(){},player};sb.window=sb;
 vm.createContext(sb);vm.runInContext(SRC.slice(A,Z)+';this.pick=heroCommands;',sb);if(api)sb.__STORYWORLD_HIT_IMPACT_R1553__={lunged:()=>off};
 const res={},scene={render(L){res.body=[...sb.pick(L,hint)].map(c=>c.tag);res.left=L.map(c=>c.tag);}};scene.render.__r1304=true;sb.__STORYWORLD_PHASE1__={controller:{state:{three:{commands:scene}}}};sb.__STORYWORLD_HWANDO3D_R1302__={on:()=>true,inspect:()=>({ready:true,hero})};vm.runInContext(FX,sb);scene.render([...cmds]);res.err=sb.__STORYWORLD_HERO_FX3D_R1336__.inspect().lastError;return res;}
const img=(tag,src,x,y,own={},o={})=>({tag,kind:'image',mutable:false,points:[[0,0],[50,0],[50,77],[0,77]],style:{globalAlpha:1},sourcePath:src,...o,owner:{kind:'hero',id:'hero:2',x,y,...own}});
const OFF=[.3,-.3],U='https://x.test/m0/assets/';
const scene=()=>[img('소환 뒤',U+'r130/slayer/idle-e.webp:576,0,192,256:15:hero:ego',4,4),img('소환 앞',U+'r130/lauren/idle-e.webp:576,0,192,256:15:hero:ego',6,6.2),img('돔',U+'r1027/barrier.webp:1,2,3,4:9:hero:ego',5.3,4.7),img('몸','assets/r1176/ego2d/idle-right.webp',5.3,4.7)];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),HINT={x:5.3,y:4.7,id:'hero:2'};
{const L=scene(),r=pick('ego',L,{off:OFF,hint:HINT});ok('정상: EGO 가 내딛으며 때리는 동안에도 소환된 영웅이 사라지지 않는다',same(r.left,['소환 뒤','소환 앞','몸'])&&same(r.body,['몸'])&&!r.err,r);
 ok('정상: 내딛는 동안에도 뒤에 선 소환 영웅만 내 몸 뒤로 간다',L[0].spatialRole==='body'&&L[1].spatialRole!=='body'&&L[3].spatialRole!=='body',L.map(c=>[c.tag,c.spatialRole]));}
{const g=img('소환 옅음',U+'r130/ego/idle-e.webp:0,0,192,256:15:hero:ego',4,4,{},{style:{globalAlpha:.3}}),r=pick('ego',[g,...scene().slice(2)],{off:OFF,hint:HINT});ok('경계: 내딛는 동안 같은 이름 소환 영웅의 투명도를 건드리지 않는다',g.style.globalAlpha===.3&&!r.err,g.style);}
{// 앞으로(화면 아래) 내딛음: 내 그림 줄 = 10.6. 배치 영웅 줄 10.3 은 판정 자리로는 앞이지만 그림으로는 뒤다
 const L=[img('배치',U+'r130/neon/idle-e.webp:0,0,192,256:15:hero:ego',5.6,4.7,{id:'hero:9',r720Ally:true,r945Clone:true}),img('몸','assets/r1176/ego2d/idle-right.webp',5.3,5.3)],r=pick('ego',L,{off:[.3,.3],hint:{x:5.3,y:5.3,id:'hero:2'}});
 ok('경계: 앞뒤는 그림이 내딛은 자리로 가린다',L[0].spatialRole==='body'&&!r.err,L.map(c=>[c.tag,c.spatialRole]));}
for(const [nm,opt] of [['내딛지 않을 때',{off:null}],['내딛기 파일이 없을 때',{api:false}],['알림이 숫자가 아닐 때',{off:[NaN,1]}]]){const L=scene();for(const c of L.slice(2))c.owner={...c.owner,x:5,y:5};const r=pick('ego',L,{...opt,hint:{x:5,y:5,id:'hero:2'}});ok(`회귀: ${nm}은 예전처럼 player 자리로 찾는다`,same(r.left,['소환 뒤','소환 앞','몸'])&&L[0].spatialRole==='body'&&!r.err,r);}
// 배치 미카엘라의 쉼터 오르골탑(R948): 영웅 키 1.6배 상자가 곁 1.4칸에 서는데, 적이 화면 옆에 있으면 그 옆자리는 화면 위·아래라 미카엘라를 통째로 덮었다(눈으로 본 EGO 줄의 회색 네모).
//  이펙트는 늘 맨 위 층에 그리고 영웅을 가리면 옅어지므로(R1369), 깊이로 보내는 대신 아무 영웅도 가리지 않는 자리에 세운다.
const AH=66,BW=AH*1.6*262/360,BH=AH*1.6,P2=(x,y)=>({x:(x-y)*34,y:(x+y)*17});
// 상자가 그 영웅 몸(R1369 의 몸 상자와 같은 크기)을 가리는 넓이 비율
function hides(t,h){const q=P2(t.x,t.y),c=P2(h.x,h.y),w=AH*.25,ox=Math.min(q.x+BW/2,c.x+w)-Math.max(q.x-BW/2,c.x-w),oy=Math.min(q.y,c.y-AH*.05)-Math.max(q.y-BH,c.y-AH*.95);return ox>0&&oy>0?ox*oy/(2*w*AH*.9):0;}
function orgel(foe,{wall=null,me={x:10,y:10},lead=null,allies=[],kind='tower',ticks=20}={}){const g={localStorage:{getItem:()=>null,setItem(){}},console,Math};g.window=g;vm.createContext(g);
 vm.runInContext(`var time=0,started=true,loading=false,modal=null,storyScene=null,zoom=1,TILE=34,shake=0,effects=[];var room={id:'z',engaged:true,props:[],enemies:[{id:'t',x:${foe.x},y:${foe.y},hp:1e9,maxHp:1e9,radius:.3}]};
  var me={hero:'michaela',x:${me.x},y:${me.y},hp:100},lead=${lead?`{hero:'hwando',x:${lead.x},y:${lead.y},hp:100}`:'me'},player=lead;const helpers=${JSON.stringify(allies)};
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),liveEnemies=()=>room.enemies,wallAt9=${wall||'()=>false'},blocked=(x,y)=>wallAt9(x,y),clearLine=()=>true,attackPower=()=>10,storyAim22=()=>0,sound=()=>{},project=(x,y)=>({x:(x-y)*34,y:(x+y)*17}),actorHeight=()=>66,readyImage=p=>({image:{src:p,naturalWidth:262,naturalHeight:360}}),addImage=()=>{};
  var hitEnemy=()=>true,tick=()=>{},drawEffect=()=>{};const put=(kind,im)=>ctx.commands.push({kind,src:im&&im.src,owner:{...ctx.owner}});
  var ctx={commands:[],owner:null,globalAlpha:1,globalCompositeOperation:'source-over',drawImage(im){put('image',im);},fill(){put('fill');},stroke(){put('stroke');},fillRect(){put('fill');},fillText(){put('text');},scope(o,f){const p=ctx.owner;ctx.owner=o;try{f();}finally{ctx.owner=p;}},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})};
  for(const k of ['save','restore','beginPath','closePath','ellipse','arc','moveTo','lineTo','quadraticCurveTo','bezierCurveTo','translate','rotate','scale','setLineDash'])ctx[k]=()=>{};
  if(lead!==me){Object.defineProperty(me,'r720Ally',{value:true,enumerable:false});window.__STORYWORLD_HERO_DEFENSE_R720__={allies:()=>[{x:me.x,y:me.y},...helpers],bodies:()=>[me]};}`,g);
 vm.runInContext(C('michaela-heart-r948.js'),g);const X=g.__STORYWORLD_MICHAELA_HEART_R948__;g.ticks=ticks;X.qaForce(kind);
 // 배치 영웅은 R720 이 player 를 그 몸으로 바꿔 끼우고 영웅 이름을 알려 둔 채 때린다. 그리는 것은 나중에 조종 영웅 차례다
 vm.runInContext("tick();{const real=player;player=me;if(lead!==me)window.__STORYWORLD_ACTING_ALLY_R720__='michaela';try{hitEnemy(room.enemies[0],1,{kind:'basic',sourceHero:'michaela'});}finally{player=real;window.__STORYWORLD_ACTING_ALLY_R720__=null;}}var rows=[];for(let i=0;i<ticks;i++){time+=.05;tick();ctx.commands.length=0;for(const e of effects.slice())drawEffect(e);rows.push(...ctx.commands);}",g);
 const t=X.inspect().acts.find(a=>a.kind==='tower');return {t,err:X.inspect().stats.errors,rows:vm.runInContext('rows',g).filter(c=>/^r948:/.test(c.owner?.id||'')),d:t&&Math.hypot(t.x-me.x,t.y-me.y),far:t&&Math.hypot(t.x-foe.x,t.y-foe.y)};}
const ME={x:10,y:10},DIRS=[['화면 오른쪽',1,-1],['화면 왼쪽',-1,1],['화면 아래',1,1],['화면 위',-1,-1],['x축 앞',1.4,0],['y축 앞',0,1.4],['x축 뒤',-1.4,0],['y축 뒤',0,-1.4]];
for(const [nm,ux,uy] of DIRS)for(const d of [2.2,4.6]){const L=Math.hypot(ux,uy),foe={x:10+ux*d/L,y:10+uy*d/L},r=orgel(foe),side=Math.hypot(d,1.4);
 ok(`정상: 적이 ${nm} ${d}칸에 있어도 오르골은 미카엘라를 1/4 넘게 가리지 않는다(곁 1.4칸, 옆자리보다 적에게서 멀지 않게)`,r.t&&hides(r.t,ME)<=.25&&Math.abs(r.d-1.4)<1e-6&&(d<3||r.far<=side+1e-6)&&!r.err,r.t&&[hides(r.t,ME),r.d,r.far,side]);}
for(const [nm,ux,uy] of DIRS.slice(2,4)){const r=orgel({x:10+ux*3,y:10+uy*3}),p=[-uy,ux].map(v=>v/1.41421356*1.4);ok(`회귀: 적이 ${nm}일 때는 예전 옆자리 그대로다`,r.t&&Math.abs(r.t.x-10-p[0])<1e-6&&Math.abs(r.t.y-10-p[1])<1e-6,r.t&&[r.t.x-10,r.t.y-10,p]);}
{// 배치 미카엘라: 전수조사(EGO)에서 실제로 섰던 간격 — 조종 영웅은 화면 오른쪽 위, 배치 영웅 하나는 바로 위
 const team=[{x:7.8,y:8},{x:10.1,y:5.5},{x:12.1,y:8.1}],lead={x:9.9,y:7.7};
 for(const [nm,ux,uy] of DIRS){const foe={x:10+ux*4.2/1.414,y:10+uy*4.2/1.414},r=orgel(foe,{lead,allies:team}),all=[ME,lead,...team].map(h=>hides(r.t,h));
  let best=9;for(let a=0;a<72;a++){const c={x:10+1.4*Math.cos(a*Math.PI/36),y:10+1.4*Math.sin(a*Math.PI/36)};best=Math.min(best,[ME,lead,...team].reduce((n,h)=>n+hides(c,h),0));}
  ok(`정상: 배치 미카엘라의 오르골(적이 ${nm})은 조종 영웅과 다른 배치 영웅도 되도록 가리지 않는 자리에 선다`,Math.abs(r.d-1.4)<1e-6&&all.reduce((a,b)=>a+b,0)<=best+.3&&hides(r.t,ME)<=.25&&!r.err,{all,best});}}
{const r=orgel({x:13,y:7},{wall:'(x,y)=>x-y>.5'});ok('경계: 덜 가리는 자리가 벽이면 벽 아닌 곳 가운데 덜 가리는 자리에 선다',r.t&&r.t.x-r.t.y<=.5&&hides(r.t,ME)<=.5&&Math.abs(r.d-1.4)<1e-6,r.t&&[r.t.x,r.t.y,hides(r.t,ME)]);}
{const r=orgel({x:13,y:7},{wall:'(x,y)=>Math.hypot(x-10,y-10)>1'});ok('회귀: 곁이 모두 막히면 제자리에 선다',r.t&&r.d<1e-9&&!r.err,r.d);}
{const r=orgel({x:10,y:10});ok('경계: 적이 같은 자리에 있어도 오류 없이 곁에 선다',r.t&&Math.abs(r.d-1.4)<1e-6&&!r.err,r.t&&[r.d,r.err]);}
{const r=orgel({x:13,y:7}),up=r.rows.filter(c=>/^r948:tower:[\d.]+:/.test(c.owner.id)&&!c.owner.groundAligned);ok('회귀: 오르골 그림의 층과 표지는 예전 그대로다(이펙트, 깊이 표지 없음)',up.some(c=>/r378\/orgel-/.test(c.src||''))&&up.every(c=>c.owner.kind==='effect'&&c.owner.pxfSide==='hero'&&!('spatialRole' in c)),up.slice(0,3));}
// 배치 미카엘라의 이펙트는 나중에 조종 영웅 차례에 그려진다 → 주인 표시(r720Hero)가 없으면 R1095 가 조종 환도·EGO 의 먹빛으로 물들인다(회색 오르골·검은 하트)
for(const kind of ['tower','volley','bloom']){const r=orgel({x:13,y:9},{lead:{x:7,y:10},kind,ticks:70}),mineOnly=orgel({x:13,y:9},{kind,ticks:70});
 const ids=new Set(r.rows.map(c=>c.owner.id.replace(/[\d.-]+/g,'#')));ok(`정상: 배치 미카엘라가 부른 그림(${kind})에는 모두 제 주인 표시가 붙는다`,r.rows.length>0&&r.rows.every(c=>c.owner.r720Hero==='michaela')&&!r.err,{ids:[...ids],bare:r.rows.filter(c=>c.owner.r720Hero!=='michaela').length,all:r.rows.length});
 ok(`회귀: 조종 미카엘라가 부른 그림(${kind})에는 표시가 없다`,mineOnly.rows.length>0&&mineOnly.rows.every(c=>c.owner.r720Hero===undefined)&&!mineOnly.err);}
for(const f of ['michaela-heart-r948.js','hit-impact-r1553.js','hero-fx-3d-r1336.js'])ok('실행본이 원본과 같다: '+f,fs.readFileSync(path.join(R,'runtime-text',f),'utf8')===C(f));
ok('배포 검사에 들어 있다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1788/r1788-cpu-check.cjs'));
console.log(`R1788 cpu: ${n-bad}/${n}`);process.exit(bad?1:0);
