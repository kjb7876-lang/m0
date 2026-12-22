// R1567 CPU 검사: 원래 중간보스가 쓰러진 뒤 붙는 '악성 사념체'(R1462)가 제단에서 안 불려 나와 이야기가 멈추던 버그.
//  실플레이(헤드리스, ep1a10): 마지막 중간보스가 죽는 순간 R78 구역 단계가 'exit' 로 넘어가고, 사념체는 그다음 tick 에 숨은 채로 붙는다.
//  R78 의 summon3 감싸기는 'boss' 단계가 아니면 우두머리 소환을 거절하므로 사념체가 영영 숨어 있었다.
//  기대: exit 단계에 산 우두머리가 새로 붙으면 'boss' 로 되돌아가 불려 나오고, 쓰러뜨리면 다시 exit. 진짜 R78·R1462 코드를 함께 돌린다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');let n=0,bad=0;const ok=(c,m)=>{if(c){n++;console.log('PASS',m);}else{bad++;console.log('FAIL',m);}};
for(const f of['world-combat-r78.js','thoughtform-r1462.js'])ok(rd('client-source/'+f)===rd('runtime-text/'+f),'실행본과 원본이 같음 '+f);
ok(/r96\/qa\/r1567\/r1567-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'pages.yml 이 이 검사를 돌림');
function env(zone,mids,o={}){const C={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,structuredClone,console,Error,performance:{now:()=>0},setTimeout:()=>1,localStorage:{getItem:()=>null,setItem:()=>{}}};C.window=C;C.cfg={zone,mids,on:o.on!==false};
 if(o.on===false)C.localStorage.getItem=k=>k==='storyworld.r1462.thoughtform'?'{"on":false}':null;
 vm.createContext(C);vm.runInContext(`
 var time=0,modal=false,loading=false,started=true,layer='STORY',zone=cfg.zone,projectiles=[],effects=[],world={},saves=0,summons=[],ctx={commands:[]},done=[],mode='off';
 var StoryPhase1={},regionById={[zone]:{records:[],bosses:[]}},player={x:15.5,y:13.5,hp:777,maxHp:777};
 var __STORYWORLD_COOP_SIM_R62__={mode:()=>'off'};
 var __STORYWORLD_WORLD_R74__={isOpen:()=>true,canUse:()=>true,use:()=>true};
 function actor(id,o){return{id:zone+':'+id,nativeId:id,name:id,x:15,y:12,homeX:15,homeY:12,hp:1000,maxHp:1000,defScale:1,spawnState:'hidden',boss:false,midboss:false,path:'a.webp',tags:[],combatProfile:{bodyBlock:{r:.4},hurtbox:{r:.4}},...o};}
 function makeRoom(id){return{id,layer:'STORY',engaged:false,encounterStage:'ready',activeEncounter:'',enemies:cfg.mids.map(m=>actor(m.id,{midboss:!m.boss,boss:!!m.boss})),
  exploration:{bossDoorId:'door-0',worldR78:{routeNodeIds:[],routeBranches:[],bossRoomNodeId:'b'},worldR74:{doors:[]},worldWardR81:{bossBounds:[8,6,26,20],gatherAnchor:{x:16,y:33},fieldAnchors:[{x:20,y:60}]}}};}
 function blocked(){return false;}function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}function layerKey(a,b){return (b||'STORY')+':'+a;}function completed(){return done.includes(zone);}
 function saveGame(){saves++;return true;}function toast(){}function interact(){return false;}function finishEncounter(){}function enterNarrative(){}function resumeScene3(){}function serializeSave(){return{};}
 async function restoreSave(){}async function enterRegion(){}function nextScenes(){return[];}var readScenes=new Set();function playScenes(a,f){f();}function completeRegion(z){done.push(z);}
 function summon3(rows,stage){if(room.engaged)return false;room.engaged=true;room.encounterStage='active';room.activeEncounter=stage;for(const e of rows)e.spawnState='active';summons.push(rows.map(e=>e.nativeId).join('+'));return true;}
 function killEnemy(e){e.hp=0;e.deadRecorded=true;e.spawnState='dead';}
 function $(){return null;}function drawEnemy(){}function project(x,y){return{x:x*32,y:y*16};}function readyImage(){return null;}function addImage(){}function hurt(){return'hit';}function updateHUD(){}var document={getElementById:()=>null};function drawEffect(){}
 function tick(dt){time+=dt;}
 var room={id:'x',layer:'STORY',enemies:[]};`,C);
 for(const f of['world-combat-r78.js','thoughtform-r1462.js'])vm.runInContext(rd('client-source/'+f),C);
 vm.runInContext('room=makeRoom(zone);world[zone]=room;',C);
 C.run=s=>vm.runInContext(s,C);C.tk=k=>{for(let i=0;i<k;i++)C.run('tick(.05)');};C.ph=()=>C.run('__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase');C.kill=id=>C.run(`killEnemy(room.enemies.find(e=>e.nativeId===${JSON.stringify(id)}))`);C.live=()=>C.run("room.enemies.filter(e=>(e.boss||e.midboss)&&e.hp>0).map(e=>e.nativeId+':'+e.spawnState).join(',')");
 // 문 이야기를 지나 보스 단계로
 C.door=()=>{C.tk(1);for(let i=0;i<3&&C.ph()!=='door';i++)C.run('__STORYWORLD_WORLD_COMBAT_R78__.settle()');C.run("room.exploration.worldR74.doors=[{id:'door-0',x:15,y:13,width:2,depth:1,reach:3},{id:'door-2',x:60,y:60,width:2,depth:1,reach:3}];interact()");};return C;}
const Z=[['ep1a10',[{id:'mb-ep1a10'}],['r1462-sn01']],['u202',[{id:'u202-mid'}],['r1462-sn02']],['murder01',[{id:'mb-murder01'}],['r1462-sn04']],['murder02',[{id:'mb-murder02'}],['r1462-sn05','r1462-sn17']],['murder04',[{id:'murder04-mid'}],['r1462-sn06']],['ep1b01',[{id:'mb-ep1b01'}],['r1462-sn14']]];
for(const [z,mids,sn] of Z){const C=env(z,mids);C.door();ok(C.ph()==='boss',z+' 문을 열면 보스 단계');C.tk(2);ok(C.live()===mids[0].id+':active',z+' 원래 중간보스가 먼저 나옴 '+C.live());C.kill(mids[0].id);
 for(const id of sn){C.tk(4);ok(C.live()===id+':active',z+' 사념체 '+id+' 가 불려 나옴: '+C.live()+' 단계 '+C.ph());ok(C.ph()==='boss',z+' 싸우는 동안 보스 단계(출구 문 닫힘): '+C.ph());C.kill(id);}
 C.tk(6);ok(C.ph()==='exit'&&C.live()==='',z+' 다 쓰러뜨리면 출구 단계: '+C.ph()+' '+C.live());ok(C.run("room.enemies.filter(e=>/^r1462/.test(e.nativeId)).length")===sn.length,z+' 사념체는 한 번씩만');
 C.run('player.x=60;player.y=60;');C.run('interact()');C.tk(4);ok(C.ph()==='done'&&C.live()==='',z+' 출구에서 지역이 끝남: '+C.ph());}
{const C=env('ep1a10',[{id:'mb-ep1a10'}],{on:false});C.door();C.tk(2);C.kill('mb-ep1a10');const s=C.run('saves');C.tk(40);ok(C.ph()==='exit'&&C.live()==='','사념체 끔: 그대로 출구 단계');ok(C.run('saves')===s,'출구 단계에서 저장을 되풀이하지 않음');}
{const C=env('ep1a10',[{id:'mb-ep1a10'}]);C.run('player.x=40;player.y=40');C.door();C.run('player.x=15;player.y=13;');C.run('interact()');C.tk(2);C.kill('mb-ep1a10');C.run('player.x=40;player.y=40');C.tk(6);ok(C.ph()==='boss'&&C.live()==='r1462-sn01:hidden','보스 구역 밖이면 숨은 채 기다림: '+C.ph()+' '+C.live());C.run('player.x=15;player.y=13');C.tk(3);ok(C.live()==='r1462-sn01:active','다시 들어오면 나옴: '+C.live());}
{const C=env('dist04',[{id:'d-boss',boss:true}]);C.door();C.tk(2);C.kill('d-boss');C.tk(5);ok(C.ph()==='exit','사념체 없는 지역은 전과 같음');C.run("room.enemies.push(actor('w',{midboss:true,wardChampionR81:true,spawnState:'active'}))");C.tk(5);ok(C.ph()==='exit','정예(ward-champion)는 단계를 되돌리지 않음');}
console.log(bad?`FAILED ${bad} / ${n+bad}`:`ALL PASS ${n}`);process.exit(bad?1:0);
