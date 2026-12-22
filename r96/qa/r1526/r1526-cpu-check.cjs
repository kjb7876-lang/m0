'use strict';
// R1526 CPU 검사: 벽에서 떼어 그리는 조형물은 그림을 옮긴 자리와 깊이 기준(owner 자리)이 같아야 한다.
// 기준이 옛 자리(벽 속)에 남으면 3D 깊이 검사에서 받침이 바닥에, 몸통이 바위에 가려 가로로 잘린다. 실제 화면은 r1526-browser.mjs.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');const src=fs.readFileSync(path.join(R,'client-source','play-r113.js'),'utf8');
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,c||x===undefined?'':JSON.stringify(x));};
function run(owner,room,extra={},drop=0){const sb={console,Math,JSON,setTimeout:()=>0,localStorage:{getItem:()=>null,setItem(){}},started:true,time:10,zoom:1,TILE:34,modal:null,loading:false,auto:false,keys:new Set(),joystickVector:{x:0,y:0},effects:[],projectiles:[],
  player:{hero:'seoha',x:10,y:10,hp:100},cam:{x:0,y:0},room:{enemies:[],props:room||[]},blocked:(x,y,r)=>x+r>=20,project:(x,y)=>({x:(x-y)*17,y:(x+y)*8.5}),facing:()=>'left',moveActor(){},blink(){},tick(){},draw(){},drawHero(){},drawEnemy(){},drawEffect(){},...extra};
 sb.window=sb;sb.globalThis=sb;sb.document={createElement:()=>({getContext:()=>null}),addEventListener(){},querySelector:()=>null,getElementById:()=>null};sb.addEventListener=()=>{};
 sb.StoryPhase1={DrawCommands:class{constructor(){this.commands=[];this.dpr=1;}point(x,y){return[x,y];}scope(o,fn){return fn();}}};
 vm.createContext(sb);vm.runInContext(src,sb);const rec=new sb.StoryPhase1.DrawCommands(),q=sb.project(owner.x,owner.y),img={src:'a.webp'};
 const pts=()=>[[q.x-20,q.y-80+drop],[q.x+20,q.y-80+drop],[q.x+20,q.y+drop],[q.x-20,q.y+drop]];
 sb.__STORYWORLD_PLAY_R113__.sinkPlan(img,[0,0,10,10],0);// 밑동 자국을 미리 재 둔다(실제 게임은 앞 프레임에서 잼)
 rec.scope(owner,()=>{rec.commands.push({kind:'fill',owner:{...owner},paths:[{points:[[q.x-20,q.y],[q.x,q.y+5],[q.x+20,q.y],[q.x,q.y-5]]}]});rec.commands.push({kind:'image',owner:{...owner},image:img,sourceRect:[0,0,10,10],points:pts()});});
 const c=rec.commands[1],a=sb.project(c.owner.x,c.owner.y),foot=[(c.points[2][0]+c.points[3][0])/2,c.points[2][1]];
 return {moved:Math.hypot(foot[0]-q.x,foot[1]-q.y),gap:Math.hypot(foot[0]-a.x,foot[1]-a.y),same:rec.commands.every(k=>k.owner.x===c.owner.x&&k.owner.y===c.owner.y),id:c.owner.id,kind:c.owner.kind,owner:c.owner,blocked:sb.blocked(c.owner.x,c.owner.y,.5)};}
const tree=x=>({kind:'prop',id:'r99:tree:x',x,y:10,bodyPath:'assets/props/tree.webp'});
{const o=tree(19.8),r=run(o);ok(r.moved>3,'벽에 걸친 조형물은 옮겨 그린다',r);ok(r.gap<.01,'깊이 기준이 옮긴 발밑과 같다',r);ok(r.same,'그림자와 몸의 기준이 같다',r);ok(!r.blocked,'새 기준은 벽 밖이다',r);ok(o.x===19.8&&o.y===10,'원래 자리 자료는 그대로',o);ok(r.id==='r99:tree:x'&&r.kind==='prop','주인 이름·종류는 그대로',r);}
{const r=run(tree(12));ok(r.moved<.01&&r.owner.x===12&&r.owner.y===10,'벽에서 먼 조형물은 그대로',r);}
{const r=run({kind:'prop',id:'deco:1',x:19.8,y:10,bodyPath:'assets/props/wall_banner.webp'});ok(r.moved<.01&&r.owner.x===19.8,'벽 장식은 옮기지도 기준을 바꾸지도 않는다',r);}
{const r=run({kind:'prop',id:'gate:1',x:19.8,y:10,bodyPath:'assets/props/tree.webp'});ok(r.moved<.01&&r.owner.x===19.8,'문은 그대로',r);}
{const r=run(tree(12),null,{},8);ok(r.gap<.01&&Math.abs(r.moved-8)<.01,'발밑이 기준보다 조금 아래 그려진 그림은 그림을 그대로 두고 깊이 기준만 발밑으로',r);}
{const r=run(tree(12),null,{},40);ok(r.owner.x===12&&r.owner.y===10,'크게 내려 그린 그림(깔개 등)은 건드리지 않는다',r);}
{const r=run({...tree(12),kind:'prop',id:'gate:2'},null,{},8);ok(r.owner.x===12,'문은 기준도 그대로',r);}
ok(src===fs.readFileSync(path.join(R,'runtime-text','play-r113.js'),'utf8'),'runtime-text 사본 일치');
console.log(`${n-bad}/${n} R1526 checks passed`);process.exitCode=bad?1:0;
