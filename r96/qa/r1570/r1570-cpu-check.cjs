// R1570 CPU 검사: 지역을 다 깬 뒤 다음 포탈이 닫힌 '다음 구역 문' 너머면 길잡이가 그 문을 열고 지나간다.
//  실플레이(헤드리스 kair02, 두 번): 보스 뒤 제단 앞(16.3,12.1)에서 게임 시간 1,000초 넘게 제자리. 목표는 다음 포탈(5,3.5)로 맞지만 door-2(5,6, 폭 8)가 닫혀 길이 0칸.
//  R78 이 문을 여는 일반 지역과 달리 예외 지역(kair02 등)은 사람이 문 앞에서 C 를 눌러야 한다. 진짜 guide-r272.js 를 VM 에서 돌린다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let n=0,bad=0;const ok=(c,m)=>{if(c){n++;console.log('PASS',m);}else{bad++;console.log('FAIL',m);}};
const src=rd('client-source/guide-r272.js');ok(src===rd('runtime-text/guide-r272.js'),'원본과 실행본이 같음');
ok(/r96\/qa\/r1570\/r1570-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'pages.yml 이 이 검사를 돌림');
function env(o={}){const s={console,Math,JSON,Number,String,Object,Map,Set,Array,setTimeout,guide:true,modal:false,loading:false,storyScene:null,command:null,route:[],zone:'kair02',uses:[],based:0,plans:0,enemy:null,done:true,goalKind:'portal',phase78:null,
  doors:[{id:'door-0',x:20,y:20,width:6,depth:.24,axis:'y'},{id:'door-1',x:29,y:90,width:6,depth:.24,axis:'y'},{id:'door-2',x:5,y:6,width:8,depth:.24,axis:'y'}],open:new Set(['door-0']),player:{x:16.3,y:12.1,hp:777},...o};
 s.window=s;s.goal={x:5,y:3.5};s.room={id:s.zone,layer:'STORY',engaged:false,exploration:{worldR74:{doors:s.doors}}};
 s.guideStep=()=>{s.based++;};s.nearestEnemy=r=>s.enemy!==null&&s.enemy<=r?{}:null;s.completed=()=>s.done;s.blocked=()=>false;s.interact=()=>{};s.travel=()=>{};
 // 닫힌 door-2 는 y=6 을 막는다(폭이 방 전체)
 s.findPath=(a,b)=>{s.plans++;const shut=!s.open.has('door-2')&&(a.y-6)*(b.y-6)<0;return shut||s.wall?[]:[{x:b.x,y:b.y}];};
 s.__STORYWORLD_WORLD_R74__={isOpen:(r,d)=>s.open.has(d.id),canUse:t=>{const d=s.doors.find(v=>v.id===t.id);return Math.hypot(s.player.x-d.x,s.player.y-d.y)<3;},use:t=>{s.uses.push(t.id);if(s.refuse)return false;s.open.add(t.id);return true;}};
 s.__STORYWORLD_GUIDE_R75__={currentGoal:()=>({kind:s.goalKind,point:s.goal})};s.__STORYWORLD_WORLD_COMBAT_R78__={state:()=>s.phase78&&{phase:s.phase78}};
 vm.createContext(s);vm.runInContext(src,s);
 s.go=sec=>{for(let i=0;i<sec*30;i++){s.guideStep(1/30);const r=vm.runInContext('route',s);if(r.length){const q=r[0],d=Math.hypot(q.x-s.player.x,q.y-s.player.y),k=Math.min(1,.12/Math.max(d,1e-6));s.player.x+=(q.x-s.player.x)*k;s.player.y+=(q.y-s.player.y)*k;if(d<.13)r.shift();}}};return s;}
{const s=env();s.go(12);ok(s.open.has('door-2'),'깬 지역에서 닫힌 문 너머 포탈: 문까지 걸어가 연다 '+[s.player.x.toFixed(1),s.player.y.toFixed(1)]);ok(s.uses.filter(x=>x==='door-2').length===1,'문은 한 번만 누른다 '+s.uses);ok(!s.uses.includes('door-1'),'앞방 문은 건드리지 않음');const b=s.based;s.go(1);ok(s.based>b,'문이 열리면 원래 길잡이가 포탈로 간다');}
{const s=env();s.open.add('door-2');s.go(3);ok(s.uses.length===0&&s.based>80,'문이 열려 있으면 끼어들지 않음');}
{const s=env({done:false});s.go(6);ok(s.uses.length===0,'지역을 깨기 전에는 문을 열지 않음');}
{const s=env({enemy:10});s.go(6);ok(s.uses.length===0,'근처에 적이 있으면 싸움이 먼저');}
for(const k of ['modal','loading']){const s=env({[k]:true});s.go(4);ok(s.uses.length===0,k+' 중에는 움직이지 않음');}
{const s=env({guide:false});s.go(4);ok(s.uses.length===0,'길잡이가 꺼져 있으면 아무 일 없음');}
{const s=env({refuse:true,player:{x:5,y:7,hp:777}});s.go(30);ok(s.uses.length<=60,'문이 계속 거절돼도 0.5초보다 잦게 누르지 않음 '+s.uses.length);}
{const s=env({wall:true});const p=s.plans;s.go(30);ok(s.plans-p<=80,'길이 아예 없으면 실패 길찾기를 드물게(30초에 '+(s.plans-p)+'번)');}
{const s=env({goalKind:'enemy'});s.go(4);ok(s.uses.length===0,'목표가 적이면 끼어들지 않음');}
console.log(bad?`FAILED ${bad} / ${n+bad}`:`ALL PASS ${n}`);process.exit(bad?1:0);
