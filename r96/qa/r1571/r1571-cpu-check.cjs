// R1571 CPU 검사: 기본 실검무(군무) 도중 지역을 깨도 군무가 끝난다.
//  실플레이(헤드리스 kair02, 두 번 연속 같은 자리): finishEncounter 가 같은 방에서 delayed=[] 로 예약을 비우며 '군무 끝내기' 예약까지 지웠다 →
//  DANCES_R74.moving(player) 이 영영 true → 길잡이가 쉬고, 다음 군무는 못 시작하고, 저장 위치는 군무를 시작한 자리로 남았다.
//  진짜 index.html 의 군무 덩어리(join·leave·nativeBegin·nativeFinish·scheduleNative)와 진짜 threads-r243.js 를 VM 에서 함께 돌린다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let n=0,bad=0;const ok=(c,m)=>{if(c){n++;console.log('PASS',m);}else{bad++;console.log('FAIL',m);}};
const src=rd('client-source/threads-r243.js'),idx=rd('runtime-text/index.html');ok(src===rd('runtime-text/threads-r243.js'),'원본과 실행본이 같음');
ok(/r96\/qa\/r1571\/r1571-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'pages.yml 이 이 검사를 돌림');
ok(/r\.engaged=false;r\.finalizing=true;[^\n]{0,120}delayed=\[\];/.test(idx),'전제: 지역을 깨는 순간 예약(delayed)을 비운다');
const pick=(re,what)=>{const m=idx.match(re);ok(!!m,'본문에서 찾음: '+what);return m?m[0]:'';};
const code=[/^ ?function join\(p,token,priority\).*$/m,/^ ?function leave\(p,token\).*$/m,/^ ?function nativeFinish\(.*$/m,/^ ?function scheduleNative\(.*$/m,/^ ?function nativeBegin\(.*$/m].map(r=>pick(r,String(r).slice(12,34))).join('\n');
function env(){const s={console,Math,JSON,Number,String,Object,Map,Set,WeakMap,Array,Symbol,setTimeout:()=>0,localStorage:{getItem:()=>null,setItem(){}},document:{getElementById:()=>null},time:10,layer:'STORY',room:{id:'kair02'},delayed:[],modal:false,loading:false,coop:'off',notes:[],player:{x:20,y:20,hp:777},saveGame:()=>true,toast(){},serializeSave:()=>({}),restoreSave:async()=>true};
 s.window=s;s.__STORYWORLD_COOP_SIM_R62__={mode:()=>s.coop};s.delay=(sec,fn,owner)=>s.delayed.push({at:s.time+sec,fn,owner});
 s.tick=dt=>{if(s.modal||s.loading)return;s.time+=dt;const due=s.delayed.filter(d=>d.at<=s.time);s.delayed=s.delayed.filter(d=>d.at>s.time);for(const d of due)d.fn();};
 vm.createContext(s);vm.runInContext(`(()=>{const roots=new Map(),native=new Map();let serial=0;const off=()=>coop==='off',note=(kind,d)=>notes.push({kind,...d}),owner=r=>[...r.motions.values()].sort((a,b)=>b.priority-a.priority)[0]||null,reachable=()=>true,safe=()=>true,clear=()=>true,distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
${code}
window.__STORYWORLD_DANCES_R74__=Object.freeze({state:()=>({designs:[],equipped:[]}),cast:()=>true,command:()=>true,customSilver:()=>false,decorateManager:()=>1,nativeBegin,nativeFinish,scheduleNative,moving:p=>roots.has(p),nativeActive:p=>native.has(p)});})();`,s);
 vm.runInContext(src,s);const D=()=>s.__STORYWORLD_DANCES_R74__;
 s.cast=()=>{const p=s.player,t=D().nativeBegin(p,s.room,{x:p.x,y:p.y});if(!t)return null;for(let i=0;i<8;i++)D().scheduleNative(t,i*.18,()=>{p.x=20+i;},'hero-a');D().scheduleNative(t,1.6,()=>D().nativeFinish(p,t),'threadDanceR63');return t;};
 s.run=sec=>{for(let i=0;i<Math.round(sec*30);i++)s.tick(1/30);};s.D=D;return s;}
{const s=env();ok(!!s.cast()&&s.D().moving(s.player),'군무 시작');s.run(1);ok(s.D().moving(s.player),'예약이 남아 있는 동안은 끊지 않음(1초)');s.run(1);ok(!s.D().moving(s.player)&&s.notes.filter(v=>/^native-/.test(v.kind)).length===1&&s.notes[0].kind==='native-finished','보통 군무는 제때 한 번만 끝남 '+JSON.stringify(s.notes));ok(s.player.x===20,'시작한 자리로 돌아옴');}
{const s=env();s.cast();s.run(.5);s.delayed=[];s.run(.2);ok(!s.D().moving(s.player),'도중에 예약이 비워지면 곧 끝남');ok(!s.D().nativeActive(s.player),'다음 군무를 막지 않음');ok(!!s.cast(),'다시 군무를 쓸 수 있음');s.run(2);ok(!s.D().moving(s.player),'두 번째 군무도 끝남');}
{const s=env();s.cast();s.run(.5);s.delayed=[{at:99,fn(){},owner:'x'}];s.run(.2);ok(!s.D().moving(s.player),'다른 예약만 남아 있어도 끝남');}
{const s=env();s.cast();s.run(.3);s.loading=true;const d=s.delayed;s.delayed=[];s.run(.1);ok(s.D().moving(s.player),'불러오는 중에는 손대지 않음');s.delayed=d;s.loading=false;s.run(.1);ok(s.D().moving(s.player),'예약이 돌아오면 그대로 이어 감');}
{const s=env();s.run(3);ok(s.notes.length===0,'군무를 쓰지 않으면 아무 일 없음');}
{const s=env();s.cast();s.delayed=[];s.player={x:3,y:3,hp:777};s.run(.2);ok(s.__STORYWORLD_THREADS_R243__.inspect().stats.errors===0,'영웅이 바뀌어도 오류 없음');}
console.log(bad?`FAILED ${bad} / ${n+bad}`:`ALL PASS ${n}`);process.exit(bad?1:0);
