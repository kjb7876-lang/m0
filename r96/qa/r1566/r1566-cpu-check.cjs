// R1566 — 메뉴를 닫자마자 다시 열면 브라우저 기록 위치가 한 칸씩 뒤로 밀려, 몇 번 되풀이하면 '닫기' 한 번에 게임 페이지를 떠나던 것(2026-12-22 실플레이).
//  원인: nav-r176 은 창을 닫을 때 history.go(-n)(나중에 실행)을 부르고, 그 전에 창이 다시 열리면 pushState(바로 실행)가 먼저 끼어든다.
//  여기서는 브라우저 규칙대로 go 를 늦게 실행하는 가짜 기록으로 돌려 본다. 실제 브라우저 확인은 r1566-browser.mjs. GPU·실기기는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
const SRC=fs.readFileSync(path.join(R,'client-source','nav-r176.js'),'utf8');
const checks=[];const ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});
ok('runtime copy matches client-source',fs.readFileSync(path.join(R,'runtime-text','nav-r176.js'),'utf8')===SRC);
function world(){const timers=[];const w={left:false,entries:[{state:null,prev:true},{state:null}],i:1,q:[]};const on={};let sb;
 const history={get state(){return w.entries[w.i].state;},get length(){return w.entries.length;},replaceState(s){w.entries[w.i]={state:s};},
  pushState(s){w.entries.length=w.i+1;w.entries.push({state:s});w.i++;},go(n){w.q.push(w.i+n);},back(){this.go(-1);},forward(){this.go(1);}};
 // 이동 한 번 실행: 크롬처럼 부른 순간의 자리에서 잰 목적지로 간다(그 사이 쌓인 기록은 앞으로 남는다). 게임 앞 페이지(prev)로 가면 게임을 떠난 것.
 w.traverse=()=>{const n=w.q.shift();if(n===undefined)return false;const t=n;if(t<0||t>=w.entries.length)return true;w.i=t;if(w.entries[t].prev){w.left=true;return true;}for(const f of on.popstate||[])f({state:w.entries[t].state});return true;};
 w.settle=()=>{let k=0;while(w.traverse()&&k++<50);};
 w.timers=ms=>{const due=timers.filter(t=>t.at<=ms);for(const t of due){timers.splice(timers.indexOf(t),1);t.f();}};
 const el=()=>({id:'',style:{},innerHTML:'',querySelector:()=>({}),appendChild(){},insertBefore(){}});const panel={querySelector:()=>null,insertBefore(){},firstChild:null};
 sb={history,localStorage:{getItem:()=>null,setItem(){}},document:{getElementById:id=>id==='panel'?panel:id==='r176Css'?{}:null,createElement:el,head:{appendChild(){}}},addEventListener:(k,f)=>(on[k]=on[k]||[]).push(f),setTimeout:(f,ms)=>{timers.push({f,at:ms});return timers.length;},clearTimeout(){},Math,JSON,String,Number,Object};sb.window=sb;
 vm.createContext(sb);vm.runInContext(`var started=true,loading=false,storyScene=null,modal=false,shown=null;function openPanel(h){modal=true;shown=h;}function closePanel(){modal=false;shown=null;}
  function showMenu(){openPanel('menu');}function showSettings(){openPanel('settings');}function showHeroes(){openPanel('heroes');}function showUpgrades(){openPanel('up');}`,sb);
 vm.runInContext(SRC,sb);w.ev=s=>vm.runInContext(s,sb);w.stack=()=>w.ev('__STORYWORLD_NAV_R176__.stack().join()');w.modal=()=>w.ev('modal');w.shown=()=>w.ev('shown');return w;}
{const w=world();w.ev('showMenu()');const top=w.i;w.ev('closePanel()');w.settle();const base=w.i;
 for(let k=0;k<12;k++){w.ev('showMenu()');w.settle();w.ev('closePanel();showMenu()');w.settle();w.ev('closePanel()');w.settle();}
 ok('close+reopen 12 times: history stays where it was',w.i===base&&!w.left,{i:w.i,base,left:w.left});
 w.ev('showMenu()');w.settle();ok('then the menu opens at its usual depth',w.i===top&&w.modal(),{i:w.i,top});
 w.ev('history.back()');w.settle();ok('back closes the menu, not the game',!w.modal()&&!w.left&&w.i===base,{i:w.i,modal:w.modal(),left:w.left});}
{const w=world();w.ev('showMenu();closePanel();showMenu()');w.settle();ok('after close+reopen the menu is open',w.modal()&&w.shown()==='menu'&&w.stack()==='showMenu',[w.modal(),w.stack()]);
 w.ev('history.back()');w.settle();ok('one back closes it (was ignored)',!w.modal()&&w.stack()==='',[w.modal(),w.stack()]);
 w.ev('history.back()');w.settle();ok('back with nothing open shows the menu and keeps the page',w.modal()&&!w.left);}
{const w=world();w.ev('showMenu();showSettings()');w.settle();w.ev('closePanel();showMenu();showUpgrades()');w.settle();
 ok('two windows opened while going back: both recorded',w.stack()==='showMenu,showUpgrades',w.stack());
 w.ev('history.back()');w.settle();ok('back goes to the first of them',w.shown()==='menu'&&w.stack()==='showMenu',[w.shown(),w.stack()]);
 w.ev('history.forward()');w.settle();ok('forward returns to the second',w.shown()==='up',w.shown());}
{const w=world();w.ev('showMenu()');w.settle();const i=w.i;w.ev('closePanel();showMenu();closePanel();showMenu();closePanel()');w.settle();ok('open-close-open-close in one go ends closed, one step down',!w.modal()&&w.i===i-1&&!w.left,{i:w.i,want:i-1});}
{const w=world();w.ev('showMenu();showSettings()');w.settle();w.ev('history.back()');w.settle();ok('normal back: settings to menu',w.shown()==='menu');const i=w.i;w.ev('closePanel()');w.settle();ok('normal close after a back goes down one',w.i===i-1&&!w.modal(),{i:w.i,i0:i});}
{const w=world();w.ev('showMenu()');w.settle();w.ev('closePanel()');w.q.length=0;/* 브라우저가 이동을 무시 */w.ev('showMenu()');w.timers(1e9);ok('a dropped traversal does not block recording for ever',w.ev('history.state.sw176')>=1&&w.modal(),w.ev('JSON.stringify(history.state)'));w.ev('history.back()');w.settle();ok('and back still works',!w.left);}
let failed=0;for(const c of checks){if(!c.pass)failed++;console.log((c.pass?'PASS ':'FAIL ')+c.name+(c.pass?'':' '+JSON.stringify(c.detail??'').slice(0,300)));}
console.log(JSON.stringify({total:checks.length,failed}));if(failed)process.exitCode=1;
