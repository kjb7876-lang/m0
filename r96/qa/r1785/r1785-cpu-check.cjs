// R1785 계산 검사 (사용자 2026-12-23 "슬레이어영웅이 무한생존에서 공격및 스킬사용시 2디영웅이미지 이상하게나오는버그있어 관련해서모든영웅전수조사게선")
//  분신(R767)·수묵 분신(R945)은 영웅 그리기 사슬 안쪽에서 drawHero 를 한 번 더 부른다. 사슬 바깥 덧씌우기(slayer-r351·hwando-r271 …)는
//  '이번 그리기에서 쌓인 영웅 그림 중 가장 큰 것'을 영웅 몸으로 골라 영웅 자리로 옮기거나 겹친 것을 지운다 → 분신 몸이 영웅 자리로 끌려오거나 사라졌다.
//  완료 조건: 분신 몸은 분신 자리에 그대로, 영웅 몸은 영웅 자리에 그대로, 분신에 흰 테두리·유령·결계 덩어리가 붙지 않는다.
//  진짜 기록기(dist/phase1.js DrawCommands)와 진짜 play-r113.js·hero-fx-3d-r1336.js·hwando-ink-r945.js 를 쓴다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,420)));};
const img=(src,w,h)=>({naturalWidth:w,naturalHeight:h,width:w,height:h,src});
const ART={old:img('assets/r130/slayer/walk-e.webp',80,184),sheet:img('assets/r389/slayer/attack-e.webp',384,256),barrier:img('assets/r1027/barrier.webp',160,160)};
function world(opt={}){
 const sb={console,Math,JSON,Set,Map,WeakMap,WeakSet,Object,Array,Number,String,Boolean,Error,RegExp,Promise,Symbol,URL,performance:{now:()=>0},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){}};
 sb.localStorage={getItem:()=>null,setItem(){}};sb.document={baseURI:'http://x/m0/',getElementById:()=>null,createElement:()=>({style:{},getContext:()=>null})};sb.location={href:'http://x/m0/'};
 sb.started=true;sb.time=10;sb.zoom=1;sb.TILE=34;sb.modal=null;sb.loading=false;sb.auto=false;sb.settings={};
 sb.keys=new Set();sb.joystickVector={x:0,y:0};sb.effects=[];sb.projectiles=[];
 sb.player={id:2,hero:opt.hero||'slayer',x:10,y:10,hp:100,direction:'right',attackAnim:0,moving:false};
 sb.blocked=()=>false;sb.room={enemies:[{id:'e',x:14,y:7,hp:50,maxHp:50,spawnState:'active',direction:'left',radius:.3}],props:[]};sb.cam={x:0,y:0};
 sb.actorHeight=()=>66;sb.maxHP=()=>100;
 sb.project=(x,y)=>({x:500+(x-y)*24,y:(x+y)*12});sb.facing=(dx,dy)=>(dx-dy)<0?'left':'right';
 sb.moveActor=(a,dx,dy)=>{a.x+=dx;a.y+=dy;};sb.blink=()=>{};sb.tick=dt=>{sb.time+=dt;};sb.draw=()=>{};sb.fx=()=>null;sb.heroArt={};sb.HEROES={slayer:{},hwando:{},lauren:{}};
 sb.drawEnemy=()=>{};sb.hitEnemy=()=>true;sb.drawEffect=()=>{};sb.drawExits=()=>{};sb.basicAttack=()=>{sb.player.attackCD=.4;};sb.liveEnemies=()=>sb.room.enemies.filter(e=>e.hp>0);sb.special=()=>{};
 sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
 vm.runInContext(fs.readFileSync(path.join(R,'runtime-text','dist','phase1.js'),'utf8'),sb);
 const D=new sb.StoryPhase1.DrawCommands({canvas:{width:960,height:540},makeCanvas:()=>({getContext:()=>({setTransform(){},drawImage(){}})}),measureText:()=>({width:1})});
 sb.ctx=D;sb.calls=[];
 // 엔진 영웅 그리기 모양: 결계 원 + 옛 몸 그림(발 = project(player))
 sb.drawHero=function(){const p=sb.player,q=sb.project(p.x,p.y);sb.calls.push({x:p.x,y:p.y,a:sb.ctx.globalAlpha});
  sb.ctx.scope({id:'hero:'+p.id,kind:'hero',x:p.x,y:p.y,bodyPath:'assets/none.webp'},()=>{if(opt.barrier!==false)sb.ctx.drawImage(ART.barrier,q.x-33,q.y-58,66,66);sb.ctx.drawImage(ART.old,q.x-14,q.y-66,28,66);if(opt.floor)sb.shadow(q.x,q.y,18,{});});};
 vm.runInContext(C('play-r113.js'),sb);
 if(opt.ink)vm.runInContext(C('hwando-ink-r945.js'),sb);
 // 발밑 표시·테두리 빛은 게임과 같은 차례(분신 덧씌우기들보다 바깥)로 싣는다
 if(opt.floor){const g=new Proxy({},{get:(_,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});sb.document.createElement=()=>({style:{},width:0,height:0,getContext:()=>g});sb.shadow=()=>{};
  for(const f of ['feet-r143.js','light-atmos-r300.js'])vm.runInContext(C(f),sb);}
 // 바깥 덧씌우기: slayer-r351.js draw()/pickBody() 와 같은 규칙(가장 큰 몸 → 새 시트로 바꿔 영웅 자리에, 같은 옛 그림은 겹침으로 지움)
 sb.ART=ART;vm.runInContext(`{const base=drawHero;drawHero=function(...a){const rec=ctx,st=rec.commands.length;const r=base.apply(this,a);
  let best=null,bh=0;for(let i=st;i<rec.commands.length;i++){const c=rec.commands[i];if(c.kind!=='image'||c.owner?.kind!=='hero'||!c.points)continue;if(/barrier/.test(c.sourcePath))continue;const hh=Math.abs(c.points[3][1]-c.points[0][1]);if(hh>bh){bh=hh;best=c;}}
  if(best){const before=best.image,q=project(player.x,player.y);Object.assign(best,{image:ART.sheet,sourcePath:ART.sheet.src,sourceRect:[0,0,384,256],points:[[q.x-70,q.y-83],[q.x+70,q.y-83],[q.x+70,q.y+10],[q.x-70,q.y+10]]});
   for(let i=rec.commands.length-1;i>=st;i--){const c=rec.commands[i];if(c!==best&&c.kind==='image'&&c.owner?.kind==='hero'&&c.image===before)rec.commands.splice(i,1);}}
  return r;};}`,sb);
 sb.frame=(before)=>{D.reset(1);sb.calls.length=0;if(before)before(D);sb.drawHero();D.scope({id:'fx:after',kind:'effect',x:0,y:0},()=>D.drawImage(ART.barrier,0,0,8,8));return D.finish();};
 return sb;}
const mid=c=>(Math.min(...c.points.map(p=>p[0]))+Math.max(...c.points.map(p=>p[0])))/2;
const bodies=cmds=>cmds.filter(c=>c.kind==='image'&&c.owner.kind==='hero'&&/slayer/.test(c.sourcePath));
const at=(sb,cmds,x,y)=>bodies(cmds).filter(c=>Math.abs(mid(c)-sb.project(x,y).x)<2&&Math.hypot(c.owner.x-x,c.owner.y-y)<1e-6);
const cl=sb=>sb.__STORYWORLD_CLONE_R767__;

// ① 정상: 분신 하나
{const sb=world();const plain=sb.frame();ok('분신 없음: 영웅 몸 한 장만, 영웅 자리',bodies(plain).length===1&&at(sb,plain,10,10).length===1,plain.map(c=>c.sourcePath));
 cl(sb).spawn(13,8,{life:.3,alpha:.6,dir:'right'});sb.time+=.05;const f=sb.frame();
 ok('분신 하나: 분신 몸이 분신 자리에 그려진다',at(sb,f,13,8).length===1,bodies(f).map(c=>[mid(c),c.owner.x,c.owner.y]));
 ok('분신 하나: 영웅 몸은 영웅 자리에 한 장',at(sb,f,10,10).length===1,bodies(f).map(c=>[mid(c),c.owner.x,c.owner.y]));
 ok('분신 하나: 영웅 자리에 분신 그림이 겹치지 않는다',bodies(f).filter(c=>Math.abs(mid(c)-sb.project(10,10).x)<2).length===1,bodies(f).map(mid));
 const c=at(sb,f,13,8)[0],h=at(sb,f,10,10)[0];ok('분신은 반투명, 영웅은 온전한 불투명도',!!c&&c.style.globalAlpha>.1&&c.style.globalAlpha<.7&&!!h&&h.style.globalAlpha===1,[c?.style.globalAlpha,h?.style.globalAlpha]);
 ok('분신도 새 시트 그림을 쓴다(옛 그림으로 남지 않음)',!!c&&c.sourcePath===ART.sheet.src,c?.sourcePath);
 ok('영웅 값(자리·방향·자세)은 그대로',sb.player.x===10&&sb.player.y===10&&sb.player.direction==='right'&&sb.player.attackAnim===0&&sb.player.moving===false,sb.player);
 ok('분신 명령은 R350 가림·R448 겹침·R409 흰 테두리·R1336 이 영웅 몸으로 보지 않는다(owner.r350)',!!c&&c.owner.r350===true&&c.owner.kind==='hero',c?.owner);
 ok('R945 표지는 붙이지 않는다(R1302 가 분신을 알아보고 소환 그림을 겹치지 않음)',!!c&&!c.owner.r945Clone,c?.owner);
 ok('분신에는 결계 원 그림이 없다',!f.some(v=>/barrier/.test(v.sourcePath)&&v.owner.kind==='hero'&&Math.hypot(v.owner.x-13,v.owner.y-8)<.01),f.map(v=>[v.sourcePath,v.owner.x]));
 ok('영웅의 결계 원은 남는다(지우는 일은 R1336 몫)',f.some(v=>/barrier/.test(v.sourcePath)&&v.owner.kind==='hero'&&v.owner.x===10));}
// ② 슬레이어 R: 잔상 둘 + 분신 하나 / 최대 여섯
for(const k of [3,6]){const sb=world();const P=[];for(let i=0;i<k;i++){P.push([11+i*.9,9.2-i*.7]);cl(sb).spawn(...P[i],{life:.3,alpha:.5,dir:'right'});}sb.time+=.02;const f=sb.frame();
 ok('분신 '+k+'개: 저마다 제자리에 몸 한 장, 영웅 몸 한 장',P.every(([x,y])=>at(sb,f,x,y).length===1)&&at(sb,f,10,10).length===1&&bodies(f).length===k+1,bodies(f).map(c=>[Math.round(mid(c)),+c.owner.x.toFixed(1)]));
 ok('분신 '+k+'개: 그리기 순서표에 빈칸·자리표가 남지 않고 열쇠가 겹치지 않는다',f.every(c=>['image','fill','stroke','text'].includes(c.kind)&&c.points)&&new Set(f.map(c=>c.key)).size===f.length&&f.every((c,i)=>i===0||c.order>f[i-1].order),f.map(c=>[c.key,c.order]));}
// ③ 경계값
{const sb=world();cl(sb).spawn(10,10,{life:.3,alpha:.6});sb.time+=.05;const f=sb.frame();ok('분신이 영웅과 같은 자리: 영웅 몸(불투명)과 분신 몸(반투명) 한 장씩',bodies(f).length===2&&bodies(f).filter(c=>c.style.globalAlpha===1).length===1,bodies(f).map(c=>c.style.globalAlpha));
 sb.time+=1;const g=sb.frame();ok('수명이 끝난 분신은 그리지 않는다',bodies(g).length===1&&cl(sb).live()===0,bodies(g).length);
 cl(sb).spawn(10+4e-3,10,{life:.3,alpha:.6});cl(sb).spawn(NaN,3);sb.time+=.29999;const e=sb.frame();ok('수명 끝 직전(알파 0 근처)·NaN 자리도 오류 없이 영웅 몸은 하나',at(sb,e,10,10).filter(c=>c.style.globalAlpha===1).length===1&&sb.__STORYWORLD_PLAY_R113__.stats().failures===0,sb.__STORYWORLD_PLAY_R113__.stats());}
{const sb=world();cl(sb).spawn(13,8,{life:5,alpha:.6});let good=true;for(let i=0;i<30;i++){sb.time+=.016;const f=sb.frame();if(at(sb,f,13,8).length!==1||at(sb,f,10,10).length!==1||bodies(f).length!==2)good=false;}ok('30프레임 이어서도 분신·영웅이 늘 한 장씩(앞 프레임 것이 새지 않음)',good);
 sb.ctx.reset(1);sb.drawHero();/* finish 없이 버려진 프레임 */const f=sb.frame();ok('끝내지 못하고 버려진 프레임 뒤에도 정상',at(sb,f,13,8).length===1&&bodies(f).length===2,bodies(f).length);}
{const sb=world();const saved=sb.ctx;sb.ctx={globalAlpha:1,s:[],save(){this.s.push(this.globalAlpha);},restore(){this.globalAlpha=this.s.pop();},commands:undefined};sb.drawHero=(b=>function(){return b;})(0);cl(sb).spawn(13,8);ok('기록기가 아닌 옛 2D 캔버스에서도 오류 없음',sb.__STORYWORLD_PLAY_R113__.stats().failures===0);sb.ctx=saved;}
// ④ 회귀: 배치 영웅(R720)을 그리는 차례에는 조종 영웅 분신을 그리지 않는다
{const sb=world();cl(sb).spawn(13,8,{life:.3,alpha:.6});sb.player.r720Ally=true;const f=sb.frame();ok('배치 영웅 차례: 분신 없음(R1305)',bodies(f).length===1&&at(sb,f,13,8).length===0,bodies(f).length);}
// ⑤ 형상 영웅: 페르소나 분신에 라우렌 몸이 남지 않게 형상 처리기를 분신 명령에도 돌린다
{const sb=world({hero:'lauren'});sb.player.personaHeroR1113=true;const seen=[];sb.__STORYWORLD_PERSONA_HERO_R1113__={process:c=>{seen.push(c.map(v=>[v.owner.kind,v.owner.x]));return 0;}};cl(sb).spawn(13,8,{life:.3,alpha:.6});sb.time+=.05;sb.frame();
 ok('페르소나: 분신 명령만 따로 형상 처리기를 거친다',seen.length===1&&seen[0].length>0&&seen[0].every(v=>v[0]==='hero'&&v[1]===13),seen);
 sb.player.personaHeroR1113=false;seen.length=0;sb.frame();ok('라우렌 그대로일 때는 형상 처리기를 부르지 않는다',seen.length===0,seen);}
// ⑥ R1336: 결계 원을 뺄 때 그 유령·앞그림 복사본도 같이 뺀다
{const sb=world();vm.runInContext(C('hero-fx-3d-r1336.js'),sb);const F=sb.__STORYWORLD_HERO_FX3D_R1336__;const mk=(key,src,o={})=>({kind:'image',key,sourcePath:src,owner:{id:'hero:2',kind:'hero',x:1,y:1,...o},style:{globalAlpha:1},points:[[0,0],[1,0],[1,1],[0,1]]});
 const cmds=[mk('hero:2:0','assets/r1027/barrier.webp'),mk('hero:2:1','r409:outline:hero:u:assets/r389/slayer/attack-e.webp:0,0,384,256:11:hero:slayer'),mk('r350:ghost:hero:2:0','assets/r1027/barrier.webp',{kind:'effect',id:'r350:ghost:hero:2',r350:true}),mk('r448:over:hero:2:0','assets/r1027/barrier.webp',{kind:'effect',id:'r448:over:hero:2',r350:true,r448:true}),mk('r350:ghost:hero:2:1','assets/r389/slayer/attack-e.webp',{kind:'effect',id:'r350:ghost:hero:2',r350:true}),mk('fx:9','assets/r1027/barrier.webp',{kind:'effect',id:'fx:9'})];
 F.filter(cmds,'slayer');const k=cmds.map(c=>c.key);ok('뺀 결계 원의 R350 유령·R448 앞그림도 남지 않는다',!k.includes('hero:2:0')&&!k.includes('r350:ghost:hero:2:0')&&!k.includes('r448:over:hero:2:0'),k);
 ok('영웅 몸과 그 유령, 남의 결계 이펙트는 그대로',k.includes('hero:2:1')&&k.includes('r350:ghost:hero:2:1')&&k.includes('fx:9'),k);}
// ⑦ 환도 수묵 분신 7체(R945)도 같은 가림 — 바깥 덧씌우기가 분신을 영웅 몸으로 고르지 못한다
{const src=C('hwando-ink-r945.js');ok('R945 분신도 공용 가림(shield)을 쓴다',/__STORYWORLD_CLONE_R767__\??\.?shield/.test(src)||/CLONE_R767__\?\.shield/.test(src));
 const sb=world();const S=cl(sb).shield;ok('공용 가림 shield 를 내보낸다',typeof S==='function');
 if(typeof S==='function'){const D=sb.ctx;D.reset(1);const push=(x,o={})=>D.scope({id:'hero:2',kind:'hero',x,y:1,...o},()=>D.drawImage(ART.old,x,0,28,66));push(1);const st=D.commands.length;push(5,{r945Clone:true,r350:true});push(6,{r945Clone:true,r350:true});S(D,st);
  const mids=D.commands.filter(c=>c.kind==='image'&&c.owner?.kind==='hero').length;const f=D.finish();ok('가린 동안에는 영웅 그림이 하나, 끝나면 셋이 제 순서로 돌아온다',mids===1&&f.length===3&&f.map(c=>c.owner.x).join()==='1,5,6'&&f[1].owner.r945Clone===true,[mids,f.map(c=>c.owner.x)]);
  ok('두 번 끝내도 그대로',D.finish().length===3);
  D.reset(1);push(1);const s2=D.commands.length;push(5);push(6);S(D,s2);/* R1048 renumber: 영웅 뒤에 이펙트를 끼우고 자리 순서대로 번호를 다시 매김 */D.commands.splice(1,0,{...D.commands[0],key:'hero:2:fx'});D.commands.forEach((c,i)=>{c.order=i;});const g=D.finish();
  ok('가린 사이 다시 매긴 순서 번호를 분신도 따른다(겹치는 번호 없음)',g.length===4&&g.every((c,i)=>c.order===i)&&g[3].owner.x===6,g.map(c=>[c.owner.x,c.order]));}}
// ⑨ 무한생존에 배치한 EGO: 한 프레임에 조종 영웅(EGO 아님)과 배치 EGO 를 번갈아 그린다 → 'EGO 가 막 켜졌다'로 매 프레임 다시 읽어 깃 터짐 첫 칸이 몸 위에 계속 붙어 있었다
function egoRig(){const w={},cmds=[];vm.runInNewContext(C('ego-motion-r1048-sheets.js'),{window:w,Object});
 const im={naturalWidth:4096,naturalHeight:256,width:4096,height:256};let have=true,nest=null,busy=false,S={};
 const X={window:w,Math,Number,Object,String,Array,JSON,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem(){}},readyImage:()=>have?({image:im,ready:true}):null,addImage(){},actorHeight:()=>66,
  project:(x,y)=>({x:(x-y)*32,y:(x+y)*16}),room:{enemies:[]},player:null,time:1,ctx:{commands:cmds}};
 w.__STORYWORLD_EGO_SOVEREIGN_R1046__={formActive:()=>X.player?.egoSovereignR1046===true,inspect:()=>({})};w.__STORYWORLD_HERO_MOTION_R895__={sample:()=>S,moveCancel:()=>false};w.__STORYWORLD_CLONE_R767__={busy:()=>busy};
 X.drawHero=function(){cmds.push({kind:'image',owner:{kind:'hero',id:'hero:'+X.player.id},order:cmds.length,key:'hero:'+cmds.length,points:[[0,0],[40,0],[40,80],[0,80]],sourcePath:'assets/r271/hwando/idle-s.webp',image:{},style:{globalAlpha:1}});
  if(nest&&!busy){busy=true;const p=X.player,k={x:p.x,direction:p.direction};try{p.x+=4;p.direction=nest;X.drawHero();}finally{Object.assign(p,k);busy=false;}}};/* R767 분신: 사슬 안쪽에서 자리만 옮겨 한 번 더 */
 vm.runInNewContext(C('ego-motion-r1048.js'),X);const E=w.__STORYWORLD_EGO_MOTION_R1048__;
 const frame=(list,dt=1/60)=>{cmds.length=0;X.time+=dt;for(const p of list){X.player=p;X.drawHero();}return cmds.slice();};
 return{E,frame,X,load:v=>{have=v;},nest:v=>{nest=v;},pose:v=>{S=v;}};}
{const main={id:2,hero:'seoha',x:5,y:5,hp:10,direction:'right'},ally=(d='left')=>({id:304,hero:'hwando',egoSovereignR1046:true,r720Ally:true,x:7,y:9,hp:10,direction:d}),feather=c=>c.filter(k=>/ego_feathers/.test(k.sourcePath||'')).length;
 const r=egoRig(),A=ally(),seen=[];for(let i=0;i<120;i++)seen.push(feather(r.frame([main,A])));
 ok('배치 EGO 의 깃 터짐은 나올 때 한 번(0.5초)뿐, 그 뒤 몸 위에 남지 않는다',seen[0]===1&&seen.slice(40).every(v=>v===0),{first:seen.slice(0,4),last:seen.slice(-4)});
 ok('배치 EGO 를 2초 세워 둬도 터짐 횟수 1',r.E.inspect().stats.bursts===1,r.E.inspect().stats.bursts);
 const dirs=new Set();for(const d of ['left','right']){A.direction=d;for(let i=0;i<30;i++)for(const c of r.frame([main,A]))if(/\/ego\/[a-z]+-[a-z]+\./.test(c.sourcePath||''))dirs.add(d+':'+c.sourcePath.match(/-([a-z]+)\.[a-z]+$/)[1]);}
 ok('배치 EGO 몸은 좌우 그림만(왼쪽 w·오른쪽 e)',[...dirs].sort().join()==='left:w,right:e',[...dirs]);
 r.frame([main],1);for(let i=0;i<60;i++)r.frame([main]);const again=feather(r.frame([main,A]));ok('빼고 한참 뒤 다시 배치하면 다시 한 번 터진다',again===1&&r.E.inspect().stats.bursts===2,[again,r.E.inspect().stats.bursts]);
 const m=egoRig(),me={id:2,hero:'hwando',egoSovereignR1046:true,x:5,y:5,hp:10,direction:'right'};m.frame([me]);const b0=m.E.inspect().stats.bursts;me.egoSovereignR1046=false;m.frame([me]);me.egoSovereignR1046=true;const f=feather(m.frame([me]));
 ok('조종 EGO 는 전처럼 형상이 켜질 때마다 한 번',b0===1&&f===1&&m.E.inspect().stats.bursts===2,[b0,f,m.E.inspect().stats.bursts]);
 const q=egoRig();q.load(false);let hid=0;for(let i=0;i<300;i++)hid=q.frame([main,ally()]).filter(c=>c.style?.globalAlpha===0).length;ok('배치 EGO 그림을 끝내 못 받으면 3초 뒤에는 몸을 다시 보인다(영영 투명해지지 않는다)',hid===0,hid);}
// ⑧ 조종 EGO: 옆에 다른 배치 영웅이 있어도 깃 터짐은 한 번, 분신은 좌우 그림 한 장
{const r=egoRig(),me={id:2,hero:'hwando',egoSovereignR1046:true,x:5,y:5,hp:10,direction:'right'},other={id:305,hero:'neon',r720Ally:true,x:8,y:5,hp:10,direction:'left'};for(let i=0;i<60;i++)r.frame([me,other]);
 ok('조종 EGO 옆에 배치 네온이 있어도 터짐 횟수 1',r.E.inspect().stats.bursts===1,r.E.inspect().stats.bursts);
 const q=egoRig();let worst=0;const dirs=new Set();for(let i=0;i<60;i++){q.nest(i%2?'left':'right');q.pose(i%20<10?{sk:.3}:{});/* 동작이 자주 바뀌어 섞는 칸이 생기는 순간 */
  const cl=q.frame([me]).filter(c=>/\/ego\/[a-z]+-[a-z]+\./.test(c.sourcePath||'')&&Math.min(...c.points.map(v=>v[0]))>60);worst=Math.max(worst,cl.length);for(const c of cl)dirs.add((i%2?'left':'right')+':'+c.sourcePath.match(/-([a-z]+)\.[a-z]+$/)[1]);}
 ok('EGO 분신은 섞는 칸 없이 몸 한 장, 좌우 그림만',worst===1&&[...dirs].sort().join()==='left:w,right:e',[worst,[...dirs]]);}
// ⑩ 영웅 테두리(R409)는 몸에만 — 영웅 그리기 안에서 같이 그리는 R100 손그림 오라·소용돌이에 테두리가 둘러져 발밑이 파란 덩어리로 보이던 것
{const s=C('combat-read-r409.js'),win={StoryPhase1:{ThreeRenderer:{prototype:{render(){}}}},__STORYWORLD_PHASE1__:{controller:{state:{}}}};
 vm.runInNewContext(s,{window:win,localStorage:{getItem:()=>JSON.stringify({outline:false}),setItem(){}},setInterval:()=>0,console,room:{enemies:[]},performance:{now:()=>0}});const api=win.__STORYWORLD_COMBAT_READ_R409__;
 const c=(p,id='hero:304',kind='hero')=>({kind:'image',owner:{kind,id,x:5,y:5},points:[[0,0],[100,0],[100,100],[0,100]],sourceRect:[0,0,160,160],sourcePath:p,style:{globalAlpha:1},order:1});
 const count=list=>{api.resetStats();api.process(list);const t=api.inspect().stats;return[t.heroBodies,t.enemyBodies];};
 ok('영웅 몸은 테두리 대상',count([c('assets/r1139/ego/slash-right.webp'),c('http://x/m0/assets/r389/slayer/attack-e.webp')])[0]===2);
 ok('영웅 오라·소용돌이 그림은 테두리 대상이 아니다',count([c('assets/r100/sig-aura-red.webp'),c('http://x/m0/assets/r100/sig-gather-red.webp'),c('http://x/m0/assets/r100/sig-aura-blue.webp?v=2')])[0]===0,count([c('assets/r100/sig-aura-red.webp')]));
 ok('적 몸 판정은 그대로',count([c('assets/r380/mobs/a.webp','enemy:9','enemy')])[1]===1);}
// ⑪ 분신 발밑: '내 위치' 흰 타원(R143)은 조종 영웅 발밑에만, 등 뒤 테두리 빛(R300)은 분신 몸과 같이 옅어진다
{const sb=world({floor:true}),rings=f=>f.filter(c=>c.kind==='stroke'&&c.style.strokeStyle==='#c4e3db'),rim=(f,x)=>f.filter(c=>c.kind==='image'&&c.owner?.kind==='contact'&&Math.abs(c.points[3][1]-c.points[0][1])>40&&Math.abs(mid(c)-sb.project(x[0],x[1]).x)<2);
 const f0=sb.frame();ok('분신 없음: 내 위치 타원 하나, 영웅 빛 하나(.55)',rings(f0).length===1&&rim(f0,[10,10]).length===1&&Math.abs(rim(f0,[10,10])[0].style.globalAlpha-.55)<1e-6,[rings(f0).length,rim(f0,[10,10]).map(c=>c.style.globalAlpha)]);
 cl(sb).spawn(13,8,{life:.4,alpha:.3});cl(sb).spawn(6,13,{life:.4,alpha:.65});sb.time+=.05;const f=sb.frame();
 ok('분신 둘: 내 위치 타원은 여전히 하나, 영웅 발밑',rings(f).length===1&&Math.abs(rings(f)[0].paths[0].points.reduce((a,p)=>a+p[0],0)/rings(f)[0].paths[0].points.length-sb.project(10,10).x)<2,rings(f).length);
 const r1=rim(f,[13,8]),r2=rim(f,[6,13]);ok('분신 빛은 그 분신 몸의 투명도를 따른다',r1.length===1&&r2.length===1&&r1[0].style.globalAlpha<=.3*.55+1e-6&&r2[0].style.globalAlpha<=.65*.55+1e-6&&r2[0].style.globalAlpha>r1[0].style.globalAlpha,[r1,r2].map(l=>l.map(c=>c.style.globalAlpha)));
 ok('영웅 빛은 그대로',Math.abs(rim(f,[10,10])[0]?.style.globalAlpha-.55)<1e-6,rim(f,[10,10]).map(c=>c.style.globalAlpha));
 sb.time+=1;sb.frame();ok('분신이 사라진 뒤 타원 하나, 오류 없음',rings(sb.frame()).length===1&&sb.__STORYWORLD_FEET_R143__.inspect().stats.errors===0,sb.__STORYWORLD_FEET_R143__.inspect());}
{const sb=world({floor:true,ink:true,hero:'hwando'}),I=sb.__STORYWORLD_HWANDO_INK_R945__;Object.assign(sb.room.enemies[0],{x:11.2,y:9.4});I.force('clones');sb.basicAttack();sb.time+=.5;
 const f=sb.frame(),s0=I.inspect(),ink=f.filter(c=>c.owner?.r945Clone&&c.kind==='image');ok('수묵 분신 7체가 그려진다(검사 준비)',s0.clones.length===7&&ink.length>=7&&s0.errors===0,[s0.clones.length,ink.length,s0.lastError]);
 ok('수묵 분신 7체 옆에서도 내 위치 타원은 하나, 영웅 발밑',f.filter(c=>c.kind==='stroke'&&c.style.strokeStyle==='#c4e3db').length===1,f.filter(c=>c.kind==='stroke'&&c.style.strokeStyle==='#c4e3db').length);}
console.log(`R1785 clone bodies: ${n-bad}/${n}`);if(bad)process.exitCode=1;
