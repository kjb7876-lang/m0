// R2166 — 함께 하기 손님이 강화 고르기 창을 Escape·뒤로 가기로 닫아도 '강화 고르기' 단추가 나타나고, 다음 강화도 계속 고를 수 있는지 본다.
//  협동 오버레이(survival-coop-r1149.js)를 가짜 중계·생존 본체에 붙여 실제 전환·스냅샷 길로 돌린다. 진짜 브라우저 두 대는 r1149-browser.mjs.
'use strict';const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const R=path.join(__dirname,'..','..');
let fails=0;const ok=(n,v,d)=>{if(!v)fails++;console.log((v?'PASS ':'FAIL ')+n+(v||d===undefined?'':' '+JSON.stringify(d)));};
const F='survival-coop-r1149.js',src=fs.readFileSync(path.join(R,'client-source',F),'utf8');
function boot(){
 const T={cards:[],timers:[],sent:[],over:false,made:[],now:1000,on:{},html:''};
 const el=()=>{const e={style:{},textContent:'',classList:{add(){},remove(){},toggle(){}},appendChild(){},setAttribute(){}};T.made.push(e);return e;};
 const g={console,setInterval:()=>({unref(){}}),setTimeout:(f,ms)=>{T.timers.push(f);return T.timers.length;},clearTimeout(){},performance:{now:()=>T.now},addEventListener(){},localStorage:{getItem:()=>null,setItem(){}},
  document:{getElementById:()=>null,createElement:el,querySelector:()=>null,querySelectorAll:s=>s==='.r1149Card'?T.cards:[],addEventListener(){},head:{appendChild(){}},body:{appendChild(){},classList:{add(){},remove(){},toggle(){}}}},
  modal:false,loading:false,zone:'hub',room:{enemies:[]},player:{upgrades:{},hp:100},time:0,UPGRADES:[{id:'vital',name:'생명',text:'t',max:10},{id:'power',name:'힘',text:'t',max:10},{id:'tempo',name:'속도',text:'t',max:10}],
  openPanel(html){g.modal=true;T.html=html;T.cards=[...String(html).matchAll(/data-pick="([^"]+)" data-kind="([^"]+)"/g)].map(m=>({dataset:{pick:m[1],kind:m[2]},disabled:false}));},closePanel(){g.modal=false;},toast(){}};
 g.window=g;
 const coop={guestEnter:()=>true,guestForce:()=>false,guestReady(){},guestSync(){},guestMob(){},leave(){},publicState:()=>null};
 g.__STORYWORLD_SURVIVAL_R600__={coop,here:()=>true,state:()=>({over:T.over}),pure:{pickThree:a=>a.slice(0,3)}};
 g.__STORYWORLD_COOP_SIM_R62__={mode:()=>'guest',receive:async()=>true,stop:async()=>{},inspect:()=>({selfId:'me',epoch:1}),players:()=>[],livingPlayers:()=>[]};
 g.__STORYWORLD_COOP_CLIENT_R62__={send:(t,p)=>{T.sent.push([t,p]);return true;},on:(k,f)=>{T.on[k]=f;},active:()=>true,inspect:()=>({selfId:'me',role:'guest'})};
 vm.runInNewContext(src,g);T.g=g;T.api=g.__STORYWORLD_SURVIVAL_COOP_R1149__;
 T.join=()=>g.__STORYWORLD_COOP_SIM_R62__.receive({type:'transition',regionId:T.api.pure.encodeRegion('ep1a09',{i:0,loop:0,diff:'normal'})});
 T.snap=(n,over)=>{T.now+=100;T.on.snapshot({state:{room:{sv1149:{pend:{me:n},over:!!over}}}});};
 T.badge=()=>{const b=T.made.find(e=>e.id==='r1149Pend');return !!b&&b.style.display!=='none'&&/강화 고르기/.test(b.textContent)?b:null;};
 T.open=()=>g.modal&&/기억이 선명해집니다/.test(T.html);T.flush=()=>{for(const f of T.timers.splice(0))f();};return T;}
(async()=>{
 ok('실행본이 원본과 같다',src===fs.readFileSync(path.join(R,'runtime-text',F),'utf8'));
 let t=boot();await t.join();t.snap(1);ok('레벨이 오르면 손님에게 고르기 창이 열린다',t.open()&&t.cards.length===3);ok('창이 열려 있는 동안 단추는 안 보인다',!t.badge());
 t.snap(1);ok('창이 열린 채 다음 소식이 와도 그대로다',t.open()&&!t.badge());
 t.snap(2);ok('고르는 중에 또 올라도 창을 새로 갈지 않고 단추도 없다',t.open()&&!t.badge());
 for(const [n,c]of[['Escape','closePanel()'],['뒤로 가기','closePanel(true)']]){t=boot();await t.join();t.snap(1);vm.runInContext(c,t.g);t.snap(1);
  ok(n+'로 닫으면 강화 고르기 단추가 나타난다',!!t.badge()&&!t.g.modal);
  const b=t.badge();if(b)b.onclick();ok(n+': 단추를 누르면 창이 다시 열리고 단추는 사라진다',t.open()&&!t.badge());
  if(t.cards[0]?.onclick)t.cards[0].onclick();ok(n+': 고르면 방장에게 한 번 보낸다',t.sent.filter(s=>s[0]==='command').length===1,t.sent);
  t.snap(0);ok(n+': 다 고르면 창도 단추도 없다',!t.g.modal&&!t.badge());}
 t=boot();await t.join();t.snap(1);t.g.closePanel();t.snap(1);t.snap(2);ok('닫은 뒤 다시 레벨이 오르면 창이 스스로 열린다',t.open()&&!t.badge());
 t=boot();await t.join();t.snap(1);t.g.closePanel();t.g.openPanel('<h2>메뉴</h2>');t.snap(1);ok('다른 창(메뉴)이 떠 있으면 그 창을 덮지 않는다',t.g.modal&&t.html==='<h2>메뉴</h2>');t.g.closePanel();t.snap(1);ok('메뉴를 닫으면 단추가 나타난다',!!t.badge());
 t=boot();await t.join();t.snap(2);t.cards[0].onclick();t.flush();ok('둘을 받았으면 하나 고른 뒤 다음 창이 이어 열린다(회귀)',t.open()&&t.sent.length===1);
 t=boot();await t.join();t.snap(1);t.snap(1,true);ok('판이 끝나면 고르기 창이 닫힌다(회귀)',!t.g.modal);
 t=boot();await t.join();t.snap(0);ok('고를 것이 없으면 창도 단추도 없다(경계)',!t.g.modal&&!t.badge());
 console.log('R2166 CPU: '+(fails?fails+' FAIL':'모두 통과'));process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
