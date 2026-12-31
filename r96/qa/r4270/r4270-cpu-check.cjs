// R4270 CPU 검사 — 사용자 2026-12-31 "환도영웅이 갑자기 한바퀴돌고 뒷쪽보다가도 하고 몹들이 어디 낀것처럼 이미지가좌우번갈아가면서".
//  진짜 파일(enemy-face-r444, 3D 몹 파일들의 몸 방향 줄, face-3d-r1314, target-hold-r1295, hit-sync-r1552)을 가짜 세계에서 돌려 '짧은 왕복'과 '한 바퀴'를 센다.
//  장면 간격은 초당 30장과 느린 PC 처럼 들쭉날쭉한 간격(33·33·50·33·100ms) 둘. 그림·GPU·손맛 검증은 아니다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const {zig,flick,spin}=require('./turns.cjs');
const R=path.resolve(__dirname,'../..'),SRC=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),D=180/Math.PI,W=a=>Math.atan2(Math.sin(a),Math.cos(a));
let bad=0,n=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x)));};
const PATS={고른30장:[1/30],들쭉날쭉:[2/60,2/60,3/60,2/60,6/60]};
// ── 몹: 3D 파일마다 '갈 방향 → 몸 방향' 줄을 그대로 잘라 돌린다 ──
const MOBS=fs.readdirSync(path.join(R,'client-source')).filter(f=>/^mob-3d-.*\.js$/.test(f)&&/let tx=NaN;if\(e&&!dead\)\{/.test(SRC(f)));
ok(MOBS.length>=12,'몸 방향을 정하는 3D 몹 파일을 모두 찾음',MOBS.length);
function mobWorld(file){const s=SRC(file),a=s.indexOf('let tx=NaN;if(e&&!dead){'),z=s.indexOf('*Math.min(1,dt*YAW_RATE);}',a),cut=s.slice(a,z+'*Math.min(1,dt*YAW_RATE);}'.length),ay=/function atkYaw\(e\)\{[\s\S]*?\n[\s\S]*?catch\(_\)\{return NaN;\}\}/.exec(s),rate=+/YAW_RATE=([\d.]+)/.exec(s)[1];
 const E={console,Math,JSON,Number,String,Object,WeakMap,Map,Set,Array,localStorage:{getItem:()=>null,setItem(){}},time:0,player:{x:0,y:0,hp:100},settings:{}};E.window=E;E.drawEnemy=()=>{};vm.createContext(E);vm.runInContext(SRC('enemy-face-r444.js'),E);
 vm.runInContext(`${ay?ay[0]:''};const YAW_RATE=${rate},CAM_YAW=Math.PI/4,FRONT={};function turnBody(i,e,pose,dead,dt){${cut}}window.turnBody=turnBody;`,E);return E;}
const mob=o=>({id:1,name:'몹',x:0,y:0,hp:10,maxHp:10,speed:2,spawnState:'active',state:'move',direction:'left',combatProfile:{aggro:7,attackShape:{range:1.35}},...o});
// at(t,e,E) 가 1/60초마다 몹과 영웅을 움직인다. 돌려주는 것: [시각, 몸 방향, 몹→영웅 각]
function ride(file,pat,sec,at,o){const E=mobWorld(file),e=mob(o),i={yaw:NaN,kind:'x'},S=[];let k=0;while(E.time<sec){const dt=pat[k++%pat.length];for(let j=Math.round(dt*60);j>0;j--){E.time+=1/60;const x=e.x,y=e.y;e.moveDX=e.moveDY=0;e.moving=false;at(E.time,e,E);if(e.x!==x||e.y!==y){e.moving=true;e.moveDX=e.x-x;e.moveDY=e.y-y;}}
  E.turnBody(i,e,e.attack?'attack':e.moving?'walk':'idle',false,dt);S.push([E.time,i.yaw,Math.atan2(E.player.x-e.x,E.player.y-e.y)]);}return S;}
const off=(S,from=.8)=>Math.max(...S.filter(q=>q[0]>from).map(q=>Math.abs(W(q[1]-q[2]))*D));
for(const f of MOBS)for(const [pn,pat] of Object.entries(PATS)){const T=`${f} ${pn}: `;
 // 맞을 때마다 밀렸다가 다시 다가온다(환도가 .45초마다 벰)
 {const S=ride(f,pat,5,(t,e)=>{const u=t%.45;if(u<.06){e.hitTimer=.1;e.x+=.07;}else{e.hitTimer=Math.max(0,(e.hitTimer||0)-1/60);e.x+=u<.22?.018:-(.07*4+.018*9)/14;}},{x:2.4,y:.3});const z=zig(S),k=flick(S);ok(z.n===0&&k.n===0&&off(S)<60,T+'밀리고 다가오기를 되풀이해도 영웅을 봄',{왕복:z.n,깜빡:k.n,벗어남:Math.round(off(S))});}
 // 영웅 곁에서 몹·벽 사이에 끼어 장면마다 이쪽저쪽으로 밀린다
 {const S=ride(f,pat,4,(t,e)=>{const s=Math.floor(t/.1)%2?1:-1;e.x+=.03*s;e.y-=.03*s;},{x:1.6,y:1.6});ok(zig(S).n===0&&flick(S).n===0,T+'끼어서 떨려도 몸이 안 흔들림',{왕복:zig(S).n,깜빡:flick(S).n});}
 // 걷다 멈칫하기를 되풀이(걷는 그림과 선 그림이 번갈아 나옴): 뒤로 물러나는 걸음
 {const S=ride(f,pat,4,(t,e)=>{if(t%.3<.15)e.x+=.02;},{x:1.5,y:0});ok(zig(S).n===0&&flick(S).n===0,T+'물러나다 멈추기를 되풀이해도 안 뒤집힘',{왕복:zig(S).n,깜빡:flick(S).n});}
 // 각이 -180도와 180도를 넘나들 때 먼 쪽으로 돌지 않는다
 {const S=ride(f,pat,3,(t,e,E)=>{E.player.x=Math.floor(t/.1)%2?.15:-.15;},{x:0,y:3});let sum=0;for(let q=1;q<S.length;q++)sum+=Math.abs(W(S[q][1]-S[q-1][1]))*D;ok(spin(S).n===0&&off(S)<20,T+'±180도 경계에서 돌지 않음',{돈각:Math.round(sum)});}
 // 진짜로 걸어가면 가는 쪽을 보고, 돌아서면 .7초 안에 따라 돈다
 {const S=ride(f,pat,4,(t,e)=>{e.x+=t<2?.04:-.04;},{x:30,y:30}),a=S.filter(q=>q[0]>1&&q[0]<2).map(q=>Math.abs(W(q[1]-Math.PI/2))*D),b=S.filter(q=>q[0]>2.7).map(q=>Math.abs(W(q[1]+Math.PI/2))*D);ok(Math.max(...a)<20&&Math.max(...b)<30,T+'멀리서는 가는 쪽을 봄',{앞:Math.round(Math.max(...a)),돌아선뒤:Math.round(Math.max(...b))});}
 // 영웅 곁을 다가오다 옆으로 돌다 하는 늑대(last304): 몸이 옆으로 홱 갔다가 돌아오지 않는다
 for(const side of [1,-1]){const S=ride(f,pat,5,(t,e)=>{const u=t%1.1,tx=-e.x,ty=-e.y,d=Math.hypot(tx,ty)||1,c=u<.35?Math.cos(1.45):1,q=u<.35?Math.sin(1.45)*side:0,v=u<.35?.04:.012;e.x+=(tx*c-ty*q)/d*v;e.y+=(ty*c+tx*q)/d*v;},{x:4.6,y:3.4});ok(zig(S,45).n===0&&off(S)<50,T+'옆으로 돌다 다가오기를 되풀이해도 도리도리 없음 '+side,{왕복:zig(S,45).n,벗어남:Math.round(off(S))});}
 // 격자 길 계단
 {const S=ride(f,pat,4,(t,e)=>{if(Math.floor(t/.3)%2)e.x+=.04;else e.y+=.04;},{x:30,y:30});ok(zig(S).n===0,T+'계단 길에서 도리도리 없음',{왕복:zig(S).n});}
 // 공격은 늦지 않게: 밀린 직후에도 판정 각을 .3초 안에 따른다
 if(/function atkYaw/.test(SRC(f))){const S=ride(f,pat,2,(t,e)=>{if(t>1){e.attack={angle:0,elapsed:t-1};e.state='attack';}else if(t>.9)e.x+=.05;},{x:2,y:0});const q=S.filter(q=>q[0]>1.35).map(q=>Math.abs(W(q[1]-Math.PI/2))*D);ok(Math.max(...q)<30,T+'공격은 판정 각을 바로 따름',{벗어남:Math.round(Math.max(...q))});}}
{const b=SRC('boss3d-atelier-r1590.js'),k=b.slice(b.indexOf('function face(L,e,dead,t,dt){'));ok(/__STORYWORLD_ENEMY_FACE_R444__\?\.heading\?\.\(e/.test(k.slice(0,2600)),'새 3D 보스 몸 방향도 R444 heading 을 물음');}
// ── 영웅: R1314 ──
function heroWorld(){const g={name:'r1305-hwando-3d-shared',visible:true,position:{x:10,y:0,z:10},rotation:{y:0},updateMatrixWorld(){}},scene={children:[g],onBeforeRender:null};let raf=null;
 const sb={console,performance:{now:()=>0},Math,Number,String,Object,WeakMap,JSON,localStorage:{getItem:()=>null,setItem(){}},requestAnimationFrame:f=>{raf=f;},time:0,target:null,room:{enemies:[]},HEROES:{hwando:{type:'blade',range:3.15}},clearLine:()=>true,player:{hero:'hwando',x:10,y:10,hp:9,moving:false,moveVX150:0,moveVY150:0,attackAnim:0,direction:'front'}};
 sb.window=sb;sb.__STORYWORLD_PHASE1__={controller:{state:{three:{scene,T:{}}}}};sb.__STORYWORLD_HWANDO3D_R1302__={on:()=>true};vm.createContext(sb);vm.runInContext(SRC('face-3d-r1314.js'),sb);raf();
 return {sb,g,P:sb.player,frame(dt){sb.time+=dt;g.position.x=sb.player.x;g.position.z=sb.player.y;g.rotation.y=.123;scene.onBeforeRender();return [sb.time,g.rotation.y];}};}
// 걷다가 멈춰 등 뒤의 적을 베고 다시 걷기를 되풀이. off = 적이 걷는 쪽의 정반대에서 비낀 각(±)
function hitRun(a0,off,pat,walk,stand){const w=heroWorld(),P=w.P,S=[];let k=0,was=false;while(w.sb.time<6){const dt=pat[k++%pat.length],u=w.sb.time%(walk+stand),go=u<walk;P.moving=go;P.moveVX150=go?Math.sin(a0)*6:0;P.moveVY150=go?Math.cos(a0)*6:0;const q=a0+Math.PI+off*(Math.floor(w.sb.time/(walk+stand))%2?1:-1);
  w.sb.room.enemies=[{id:'a',hp:5,x:P.x+Math.sin(q)*2,y:P.y+Math.cos(q)*2}];P.attackAnim=go?0:was?.24:Math.max(.05,P.attackAnim-dt);was=go;S.push([...w.frame(dt),go?a0:q,go,u]);}return S;}
for(const [pn,pat] of Object.entries(PATS)){let worst=0,where=null,late=0;for(let a=0;a<12;a++)for(const o of [.05,.2,.4])for(const [x,y] of [[.35,.5],[.25,.3],[.5,.9]]){const S=hitRun(a*Math.PI/6,o,pat,x,y),q=spin(S).n;if(q>worst){worst=q;where=[a*30,o,x,y];}for(const f of S)if(f[0]>1&&(f[3]?f[4]>.3:f[4]-x>.3))late=Math.max(late,Math.abs(W(f[1]-f[2]))*D);}
 ok(worst===0,`영웅 ${pn}: 등 뒤 적을 베고 다시 걸어도 한 바퀴 돌지 않음(12방향×9)`,{최악:worst,where});ok(late<45,`영웅 ${pn}: 돌아선 지 .3초 뒤에는 볼 곳을 봄`,{벗어남:Math.round(late)});}
// 칼을 안 쓰고 달리는 방향만 잇달아 바꾸면 늘 가까운 쪽으로 돈다(멀리 돌면 달리는 다리가 비틀린다: r1583 달리기)
for(const [pn,pat] of Object.entries(PATS)){let far=0;for(const turn of [2.4,2.7,2.95,-2.7])for(const hold of [.25,.35,.5]){const w=heroWorld(),P=w.P;let k=0,prev=null;P.moving=true;while(w.sb.time<4){const a=Math.floor(w.sb.time/hold)*turn;P.moveVX150=Math.sin(a)*6;P.moveVY150=Math.cos(a)*6;const [,y]=w.frame(pat[k++%pat.length]);if(prev!==null){const d=W(a-prev),m=W(y-prev);if(Math.abs(d)>.1&&Math.abs(d)<3&&d*m<0)far++;}prev=y;}}
 ok(far===0,`영웅 ${pn}: 달리며 방향만 바꾸면 늘 가까운 쪽으로 돎`,{멀리돈장면:far});}
{const w=heroWorld(),P=w.P,S=[];P.moving=true;for(let i=0;i<180;i++){const a=i/30*3;P.moveVX150=Math.sin(a)*6;P.moveVY150=Math.cos(a)*6;S.push([...w.frame(1/30),a]);}ok(Math.max(...S.slice(20).map(q=>Math.abs(W(q[1]-q[2]))*D))<40,'영웅: 진짜로 둥글게 달리면 끝까지 따라 돈다(감긴 각 때문에 거꾸로 돌지 않음)',Math.round(Math.max(...S.slice(20).map(q=>Math.abs(W(q[1]-q[2]))*D))));}
// ── 표적 유지: 근접 영웅 ──
function holdWorld(hero){const sb={localStorage:{getItem:()=>null,setItem(){}},document:{readyState:'complete'},Math,JSON,Number,String,Set,Map,WeakMap,Object,Array,Error};sb.window=sb;vm.createContext(sb);
 vm.runInContext(`var time=0,target=null,room={id:'z',enemies:[{id:'L',x:-1.41,y:1.41,hp:10},{id:'R',x:1.49,y:-1.49,hp:10}]},player={hero:'${hero}',x:0,y:0,hp:10,attackCD:0,direction:'front',moving:false},HEROES={hwando:{type:'blade',range:3.15},slayer:{type:'heavy',range:3.3},lauren:{type:'spell',melee:true,range:3.15},hunter:{type:'burst',range:8}};function facing(x,y){return x-y>0?'right':'left'}function clearLine(){return true}var SHOTS=[];
  function basicAttack(){if(player.attackCD>0)return;const R=HEROES[player.hero].range,c=room.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-player.x,e.y-player.y)<=R),e=c.find(v=>v.id===target)||c.sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];if(!e)return;player.attackCD=.5;SHOTS.push(e.id)}
  function tick(dt){time+=dt;player.attackCD=Math.max(0,player.attackCD-dt)}function drawHero(){}`,sb);vm.runInContext(SRC('target-hold-r1295.js'),sb);return sb;}
const sway=sb=>{const [l,r]=sb.room.enemies,b=Math.floor(sb.time/.3)%2;l.x=-(l.y=(b?2.1:2)*Math.SQRT1_2);r.y=-(r.x=(b?2:2.1)*Math.SQRT1_2);};
for(const h of ['hwando','slayer','lauren']){const sb=holdWorld(h);for(let i=0;i<120;i++){sway(sb);sb.basicAttack();sb.tick(.05);}ok(sb.SHOTS.length>8&&new Set(sb.SHOTS).size===1,`${h}: 양옆 적의 거리가 엇갈려도 한 적을 이어 벰`,sb.SHOTS.join(''));
 sb.player.moving=true;sb.tick(.05);sb.player.moving=false;const L=sb.room.enemies,was=sb.SHOTS[0],o=L.find(e=>e.id!==was),q=L.find(e=>e.id===was);o.x=1;o.y=0;q.x=-2;q.y=0;sb.player.attackCD=0;sb.basicAttack();ok(sb.SHOTS.at(-1)===o.id,`${h}: 직접 움직이면 놓고 가까운 적을 고름`);}
{const sb=holdWorld('hwando'),L=sb.room.enemies;sb.basicAttack();sb.tick(.5);const q=L.find(e=>e.id===sb.SHOTS[0]),o=L.find(e=>e!==q);q.x=2.9;q.y=0;o.x=-.9;o.y=0;sb.basicAttack();ok(sb.SHOTS.at(-1)===o.id,'환도: 코앞에 붙은 적이 있으면 먼 적을 붙들지 않음');q.x=3.3;sb.tick(.5);o.x=-3;q.x=3.2;sb.basicAttack();ok(sb.SHOTS.at(-1)===o.id,'환도: 사거리를 벗어난 적은 놓음');sb.tick(.5);o.hp=0;q.x=2;sb.basicAttack();ok(sb.SHOTS.at(-1)===q.id,'환도: 쓰러진 적은 놓음');}
ok(/__STORYWORLD_TARGET_HOLD_R1295__/.test(SRC('hit-sync-r1552.js'))&&/__STORYWORLD_TARGET_HOLD_R1295__/.test(SRC('face-3d-r1314.js')),'자세를 시작하는 곳(R1552)과 몸을 돌리는 곳(R1314)이 같은 표적을 봄');
for(const f of [...MOBS,'enemy-face-r444.js','boss3d-atelier-r1590.js','face-3d-r1314.js','target-hold-r1295.js','hit-sync-r1552.js'])if(fs.readFileSync(path.join(R,'runtime-text',f),'utf8')!==SRC(f))ok(false,'실행 사본이 같음 '+f);
ok(/r4270-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'CI 에서 이 검사를 돌림');
console.log(bad?`RESULT FAIL ${bad}/${n}`:`RESULT PASS ${n}`);process.exit(bad?1:0);
