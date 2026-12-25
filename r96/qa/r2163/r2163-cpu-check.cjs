// R2163 — 이야기에서 쓰러진 뒤 '기억은 남아 있습니다' 창을 Escape·뒤로 가기로 닫아도 게임이 체력 0 인 채 멈추지 않는지 본다.
//  앞부분은 진짜 엔진(harness)으로 Escape 키와 같은 closePanel() 을 부르고, 뒷부분은 death-r151.js 만 떼어 경계 경우를 본다.
'use strict';const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const R=path.join(__dirname,'..','..');
let fails=0;const ok=(n,v,d)=>{if(!v)fails++;console.log((v?'PASS ':'FAIL ')+n+(v||d===undefined?'':' '+JSON.stringify(d)));};
const src=fs.readFileSync(path.join(R,'client-source','death-r151.js'),'utf8');
const SKIP="for(let i=0;i<300&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);";
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 ok('실행본이 원본과 같다',src===fs.readFileSync(path.join(R,'runtime-text','death-r151.js'),'utf8'));
 const {createHarness}=require('../harness.cjs');const h=createHarness({timeoutMs:60000});await h.boot();await h.run("newGame('hwando')");h.run(SKIP);
 const flush=async()=>{for(let i=0;i<4;i++){for(const[id,t]of[...h.timerTasks]){if(typeof t?.f==='function'&&((t.ms||0)===0||t.ms===1500)){h.timerTasks.delete(id);try{t.f();}catch(_){}}}await wait(5);}};
 const st=()=>JSON.parse(h.run("JSON.stringify({hp:player.hp,modal:!!modal,home:/reviveHome/.test(document.getElementById('panel').innerHTML)})"));
 const die=async()=>{h.run("player.invincible=0;player.shield=0;player.guard=false;player.samong=0;player.hp=1;hurt(9999,{kind:'t'});");await flush();};
 await die();let s=st();ok('쓰러지면 창이 열린다',s.hp===0&&s.modal&&s.home,s);
 h.run('closePanel()');await flush();s=st();ok('Escape(closePanel)를 눌러도 쉼터로 돌아가는 단추가 남는다',s.modal&&s.home,s);
 h.run('closePanel(true)');await flush();s=st();ok('뒤로 가기(closePanel(true))로 닫혀도 창이 다시 열린다',s.modal&&s.home,s);
 h.run('showMenu()');await flush();s=st();ok('메뉴를 열 수는 있다',s.modal&&!s.home,s);
 h.run('closePanel()');await flush();s=st();ok('메뉴를 닫으면 쓰러짐 창으로 돌아온다',s.modal&&s.home,s);
 await h.run('returnHome()');await flush();h.run(SKIP);s=st();ok('쉼터로 돌아가면 체력이 차고 창이 닫힌다',s.hp>0&&!s.modal,s);
 h.run('showMenu()');h.run('closePanel()');await flush();s=st();ok('살아 있을 때 메뉴 닫기는 그대로',!s.modal,s);
 // 떼어 본 경계 경우
 const mk=({coop='off'}={})=>{let timers=[],panels=0,closes=0;const sb={window:{__STORYWORLD_COOP_SIM_R62__:{mode:()=>coop}},localStorage:{getItem:()=>null,setItem(){}},document:{createElement:()=>({getContext:()=>null})},performance:{now:()=>0},setTimeout:(f,ms)=>timers.push(f),
   player:{hero:'lauren',hp:777,x:1,y:1},started:true,loading:false,modal:false,storyScene:null,ctx:null,readyImage:()=>null,ensureImages:()=>Promise.resolve(),project:()=>({x:0,y:0}),actorHeight:()=>54,drawHero(){},
   openPanel(){sb.modal=true;},closePanel(){closes++;sb.modal=false;},showDeath(){panels++;sb.openPanel();}};vm.createContext(sb);vm.runInContext(src,sb);
   return{sb,run(){const q=timers;timers=[];q.forEach(f=>f());},get panels(){return panels;},get closes(){return closes;}};};
 {const t=mk({coop:'host'});t.sb.player.hp=0;t.sb.showDeath();t.sb.closePanel();t.run();ok('협동 중에는 끼어들지 않는다(닫힌 그대로)',!t.sb.modal&&t.panels===1,[t.panels]);}
 {const t=mk();t.sb.player.hp=0;t.sb.closePanel();t.run();ok('무한생존처럼 쓰러짐 창을 거치지 않은 체력 0 에는 끼어들지 않는다',!t.sb.modal&&t.panels===0);}
 {const t=mk();t.sb.player.hp=0;t.sb.showDeath();t.sb.player.hp=777;t.sb.drawHero();t.sb.closePanel(true);t.sb.player.hp=0;t.sb.openPanel();t.sb.closePanel();t.run();ok('다시 살아난 뒤에는 앞 쓰러짐을 잊는다',!t.sb.modal&&t.panels===1,[t.panels]);}
 {const t=mk();t.sb.player.hp=0;t.sb.showDeath();t.sb.closePanel(true);t.sb.loading=true;t.run();ok('지역을 불러오는 중이면 창을 열지 않는다',t.panels===1);}
 {const t=mk();t.sb.player.hp=0;t.sb.showDeath();t.sb.closePanel(true);t.sb.started=false;t.run();ok('처음 화면으로 나갔으면 열지 않는다',t.panels===1);}
 console.log('R2163 CPU: '+(fails?fails+' FAIL':'모두 통과'));process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
