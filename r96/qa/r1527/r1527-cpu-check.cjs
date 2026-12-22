'use strict';
// R1527 CPU 검사: 영웅에게 다가오는 같은 몹 무리가 한 덩어리로 겹쳐 서지 않는다(그림 너비만큼 부드럽게 벌림).
// 전투는 그대로다: 영웅 둘레(RING 안)·공격 중·쓰러진 몹·보스는 새 간격을 받지 않고 예전 몸 겹침 방지만 받는다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');const src=fs.readFileSync(path.join(R,'client-source','play-r113.js'),'utf8');
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,c||x===undefined?'':JSON.stringify(x));};
function world(enemies,wall=()=>false){const sb={console,Math,JSON,setTimeout:()=>0,localStorage:{getItem:()=>null,setItem(){}},started:true,time:10,zoom:1,TILE:34,modal:null,loading:false,auto:false,keys:new Set(),joystickVector:{x:0,y:0},effects:[],projectiles:[],
  player:{hero:'seoha',x:0,y:0,hp:100},cam:{x:0,y:0},room:{enemies,props:[]},blocked:wall,project:(x,y)=>({x:(x-y)*17,y:(x+y)*8.5}),facing:()=>'left',blink(){},draw(){},drawHero(){},drawEnemy(){},drawEffect(){}};
 sb.moveActor=(a,dx,dy,r)=>{if(!wall(a.x+dx,a.y+dy,r)){a.x+=dx;a.y+=dy;}};sb.tick=dt=>{sb.time+=dt;};
 sb.window=sb;sb.globalThis=sb;sb.document={createElement:()=>({getContext:()=>null}),addEventListener(){},querySelector:()=>null,getElementById:()=>null};sb.addEventListener=()=>{};
 sb.StoryPhase1={DrawCommands:class{scope(o,f){return f();}}};vm.createContext(sb);vm.runInContext(src,sb);return sb;}
const mob=(x,y,o={})=>({id:'m'+x+y,x,y,hp:10,maxHp:10,radius:.3,spawnState:'active',...o});
const near=L=>{let m=1e9;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)m=Math.min(m,Math.hypot(L[i].x-L[j].x,L[i].y-L[j].y));return m;};
const step=(sb,s,hz=60)=>{for(let i=0;i<s*hz;i++)sb.tick(1/hz);};
const pack=(cx,cy,o)=>[0,1,2,3,4].map(i=>mob(cx+Math.cos(i*1.26)*.35,cy+Math.sin(i*1.26)*.35,o));
{const L=pack(9,2),c0=[9,2],sb=world(L);step(sb,2);ok(near(L)>=.95,'다가오는 다섯 마리가 2초 안에 0.95칸 넘게 벌어짐',near(L));const c=[0,1].map(k=>L.reduce((a,e)=>a+(k?e.y:e.x),0)/5);ok(Math.hypot(c[0]-c0[0],c[1]-c0[1])<.1,'무리 가운데는 그대로(밀려나지 않음)',c);step(sb,3);ok(near(L)<1.5,'끝없이 벌어지지 않음',near(L));
 const p=L.map(e=>[e.x,e.y]);step(sb,1);ok(L.every((e,i)=>Math.hypot(e.x-p[i][0],e.y-p[i][1])<.03),'다 벌어진 뒤 떨지 않음');}
{const L=[mob(9,0),mob(9.2,0)],sb=world(L);let mx=0,x=L[1].x;for(let i=0;i<60;i++){sb.tick(1/60);mx=Math.max(mx,Math.abs(L[1].x-x));x=L[1].x;}ok(mx<=.051,'한 틀에 튀지 않음(예전 상한 0.05칸 이하)',mx);}
{const L=[mob(2,0),mob(2.7,0)],sb=world(L);step(sb,1);ok(near(L)<.72,'영웅 둘레 근접전 간격은 그대로',near(L));}
{const L=[mob(9,0,{attack:{}}),mob(9.7,0,{attack:{}})],sb=world(L);step(sb,1);ok(L[0].x===9&&L[1].x===9.7,'공격 중인 몹은 안 움직임',L.map(e=>e.x));}
{const L=[mob(9,0,{boss:true,radius:.6}),mob(10.3,0)],sb=world(L);step(sb,1);ok(L[0].x===9&&L[1].x===10.3,'보스는 새 간격을 쓰지 않음',L.map(e=>e.x));}
{const wall=(x,y,r)=>y+r>1||y-r<-1,L=pack(9,0),sb=world(L,wall);step(sb,3);ok(L.every(e=>Math.abs(e.y)<=.71),'좁은 길에서 벽을 뚫지 않음',L.map(e=>e.y));}
{const L=[mob(9,0),mob(9,0)],sb=world(L);step(sb,2);ok(near(L)>.9&&L.every(e=>Number.isFinite(e.x+e.y)),'완전히 겹쳐도 벌어짐(NaN 없음)',near(L));}
{const L=[mob(9,0,{hp:0}),mob(9.2,0)],sb=world(L);step(sb,1);ok(L[0].x===9&&L[1].x===9.2,'쓰러진 몹은 제외');}
ok(src===fs.readFileSync(path.join(R,'runtime-text','play-r113.js'),'utf8'),'runtime-text 사본 일치');
console.log(`${n-bad}/${n} R1527 checks passed`);process.exitCode=bad?1:0;
