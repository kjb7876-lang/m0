'use strict';
// R3959 다시 일어날 곳을 단추가 바르게 말한다(심사 권고). 게임 전역을 흉내 낸 작은 세상에서 진짜 파일을 돌린다.
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,700):'');}else console.log('ok  ',m);},eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m,[a,b]);
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},cs=f=>rd(path.join(R,'client-source',f)),N='death-retry-r3958.js',src=cs(N);
// ── 작은 세상 ──
function makeWorld(o={}){const els=new Map(),timers=[];
 const mk=(id,cls)=>{const e={id,className:cls||'',textContent:'',onclick:null,disabled:false,children:[],isConnected:true,classList:{remove(c){e.className=e.className.split(' ').filter(x=>x!==c).join(' ');},add(c){e.className=(e.className+' '+c).trim();},contains:c=>e.className.split(' ').includes(c)},setAttribute(){},focus(){W.focused=id||e.id;},before(x){const i=acts.children.indexOf(e);acts.children.splice(i,0,x);els.set(x.id,x);},prepend(x){e.children.unshift(x);els.set(x.id,x);}};return e;};
 let acts=mk('acts');const W={log:[],focused:null,cls:new Set(),raf:[],now:0};
 const S={performance:{now:()=>W.now},requestAnimationFrame:f=>{W.raf.push(f);return 1;},console,Math,JSON,Object,Array,Number,String,Promise,WeakMap,Map,Set,Date,
  setInterval:f=>{timers.push(f);return timers.length;},clearInterval(){},setTimeout:(f,ms)=>{W.log.push(['timeout',ms]);W.later=f;(W.after=W.after||[]).push([ms,f]);return W.after.length;},clearTimeout(){},
  localStorage:{getItem:k=>o.off&&k==='storyworld.r3958.retry'?'off':null},navigator:{webdriver:false},
  document:{getElementById:id=>els.get(id)||null,createElement:()=>mk('')/* id 는 파일이 넣는다 */,activeElement:null,head:{appendChild(){}},body:{classList:{add:c=>W.cls.add(c),remove:c=>W.cls.delete(c)}},documentElement:{appendChild(){}}}};
 S.window=S;S.document.activeElement=S.document.body;vm.createContext(S);
 vm.runInContext(`var started=true,loading=false,storyScene=null,modal=false,guide=false,layer='STORY',zone='dist01',lastHub='hub',time=100;
 var regionById={hub:{id:'hub',safe:true},dist01:{id:'dist01',title:'가'},hando02:{id:'hando02'},last301:{id:'last301'}};
 var player={hp:777,x:10,y:10},room={id:'dist01',layer:'STORY',enemies:[],engaged:false,finalizing:false};var world={'STORY:dist01':room};
 var calls=[],toasts=[];function toast(t){toasts.push(t);}function maxHP(){return 777;}function blocked(x,y){return x<0;}function clearLine(a,b){return !(a.wall||b.wall);}
 function clearControls(){}function closePanel(){modal=false;}
 var banners=0;function banner(){banners++;}
 async function enterRegion(id,from,o){calls.push([id,from,o||null]);if(!(o&&o.quiet))banner();if(this&&this.failNow)return false;zone=id;loading=false;modal=false;if(o&&o.position){player.x=o.position.x;player.y=o.position.y;}else{player.x=1;player.y=1;}room=world[layer+':'+id]||(world[layer+':'+id]={id,layer,enemies:[]});return true;}
 async function returnHome(){for(const e of room.enemies)if(e.boss&&room.engaged){e.hp=e.maxHp;e.spawnState='hidden';}room.engaged=false;player.hp=maxHP();guide=false;await enterRegion(lastHub,null,{restore:true});toast('기억을 보존하고 쉼터로 돌아왔습니다.',3);}
 function openPanel(html){modal=true;opened(html);}`,S);
 const beat={id:'r450Beat',style:{opacity:'1'}};S.opened=html=>{els.clear();els.set('r450Beat',beat);acts=mk('acts');if(/id="reviveHome"/.test(html)){for(const[i,c]of[['reviveHome','primary'],['deathLoad','']]){const b=mk(i,c);acts.children.push(b);els.set(i,b);}}};
 vm.runInContext(src,S);
 return{S,els,acts:()=>acts,W,tick(k=1){for(let i=0;i<k;i++)for(const f of timers)f();},run:c=>vm.runInContext(c,S),api:S.__STORYWORLD_DEATH_RETRY_R3958__};}
const DEAD='<button id="reviveHome" class="primary">쉼터로 돌아가기</button><button id="deathLoad">저장 지점 불러오기</button>';
const die=w=>{w.run('player.hp=0');w.S.openPanel(DEAD);};
(async()=>{
const say=b=>/(^| )r3959gate( |$)/.test(b.className)?'들머리':'자리';
const css=src.replace(/\s+/g,' ');
{const w=makeWorld();w.run("player.x=20");w.tick();die(w);eq(say(w.els.get('deathRetryR3958')),'자리','안전했던 자리가 있으면 그 자리라고 적는다');await w.api.retry();ok(/쓰러지기 전 자리/.test(w.S.toasts.at(-1)),'알림도 같은 말',w.S.toasts);}
{const w=makeWorld();w.run("room.enemies=[{id:'a',hp:9,x:11,y:10,spawnState:'active'}]");w.tick(4);die(w);const b=w.els.get('deathRetryR3958');eq(say(b),'들머리','자리가 없으면 들머리라고 적는다');ok(b.classList.contains('primary')&&b.textContent==='여기서 다시 일어나기','단추 이름과 으뜸 표시는 그대로');await w.api.retry();ok(/들머리/.test(w.S.toasts.at(-1)),'알림도 들머리',w.S.toasts);}
{const w=makeWorld();w.run("player.x=20");w.tick();w.run("room.enemies=[{id:'a',hp:9,x:21,y:10,spawnState:'active'}]");die(w);eq(say(w.els.get('deathRetryR3958')),'들머리','적어 둔 자리에 지금 적이 있으면 들머리');}
{const w=makeWorld();die(w);eq(say(w.els.get('deathRetryR3958')),'들머리','들어서자마자 쓰러지면 들머리');w.run("player.hp=9;player.x=20");w.S.modal=false;w.run('modal=false');w.tick();die(w);eq(say(w.els.get('deathRetryR3958')),'자리','창을 열 때마다 새로 정한다');}
ok(css.includes('.r3959gate::after{content:"이 지역의 들머리에서 다시 시작합니다"}'),'들머리 글');ok(css.includes('content:"쓰러지기 전 안전했던 자리에서 이어 싸웁니다"'),'자리 글은 그대로');
ok(css.indexOf('.r3959gate::after')>css.indexOf('안전했던 자리에서 이어 싸웁니다"'),'뒤에 적어 덮는다');
ok(rd(path.join(R,'runtime-text',N))===src,'사본 같음');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r3959/r3959-cpu-check.cjs'),'CI 검사 줄');
console.log((bad?'실패 ':'통과 ')+(n-bad)+'/'+n);process.exit(bad?1:0);})();
