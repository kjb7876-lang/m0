// R1479 CPU 검사: 사몽 대면 구역 스토리텔러(RF-1 선생님의 빈 얼굴, RG-3 스토리텔러의 마지막 선)가 "안 죽는" 까닭과 끝내는 길.
//  · 대면 보스는 진술 표식을 다 적기 전까지 체력이 절반(solve.floor) 아래로 내려가지 않는다(설계).
//  · 그런데 두 구역의 풀이 안내가 '체력으로 쓰러지지 않는다'를 말하지 않아 왜 안 죽는지 알 수 없었다 → 안내 앞에 그 말과 표식 진행(k/N)을 붙인다.
//  · 표식을 차례대로 쓰면 실제 모듈의 use()·crack() 이 보스를 풀어 주고(hp 0) 구역을 끝낸다(clear) — 막힘 없음.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const SRC=path.join(__dirname,'..','..','client-source');
const results=[];const check=(name,ok,detail='')=>{results.push({name,ok:!!ok});console.log((ok?'PASS ':'FAIL ')+name+(ok||!detail?'':' :: '+detail));};
const atlas={path:'a.webp',width:8,height:8,sha256:'0',styles:{garden:{floorRect:[0,0,1,1],wallRect:[0,0,1,1]},domestic:{floorRect:[0,0,1,1],wallRect:[0,0,1,1]},clinical:{floorRect:[0,0,1,1],wallRect:[0,0,1,1]},forge:{floorRect:[0,0,1,1],wallRect:[0,0,1,1]}}};
const toasts=[];
const sb={console,Math,JSON,Date,Set,Map,Object,Array,Number,String,Boolean,Symbol,Error,performance:{now:()=>0},matchMedia:()=>({matches:false}),setTimeout,clearTimeout,
 StoryArtR74:{atlases:{materials:atlas}},document:{getElementById:()=>null,querySelector:()=>null,createElement:()=>({style:{}}),head:{appendChild(){}}},localStorage:{getItem:()=>null,setItem(){}},
 toast:(t)=>toasts.push(String(t)),saveGame:()=>{},time:0};
sb.window=sb;vm.createContext(sb);
for(const f of ['samong-text-r103.js','samong-zones-r115-data.js','samong-zones-r115.js','samong-r103.js'])vm.runInContext(fs.readFileSync(path.join(SRC,f),'utf8'),sb,{filename:f});
const Z=sb.__STORYWORLD_SAMONG_ZONES_R115__,SM=sb.__STORYWORLD_SAMONG_R103__;
check('modules loaded (zones + samong state)',Z&&SM&&typeof SM.state==='function'&&SM.state());
const src=fs.readFileSync(path.join(SRC,'samong-zones-r115.js'),'utf8');
check('source: floor message goes through floorHint (R1479)',/say\(z\.solve\.hint\?floorHint\(z,b\)/.test(src)&&/function floorHint\(z,b\)/.test(src));
const all=Object.values(Z.chapters).flat();
for(const id of ['sz115-RF-1','sz115-RG-3']){
 const z0=all.find(z=>z.id===id);check(id+' exists, confront with statements and floor 0.5',z0&&z0.kind==='confront'&&(z0.solve?.statements||[]).length>0&&z0.solve.floor===.5);
 if(!z0)continue;const N=z0.solve.statements.length;
 // 스토리텔러가 이 구역의 보스인지(RF-1 은 장 보스, RG-3 은 구역 보스)
 check(id+' boss is 스토리텔러',(z0.boss?.name||'스토리텔러')==='스토리텔러');
 delete SM.state().zoneSolve[id];
 const dais={x:15.5,y:15.5};const boss={id:'b1',name:'스토리텔러',hp:1000,maxHp:1000,boss:true,samongBoss:true,spawnState:'active'};
 const r={id:'t',props:[],enemies:[boss],exploration:{samongR103:{dais},floorCells:[],entry:{x:41.5,y:41.5},exit:null},samongR103:{zone:id,bossUp:true,boss:'b1'}};
 const z={...z0,rooms:[],props:[],clues:[]};
 try{Z.dress(r,z,{});}catch(e){}
 const st=r.props.filter(p=>p.r115Stmt!=null).sort((a,b)=>a.r115Stmt-b.r115Stmt);
 check(id+' '+N+' statement markers placed',st.length===N,String(st.length));
 let cleared=0;const api={boss:()=>r.enemies.find(e=>e.id==='b1')||null,record:()=>true,clear:()=>{cleared++;},addProp:p=>r.props.push(p),removeProp:()=>{},spawn:()=>null,burst:()=>{},wander:()=>{},sight:()=>true};
 sb.room=r;
 // 1) 큰 피해 → 절반에서 멈추고 안내가 뜬다
 toasts.length=0;sb.time=10;boss.hp=120;Z.tick(r,z0,.016,api);
 check(id+' boss HP held at 50% while statements remain',boss.hp===500,String(boss.hp));
 const msg=toasts[toasts.length-1]||'';
 check(id+' hint says 스토리텔러는 체력으로 쓰러지지 않습니다',msg.includes('스토리텔러는 체력으로 쓰러지지 않습니다'),msg);
 check(id+' hint keeps the zone hint and shows progress (0/'+N+')',msg.includes(z0.solve.hint.split(' · ')[0])&&msg.endsWith('(0/'+N+')'),msg);
 check(id+' hint shows the interact key, not a raw E',!/(^|[^A-Za-z0-9])E(?![A-Za-z0-9])/.test(msg.replace(/\(\d+\/\d+\)$/,''))||/\bC\b/.test(msg),msg);
 // 2) 순서 어기면 막히지 않고 안내만
 if(N>1){toasts.length=0;Z.use(st[N-1],api);check(id+' out-of-order marker only tells the order',SM.state().zoneSolve[id].stmt===0&&toasts.some(t=>t.includes('차례대로')));}
 // 3) 차례대로 적으면 풀린다
 for(let i=0;i<N;i++){sb.time=20+i*7;Z.use(st[i],api);if(i<N-1){boss.hp=10;Z.tick(r,z0,.016,api);check(id+' after '+(i+1)+'/'+N+' still held and progress shown',boss.hp===500&&(toasts[toasts.length-1]||'').endsWith('('+(i+1)+'/'+N+')'),toasts[toasts.length-1]);}}
 check(id+' all statements → boss released (hp 0, dead) and zone cleared',boss.hp===0&&boss.r115Released&&boss.deadRecorded&&boss.spawnState==='dead'&&cleared===1,JSON.stringify({hp:boss.hp,rel:boss.r115Released,cleared}));
 toasts.length=0;boss.hp=0;Z.tick(r,z0,.016,api);check(id+' no floor after release',boss.hp===0&&!toasts.length);
}
// 이미 '쓰러지지 않는다'를 말하는 구역은 같은 말을 두 번 붙이지 않는다(예: M-1 미카엘라, S-04 16층).
for(const id of ['sz115-M-1','sz115-S04-14']){const z0=all.find(z=>z.id===id);if(!z0)continue;delete SM.state().zoneSolve[id];
 const boss={id:'b1',name:'보스',hp:1000,maxHp:1000};const r={props:[],enemies:[boss],exploration:{samongR103:{dais:{x:15.5,y:15.5}}},samongR103:{zone:id,bossUp:true,boss:'b1'}};sb.room=r;sb.time=100;toasts.length=0;
 boss.hp=1;Z.tick(r,z0,.016,{boss:()=>boss});const msg=toasts[toasts.length-1]||'';
 check(id+' hint not doubled, progress shown',!msg.includes('체력으로 쓰러지지 않습니다')&&/\(0\/\d+\)$/.test(msg),msg);}
const bad=results.filter(r=>!r.ok);console.log(JSON.stringify({total:results.length,failed:bad.length}));process.exit(bad.length?1:0);
