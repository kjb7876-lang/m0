// R2340 CPU 검사: 겨눌 적이 없을 때 ① 헌터 화살이 활에서 나가는가(2D 조준 R1102·3D 활 순환 R1364) ② 3D 몸(R1314)이 치는 쪽을 보는가
//  ③ 기술 탄의 그리기 자리(hero-aim-r2340.js)가 시작 자리에서 출발해 제 길로 이어지고 판정 값은 건드리지 않는가 ④ 마지막으로 향한 각 기억 ⑤ 연결
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'../../..'),rd=f=>{try{return fs.readFileSync(path.join(ROOT,f),'utf8');}catch(_){return '';}};
let fail=0;const ok=(c,m,x)=>{console.log((c?'ok   ':'FAIL ')+m+(c||x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const D=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))*180/Math.PI,CS='r96/client-source/';
const TILE=34,zoom=1.1,TALL=60,facing=(x,y)=>{const sx=x-y,sy=(x+y)*.5;return Math.abs(sx)>Math.abs(sy)*1.35?(sx>0?'right':'left'):sy>0?'front':'back';};
const pj=(x,y)=>({x:(x-y)*TILE*zoom,y:(x+y)*TILE*.5*zoom});
const EIGHT=[0,1,2,3,4,5,6,7].map(k=>{const s=k*Math.PI/4;return Math.atan2(2*Math.sin(s)-Math.cos(s),Math.cos(s)+2*Math.sin(s));});
function world(over={}){const sb={console,Math,Number,String,Object,Array,JSON,RegExp,Set,Map,WeakMap,Date,setInterval(){},localStorage:{getItem:()=>null,setItem(){}},document:{readyState:'complete'},performance:{now:()=>0},addEventListener(){},requestAnimationFrame(){},
  time:1,TILE,zoom,W:400,H:240,target:null,room:{enemies:[]},projectiles:[],keys:new Set(),joystickVector:{x:0,y:0},facing,HEROES:{hunter:{range:8.3,interval:.39}},actorHeight:()=>TALL,project:pj,blocked:()=>false,clearLine:()=>true,
  player:{x:10,y:10,hero:'hunter',direction:'right',combo:0,attackCD:0,hp:9},aimed:0,foe:null,...over};
 sb.window=sb;sb.nearestEnemy=()=>sb.foe;sb.liveEnemies=()=>sb.foe?[sb.foe]:[];sb.storyAim22=()=>sb.aimed;sb.tick=()=>{};
 sb.makeShot=(x,y,a,v,d,o={})=>{const s={x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.7,radius:.14,friendly:true,owner:'hero',hit:new Set(),pierce:0,...o};sb.projectiles.push(s);return s;};
 sb.basicAttack=force=>{const e=sb.foe;if(!e&&!force)return;const a=e?Math.atan2(e.y-sb.player.y,e.x-sb.player.x):sb.storyAim22();sb.player.direction=facing(Math.cos(a),Math.sin(a));sb.player.combo++;return sb.makeShot(sb.player.x,sb.player.y,a,12,5,{r160Basic:true});};
 sb.drawProjectile=b=>{sb.seen={x:b.x,y:b.y,vx:b.vx,vy:b.vy};};vm.createContext(sb);return sb;}
const load=(sb,f)=>{vm.runInContext(rd(CS+f)||'throw Error("없음")',sb,{filename:f});return sb;};
// 활 자리: 발밑에서 화면으로 (6,-42)px 떨어진 시위를 세계 좌표처럼 흉내 낸다
const STRING={x:6,y:-42};class V3{fromArray(a){this.a=a;return this;}project(){return{x:this.a[0]/200-1,y:1-this.a[1]/120};}}
function give3d(sb){sb.__STORYWORLD_PHASE1__={controller:{state:{three:{camera:{}}}}};sb.__STORYWORLD_HERO_R1600__={ownHero:()=>true,nock:()=>({T:{Vector3:V3},anchor:[100+STRING.x,100+STRING.y],origin:[100,100]}),actor:()=>null};sb.__STORYWORLD_HWANDO3D_R1302__={on:()=>true,inspect:()=>({shown:true,hero:sb.player.hero})};}
const tail=(s,p,half)=>{const g=pj(s.x-p.x,s.y-p.y),v=pj(s.vx,s.vy),l=Math.hypot(v.x,v.y);return{x:g.x-v.x/l*half,y:g.y-18*zoom-v.y/l*half};};

// ① 헌터 기본 화살
for(const [name,file,is3d,half] of [['2D 조준(R1102)','hunter-aim-r1102.js',false,TALL*.98*.25],['3D 활 순환(R1364)','hunter-cycle-3d-r1364.js',true,null]]){
 const at={},shoot=(a,foe,force=true)=>{const sb=world();if(is3d)give3d(sb);try{load(sb,file);}catch(e){return null;}sb.aimed=a;sb.foe=foe;if(is3d)sb.__STORYWORLD_HUNTER_CYCLE_R1364__.state();const before=sb.player.combo;sb.basicAttack(force);if(is3d)sb.__STORYWORLD_HUNTER_CYCLE_R1364__.flush();const s=sb.projectiles[0];return{sb,s,fired:sb.player.combo-before};};
 const H=half??TALL*.98*.25;let worst=0,wd=0,bad=[];
 for(let i=0;i<8;i++){const a=EIGHT[i],e={id:'e',x:10+Math.cos(a)*5,y:10+Math.sin(a)*5,hp:9,radius:.4},A=shoot(a,null),B=shoot(a,e);if(!A?.s||!B?.s){bad.push([i*45,'안 나감']);continue;}
  const ta=tail(A.s,A.sb.player,H),tb=tail(B.s,B.sb.player,H),gap=Math.hypot(ta.x-tb.x,ta.y-tb.y)/TALL;worst=Math.max(worst,gap);if(gap>.12)bad.push([i*45,+gap.toFixed(2)]);
  const far={x:10+Math.cos(a)*8.3,y:10+Math.sin(a)*8.3},v=Math.hypot(A.s.vx,A.s.vy),miss=Math.abs((far.x-A.s.x)*A.s.vy-(far.y-A.s.y)*A.s.vx)/v;wd=Math.max(wd,miss);
  if(is3d){const g=Math.hypot(ta.x-STRING.x,ta.y-STRING.y)/TALL;if(g>.12)bad.push([i*45,'시위에서',+g.toFixed(2)]);}}
 ok(!bad.length,`① ${name}: 적이 없어도 여덟 방향 모두 적이 있을 때와 같은 활 자리에서 나간다(차이 영웅 키의 .12배 안)`,bad);
 ok(wd<.05,`① ${name}: 빈 화살은 겨눈 쪽 사거리 끝을 지난다`,{빗나감:wd});
 const none=shoot(EIGHT[1],null,false);ok(!!none&&none.fired===0&&!none.s,`① ${name}: 누르지 않은 자동 공격은 적이 없으면 그대로 쏘지 않는다(회귀)`);
 const odd=shoot(NaN,null);ok(!!odd&&(!odd.s||!is3d||odd.sb.projectiles.length===1),`① ${name}: 겨눈 각을 모르면(NaN) 엔진 자리 그대로, 오류 없음(경계)`);}

// ①-2 가까운 적(화살 길이보다 가까움): 그려지는 화살이 활시위에서 겨눈 쪽으로 나간다. 판정(자리·속도)은 이 고침이 켜졌는지와 상관없이 같다
{const run=(file,is3d,a,d,on)=>{const sb=world();if(is3d)give3d(sb);load(sb,file);load(sb,'hero-aim-r2340.js');sb.__STORYWORLD_HERO_AIM_R2340__.set(on);sb.aimed=a;sb.foe={id:'e',x:10+Math.cos(a)*d,y:10+Math.sin(a)*d,hp:9,radius:.4};
  if(is3d)sb.__STORYWORLD_HUNTER_CYCLE_R1364__.state();sb.basicAttack(true);if(is3d)sb.__STORYWORLD_HUNTER_CYCLE_R1364__.flush();const s=sb.projectiles[0];return s&&{sb,s};};
 const H=TALL*.98*.25,scr=(x,y)=>{const v=pj(x,y);return Math.atan2(v.y,v.x);};
 for(const [name,file,is3d] of [['2D 조준(R1102)','hunter-aim-r1102.js',false],['3D 활 순환(R1364)','hunter-cycle-3d-r1364.js',true]]){const bad=[],turn=[],rule=[];
  for(const d of [.25,.5,.75,1,1.5,3])for(let i=0;i<8;i++){const a=EIGHT[i],N=run(file,is3d,a,d,true),O=run(file,is3d,a,d,false),F=run(file,is3d,a,6,true);if(!N||!O||!F){bad.push([d,i*45,'안 나감']);continue;}
   const g=k=>JSON.stringify([k.s.x,k.s.y,k.s.vx,k.s.vy,k.s.life,k.s.pierce]);if(g(N)!==g(O))rule.push([d,i*45]);
   F.sb.drawProjectile(F.s);const from=is3d?STRING:tail(F.sb.seen,{x:10,y:10},H);
   for(let n=0;n<3;n++){N.s.x+=n?N.s.vx/60:0;N.s.y+=n?N.s.vy/60:0;N.s.age=n/60;N.sb.drawProjectile(N.s);const q=N.sb.seen,t=tail(q,{x:10,y:10},H),go=n/60*Math.hypot(...Object.values(pj(N.s.vx,N.s.vy)));
    const gap=Math.hypot(t.x-from.x,t.y-from.y);if(!n&&gap/TALL>.12)bad.push([d,i*45,+(gap/TALL).toFixed(2)]);const off=D(scr(q.vx,q.vy),scr(Math.cos(a),Math.sin(a)));if(d<=1&&off>12)turn.push([d,i*45,n,Math.round(off)]);if(n&&!(gap>0)&&go>0)bad.push([d,i*45,'멈춤']);}}
  ok(!bad.length,`① ${name}: 적이 .25~3칸에 있어도 화살 꼬리가 활시위에서 나간다(영웅 키의 .12배 안)`,bad);ok(!turn.length,`① ${name}: 한 칸 안의 적에게도 화살 촉이 겨눈 쪽을 본다(12도 안)`,turn);ok(!rule.length,`① ${name}: 판정 자리·속도·수명은 그대로다(회귀)`,rule);}}

// ② 3D 몸의 방향(R1314)
{const mk=(aim,over={})=>{const g={name:'r1305-hunter-3d-shared',visible:true,position:{x:10,y:0,z:10},rotation:{y:0},updateMatrixWorld(){}},scene={children:[g],onBeforeRender:null};let raf=null;const sb=world({requestAnimationFrame:f=>{raf=f;},...over});sb.aimed=aim;sb.player={x:10,y:10,hero:'hunter',moving:false,moveVX150:0,moveVY150:0,attackAnim:0,direction:facing(Math.cos(aim),Math.sin(aim)),hp:9};
   sb.__STORYWORLD_PHASE1__={controller:{state:{three:{scene,T:{}}}}};sb.__STORYWORLD_HWANDO3D_R1302__={on:()=>true};load(sb,'face-3d-r1314.js');raf&&raf();
   const frame=n=>{for(let i=0;i<n;i++){sb.time+=1/30;g.rotation.y=.123;scene.onBeforeRender?.();}};return{sb,g,frame};};
 const bad=[],after=[];for(let i=0;i<8;i++){const a=EIGHT[i],want=Math.atan2(Math.cos(a),Math.sin(a)),w=mk(a);w.frame(1);for(let k=0;k<14;k++){w.sb.player.attackAnim=Math.max(0,.24-k/30);w.frame(1);}w.frame(10);if(D(w.g.rotation.y,want)>6)bad.push([i*45,Math.round(D(w.g.rotation.y,want))]);w.frame(60);if(D(w.g.rotation.y,want)>2)after.push([i*45,Math.round(D(w.g.rotation.y,want))]);}
 ok(!bad.length,'② 빈 곳을 치면 여덟 방향 모두 몸이 치는 쪽을 본다(6도 안)',bad);ok(!after.length,'② 친 뒤에도 그쪽을 그대로 본다(4방향으로 꺾이지 않음)',after);
 {const w=mk(EIGHT[1]);w.frame(1);for(let k=0;k<20;k++){w.sb.player.attackAnim=.2;if(k===4)w.sb.aimed=EIGHT[5];w.frame(1);}ok(D(w.g.rotation.y,Math.atan2(Math.cos(EIGHT[1]),Math.sin(EIGHT[1])))<6,'② 한 번 휘두르는 동안은 처음 겨눈 쪽을 지킨다(경계)');}
 {const w=mk(EIGHT[1]);const e={id:'e',x:7,y:10,hp:5};w.sb.room.enemies=[e];w.frame(1);for(let k=0;k<30;k++){w.sb.player.attackAnim=.2;w.frame(1);}ok(D(w.g.rotation.y,-Math.PI/2)<2,'② 때릴 적이 있으면 그 적 쪽(회귀)');}
 {const w=mk(EIGHT[1]);w.sb.player.moving=true;w.sb.player.moveVX150=-1;for(let k=0;k<30;k++){w.sb.player.attackAnim=.2;w.frame(1);}ok(D(w.g.rotation.y,-Math.PI/2)<2,'② 걸으면서 치면 걷는 쪽(회귀)');}}

// ③ 기술 탄 그리기
{const sb=world();give3d(sb);let A=null;try{load(sb,'hero-aim-r2340.js');A=sb.__STORYWORLD_HERO_AIM_R2340__;}catch(e){}ok(!!A,'③ 불러옴');
 if(A){const bad=[];for(let i=0;i<8;i++)for(const [kind,half] of [['storm',18*.98*zoom],['lance',TILE*1.365*zoom],[undefined,18*.74*zoom]]){sb.projectiles.length=0;const s=sb.makeShot(10.3,9.8,EIGHT[i],19,5,{r535:kind}),raw=JSON.stringify([s.x,s.y,s.vx,s.vy,s.life]);sb.drawProjectile(s);const g=pj(sb.seen.x-10,sb.seen.y-10),v=pj(sb.seen.vx,sb.seen.vy),l=Math.hypot(v.x,v.y),t={x:g.x-v.x/l*half,y:g.y-18*zoom-v.y/l*half};
   if(Math.hypot(t.x-STRING.x,t.y-STRING.y)>.05*TALL)bad.push([i*45,kind,t]);if(JSON.stringify([s.x,s.y,s.vx,s.vy,s.life])!==raw)bad.push([i*45,'판정 바뀜']);}
  ok(!bad.length,'③ 헌터 Q·W·R 화살 꼬리가 첫 장면에 활시위에 있고, 자리·속도·수명은 그대로',bad.slice(0,3));
  const s=sb.makeShot(10,10,.4,19,5,{r535:'storm'});let last=Infinity,mono=true;for(let d=0;d<=3.2;d+=.1){s.x=10+Math.cos(.4)*d;s.y=10+Math.sin(.4)*d;const o=A.shift(s),m=o?Math.hypot(o.x,o.y):0;if(m>last+1e-9)mono=false;last=m;}ok(mono&&last===0,'③ 옮긴 만큼은 날아가며 줄어 세 칸 뒤 0(경계)');
  const n=sb.makeShot(10,10,.4,19,5,{r535:'storm',aimPoint27:{x:10.4,y:10.1}});const first=!!A.shift(n);n.x+=1.05;ok(first&&A.shift(n)===null,'③ 표적이 코앞이면 그 앞에서 제 길로 이어진다(경계)');
  const none=[['기본 화살',{r160Basic:true}],['갈라진 가시',{r535:'shard'}],['꽃잎',{r535:'petal'}],['적의 탄',{friendly:false,owner:'enemy'}]].filter(([,o])=>A.shift(sb.makeShot(10,10,.4,19,5,o)));ok(!none.length,'③ 기본 화살·적중 뒤 갈라진 것·적의 탄은 건드리지 않는다(회귀)',none.map(v=>v[0]));
  {const s=sb.makeShot(10.9,8.6,-1,19,5,{r535:'storm',currentPublicMuzzle:{applied:true},age:0}),o=A.shift(s),g=pj(s.x+o.x-10,s.y+o.y-10),v=pj(s.vx+o.vx,s.vy+o.vy),l=Math.hypot(v.x,v.y),h=18*.98*zoom;ok(Math.hypot(g.x-v.x/l*h-STRING.x,g.y-v.y/l*h-STRING.y)<.05*TALL,'③ 옛 그림의 총구로 옮겨진 탄(머리 위)도 활시위로 되돌린다. 막 나온 순간엔 띄움이 0');}
  {const hidden={x:10,y:10,vx:-14,vy:-5,age:0,life:1,friendly:true,owner:'hero',r535:'lance'},o=A.shift(hidden),g=o&&pj(hidden.x+o.x-10,hidden.y+o.y-10);ok(!!o&&Math.hypot(g.x-STRING.x,g.y-18*zoom-STRING.y)<TILE*1.365*zoom*1.1,'③ R535 가 안에서 만들어 makeShot 덧댐이 못 본 R 가시살도 활시위에서 나간다',g);}
  {const s=sb.makeShot(10,10,.4,19,5,{r535:'storm',age:.4});ok(A.shift(s)===null,'③ 늦게 화면에 들어온 탄은 건드리지 않는다(경계)');}
  ok(A.shift(sb.makeShot(14,10,.4,19,5,{}))===null,'③ 멀리서 생긴 탄은 건드리지 않는다(경계)');
  sb.__STORYWORLD_HWANDO3D_R1302__={inspect:()=>({shown:false,hero:'hunter'})};ok(A.shift(sb.makeShot(10,10,.4,19,5,{}))===null,'③ 3D 몸이 안 보이면(2D 영웅) 그대로');
  ok(A.pure.lead({x:NaN,y:0},{x:0,y:0},0,1,34,1)===null&&A.pure.lead({x:0,y:0},{x:0,y:0},0,1,0,1)===null,'③ 잘못된 값이면 손대지 않음(경계)');}}
// ④ 마지막으로 향한 각
{const sb=world();const acts=[];sb.base=0;sb.storyAim22=()=>sb.aimed;sb.__STORYWORLD_CURRENT_HERO__={actions:b=>b===sb.me?acts:[],sector:(dx,dy)=>['e','se','s','sw','w','nw','n','ne'][(Math.round(Math.atan2((dx+dy)*.5,dx-dy)/(Math.PI/4))+8)%8]};let A=null;try{load(sb,'hero-aim-r2340.js');A=sb.__STORYWORLD_HERO_AIM_R2340__;}catch(_){}
 if(A){const p=sb.me=sb.player,to=a=>{p.direction=facing(Math.cos(a),Math.sin(a));};sb.aimed=9;ok(sb.storyAim22()===9,'④ 아직 걷지도 치지도 않았으면 엔진 값(경계)');
  p.moving=true;p.moveVX150=.3;p.moveVY150=.2;to(Math.atan2(.2,.3));sb.tick();p.moving=false;p.moveVX150=p.moveVY150=0;ok(D(sb.storyAim22(),Math.atan2(.2,.3))<.01,'④ 멈춘 뒤에도 걷던 정확한 각');
  acts.push({state:'attack',at:2,origin:{x:10,y:10},target:{x:11,y:13}});to(Math.atan2(3,1));ok(D(sb.storyAim22(),Math.atan2(3,1))<.01,'④ 적을 치면 그 적 쪽');
  p.direction='back';ok(sb.storyAim22()===9,'④ 다른 규칙이 몸을 돌려 두면 엔진 값(회귀)');to(Math.atan2(3,1));sb.keys.add('ArrowLeft');ok(sb.storyAim22()===9,'④ 방향키를 누르고 있으면 엔진 값(회귀)');sb.keys.clear();
  sb.__STORYWORLD_HIT_SYNC_R1552__={releasing:()=>true,swing:()=>({angle:1.234})};ok(sb.storyAim22()===1.234,'④ 닿는 순간에는 누른 순간의 각(R1552)');delete sb.__STORYWORLD_HIT_SYNC_R1552__;
  const other={...p,x:0};sb.player=other;ok(sb.storyAim22()===9,'④ 소환·배치 영웅 몸은 제 기억만 쓴다');sb.player=p;A.set(false);ok(sb.storyAim22()===9,'④ 끄면 엔진 값');}}
// ⑤ 연결
const F='hero-aim-r2340.js',html=rd('r96/runtime-text/index.html'),at=n=>html.indexOf(`src="./${n}"`);
ok(html.split(`<script src="./${F}"></script>`).length===2&&at('hit-sync-r1552.js')<at(F)&&at(F)<at('map-node-r1674.js')&&at(F)<at('boss-gimmick-r1640.js'),'⑤ 태그 한 번: R1552 뒤, 겨눔을 바꾸는 R1674·R1640 앞(그쪽이 먼저 답하게)');
ok(/angle:e\?Math\.atan2\(e\.y-player\.y,e\.x-player\.x\):storyAim22\(\),hit:false/.test(html),'⑤ 빈 베기 그림은 겨눈 각');
ok(/const stormTail=age=>[^\n]*age\/\.12/.test(rd(CS+'hunter-arrows-r535.js'))&&rd(CS+'hunter-arrows-r535.js').includes('.85*stormTail(b.age)'),'⑤ Q 바람 꼬리는 지나온 길이 생기는 만큼만 드러난다');
for(const f of [F,'hunter-arrows-r535.js','hunter-aim-r1102.js','hunter-cycle-3d-r1364.js','face-3d-r1314.js'])ok(!!rd(CS+f)&&rd(CS+f)===rd('r96/runtime-text/'+f)&&rd('r96/runtime-manifest.json').includes(`"${f}"`),'⑤ 원본 = 사본, 목록에 있음 '+f);
ok(rd('scripts/verify-r96-public.py').includes(`'${F}'`)&&rd('.github/workflows/pages.yml').includes('r96/qa/r2340/r2340-play-check.cjs'),'⑤ 공개 검증 목록·CI 줄');
console.log(fail?`R2340 CPU 실패 ${fail}`:'R2340 CPU 통과');process.exit(fail?1:0);
