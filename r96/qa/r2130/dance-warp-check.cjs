'use strict';
// R2130 — 군무(실검무) 중에 tick 밖에서 영웅을 멀리 옮기면(워프·장치·대본) 옛 본체 자리로 되돌아가던 버그.
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'../../client-source/dance-free-r706.js'),'utf8');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m);};
function mk(){const s={console,time:0,room:{id:'z'},player:{hero:'slayer',x:10,y:10,hp:100,direction:'front'},heroArt:{},input:0,dance:null,outer:0,
 localStorage:{getItem:()=>null,setItem(){}},fx(){},blink(){},moveActor(a,dx,dy){a.x+=dx;a.y+=dy;},
 tick(dt){s.time+=dt;const p=s.player;if(s.input)s.moveActor(p,s.input*dt*5,0);const d=s.dance;
  if(d){if(s.time<d.until){p.x=d.foe.x;p.y=d.foe.y;}else{p.x=d.home.x;p.y=d.home.y;s.dance=null;}}},
 __STORYWORLD_DANCES_R74__:{moving:()=>!!s.dance}};
 s.window=s;vm.createContext(s);vm.runInContext(src,s);
 s.start=(x,y,t)=>{s.dance={home:{x:s.player.x,y:s.player.y},foe:{x,y},until:s.time+t};};
 s.run=k=>{for(let i=0;i<k;i++)s.tick(.05);};return s;}
const at=(s,x,y)=>Math.abs(s.player.x-x)<1e-6&&Math.abs(s.player.y-y)<1e-6;
{const s=mk();s.start(18,10,1);s.run(5);s.player.x=80;s.player.y=-20;s.run(1);
 ok(at(s,80,-20),'춤 중 먼 곳으로 옮기면 옮긴 자리에 남는다 '+s.player.x+','+s.player.y);
 s.run(30);ok(!s.dance&&at(s,80,-20),'춤이 끝난 뒤에도 옮긴 자리 '+s.player.x+','+s.player.y);}
{const s=mk();s.start(18,10,1);s.run(5);s.player.x=80;s.input=1;s.run(10);ok(at(s,82.5,10),'옮긴 자리에서 이어서 걷는다 '+s.player.x);}
{const s=mk();s.start(18,10,1);s.run(5);s.player.x=80;s.run(3);s.player.x=40;s.run(3);ok(at(s,40,10),'두 번 옮겨도 마지막 자리 '+s.player.x);}
// 회귀: 옮기지 않으면 예전 그대로
{const s=mk();s.start(60,10,1);s.run(30);ok(at(s,10,10),'먼 적에게 춤춰도 본체는 제자리 '+s.player.x);}
{const s=mk();s.start(18,10,1);s.input=1;s.run(10);ok(at(s,12.5,10),'춤 중 걷기는 걸은 만큼 '+s.player.x);}
// 경계: 다른 덧씌우기가 tick 밖에서 살짝 민 것(3칸 미만)은 예전처럼 본체 자리로
{const s=mk();s.start(18,10,1);s.run(5);s.player.x=12;s.run(1);ok(at(s,10,10),'3칸 미만 밀림은 예전처럼 되돌림 '+s.player.x);}
{const s=mk();s.start(18,10,1);s.run(5);s.player.x=NaN;s.run(1);ok(at(s,10,10),'숫자가 아닌 자리는 받지 않는다 '+s.player.x);}
{const s=mk();s.start(18,10,1);s.run(5);s.room={id:'y'};s.player.x=80;s.dance=null;s.run(1);ok(at(s,80,10),'지역이 바뀌면 새 자리 '+s.player.x);}
console.log(`${n-bad}/${n}`);process.exit(bad?1:0);
