'use strict';
// R1490 영화 모드 이동 장면 전환: last302·last303 문 단계의 긴 빈 걷기를 검게 닫았다 여는 전환으로 줄인다(영화 모드·혼자·낭독 없음·적 없음·길 14칸 이상만).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
const F='cinema-travel-cut-r1490.js';
const C=fs.readFileSync(path.join(R,'client-source',F),'utf8');
const Tp=path.join(R,'runtime-text',F);const T=fs.existsSync(Tp)?fs.readFileSync(Tp,'utf8'):null;
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
ok(T===C,'runtime-text 사본 같음');
const html=fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8');
ok(html.includes('<script src="./cinema-travel-cut-r1490.js"></script>'),'index.html 에 실림');
{const i=html.indexOf('<script src="./cinema-travel-cut-r1490.js"></script>');ok(html.split('cinema-travel-cut-r1490.js').length===2&&i>html.indexOf('<script src="./boss-life-r1484.js"></script>')&&i<html.indexOf('<script src="./finale-fx-r1002.js"></script>'),'한 번, boss-life(R1484) 뒤·finale-fx(R1002) 앞(R1008→R1016 줄은 건드리지 않음)');}
new vm.Script(C);n++;
// 바꾸지 않는 것: 서사·곁일·관문 판정 함수를 감싸거나 바꾸지 않는다
for(const s of ['enterNarrative','interact=','killEnemy=','tick=function','advanceScene','readScenes','progress.'])ok(!C.includes(s),'건드리지 않음: '+s);

function world(o={}){
 const timers=[];let clock=0;
 const els={};const body={appendChild(e){e.isConnected=true;els[e.id]=e;}};
 const document={createElement:()=>({style:{},setAttribute(){},isConnected:false,get offsetWidth(){return 1;}}),getElementById:id=>els[id]||(o.videoOn&&id==='r617v'?{id}:null),querySelector:()=>o.lineart?{}:null,body};
 const ctx={console,Math,JSON,Number,Array,String,Object,Set,performance:{now:()=>clock*1000},document,
  localStorage:{getItem:()=>o.store||null,setItem(){}},getComputedStyle:()=>({display:'block',visibility:'visible',opacity:'1'}),
  setInterval:(f,ms)=>{timers.push({f,ms,at:clock+ms/1000,rep:true});},setTimeout:(f,ms)=>{timers.push({f,ms,at:clock+ms/1000,rep:false});}};
 ctx.window=ctx;
 vm.createContext(ctx);
 const pts=o.route||Array.from({length:30},(_,i)=>({x:10+i,y:20}));
 vm.runInContext(`var time=0,loading=false,modal=null,storyScene=null,cam={x:9,y:20};var player={x:9,y:20,hp:500};
  var room={id:${JSON.stringify(o.zone||'last302')},enemies:${JSON.stringify(o.enemies||[])}};var route=${JSON.stringify(pts)};
  function blocked(x,y){return ${o.blockedAll?'true':(o.blockedFn||'false')};}`,ctx);
 ctx.__STORYWORLD_CINEMA_RUN_R461__={active:()=>o.cinema!==false};
 ctx.__STORYWORLD_CINEMA_MODE_R370__={prefs:()=>({on:o.cinema!==false}),inspect:()=>({current:o.narr?'문장':null,queue:o.queue||0,reserve:0})};
 ctx.__STORYWORLD_WORLD_COMBAT_R78__={state:()=>({phase:o.phase||'door'})};
 vm.runInContext(C,ctx);
 const run=sec=>{const end=clock+sec;for(;;){timers.sort((a,b)=>a.at-b.at);const t=timers[0];if(!t||t.at>end)break;clock=t.at;vm.runInContext(`time=${clock}`,ctx);if(t.rep)t.at+=t.ms/1000;else timers.shift();t.f();}clock=end;vm.runInContext(`time=${clock}`,ctx);};
 const g=k=>vm.runInContext(k,ctx);
 return {ctx,run,g,api:ctx.__STORYWORLD_CINEMA_TRAVEL_CUT_R1490__};
}
// 순수 함수
{const {api}=world();const P=api.pure;
 ok(Math.abs(P.remaining({x:0,y:0},[{x:3,y:4},{x:3,y:10}])-11)<1e-9,'남은 길 길이');
 const pts=Array.from({length:21},(_,i)=>({x:i,y:0}));const k=P.cutIndex(pts,5);ok(k===15&&20-pts[k].x===5,'끝까지 5칸 남는 점');
 ok(P.cutIndex([{x:0,y:0},{x:2,y:0}],5)===-1,'짧은 길은 자르지 않음');}
// ① 영화 모드·문 단계·긴 길 → 전환 한 번, 길 위의 점으로, 카메라 같은 만큼
{const w=world();w.run(1.6);const i=w.api.inspect();
 ok(i.stats.cuts===1,'전환 1번: '+JSON.stringify(i.stats));
 const px=w.g('player.x'),py=w.g('player.y'),last=w.g('route[route.length-1]');
 ok(Math.abs(last.x-px)>=5&&Math.abs(last.x-px)<7&&py===20,'목적지까지 5칸 남김 '+px);
 ok(w.g('cam.x')-9===px-9&&w.g('cam.y')===20,'카메라도 같은 만큼');
 ok(w.g('route.length')>0&&w.g('route[0].x')>px,'남은 길은 앞쪽만');
 ok(w.g('document.getElementById("r1490Veil").style.opacity')==='0','전환 뒤 다시 밝음');
 // 쿨다운 3.5초 안에는 다시 안 함(길을 다시 길게 줘도)
 w.g('route=Array.from({length:30},(_,i)=>({x:player.x+1+i,y:20}))');w.run(2);ok(w.api.inspect().stats.cuts===1,'3.5초 안 다시 안 함');
 w.run(2);ok(w.api.inspect().stats.cuts===2,'3.5초 지나면 다시');
 for(let k=0;k<12;k++){w.g('route=Array.from({length:30},(_,i)=>({x:player.x+1+i,y:20}))');w.run(7);}
 ok(w.api.inspect().stats.cuts===10&&w.api.inspect().why==='limit','한 방문 최대 10번');}
// ② 하지 않는 때
const none=(o,m)=>{const w=world(o);w.run(3);const i=w.api.inspect();ok(i.stats.cuts===0&&w.g('player.x')===9,m+' ('+i.why+')');};
none({cinema:false},'영화 모드 아님');
none({zone:'last301'},'다른 지역');
none({phase:'route'},'길 정리 단계');
none({phase:'boss'},'보스 단계');
none({narr:true},'낭독 중');
none({queue:2},'낭독 대기열');
none({enemies:[{x:14,y:20,hp:10}]},'10칸 안 적');
none({route:Array.from({length:10},(_,i)=>({x:10+i,y:20}))},'길 14칸 미만');
none({videoOn:true},'영상 열림');
none({lineart:true},'선화 컷씬');
none({store:'{"on":false}'},'끄기');
none({enemies:[{x:34,y:20,hp:10}]},'착지점 10칸 안 적');
// 검게 닫는 사이 낭독이 시작되면 옮기지 않고 머물지 않은 채 바로 밝힘
{const o={};const w=world(o);w.run(0.3);o.narr=true;w.run(0.45);const i=w.api.inspect();ok(i.stats.cuts===0&&i.stats.aborted===1&&w.g('player.x')===9,'닫는 사이 낭독: 옮기지 않음');
 ok(w.g('document.getElementById("r1490Veil").style.opacity')==='0'&&/160ms/.test(w.g('document.getElementById("r1490Veil").style.transition')),'닫는 사이 낭독: 바로 밝힘');w.run(0.2);ok(w.api.inspect().cutting===false,'닫는 사이 낭독: 전환 끝');}
{const w=world({blockedAll:true});w.run(1.2);const i=w.api.inspect();ok(i.stats.cuts===0&&i.stats.skippedBlocked>=1&&w.g('player.x')===9,'막힌 칸이면 옮기지 않음');}
// 멀리 있는 적·죽은 적은 막지 않음
{const w=world({enemies:[{x:40,y:20,hp:10},{x:11,y:20,hp:0}]});w.run(1.2);ok(w.api.inspect().stats.cuts===1,'먼 적·쓰러진 적은 상관없음');}
// 2차: 점 하나짜리 곧은 길(단서 뒤 문으로 되돌아가는 걷기)도 선분 위에서 자름
{const P=world().api.pure;const c=P.cutPoint({x:0,y:0},[{x:0,y:40}],5);ok(c&&c.x===0&&Math.abs(c.y-35)<1e-9&&c.next===0,'곧은 길 선분 위 자리 '+JSON.stringify(c));
 ok(P.cutPoint({x:0,y:0},[{x:0,y:4}],5)===null,'남은 길보다 짧으면 자리 없음');}
{const w=world({route:[{x:9,y:60}]});w.run(1.2);const i=w.api.inspect();
 ok(i.stats.cuts===1&&w.g('player.x')===9&&Math.abs(w.g('player.y')-55)<1e-9,'점 하나 길: 문까지 5칸 남김 '+w.g('player.y'));
 ok(w.g('route.length')===1&&w.g('route[0].y')===60,'점 하나 길: 목적지 그대로');ok(Math.abs(w.g('cam.y')-55)<1e-9,'점 하나 길: 카메라도');}
// 남는 자리가 막혔으면 길을 따라 물러난 빈 자리로
{const w=world({route:[{x:9,y:60}],blockedFn:'y>54&&y<57'});w.run(1.2);const y=w.g('player.y');ok(w.api.inspect().stats.cuts===1&&y<=54&&y>=49,'막힌 자리는 물러나 빈 자리 '+y);}
// 건너뛸 길이가 9칸 미만이면 하지 않음(전부 막혀 많이 물러나야 하는 경우)
{const w=world({route:[{x:9,y:35}],blockedFn:'y>20'});w.run(3);ok(w.api.inspect().stats.cuts===0&&w.g('player.y')===20,'건너뛸 길이 짧으면 하지 않음');}
// 7차: 닫는 사이 방·영웅·목적지가 바뀌면 옮기지 않음(닷츠 43 합성 재현)
{const w=world();w.run(0.3);w.g('room={id:"last303",enemies:[]};player={x:9,y:0,hp:500};route=Array.from({length:25},(_,i)=>({x:9,y:1+i}))');w.run(0.45);const i=w.api.inspect();
 ok(i.stats.cuts===0&&i.stats.swapped===1&&w.g('player.y')===0,'닫는 사이 방·영웅 바뀜: 옮기지 않음 '+JSON.stringify(i.stats));
 ok(/160ms/.test(w.g('document.getElementById("r1490Veil").style.transition')),'닫는 사이 방 바뀜: 바로 밝힘');}
{const w=world();w.run(0.3);w.g('route=Array.from({length:30},(_,i)=>({x:10+i,y:30}))');w.run(0.45);const i=w.api.inspect();
 ok(i.stats.cuts===0&&i.stats.swapped===1&&w.g('player.x')===9,'닫는 사이 목적지 바뀜: 옮기지 않음');}
{const w=world();w.run(0.3);w.g('route=route.map(q=>({x:q.x,y:q.y}))');w.run(0.45);ok(w.api.inspect().stats.cuts===1,'같은 목적지의 새 길 배열은 그대로 전환');}
// 8차(제미나이 56): 같은 객체의 방 id 바뀜·순간이동은 옮기지 않음, 보통 걸음은 그대로, 그만둔 뒤 1.5초 유예
{const w=world();w.run(0.3);w.g('room.id="last303"');w.run(0.45);const i=w.api.inspect();ok(i.stats.cuts===0&&i.stats.swapped===1&&w.g('player.x')===9,'같은 방 객체의 id 바뀜: 옮기지 않음');}
{const w=world();w.run(0.3);w.g('player.y=-20');w.run(0.45);const i=w.api.inspect();ok(i.stats.cuts===0&&i.stats.swapped===1&&w.g('player.y')===-20,'닫는 사이 순간이동: 옮기지 않음');}
{const w=world();w.run(0.3);w.g('player.x+=2');w.run(0.45);ok(w.api.inspect().stats.cuts===1&&w.api.inspect().stats.swapped===0,'닫는 사이 보통 걸음: 그대로 전환');}
{const o={};const w=world(o);w.run(0.3);o.narr=true;w.run(0.45);o.narr=false;const a=w.api.inspect();ok(a.stats.aborted===1&&a.stats.cuts===0,'유예: 그만둠 1번');
 w.run(1.2);ok(w.api.inspect().stats.cuts===0&&w.api.inspect().cutting===false&&w.api.inspect().why==='cooldown','그만둔 뒤 1.5초 안에는 다시 닫지 않음(이중 깜빡임 없음)');
 w.run(1.2);ok(w.api.inspect().stats.cuts===1,'유예가 지나면 다시 전환');}
console.log(`R1490 cinema travel cut CPU check: ${n} checks PASS`);
