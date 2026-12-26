'use strict';
// R2660: 세이브 파일로 저장·이어하기. 출시 슬롯 코드(R73)·저장 어댑터(B1)·저장 보호(R1248)·EGO·페르소나·장비 실제 파일을 vm 에서 돌리고
// 엔진 restoreSave·serializeSave·saveGame 만 흉내 낸다. 헤드리스 CPU 검사(브라우저 화면은 r2660-browser.mjs).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),src=f=>fs.readFileSync(path.join(root,'client-source',f),'utf8'),html=fs.readFileSync(path.join(root,'runtime-text/index.html'),'utf8');
const inline=id=>html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)</script>'))[1];
const SAVE='storyworld.cpu.r2660',PREFIX='storyworld.hospital-three-pc.maze.v11:'+SAVE+'.slot-r73.',SCOPE='hapil.storyworld.depth-full.20261008';
const GEAR='storyworld.r1032.gear',EGO='storyworld.r1046.ego',PERSONA='storyworld.r1113.personaHero',REC='storyworld.r950.finale.rec',GROWTH='storyworld.r2530.growth';
const env=(o={})=>({version:6,scope:SCOPE,layer:'STORY',zone:'dist01',player:{hero:'hwando',hp:99,x:5,y:6,level:3},progress:{STORY:{hub:true},DREAM:{}},rooms:{},saveSlotR73:{version:1,slot:1,savedAt:'2026-12-25T00:00:00.000Z',transitionComplete:true},...o});
function tab(map,opt={}){
 class Storage{getItem(k){return map.has(k)?map.get(k):null;}setItem(k,v){if(h.full&&h.full(k))throw Error('QuotaExceededError');map.set(k,String(v));}removeItem(k){map.delete(k);}}
 const h={console,Storage,Blob,localStorage:new Storage(),toasts:[],SAVE,started:false,booted:true,loading:false,storyScene:null,modal:false,zone:'hub',layer:'STORY',room:null,player:null,time:10,cam:null,route:[],command:null,
  regionById:{hub:{title:'거점'},dist01:{title:'첫 지역'},dist02:{title:'둘째: 지역/끝'}},setInterval(){return 0;},clearInterval(){},setTimeout(){return 0;},clearTimeout(){},addEventListener(){},
  blocked:()=>false,toast(m){h.toasts.push(String(m));},$:()=>null,openPanel(s){h.panel=s;},closePanel(){h.closed=(h.closed||0)+1;},buttons:{},button(id,f){h.buttons[id]=f;},escapeHTML:s=>String(s).replace(/</g,'&lt;'),
  showTitle(){h.title=(h.title||0)+1;},showMenu(){},showSettings(){},loadLocal(){},warn(){},downloads:[],download(d,n,t){h.downloads.push({d,n,t});},exportSave(){h.baseExport=(h.baseExport||0)+1;},
  normalizeSave3(x){if(!x.player||!h.regionById[x.zone])throw Error('알 수 없는 지역입니다.');return x;}};
 h.window=h;h.normalSaveKeyR73=(k='save')=>h.__STORYWORLD_SAVE_SLOTS_R73__?.key(k)||SAVE;
 h.serializeSave=()=>({...env(),layer:h.layer,zone:h.zone,player:{...h.player},saveSlotR73:undefined});
 h.restoreSave=async raw=>{const m=h.fail;h.fail=null;if(raw.cheat777?.active)h.cheatRestored=true;if(m==='false')return false;if(m==='throw')throw Error('주입한 실패');
  h.player={...raw.player};h.zone=raw.zone;h.layer=raw.layer;h.room={id:raw.zone,layer:raw.layer,exploration:{floorCells:[]}};h.started=true;};
 h.saveGame=()=>{if(h.survival)return true;if(!h.started||!h.player)return false;try{h.__STORYWORLD_TEST_STORAGE_B1__.store.setItem(h.normalSaveKeyR73(),JSON.stringify(h.serializeSave()));return true;}catch(_){return false;}};
 h.enterRegion=async()=>true;if(opt.cheat)h.__STORYWORLD_CHEAT777__={active:()=>true,leave:async()=>true};if(opt.coop)h.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host'};
 vm.createContext(h);const run=(c,f)=>vm.runInContext(c,h,{filename:f});run(inline('hospital-b1-test-storage'),'b1');run(inline('save-slots-r73'),'r73');
 for(const f of ['ego-sovereign-r1046-data.js','ego-sovereign-r1046.js','persona-hero-r1113.js','gear-r1032.js','save-file-r2660.js','save-guard-r1248.js'])run(src(f),f);
 h.S=h.__STORYWORLD_SAVE_SLOTS_R73__;h.F=h.__STORYWORLD_SAVE_FILE_R2660__;return h;}
const slot=(map,n)=>{const t=map.get(PREFIX+n);return t?JSON.parse(t):null;},put=(map,n,o)=>map.set(PREFIX+n,JSON.stringify(env(o)));
const gear=(frags,seal=0,cleared=[])=>JSON.stringify({frags,seal,rose:0,weapon:{},cleared});
let pass=0,fail=0;async function test(n,f){try{await f();pass++;console.log('PASS',n);}catch(e){fail++;console.log('FAIL',n,'\n  ',String(e.message).split('\n').slice(0,5).join('\n   '));}}
const played=async(map=new Map())=>{put(map,1);map.set(PREFIX+'active','1');const t=tab(map);assert.equal(await t.loadLocal(),true);return t;};
(async()=>{
await test('저장: 방금까지의 진행이 파일에 담기고 슬롯과 같다',async()=>{const map=new Map(),t=await played(map);t.player.hp=77;t.player.level=12;t.exportSave();
 assert.equal(t.downloads.length,1);const f=JSON.parse(t.downloads[0].d);assert.equal(f.player.hp,77);assert.equal(slot(map,1).player.hp,77);assert.match(t.downloads[0].n,/^합일몽세_세이브_첫 지역_Lv12_\d{8}-\d{4}\.json$/);assert.equal(f.scope,SCOPE);});
await test('저장: 파일 이름에 쓸 수 없는 글자는 뺀다',async()=>{const t=await played();t.zone='dist02';t.room.id='dist02';t.exportSave();assert.ok(!/[\\/:*?"<>|]/.test(t.downloads[0].n),t.downloads[0].n);});
await test('다른 PC: 빈 저장소에서 파일만으로 이어 하고 공용 성장도 따라온다',async()=>{const a=new Map([[GEAR,gear(40,3,['DREAM:x'])],[EGO,'{"on":true}'],[PERSONA,'{"on":true}'],[REC,'{"normal":{"t":1}}'],[GROWTH,'{"seen":5,"log":[]}']]),t=await played(a);t.player.level=9;t.exportSave();
 const b=new Map(),u=tab(b);assert.equal(await u.F.resume(u.F.read(t.downloads[0].d),1),true);
 assert.equal(u.player.level,9);assert.equal(u.zone,'dist01');assert.equal(b.get(PREFIX+'active'),'1');const g=JSON.parse(b.get(GEAR));assert.equal(g.seal,3);assert.equal(g.frags,40);assert.deepEqual(g.cleared,['DREAM:x']);
 assert.equal(u.__STORYWORLD_GEAR_R1032__.frags(),40,'새로 고침 없이 바로 반영');assert.equal(JSON.parse(b.get(EGO)).on,true);assert.equal(u.__STORYWORLD_PERSONA_HERO_R1113__.unlocked(),true);assert.equal(JSON.parse(b.get(REC)).normal.t,1);
 assert.ok(!b.get(PREFIX+1).includes('saveFileR2660'),'슬롯에는 파일 전용 묶음이 남지 않는다');
 const again=tab(b);assert.equal(await again.loadLocal(),true);assert.equal(again.player.level,9,'새로 열어도 이어진다');});
await test('예전에 내려받은 파일(공용 성장 없음)도 이어진다',async()=>{const m=new Map(),u=tab(m);assert.equal(await u.F.resume(u.F.read(JSON.stringify(env({player:{hero:'hwando',hp:50,x:1,y:1,level:4}}))),2),true);assert.equal(u.S.inspect().active,2);assert.equal(slot(m,2).player.level,4);});
await test('BOM 이 붙은 파일도 읽는다',async()=>{const u=tab(new Map());assert.equal(u.F.read('\ufeff'+JSON.stringify(env())).zone,'dist01');});
for(const [n,x] of [['빈 파일',''],['JSON 아님','hello'],['잘린 파일',JSON.stringify(env()).slice(0,80)],['다른 JSON','{"a":1}'],['null','null'],['배열','[]'],['없는 지역',JSON.stringify(env({zone:'nowhere'}))],['영웅 정보 없음',JSON.stringify(env({player:null}))],['너무 큰 파일',' '.repeat(12*1024*1024+1)]])
 await test('거절: '+n+' — 아무것도 바뀌지 않는다',async()=>{const m=new Map(),t=await played(m),b=new Map(m);let e=null;try{t.F.read(x);}catch(v){e=v;}assert.ok(e,'거절해야 함');assert.match(e.message,/[가-힣]/);assert.deepEqual([...m],[...b]);
  await t.F.pick({size:x.length,text:async()=>x});assert.ok(t.panel.includes('이어 할 수 없는 파일'),'안내 창');assert.deepEqual([...m],[...b]);});
await test('있던 슬롯: 그 진행은 이전 진행으로 남고 다른 슬롯은 그대로',async()=>{const m=new Map();put(m,1);put(m,2,{player:{hero:'hwando',hp:22,x:1,y:1,level:2}});put(m,3,{zone:'dist02'});m.set(PREFIX+'active','1');const t=tab(m);await t.loadLocal();const three=m.get(PREFIX+3),one=slot(m,1).player.hp;
 assert.equal(await t.F.resume(t.F.read(JSON.stringify(env({player:{hero:'hwando',hp:60,x:1,y:1,level:30}}))),2),true);assert.equal(slot(m,2).player.level,30);assert.equal(JSON.parse(m.get(PREFIX+'2.previous')).player.level,2);assert.equal(m.get(PREFIX+3),three);assert.equal(slot(m,1).player.hp,one);});
await test('하던 슬롯에 덮을 때: 방금까지의 진행이 이전 진행으로 남는다',async()=>{const m=new Map(),t=await played(m);t.player.level=8;assert.equal(await t.F.resume(t.F.read(JSON.stringify(env({player:{hero:'hwando',hp:60,x:1,y:1,level:30}}))),1),true);assert.equal(JSON.parse(m.get(PREFIX+'1.previous')).player.level,8);assert.equal(t.player.level,30);assert.equal(m.has(PREFIX+'1.conflict-r1248'),false);});
for(const mode of ['false','throw'])await test('불러오기 실패('+mode+'): 하던 게임·슬롯·이전 진행·공용 성장이 그대로',async()=>{const m=new Map([[GEAR,gear(1)]]);put(m,2,{player:{hero:'hwando',hp:22,x:1,y:1,level:2}});m.set(PREFIX+'2.previous','옛것');const t=await played(m),two=m.get(PREFIX+2);t.fail=mode;
 assert.equal(await t.F.resume(t.F.read(JSON.stringify({...env({player:{hero:'hwando',hp:1,x:1,y:1,level:30}}),saveFileR2660:{gear:JSON.parse(gear(500,7))}})),2),false);assert.equal(m.get(PREFIX+2),two);assert.equal(m.get(PREFIX+'2.previous'),'옛것');assert.equal(m.get(PREFIX+'active'),'1');assert.equal(t.player.level,3);assert.equal(t.__STORYWORLD_GEAR_R1032__.frags(),1);});
await test('저장 공간 부족: 불러오기를 멈추고 하던 것을 지킨다',async()=>{const m=new Map(),t=await played(m),b=m.get(PREFIX+1);t.full=k=>k===PREFIX+3;assert.equal(await t.F.resume(t.F.read(JSON.stringify(env())),3),false);assert.equal(m.has(PREFIX+3),false);assert.equal(m.has(PREFIX+'3.previous'),false);assert.equal(t.S.inspect().active,1);assert.equal(JSON.parse(b).zone,slot(m,1).zone);});
await test('저장 공간이 가득해도 파일에는 지금 진행이 담긴다',async()=>{const m=new Map(),t=await played(m);t.player.level=44;t.full=()=>true;t.exportSave();assert.equal(JSON.parse(t.downloads[0].d).player.level,44);});
await test('무한생존 중: 생존 방이 아니라 저장된 이야기가 담긴다',async()=>{const m=new Map(),t=await played(m);t.survival=true;t.player.level=99;t.exportSave();assert.equal(JSON.parse(t.downloads[0].d).player.level,3);});
await test('시작 전 첫 화면에서도 고른 슬롯을 파일로 저장한다, 빈 슬롯은 안내만',async()=>{const m=new Map();put(m,2,{player:{hero:'hwando',hp:22,x:1,y:1,level:2}});const t=tab(m);t.F.save(2);assert.equal(JSON.parse(t.downloads[0].d).player.level,2);t.F.save(3);assert.equal(t.downloads.length,1);assert.ok(t.toasts.length);});
await test('공용 성장: 낮은 파일로 줄지 않고, 같은 파일을 거듭 불러도 불어나지 않는다',async()=>{const m=new Map([[GEAR,gear(5,4,['a'])]]),t=tab(m),f=o=>t.F.read(JSON.stringify({...env(),saveFileR2660:o}));
 await t.F.resume(f({gear:JSON.parse(gear(90,1,['b']))}),1);let g=JSON.parse(m.get(GEAR));assert.equal(g.seal,4);assert.equal(g.frags,5);assert.deepEqual(g.cleared.sort(),['a','b']);
 const same=f({gear:g});await t.F.resume(same,1);await t.F.resume(same,1);const k=JSON.parse(m.get(GEAR));assert.equal(k.frags,5);assert.equal(k.seal,4);});
await test('공용 성장 묶음이 망가져 있어도 진행은 이어진다',async()=>{for(const bad of [null,7,'x',[],{gear:'x',rec:[1],ego:{},growth:null},{gear:{frags:-9,seal:99}}]){const m=new Map(),t=tab(m);assert.equal(await t.F.resume(t.F.read(JSON.stringify({...env(),saveFileR2660:bad})),1),true);assert.equal(t.__STORYWORLD_EGO_SOVEREIGN_R1046__.unlocked(),false);assert.ok(t.__STORYWORLD_GEAR_R1032__.levels().seal<=7);}});
await test('777 시험 저장: 내보내기·불러오기는 예전 길, 일반 슬롯을 건드리지 않는다',async()=>{const m=new Map();put(m,1);const b=m.get(PREFIX+1),t=tab(m,{cheat:true});t.exportSave();assert.equal(t.baseExport,1);const x=JSON.stringify(env({cheat777:{active:true}}));await t.F.pick({size:x.length,text:async()=>x});assert.equal(t.cheatRestored,true);assert.equal(m.get(PREFIX+1),b);});
await test('함께 하기 중에는 불러오지 않는다',async()=>{const m=new Map(),t=tab(m,{coop:true});const x=JSON.stringify(env());await t.F.pick({size:x.length,text:async()=>x});assert.equal(m.has(PREFIX+1),false);assert.ok(!/data-file-slot/.test(t.panel||''));});
await test('고르는 창: 파일 내용·세 슬롯이 보이고 빈 슬롯을 먼저 권한다',async()=>{const m=new Map();put(m,1);const t=tab(m),x=JSON.stringify(env({zone:'dist02'}));await t.F.pick({size:x.length,text:async()=>x});assert.ok(t.panel.includes('둘째: 지역/끝'));assert.equal((t.panel.match(/data-file-slot/g)||[]).length,3);assert.match(t.panel,/data-file-slot="2" class="primary"/);assert.equal(m.has(PREFIX+2),false,'고르기 전에는 쓰지 않는다');});
await test('연결: 스크립트 태그·문구·파일 칸이 새 길로 간다',async()=>{assert.match(html,/\n<script src="\.\/save-file-r2660\.js"><\/script>\n/);assert.match(html,/__STORYWORLD_SAVE_FILE_R2660__\?\.pick/);assert.match(html,/id="campaignImport54">세이브 파일로 이어하기</);
 assert.match(src('hud-menu-r339.js'),/'menuExport','세이브 파일 내보내기'\],\['menuLoad','세이브 파일로 이어하기'/);for(const f of ['save-file-r2660.js','gear-r1032.js','hud-menu-r339.js'])assert.equal(src(f),fs.readFileSync(path.join(root,'runtime-text',f),'utf8'),f);});
console.log(`\nR2660 cpu ${pass}/${pass+fail}`);process.exitCode=fail?1:0;
})();
