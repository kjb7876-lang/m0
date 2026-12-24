// R2275 CPU 검사 2: 다른 보스의 몸 번호(nativeId)를 빌린 사몽 보스가 쓰러질 때, 번호 주인의 옛 소멸 그림(R92)이 그 자리에 섰던 것.
//  예: 사몽 P-2 '코어 아래의 검은 뿌리'(dist00-boss 를 빌림)를 처치하면 붉은 날개의 '뿌리의 문지기'가 나타나 재가 되었다. 사몽역행 '첫 번째 나팔'(c102-boss)도 같은 길.
//  ① 이름이 다르면 R92 를 틀지 않고 엔진 죽음(제 몸)을 막지 않음. ② 이름이 같으면(앞뒤에 말이 붙어도) 예전처럼 R92. ③ 이름을 모르면 예전 그대로.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else n++;};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const src=rd('client-source/visual-r92-boss.js'),INDEX=JSON.parse(rd('runtime-text/assets/r92/boss/index.json'));
async function die(nid,name,index=INDEX){const c={Math,String,Number,Array,Object,JSON,Map,Set,Date,Error,Promise,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem(){}},document:{getElementById:()=>null}};
 c.window=c;c.StoryPhase1={};c.fetch=()=>Promise.resolve({ok:true,json:()=>Promise.resolve(index)});vm.createContext(c);
 vm.runInContext(`var time=0,zone='z',room={enemies:[]},__d=[],ctx={};function addImage(){}function readyImage(){return {};}function project(x,y){return {x,y};}function actorHeight(){return 60;}
  function drawAssetFrame3(p){__d.push(p);return true;}function drawEnemy(){}function killEnemy(e){e.hp=0;e.deadRecorded=true;}function drawBurnDeath3(f){__d.push('엔진 '+f.bodyPath);}function drawHero(){}`,c);vm.runInContext(src,c);
 c.drawEnemy({id:'w',hp:1});await new Promise(r=>setImmediate(r));const e={id:'b1',nativeId:nid,name,boss:true,hp:5,x:1,y:1};c.drawEnemy(e);c.killEnemy(e);
 const out=[];for(let i=0;i<10;i++){vm.runInContext('time+=.05;__d.length=0',c);c.drawEnemy(e);c.drawBurnDeath3({sourceId:e.id,bodyPath:'제 몸'});c.drawHero();out.push(...vm.runInContext('__d',c));}
 return {r92:out.filter(p=>/r92\/boss/.test(p)).length,own:out.filter(p=>p==='엔진 제 몸').length};}
(async()=>{
 // 사몽 표에서 R92 소멸 그림이 있는 번호를 빌린 보스를 모두 꺼내 잰다(목록을 손으로 적지 않음)
 const text=rd('client-source/samong-r103.js')+fs.readdirSync(path.join(R,'client-source')).filter(f=>/^samong-(?!r103)/.test(f)).map(f=>rd('client-source/'+f)).join('\n');
 const rows=[...text.matchAll(/name:'([^']+)',donor:\['[^']+','([^']+)'\]/g)].filter(m=>INDEX.bosses[m[2]]&&INDEX.bosses[m[2]].defaultOn);
 ok(rows.some(m=>m[1]==='코어 아래의 검은 뿌리')&&rows.some(m=>m[1]==='첫 번째 나팔'),'빌린 보스 목록 '+rows.map(m=>m[1]));
 for(const [,name,nid] of rows){const r=await die(nid,name);ok(r.r92===0,'① '+name+': 번호 주인의 옛 그림 '+r.r92);ok(r.own===10,'① '+name+': 제 몸으로 쓰러짐 '+r.own);}
 for(const [nid,b] of Object.entries(INDEX.bosses).filter(x=>x[1].defaultOn))for(const name of [b.name,'변형 '+b.name,b.name+' Ⅱ']){const r=await die(nid,name);ok(r.r92===10&&r.own===0,'② '+name+': R92 그대로 '+JSON.stringify(r));}
 let r=await die('dist00-boss',undefined);ok(r.r92===10,'③ 이름 없는 보스');const bare=JSON.parse(JSON.stringify(INDEX));delete bare.bosses['dist00-boss'].name;r=await die('dist00-boss','아무개',bare);ok(r.r92===10,'③ 표에 이름 없음');
 r=await die('c103-boss','스토리텔러');ok(r.r92===0&&r.own===10,'③ 꺼 둔 보스는 그대로 엔진');
 console.log(JSON.stringify({n:n+fail,fail}));process.exit(fail?1:0);})();
