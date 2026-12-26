'use strict';
/* R2464 한 대의 무게(뿌리의 문지기): 벤 몸이 굳었다 밀리고, 화면이 친 쪽으로 밀리고, 보스가 내려치면 바닥이 튄다. 피해·시간·판정은 그대로인지 함께 본다. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const code=fs.readFileSync(path.resolve(__dirname,'../../client-source/first-boss-stage-r2460.js'),'utf8');
let n=0,bad=0;const ok=(v,m)=>{n++;if(!v)bad++;console.log((v?'ok ':'NOT OK ')+m);},near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
function world(o={}){const heard=[],shoves=[],boss={id:'b1',nativeId:'dist00-boss',name:'뿌리의 문지기',boss:true,hp:1000,maxHp:1000,damage:40,x:16,y:13,spawnState:'active'};
 const c={console,Math,Number,String,Object,Array,JSON,Map,Set,WeakMap,WeakSet,Float32Array,Uint8Array,Infinity,NaN,isFinite,parseFloat,parseInt,Error,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{webdriver:false},matchMedia:()=>({matches:false}),
  settings:{reducedMotion:!!o.calm,shake:o.shake!==false,sound:false,volume:0},time:10,started:true,modal:false,loading:false,storyScene:null,zoom:1,zone:o.zone||'dist00',layer:'STORY',hazards:[],
  player:{x:18,y:15,hp:777,maxHp:777,invincible:0},room:{id:o.zone||'dist00',layer:'STORY',enemies:[boss],props:[]},eye:[0,0],blocked:()=>false};
 c.window=c;c.globalThis=c;c.addEventListener=()=>{};c.__STORYWORLD_BOSS_GIMMICK_R1640__={on:f=>heard.push(f),active:()=>c.gim||null};
 if(o.b3!==false)c.__STORYWORLD_BOSS3D_R1590__={act:()=>null,form(){},...(o.old?{}:{shove:(...a)=>{shoves.push(a);if(o.boom)throw Error('x');return true;}})};
 vm.createContext(c);vm.runInContext(`function hurt(d,s){if(globalThis.guard)return guard;const v=Math.min(d,player.hp);player.hp-=v;return'hit';}
 function tickEnemies(){} function tick(dt){time+=dt;for(const h of hazards)h.age+=dt;tickEnemies(dt);cameraTick();} function cameraTick(){eye=[player.x,player.y];}
 function hitEnemy(e,v,s){if(!(e.hp>0))return false;e.hp-=v;return true;}`,c);vm.runInContext(code,c);
 const F=c.__STORYWORLD_FIRST_BOSS_R2460__;F.install();const run=(s,f)=>{for(let i=0,k=Math.round(s*60);i<k;i++){vm.runInContext('tick(1/60)',c);if(f)f();}return F.inspect();},call=(name,...a)=>{c.__a=a;return vm.runInContext(name+'(...__a)',c);};
 /* 카메라가 영웅에게서 얼마나 어긋났나 */const off=()=>[c.eye[0]-c.player.x,c.eye[1]-c.player.y],w={c,F,boss,run,call,off,shoves,S:()=>F.inspect(),emit:ev=>heard.forEach(f=>f({e:boss,...ev}))};
 run(9);return w;}
const cut=(w,v=1,src={})=>w.call('hitEnemy',w.boss,v,src);
/* 0.3초 동안 화면이 가장 멀리 밀린 만큼(칸)과 그때의 방향 */
const peak=(w,s=.3)=>{let m=[0,0,0];w.run(s,()=>{const[x,y]=w.off(),d=Math.hypot(x,y);if(d>m[0])m=[d,x/d,y/d];});return m;};
const D=[-1/Math.SQRT2,-1/Math.SQRT2];/* 영웅(18,15) → 문지기(16,13) */

// ── 벤 몸 ──
{const w=world();ok(w.S().mode==='fight'&&peak(w)[0]<1e-3,'싸움 중 가만히 있으면 화면은 그대로');const h=w.boss.hp,p=w.c.player;
 for(let k=0;k<5;k++){cut(w);w.run(.4);}const q=w.shoves;
 ok(q.length===5,'한 칼에 한 번씩 보스 몸을 민다('+q.length+')');ok(q.length===5&&q.every(a=>a[0]===w.boss&&near(a[1],D[0],1e-3)&&near(a[2],D[1],1e-3)),'영웅에게서 멀어지는 쪽으로');
 ok(q.length===5&&q.every((a,i)=>a[3]>0&&a[3]<=2&&(!i||a[3]>q[i-1][3])),'이어 벨수록 세게('+q.map(a=>a[3]).join(', ')+')');
 ok(q.length===5&&q.every((a,i)=>a[4]>=.03&&a[4]<=.12&&(!i||a[4]>=q[i-1][4]))&&q[4]?.[4]>q[0]?.[4]*1.5,'굳는 시간도 길어진다('+q.map(a=>a[4]).join(', ')+')');
 ok(w.boss.hp===h-5&&p.x===18&&p.y===15&&w.boss.x===16&&w.boss.y===13,'피해와 두 자리는 그대로');}
{const w=world();cut(w);cut(w);cut(w);ok(w.shoves.length===1,'같은 순간의 여러 피해는 한 번만 민다');w.run(1);cut(w,1,{friendly:false});ok(w.shoves.length===1,'적끼리 준 피해에는 밀지 않는다');
 w.run(2);w.c.player.skillAnim=.3;cut(w);ok(w.shoves[1]?.[3]===2,'기술은 처음부터 가장 세게');}
for(const[o,m]of[[{b3:false},'3D 보스가 없어도'],[{old:true},'미는 길이 없는 옛 모델이어도'],[{boom:true},'미는 길이 고장 나도']]){const w=world(o);cut(w);const k=peak(w)[0];ok(w.S().lastError===null&&k>.03,m+' 나머지는 그대로 돈다');}

// ── 화면 ── 친 쪽으로 밀렸다가 곧 돌아온다
{const w=world();cut(w);const a=peak(w);ok(a[0]>=.05&&a[0]<=.2,'보통 한 칼에 화면이 눈에 띄게 밀린다('+a[0].toFixed(3)+'칸)');ok(a[1]*D[0]+a[2]*D[1]>.9,'밀리는 쪽은 칼이 간 쪽');ok(Math.hypot(...w.off())<.012,'.3초 안에 제자리('+Math.hypot(...w.off()).toFixed(4)+')');
 w.run(2);for(let k=0;k<4;k++){cut(w);w.run(.4);}cut(w);const b=peak(w);ok(b[0]>a[0]*1.6&&b[0]<=.4,'다섯째는 훨씬 크게('+b[0].toFixed(3)+')');}
{const w=world();let m=0;for(let k=0;k<40;k++){cut(w);w.run(.1,()=>{m=Math.max(m,Math.hypot(...w.off()));});}ok(m<=.5,'빠르게 몰아쳐도 화면이 멀리 가지 않는다('+m.toFixed(2)+')');w.run(1);ok(Math.hypot(...w.off())<1e-3,'멈추면 정확히 제자리');}
{const w=world({calm:true});cut(w);ok(peak(w)[0]<1e-6,'움직임 줄이기면 화면을 밀지 않는다');const v=world({shake:false});cut(v);ok(peak(v)[0]<1e-6,'화면 흔들림을 끄면 밀지 않는다');}
{const w=world();w.c.__STORYWORLD_FEEL_R1421__={shake:()=>.5};cut(w);const a=peak(w)[0],v=world();cut(v);ok(near(a,peak(v)[0]*.5,.012),'화면 반동 세기 설정을 따른다');}

// ── 영웅이 맞을 때 ── 화면은 맞은 쪽으로, 멈칫은 영웅 몸이 밀린 뒤에
{const w=world();const t0=w.c.time;w.call('hurt',40,{kind:'r1346-signature',source:w.boss});const b=w.S().bits;const p=[];let last=w.c.time;w.run(.3,()=>{p.push(w.c.time-last);last=w.c.time;});
 ok(p.slice(0,2).every(v=>v>.016)&&p.some(v=>v<.004),'맞고 두 장면 뒤에 짧게 멈칫한다');const lost=.3-(w.c.time-t0);ok(lost>=.05&&lost<=.12,'멈칫은 .05~.12초('+lost.toFixed(3)+')');ok(b>0,'맞은 자리에서 조각이 튄다');}
{const w=world();w.call('hurt',40,{kind:'r1346-signature',source:w.boss});const a=peak(w);ok(a[0]>.12&&a[1]*-D[0]+a[2]*-D[1]>.8,'화면이 보스에게서 멀어지는 쪽으로 밀린다('+a[0].toFixed(2)+')');}
{const slow=(src,v=40,o={},f)=>{const w=world(o);f?.(w);const t=w.c.time;w.call('hurt',v,typeof src==='function'?src(w):src);w.run(.3);return .3-(w.c.time-t);};
 ok(slow(w=>w.boss)>.04&&slow({ownerId:'b1',kind:'x'})>.04&&slow({owner:'b1',type:'story-pattern'})>.04,'평타·기술·무늬 어느 길로 맞아도');
 ok(near(slow({owner:'b1',r330:{},kind:'poison'}),0,1e-6)&&near(slow({owner:'other'}),0,1e-6)&&near(slow(null),0,1e-6),'독 웅덩이·다른 적·주인 없는 피해에는 멈칫하지 않는다');
 ok(near(slow(w=>w.boss,5),0,1e-6),'아주 작은 피해에도 멈칫하지 않는다');ok(near(slow(w=>w.boss,40,{},w=>{w.c.guard='parried';}),0,1e-6),'막은 것은 맞은 것이 아니다');ok(near(slow(w=>w.boss,40,{calm:true}),0,1e-6),'움직임 줄이기면 멈칫하지 않는다');}
{const w=world();const t=w.c.time;for(let k=0;k<20;k++){w.call('hurt',20,w.boss);w.run(.05);}const lost=1-(w.c.time-t);ok(lost<.3,'잇달아 맞아도 게임이 굳지 않는다(1초에 '+lost.toFixed(2)+'초)');ok(w.call('hurt',7,w.boss)==='hit','맞은 결과를 그대로 돌려준다');}

// ── 보스가 내려치는 순간 ── 피해도 바닥이 답한다
{const near1=(o,f,s=.5)=>{const w=world(o);const b=w.S().stats.slams;f(w);const k=peak(w,s);return[w.S().stats.slams-b,k[0],w];};
 let r=near1({},w=>w.c.hazards.push({owner:'b1',type:'story-pattern',x:18,y:15,age:0,warning:.2,life:1}));ok(r[0]===1&&r[1]>.03&&r[1]<.2,'예고가 끝나는 순간 한 번 울린다('+r[1].toFixed(3)+')');
 r=near1({},w=>{for(let i=0;i<6;i++)w.c.hazards.push({owner:'b1',type:'story-pattern',x:18+i*.4,y:15,age:0,warning:.2+i*.02,life:1});});ok(r[0]===1,'한꺼번에 여럿이어도 한 번');
 r=near1({},w=>w.c.hazards.push({owner:'b1',type:'x',r330:{},x:18,y:15,age:0,warning:.2,life:1},{owner:'zz',type:'story-pattern',x:18,y:15,age:0,warning:.2,life:1}));ok(r[0]===0,'재해와 다른 적의 것은 세지 않는다');
 r=near1({},w=>w.c.hazards.push({owner:'b1',type:'story-pattern',x:18,y:15,age:.5,warning:.2,life:1}));ok(r[0]===0,'이미 떨어진 것은 다시 세지 않는다');
 r=near1({},w=>{w.boss.attack={elapsed:0,committed:false};w.run(.1);w.boss.attack.committed=true;});ok(r[0]===1,'평타가 닿는 순간에도 울린다');}

// ── 무릎 꿇은 몸을 가리지 않는다 ── 끊긴 뿌리의 보스 쪽 토막은 곧 치운다
{const w=world();w.c.gim={spots:[{x:18,y:16,hits:0}]};w.emit({type:'start',spots:[{x:18,y:16}]});w.run(1.5);const R=()=>(w.S().stubs||[]);w.c.gim=null;w.emit({type:'solve'});w.run(.15);ok(R().length===1&&R()[0]>.2,'벤 순간에는 끊긴 토막이 튕긴다');w.run(.65);ok(R().every(g=>g<=.05),'.8초 안에 보스 앞에서 사라진다('+R().map(g=>g.toFixed(2)).join()+')');}
/* 뿌리를 벤 보람: 문턱(30.5%)에 바로 닿아도 무릎 꿇은 장면을 큰 기술이 곧장 끊지 않는다 */
{const w=world();w.boss.hp=640;w.run(3.5);w.c.gim={spots:[{x:18,y:16,hits:0}]};w.emit({type:'start',spots:[{x:18,y:16}]});w.run(1);w.c.gim=null;w.emit({type:'solve'});w.run(.3);cut(w,340);cut(w,100);let at=0,t=.3;w.run(6,()=>{t+=1/60;if(!at&&w.S().mode==='ult')at=t;});
 ok(Math.abs(w.boss.hp-305)<1e-6,'그동안에도 문턱은 지킨다('+w.boss.hp+')');ok(at>=1.8&&at<=2.6,'무릎 꿇은 뒤 1.8초는 온전히 보이고 그다음 큰 기술('+at.toFixed(2)+'초)');}
{const w=world({zone:'dist01'});cut(w);w.call('hurt',40,w.boss);ok(peak(w)[0]<1e-6&&w.shoves.length===0,'다른 방은 그대로');}
{const w=world();w.F.set(false);const t=w.c.time;cut(w);w.call('hurt',40,w.boss);ok(peak(w)[0]<1e-6&&w.shoves.length===0&&near(w.c.time-t,.3,1e-6),'무대를 끄면 모두 쉰다');}
/* 쓰러진 보스의 독안개: 처치 장면을 덮지 않게 .8초 안에 걷히고 더는 아프지 않다. 살아 있으면 예전 그대로 */
{const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'../..');
 const t0=fs.readFileSync(path.join(root,'qa/r1468/r1468-cpu-check.cjs'),'utf8'),from=t0.indexOf('function boot('),to=t0.indexOf('// ① 종류'),src=fs.readFileSync(path.join(root,'client-source/disaster-r330.js'),'utf8');
 const {boot,BOSS}=new Function('src',t0.slice(from,to)+';return {boot,BOSS};')(src);
 const play=(dieAt)=>{const b=boot(),e=BOSS('b','시험 보스');b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,'poison');let last=0,hurt=0,hz=null;for(let t=10;t<=22;t+=.05){b.player.x=5;b.player.y=5;b.g.setT(t);const was=(b.env.__hurts||[]).length;if(dieAt&&t>=dieAt)e.hp=0;b.g.tick();for(const h of b.hazards)if(h.r330)h.age=(h.age||0)+.05;hz=hz||b.hazards.find(h=>/poison/.test(h.type||''));b.draws.length=0;b.g.drawFx();if(b.draws.some(d=>d.sc==='fog'))last=t-10;if((b.env.__hurts||[]).length>was)hurt=t-10;}return {last,hurt,hz,err:b.D.inspect().stats.errors};};
 const alive=play(0),dead=play(13),edge=play(10.4);
 ok(alive.last>6&&alive.hz&&alive.hz.life>=6.4,'살아 있는 보스의 독안개는 예전처럼 6.5초('+alive.last.toFixed(2)+')');
 ok(dead.last>=3.1&&dead.last<=3.9,'보스가 쓰러지면 독안개가 .8초 안에 걷힌다('+dead.last.toFixed(2)+')');
 ok(dead.hz&&dead.hz.life<=3.1,'걷히는 안개는 더 아프지 않다('+(dead.hz&&dead.hz.life.toFixed(2))+')');
 ok(edge.last<=1.3,'예고 중에 쓰러져도 남지 않는다('+edge.last.toFixed(2)+')');ok(alive.err+dead.err+edge.err===0,'재해 오류 없음');
 /* 재해 이름(화면 16% 높이의 큰 글자)이 떠 있는 동안 기술 이름은 그 아래로 */
 const G0=fs.readFileSync(path.join(root,'client-source/boss-gimmick-r1640.js'),'utf8'),a=G0.indexOf("const PANELS="),z=G0.indexOf('function place(row,e)');
 const under=(op)=>{let now=5000;const el=(l,t,r,b,st)=>({style:st||{},getBoundingClientRect:()=>({left:l,top:t,right:r,bottom:b,width:r-l,height:b-t})}),els={stage:el(0,0,1280,720),r1468Banner:op===null?null:el(0,115,1280,160,{opacity:op})};
  const f=new Function('document','performance','W','H','TILE','zoom','project','MUST','G','clamp',G0.slice(a,z)+';return under;')({getElementById:i=>els[i]||null},{now:()=>now},1280,720,32,1,()=>({x:0,y:0}),()=>({sign:()=>null}),(fn,d)=>{try{return fn();}catch(_){return d;}},(v,a,b)=>Math.min(b,Math.max(a,v)));return y=>f(640,y,200,1);};
 ok(under('1')(140)>=160+13,'재해 이름과 겹치면 기술 이름을 그 아래로('+under('1')(140)+')');ok(under('0.4')(150)>=173,'옅어지는 동안에도 비킨다');ok(under('0')(140)===140&&under(null)(140)===140,'재해 이름이 없으면 제자리');ok(under('1')(400)===400,'멀리 있는 글자는 그대로');
 ok(/banEl\.id='r1468Banner'/.test(src),'재해 이름 요소에 이름표');}
console.log(`R2464 ${n-bad}/${n}`);process.exit(bad?1:0);
