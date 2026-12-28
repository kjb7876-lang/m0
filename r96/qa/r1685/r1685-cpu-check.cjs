// R1685 이야기의 싸움은 일기토다 — 화면 없이 도는 검사(가짜 엔진). 진짜 엔진은 r1685-play-check.cjs.
const fs=require('fs'),path=require('path'),{world,R,C,read}=require('../r1672/fake-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push({n,p:!!p});console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,500)));};
const SRC=C('duel-r1685.js');ok('파일이 있다',fs.existsSync(SRC));if(!fs.existsSync(SRC)){console.log('R1685 CPU 0/1');process.exit(1);}
/* 진짜 엔진의 차례(준비 → 적중 → 거둠 → .55초)를 흉내 낸 적 움직임과 그리기 */
const ENGINE=`var ctx={commands:[]},project=(x,y)=>({x:(x-y)*64,y:(x+y)*32}),uid=0;window.__out='hit';window.__peak=0;
 var hurt=function(d,src){return window.__out;};
 var drawEnemy=function(e){const q=project(e.x,e.y),b=(kind,sourcePath,w,h,o={})=>ctx.commands.push({kind,sourcePath,owner:{kind:'enemy'},points:[[q.x-w,q.y-h],[q.x+w,q.y-h],[q.x+w,q.y],[q.x-w,q.y]],...o});b('image','assets/monsters/a.webp',40,150);b('image','assets/r163/fx-slash.webp',90,160);b('image','assets/monsters/badge.webp',8,9);b('fill','',30,4);ctx.commands.push({kind:'text',text:e.name,owner:{kind:'enemy'},point:[q.x,q.y]});};
 tickEnemies=function(dt){let n=0;for(const e of room.enemies){e.moving=false;if(!(e.hp>0)||e.spawnState!=='active')continue;e.cd-=dt;const f=e.combatProfile.attackShape;
  if(e.attack){e.attack.elapsed+=dt;if(!e.attack.committed&&e.attack.elapsed>=.5){e.attack.committed=true;hurt(10,e);}if(e.attack.elapsed>=1.2){e.attack=null;e.cd=.55;}if(e.attack&&!e.boss)n++;continue;}
  const d=distance(e,player);if(d>7)continue;if(e.cd<=0&&d<=f.range+.15&&window.__STORYWORLD_HOSPITAL_MOTION_R53__.canPrepare(e,'melee')){e.attack={elapsed:0,committed:false,id:++uid,shape154:{...f,windup:.5,active:.1,recovery:.6}};if(!e.boss)n++;window.__calls.starts.push([time,e.id]);continue;}if(d>.9)moveAI3(e,{x:player.x,y:player.y},dt);}window.__peak=Math.max(window.__peak,n);};`;
const open=(o={})=>{const w=world({zone:'dist00',squads:[],hx:50,hy:30,...o,extra:o.extra||Array.from({length:o.n??6},(_,i)=>({id:'m'+i,name:o.name||'피냄새 추적자',x:50+Math.cos(i)*3,y:30+Math.sin(i)*3,__seen:true,weapon:'claw',...(o.each||{})})),before:ENGINE+(o.before||''),scripts:['press-pattern-r1672.js','duel-r1685.js']});w.D=w.w.window.__STORYWORLD_DUEL_R1685__;w.st=()=>w.all().map(e=>w.D.state(e));w.diff=v=>w.run(`room.difficultyR63='${v}'`);return w;};
const peak=w=>w.run('window.__peak'),cnt=(l,k)=>l.filter(v=>v===k).length;

{const w=open(),{styleOf,leadsOf,STYLES}=w.D.pure;
 ok('버릇은 이름을 따르고 번호·증원 표시에 흔들리지 않는다',styleOf({name:'녹슨 감시자',weapon:'blade'})===styleOf({name:'녹슨 감시자 증원 3',weapon:'blade'}));
 ok('짐승은 짧게 끊어 치고, 무거운 무기는 크게 든다',styleOf({name:'피냄새 추적견',weapon:'heavy'})==='jab'&&styleOf({name:'돌문지기',weapon:'heavy'})==='heavy');
 ok('이름이 없어도 버릇이 있다',!!STYLES[styleOf({})]&&!!STYLES[styleOf(null)]);
 const data=read(path.join(R,'runtime-text','index.html')),names=['침식 근위','뿌리 추적자','쓰러진 수호병','보라검 추격천사','기억 운반거미','녹슨 감시자','유리 망령','태엽 수집자','시간수문장','붉은 가면'];ok('버릇 다섯이 실제로 갈린다',new Set(names.flatMap(n=>['claw','blade','heavy','caster'].map(weapon=>styleOf({name:n,weapon})))).size===5,data.length>0);
 ok('나서는 수: 쉬움 하나, 보통 둘, 어려움·악몽 셋, 집결은 하나 더, 셋을 넘지 않는다',leadsOf('easy')===1&&leadsOf('normal')===2&&leadsOf(undefined)===2&&leadsOf('hard')===3&&leadsOf('nightmare')===3&&leadsOf('normal',true)===3&&leadsOf('hard',true)===3&&leadsOf('easy',true)===2);}

for(const [d,m] of [['easy',1],['normal',2],['hard',3]]){const w=open();w.diff(d);w.go(12);ok(`${d}: 여섯이 둘러싸도 한꺼번에 치는 적은 ${m} 까지다`,peak(w)===m&&w.D.inspect().stats.errors===0,[peak(w),w.D.inspect()]);
 if(d==='normal'){const who=new Set(w.calls().starts.map(s=>s[1]));ok('12초 안에 넷 넘게 차례를 받는다',who.size>=4,[...who]);/* 막 차례를 마친 적은 물러서는 중이다 → 1초 넘게 기다린 적을 3초 동안 0.25초마다 잰다 */const l=[],since=new Map();for(let k=0;k<12;k++){for(const e of w.all()){if(w.D.state(e)!=='wait'){since.delete(e.id);continue;}since.set(e.id,(since.get(e.id)||0)+1);if(since.get(e.id)>4)l.push(+Math.hypot(e.x-50,e.y-30).toFixed(2));}w.go(.25);}ok('기다리는 적은 1.5~5칸에 둘러선다',l.length>=20&&l.every(v=>v>1.5&&v<5),l);}}
{const w=open({n:1});w.go(3);ok('혼자인 적은 늘 나선다',w.st().filter(Boolean).length>=1&&cnt(w.st(),'wait')===0&&w.calls().starts.length>=1,w.st());}
{const w=open({n:2});w.go(3);ok('둘이면 둘 다 나선다(기다리는 적 없음)',cnt(w.st(),'wait')===0,w.st());}

/* 맡지 않는 곳 */
for(const [n,o] of [['사몽 층',{layer:'DREAM'}],['협동',{coop:'host'}],['꺼 둠',{store:{'storyworld.r1685.duel':'{"on":false}'}}]]){const w=open(o);w.go(6);ok(`${n}: 쉰다(예전처럼 셋 넘게 친다)`,peak(w)>3&&w.st().every(v=>v===null),[peak(w),w.st()]);}
{const w=open({before:";{const r=window.__room;}"});w.run('room.samongR103={}');w.go(6);ok('사몽 방: 쉰다',w.D.inspect().active===false&&peak(w)>3,peak(w));}
{const w=open({extra:[{id:'b',name:'보스',boss:true,x:52,y:30,__seen:true},{id:'mb',name:'중간',midboss:true,x:48,y:30,__seen:true},{id:'r',name:'사수',ai:'ranged',x:50,y:33,__seen:true},{id:'p',name:'쏘는 때',r1231:{phase:'ranged'},x:50,y:27,__seen:true},...Array.from({length:4},(_,i)=>({id:'m'+i,name:'잡몹',x:52+i*.4,y:32,__seen:true}))]});w.go(4);const s=Object.fromEntries(w.all().map(e=>[e.id,w.D.state(e)]));ok('보스·중간보스·사수·쏘는 때의 적은 맡지 않는다',s.r===null&&s.p===null&&!['lead','wait'].includes(s.b)&&!['lead','wait'].includes(s.mb),s);
 w.run('room.engaged=true');w.go(1);ok('보스와 싸우는 동안은 쉰다',w.D.inspect().active===false);}
{const w=open();ok('이상한 값에도 null 을 돌려준다',[null,undefined,1,'x',{},{hp:5}].every(v=>w.D.state(v)===null));}

/* 영웅이 고른 상대 */
{const w=open();w.go(4);const e=w.all().find(e=>w.D.state(e)==='wait');e.hp-=5;w.go(1/30);w.go(1/30);ok('때린 적은 두 장면 안에 나선다',w.D.state(e)==='lead',w.st());w.run('window.__peak=0');w.go(4);ok('그래도 셋을 넘지 않는다',peak(w)<=3,peak(w));}
{const w=open();w.go(4);for(const e of w.all())e.hp-=5;w.go(1/30);ok('한꺼번에 맞아도 셋을 넘지 않는다',cnt(w.st(),'lead')<=3,w.st());}

/* 눈길의 박자(dist00·ep1b06…): R1672 는 '보이는 적은 머뭇거리고 등 뒤의 적이 다가온다'. 차례가 그것을 거슬러 보이는 적을 내보내던 것(12-25 실제 엔진, ep1b06) */
{const view=(w,dir)=>w.run(`player.direction='${dir}'`),side=(w,e)=>{const f=w.run("(()=>{const d=player.direction;return d==='right'?[.7071,-.7071]:d==='left'?[-.7071,.7071]:d==='front'?[.7071,.7071]:[-.7071,-.7071];})()"),dx=e.x-50,dy=e.y-30,d=Math.hypot(dx,dy)||1;return(f[0]*dx+f[1]*dy)/d;};
 for(const dir of ['right','left']){const w=open({n:6});view(w,dir);w.go(1.5);let seen=0,all=0;w.go(6,1/30,()=>{view(w,dir);for(const e of w.all())if(w.D.state(e)==='lead'&&!e.attack){all++;if(side(w,e)>.6)seen++;}});ok(`눈길 지역(${dir}): 나선 적의 셋 가운데 둘은 등 뒤의 적이다(예전에는 하나)`,all>60&&seen<all/3,[seen,all]);}
 {const w=open({n:6});view(w,'right');w.go(3);view(w,'left');w.go(.6,1/30,()=>view(w,'left'));const L=w.all().filter(e=>w.D.state(e)==='lead');ok('눈길 지역: 돌아서면 반 초 안에 새 등 뒤의 적이 나선다',L.some(e=>side(w,e)<=.6)&&L.every(e=>e.attack||side(w,e)<=.6),L.map(e=>side(w,e).toFixed(2)));}
 {const w=open({n:6});view(w,'right');w.go(2);const e=w.all().filter(e=>side(w,e)>.6&&w.D.state(e)==='wait')[0];ok('  (준비) 보이는 기다리는 적이 있다',!!e);if(e){e.hp-=5;w.go(1/30);w.go(1/30);ok('눈길 지역: 때린 적은 보고 있어도 나선다(상대는 영웅이 고른다)',w.D.state(e)==='lead',w.D.state(e));}}
 {const w=open({extra:Array.from({length:5},(_,i)=>({id:'m'+i,name:'피냄새 추적자',x:52.4+i*.3,y:27.6-i*.3,__seen:true,weapon:'claw'}))});view(w,'right');let on=0;w.go(4,1/30,()=>{view(w,'right');on+=w.all().some(e=>w.D.state(e)==='lead')?1:0;});ok('눈길 지역: 모두 보이는 쪽에 있으면 그래도 하나는 나선다(싸움이 멎지 않게)',on>60,on);}
 {const far=(zone)=>{const w=open({zone,extra:[[5,-5],[-5,5]].map(([a,b],i)=>({id:'g'+i,name:'쏘는 적',ai:'hybrid',x:50+a*.8,y:30+b*.8,__seen:true}))});view(w,'right');w.go(.2);view(w,'right');const P=w.w.window.__STORYWORLD_PRESS_R1672__;return w.all().map(e=>P.closing(e));};ok('눈길 지역: 쏘는 적도 등 뒤에서는 서 있지 않고 다가온다, 보이는 쪽은 제자리',JSON.stringify(far('dist00'))==='[false,true]'&&JSON.stringify(far('dist03'))==='[false,false]',[far('dist00'),far('dist03')]);}
 {const run=dir=>{const w=open({extra:Array.from({length:5},(_,i)=>({id:'m'+i,name:'피냄새 추적자',x:54+(i%2)*.4,y:26-(i>>1)*.5,speed:1.6,__seen:true,weapon:'claw'}))});view(w,dir);w.go(.3,1/30,()=>view(w,dir));const L=w.all().filter(e=>w.D.state(e)==='wait'),at=L.map(e=>Math.hypot(e.x-50,e.y-30));w.go(.8,1/30,()=>view(w,dir));return L.reduce((n,e,i)=>n+at[i]-Math.hypot(e.x-50,e.y-30),0)/Math.max(1,L.length);},seen=run('right'),back=run('left');ok('눈길 지역: 둘러서러 오는 적도 보는 앞에서는 절반이 안 되는 걸음이다',back>.4&&seen>0&&seen<back*.5,[seen,back]);}
 {const out=zone=>{const l=[];for(let k=0;k<4;k++){const w=open({n:7,zone});view(w,'left');w.go(3+k*.3,1/30,()=>view(w,'left'));const e=w.all().filter(e=>w.D.state(e)==='wait').sort((a,b)=>side(w,a)-side(w,b))[0],f=w.run('0')||Math.atan2(-1,1);e.x=50+Math.cos(f)*6.4;e.y=30+Math.sin(f)*6.4;w.go(1,1/30,()=>view(w,'left'));l.push(+(6.4-Math.hypot(e.x-50,e.y-30)).toFixed(2));}return l;},g=out('dist00');ok('눈길 지역: 등 뒤 멀리 밀쳐난 기다리는 적은 1초 안에 다시 걸어온다',g.every(v=>v>.25),g);}
 {const w=open({n:6,zone:'dist03'});view(w,'right');w.go(1.5);let seen=0,all=0;w.go(6,1/30,()=>{view(w,'right');for(const e of w.all())if(w.D.state(e)==='lead'){all++;if(side(w,e)>.6)seen++;}});ok('눈길이 아닌 지역은 예전 그대로 앞의 적도 나선다',all>60&&seen>0,[seen,all]);}}

/* 쏘는 적(hybrid)은 기다리는 동안 3칸 밖 거리 띠에 선다(r1740-noose 실제 엔진: 다 조인 올가미가 .9칸씩 움직였다) */
{const run=weapon=>{const w=open({zone:'dist03',extra:Array.from({length:6},(_,i)=>({id:'m'+i,name:'피냄새 추적자',ai:'hybrid',weapon,x:50+Math.cos(i)*3.7,y:30+Math.sin(i)*3.7,__seen:true}))});const P=new Map();let wide=0,low=9;w.go(6,1/30,()=>{for(const e of w.all()){if(w.D.state(e)!=='wait'){P.delete(e.id);continue;}const d=Math.hypot(e.x-50,e.y-30),q=P.get(e.id)||[d,d,d];q[0]=Math.min(q[0],d);q[1]=Math.max(q[1],d);P.set(e.id,q);if(q[2]>3){wide=Math.max(wide,q[1]-q[0]);low=Math.min(low,d);}}});return[+wide.toFixed(2),+low.toFixed(2)];},c=run('claw'),b=run('blade');ok('쏘는 적은 기다리는 동안 3칸 밖에서 제자리에 선다(반 칸 이하)',c[0]<=.5&&c[1]>=2.95,c);ok('칼 든 적은 예전처럼 드나든다',b[0]>.2||b[1]<3,b);}
/* R3312: 나선 적에게 맞은 영웅이 조금(한 대에 반 칸) 밀릴 때마다, 4.3칸 끝에 자리 잡고 쏘던 적이 그만큼 따라 걸었다(r1740-noose 실제 엔진 ③) */
{const run=(push,times)=>{const w=open({zone:'dist03',extra:Array.from({length:6},(_,i)=>({id:'m'+i,name:'피냄새 추적자',ai:'hybrid',weapon:'claw',x:50+Math.cos(i)*4.1,y:30+Math.sin(i)*4.1,__seen:true}))});w.go(2);const P=new Map(w.all().filter(e=>w.D.state(e)==='wait').map(e=>[e.id,[e.x,e.y,Math.hypot(e.x-50,e.y-30),0]]));
  for(let k=0;k<times;k++){w.run(`player.x+=${push}`);w.go(.6,1/30,()=>{for(const e of w.all()){const q=P.get(e.id);if(!q)continue;if(w.D.state(e)!=='wait'){P.delete(e.id);continue;}q[3]=Math.max(q[3],Math.hypot(e.x-q[0],e.y-q[1]));}});}
  const h=w.run('({x:player.x,y:player.y})');return[...P.entries()].map(([id,q])=>[+q[2].toFixed(2),+Math.hypot(q[0]-h.x,q[1]-h.y).toFixed(2),+q[3].toFixed(2)]).filter(q=>q[0]>3&&q[0]<=4.3);};
 const near=run(.5,2).filter(q=>q[1]>4.3&&q[1]<5.3),far=run(1.5,2).filter(q=>q[1]>5.8);ok('R3312 자리 잡은 쏘는 적은 영웅이 한 칸쯤 밀려나도 따라 걷지 않는다',near.length>=1&&near.every(q=>q[2]<=.1),near);ok('R3312 경계: 영웅이 멀리(5.8칸 밖) 가면 예전처럼 따라온다',far.length>=1&&far.every(q=>q[2]>.3),far);}
/* 빈틈 */
{const w=open({n:1});w.run("window.__out='invulnerable';player.invReason='블링크 회피'");let open_=0,att=0;w.go(6,1/30,()=>{const e=w.all()[0];if(w.D.state(e)==='open'){open_++;if(e.attack&&!e.attack.committed)att++;}});ok('흘려진 공격 뒤에는 무너지고 그동안 치지 못한다',open_>20&&att===0&&w.D.inspect().stats.opens>=1,[open_,att]);}
{const w=open({n:1});w.run("window.__out='invulnerable';player.invReason='피격 보호'");let o=0;w.go(6,1/30,()=>{if(w.D.state(w.all()[0])==='open')o++;});ok('막 맞은 뒤의 보호 시간에 닿은 공격은 빗나간 것이 아니다',o===0,o);}
{const w=open({n:1});let o=0;w.go(6,1/30,()=>{if(w.D.state(w.all()[0])==='open')o++;});ok('맞힌 공격 뒤에는 무너지지 않는다',o===0&&w.calls().starts.length>1,o);}
{const w=open({n:3});w.go(1);w.run("window.__STORYWORLD_ACTION_R2130__={opening:e=>e.id==='m1'?.5:0}");ok('영웅 쪽이 알려 준 빈틈도 따른다',w.D.state(w.all()[1])==='open'&&w.D.state(w.all()[0])!=='open');w.run("window.__STORYWORLD_ACTION_R2130__={opening:()=>{throw 1}}");ok('영웅 쪽이 고장 나도 이어진다',w.D.state(w.all()[1])!=='open');w.run("window.__STORYWORLD_ACTION_R2130__={opening:()=>NaN}");ok('영웅 쪽 값이 숫자가 아니면 0 으로 본다',w.D.open(w.all()[1])===0);}

/* 몸짓: 몸 그림만, 발밑은 그대로 */
const shot=(w,e)=>{w.w.__e=e;return w.run("ctx.commands=[];drawEnemy(__e);JSON.stringify(ctx.commands)");};
const still=(w,e)=>{const q=w.run('project(__e.x,__e.y)'),b=(W,H)=>[[q.x-W,q.y-H],[q.x+W,q.y-H],[q.x+W,q.y],[q.x-W,q.y]];return{b,q};};
{const pose={};for(const [name,weapon,st] of [['피냄새 추적견','claw','jab'],['돌문지기','heavy','heavy']]){const w=open({n:1,name,each:{weapon}});w.go(.4);const e=w.all()[0];w.go(6,1/30,()=>!(e.attack&&!e.attack.committed&&e.attack.elapsed>.35));const c=JSON.parse(shot(w,e)),{b}=still(w,e);pose[st]=JSON.stringify(c[0].points.map((p,i)=>[+(p[0]-b(40,150)[i][0]).toFixed(1),+(p[1]-b(40,150)[i][1]).toFixed(1)]));
  ok(`${st}: 준비 몸짓이 몸 그림을 기울인다`,JSON.stringify(c[0].points)!==JSON.stringify(b(40,150)));const mid=[(c[0].points[2][0]+c[0].points[3][0])/2,(c[0].points[2][1]+c[0].points[3][1])/2],q=still(w,e).q;ok(`${st}: 발밑은 몸 키의 8% 안에 머문다`,Math.hypot(mid[0]-q.x,mid[1]-q.y)<=12,mid);
  ok(`${st}: 이펙트·작은 표시·체력 줄·이름은 그대로다`,JSON.stringify(c[1].points)===JSON.stringify(b(90,160))&&JSON.stringify(c[2].points)===JSON.stringify(b(8,9))&&JSON.stringify(c[3].points)===JSON.stringify(b(30,4))&&c[4].point[0]===q.x);}
 ok('버릇마다 준비 몸짓이 다르다',pose.jab!==pose.heavy);
 const w=open(),{gesture,STYLES}=w.D.pure,e={attack:{elapsed:.4,shape154:{windup:.5,active:.1,recovery:.6}},combatProfile:{}},g=Object.keys(STYLES).map(style=>JSON.stringify(gesture(e,{style,seed:.5,open:0,feint:-9,role:'lead'},1)));ok('다섯 몸짓이 모두 다르다',new Set(g).size===5,g);
 ok('몸짓은 15도를 넘지 않는다',Object.keys(STYLES).every(style=>{for(let u=0;u<1.3;u+=.02)for(const op of [0,9]){const r=gesture({attack:{...e.attack,elapsed:u},combatProfile:{}},{style,seed:.3,open:op,openFrom:0,feint:-9,why:'parry',role:'lead'},8);if(!(Math.abs(r.rot)<=16.3*Math.PI/180)||!(r.sx>.9&&r.sx<1.1&&r.sy>.9&&r.sy<1.1))return false;}return true;}));}
{const w=open({n:1,reduced:true});w.go(1);const e=w.all()[0],c=JSON.parse(shot(w,e));ok('동작 줄이기: 몸짓을 그리지 않는다',JSON.stringify(c[0].points)===JSON.stringify(still(w,e).b(40,150)));const v=open({reduced:true});v.go(8);ok('동작 줄이기에서도 차례는 지킨다',peak(v)===2,peak(v));}

/* 수치·엔진 데이터는 그대로 */
{const w=open(),pick=e=>JSON.stringify([e.maxHp,e.damage,e.speed,e.ai,e.combatProfile]),a=w.all().map(pick),k=Object.keys(w.all()[0]).sort().join();w.go(10);ok('체력·피해·빠르기·공격 모양을 바꾸지 않는다',w.all().map(pick).join()===a.join());const n=Object.keys(w.all()[0]).filter(v=>/1685|duel/i.test(v));ok('적 객체에 이름을 달지 않는다',n.length===0,[n,k.length]);}
{const w=open();w.go(1);w.go(.5,0.0001);w.go(2,.25);w.run('player.hp=0');w.go(1);w.run('player.hp=100;room.enemies.length=0');w.go(1);w.run('room=null');let threw=false;try{w.run('window.__STORYWORLD_DUEL_R1685__.inspect()');}catch(_){threw=true;}ok('아주 짧은·긴 장면, 쓰러진 영웅, 빈 방에도 오류가 없다',!threw&&w.D.inspect().stats.errors===0,w.D.inspect());}
{const w=open();w.go(2);w.D.set({on:false});ok('끄면 곧바로 쉰다',w.st().every(v=>v===null)&&JSON.parse(w.store.get('storyworld.r1685.duel')).on===false);w.D.set({on:true});w.go(1);ok('다시 켜면 이어진다',cnt(w.st(),'lead')>=1);}

/* 기다리는 적은 한 단 어둡다 */
{const lum=f=>+(/brightness\(([\d.]+)\)/.exec(f||'')?.[1]||1);
 const w=open(),shot=()=>w.run(`(()=>{const o=[];for(const e of room.enemies){ctx.commands=[];drawEnemy(e);o.push([window.__STORYWORLD_DUEL_R1685__.state(e),ctx.commands.map(c=>[c.sourcePath||c.kind,c.style?.filter||''])]);}return o;})()`);
 const go=n=>{let L;for(let i=0;i<n;i++){w.go(1/30);L=shot();}return L;};go(60);let L=[],W=[],K=[];for(let i=0;i<90;i++){const l=go(1);for(const [s,c] of l){if(s==='wait')W.push(lum(c[0][1]));if(s==='lead')K.push(lum(c[0][1]));L.push(c);}}
 const avg=l=>l.reduce((a,b)=>a+b,0)/Math.max(1,l.length);
 ok('기다리는 적의 몸은 어둡고 나선 적은 제 밝기다',W.length>50&&K.length>20&&avg(W)<.85&&avg(K)>.96,[W.length,avg(W),K.length,avg(K)]);
 /* 화면 심사(12-24): .75 는 어두운 방에서 맞상대와 구별되지 않았다 → .64~.68 */ok('기다리는 적의 밝기는 .64~.68 이다(구별되되 몸이 사라지지 않게)',Math.min(...W)>=.64&&Math.min(...W)<=.68,Math.min(...W));
 ok('이펙트·배지·이름표·체력 줄은 어두워지지 않는다',L.every(c=>c.slice(1).every(v=>!v[1])),L[0]);
 ok('동작 줄이기에서도 어둡기는 남는다(움직임이 아니라 읽힘이다)',/if\(f\)for[\s\S]*if\(calm\(\)\)return/.test(read(SRC)));
 w.D.set({on:false});w.go(.1);ok('끄면 밝기를 건드리지 않는다',shot().every(([,c])=>c.every(v=>!v[1])));
 const v=open({before:"{const b=drawEnemy;drawEnemy=function(e){b(e);const c=ctx.commands.find(c=>c.sourcePath==='assets/monsters/a.webp');if(c)c.style={filter:'contrast(1.2)',globalAlpha:.9};};}"});for(let i=0;i<60;i++){v.go(1/30);v.run('for(const e of room.enemies){ctx.commands=[];drawEnemy(e);}');}
 const f=v.run("(()=>{const e=room.enemies.find(e=>window.__STORYWORLD_DUEL_R1685__.state(e)==='wait');ctx.commands=[];drawEnemy(e);return ctx.commands[0].style;})()");ok('원래 있던 필터와 투명도를 지키고 뒤에 덧댄다',/^contrast\(1\.2\) brightness/.test(f.filter)&&f.globalAlpha===.9,f);}

/* 연결 */
{const H=read(path.join(R,'runtime-text','index.html')),at=f=>H.indexOf(`<script src="./${f}"></script>`);ok('게임에 실리고 R1672 뒤에 선다',at('duel-r1685.js')>at('press-pattern-r1672.js')&&at('press-pattern-r1672.js')>0);
 ok('공개판 확인 목록과 자동 검사에 있다',read(path.join(R,'..','scripts','verify-r96-public.py')).includes("'duel-r1685.js'")&&/r1685-cpu-check\.cjs/.test(read(path.join(R,'..','.github','workflows','pages.yml')))&&/r1685-play-check\.cjs/.test(read(path.join(R,'..','.github','workflows','pages.yml'))));}
/* 12-24 화면 심사 뒤 고침: 큰 그림이 영웅을 덮지 않게 */
const WIDE=";{const base=drawEnemy;drawEnemy=function(e){const n=ctx.commands.length;base(e);const q=project(e.x,e.y),W=window.__half||40,m=ctx.commands[n];m.points=[[q.x-W,q.y-150],[q.x+W,q.y-150],[q.x+W,q.y],[q.x-W,q.y]];m.style={globalAlpha:.9};};}";
{const w=open({n:1,each:{x:50.35,y:30.35},before:WIDE}),glass=(half,dx,dy)=>w.run(`(()=>{window.__half=${half};const e=room.enemies[0];let a=1;for(let i=0;i<24;i++){time+=1/30;e.x=player.x+${dx};e.y=player.y+${dy};ctx.commands=[];drawEnemy(e);a=ctx.commands[0].style.globalAlpha;}return a;})()`);w.go(.4);
 const f=glass(40,.35,.35),wide=glass(170,1.3,-.6),clear=glass(40,1.6,-1.2),back=glass(170,-.4,-.4);
 ok('영웅 앞에서 덮는 몸은 비친다(진하기 .4)',Math.abs(f-.4)<.02,f);ok('옆에 섰어도 그려진 그림이 넓어 덮으면 비친다',wide<.75,wide);ok('덮지 않으면 원래 진하기 그대로다',clear===.9,clear);ok('영웅 뒤에 선 몸은 비치지 않는다',back===.9,back);}
{const w=open({n:9,name:'돌문지기'});w.diff('easy');w.go(8);let worst=0;for(let k=0;k<12;k++){w.go(.25);worst=Math.max(worst,w.all().filter(e=>w.D.state(e)==='wait'&&Math.hypot(e.x-50,e.y-30)<3.6).length);}
 ok('아홉이 몰려도 가까운 고리에 기다리는 적은 여섯을 넘지 않는다(넷 + 자리를 옮기는 둘)',worst<=6,worst);}
/* 12-25 재심사 권고: 흰 영웅이 바로 뒤 흰 날개에 묻힌다 → 영웅 바로 뒤에서 겹치는 나선 적만 조금 어둡게 */
{const w=open({n:1,each:{x:49.65,y:29.65},before:WIDE}),lum=(half,dx,dy,n=30)=>+(/brightness\(([\d.]+)\)/.exec(w.run(`(()=>{window.__half=${half};const e=room.enemies[0];let f='';for(let i=0;i<${n};i++){time+=1/30;e.x=player.x+${dx};e.y=player.y+${dy};ctx.commands=[];drawEnemy(e);f=ctx.commands[0].style.filter||'';}return f;})()`))?.[1]||1);w.go(.4);
 const back=lum(60,-.4,-.4),far=lum(60,-2.6,.4),front=lum(60,.5,.5),again=lum(60,-.4,-.4);ok('(준비) 혼자라 나선 적이다',w.st()[0]==='lead',w.st());
 ok('영웅 바로 뒤에서 겹치는 나선 적은 조금 어둡다(.78~.9), 기다리는 적보다는 밝다',back>=.78&&back<=.9&&again===back,[back,again]);ok('겹치지 않거나 앞에 선 나선 적은 제 밝기다',far===1&&front===1,[far,front]);}
/* R3310(사용자 2026-12-27 카드 "고친 뒤 배포"): 걸어오는 시간과 앞 공격이 돌아 드는 1.1초를 다 써 버려, 앞을 가린 자리에서 같은 큰 몸이 거푸 치던 것.
 * 치기 시작한 순간마다 play-check ⑩ 과 같은 몸 상자로 영웅을 가리는 넓이를 잰다 */
{const COV=`(e=>{if(e.x+e.y<=player.x+player.y)return 0;const h=Math.min(4,1.9*(+e.combatProfile?.spriteRect?.height||1)*(+e.defScale||1)),B=(o,w,h)=>{const x=o.x-o.y,y=(o.x+o.y)/2;return[x-w*.42,y-h*.92,x+w*.42,y];},a=B(e,h*.8,h),b=B(player,1,1.9),w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),v=Math.min(a[3],b[3])-Math.max(a[1],b[1]);return w>0&&v>0?w*v/(.84*1.9*.92):0;})`;
 const fight=(ang,dist,o={},sec=9)=>{const w=open({extra:[{id:'big',name:'돌문지기',weapon:'claw',defScale:1.5,x:50+Math.cos(ang)*dist,y:30+Math.sin(ang)*dist,speed:1.5,__seen:true,...(o.each||{})}],...(o.open||{})}),e=w.all()[0],hit=[];let id=null;const d0=[];w.go(sec,1/30,()=>{o.frame?.(w,e);if(e.attack&&e.attack.id!==id){id=e.attack.id;hit.push(+w.run(`${COV}(room.enemies[0])`).toFixed(2));d0.push(+Math.hypot(e.x-w.run('player.x'),e.y-w.run('player.y')).toFixed(2));}});return{hit,d0,e,w};};
 const C=Math.PI/4;/* 카메라 쪽 한가운데 */
 for(const [n,a,d,each] of [['코앞에서',C,1],['네 칸 밖에서',C,4],['느린 걸음으로 네 칸 밖에서',C,4,{speed:.9}],['비스듬히',C-.6,3],['비스듬히(반대쪽)',C+.6,3]]){const r=fight(a,d,{each},each?.speed?14:9);ok(`R3310 카메라 쪽 ${n} 온 큰 몸: 세 번 넘게 치고, 어느 공격도 영웅을 앞에서 가리지 않는다`,r.hit.length>=3&&r.hit.every(v=>v<=.15),r.hit);}
 {const r=fight(-3*C,3);ok('R3310 영웅 뒤에서 온 몸은 돌지 않고 곧장 친다',r.hit.length>=5&&r.hit.every(v=>v===0),r.hit);}
 {let n=0;const r=fight(C,1,{frame:(w,e)=>{if(!e.attack){e.x=50.7;e.y=30.7;}}});ok('R3310 밀려서 끝내 돌지 못해도 싸움이 멎지 않는다(1.1초 뒤에는 친다)',r.hit.length>=3,r.hit);}
 {const r=fight(C,1);ok('R3310 돌면서 파고들거나 멀어지지 않는다(닿을 거리 안)',r.d0.length>=3&&r.d0.every(d=>d>.5&&d<=1.6),r.d0);}
 {const w=open({n:6,each:{defScale:1.5}});w.go(12);const st=w.calls().starts,gap=st.slice(1).reduce((m,s,i)=>Math.max(m,s[0]-st[i][0]),0);ok('R3310 큰 몸 여섯: 싸움이 고치기 전(가장 긴 틈 3.57초)보다 비지 않고 둘까지만 친다',gap<=3.57&&peak(w)===2&&w.D.inspect().stats.errors===0,[gap,peak(w),w.D.inspect().lastError]);}}
const bad=checks.filter(c=>!c.p).length;console.log(`R1685 CPU ${checks.length-bad}/${checks.length}`);process.exit(bad?1:0);
