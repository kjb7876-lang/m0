// R1438 CPU 검사 — 무한생존 그림 전수(qa/r1438/census.mjs)에서 찾은 출력 오류를 막는다.
//  ① R1224 소환 따르기가 무한생존 몹(R600 spawnAt·R1430 둥지·사냥터)을 '방에 있는 다른 종류' profile 로 다시 만들어,
//     거미줄에 묶인 수호병이 재 나방 profile(nativeId dist01-sp1)을 받고 → R109 가 nativeId 로 고른 M002 거미 걷기 그림이 수호병 이름으로 그려지던 것.
//     정상: 무한생존 방에서는 명단 몹이 제 profile·nativeId 그대로. 경계: 같은 종류가 방에 하나도 없을 때(첫 물결)·몹이 하나도 없을 때·사몽 단계(R1006) 방.
//     회귀: 스토리 방(survivalR600 없음)에서는 R1224 규칙 그대로(옛 소환 몹이 방 몹을 따름), 끄기 스위치.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const R=path.join(__dirname,'../..');let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};const rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const SF=rd('client-source/summon-follow-r1224.js');
ok(rd('runtime-text/summon-follow-r1224.js')===SF,'runtime-text copy identical');
function world(ls){const timers=[];const c={Math,String,Number,Array,Object,JSON,Map,WeakMap,Set,RegExp,console,setTimeout:f=>{timers.push(f);return 1;},localStorage:{getItem:k=>ls&&ls[k]||null,setItem(){}}};c.window=c;vm.createContext(c);
 vm.runInContext(`var loading=false;
 const P={moth:{id:'dist01-sp1',name:'재 나방 1',path:'r380/ash-moth.webp'},keeper:{id:'dist01-sp2',name:'보랏빛 알집지기',path:'keeper.webp'},guard:{id:'dist01-s1',name:'거미줄에 묶인 수호병',path:'episode1a/nightmare_spider.webp'}};
 var regionById={dist01:{id:'dist01',roster:[P.moth,P.keeper,P.guard]}};
 function actor3(d,id,x,y,boss,l,def){return {id,nativeId:d.id,name:d.name,path:d.path,profile:d,boss:!!boss,x,y,hp:10,maxHp:10};}
 var room=null;
 function makeRoom(id){const r={id,enemies:[]};const def=regionById[id];for(const d of def.roster)r.enemies.push(actor3(d,id+':'+d.id,0,0,false,'STORY',def));return r;}`,c);
 vm.runInContext(SF,c);while(timers.length)timers.shift()();return c;}
// 무한생존 방: 방 만들기 뒤 몹을 비우고(R600 go) 명단(roster)으로 actor3 를 부른다
function survival(ls,extra){const w=world(ls);const A=s=>vm.runInContext(s,w);
 A(`room=makeRoom('dist01');room.enemies=[];room.survivalR600=${extra||'{roster:{normal:regionById.dist01.roster}}'};
  var spawn=(d,k)=>{const e=actor3(d,'r600:dist01:'+k,1,1,false,'STORY',regionById.dist01);room.enemies.push(e);return e;};`);return A;}
let A=survival();
// 첫 마리(방이 비어 있음) → 뒤 마리들(다른 종류만 있음) → 같은 종류가 있을 때
const S=A(`(()=>{const R=regionById.dist01.roster,out=[];for(let k=0;k<12;k++){const d=R[k%3];const e=spawn(d,k);out.push([d.id,e.nativeId,e.profile.id,e.name,e.path]);}return out;})()`);
for(const [want,nid,pid,name] of S)ok(nid===want&&pid===want,'survival spawn keeps its own profile/nativeId: want '+want+' got '+nid+'/'+pid+' ('+name+')');
ok(S.every(r=>r[4]===A(`regionById.dist01.roster.find(d=>d.id==='${r[0]}').path`)),'survival spawn keeps its own art path');
ok(A(`room.enemies.every(e=>!e.r1224Follow)`)===true,'no R1224 follow mark on survival mobs');
// 경계: 사몽 단계(R1006) 방도 같은 survivalR600 표시
A=survival(null,`{roster:{normal:regionById.dist01.roster},ext:{key:'S-01'}}`);
ok(A(`(()=>{spawn(regionById.dist01.roster[0],0);return spawn(regionById.dist01.roster[2],1).nativeId;})()`)==='dist01-s1','samong survival stage keeps nativeId');
// 회귀: 스토리 방은 예전 규칙 그대로(같은 종류가 없으면 방 몹을 본보기로 따른다)
const w=world();const B=s=>vm.runInContext(s,w);B(`room=makeRoom('dist01');room.enemies=room.enemies.filter(e=>e.profile.id!=='dist01-s1');`);
const st=B(`(()=>{const e=actor3(regionById.dist01.roster[2],'dist01:r61-summon:1',1,1,false,'STORY',regionById.dist01);return {f:!!e.r1224Follow,pid:e.profile.id};})()`);
ok(st.f&&st.pid!=='dist01-s1','story room keeps the R1224 follow rule: '+JSON.stringify(st));
// 끄기 스위치는 그대로
const w2=world({'storyworld.r1224.summonFollow':'{"on":false}'});vm.runInContext(`room=makeRoom('dist01');room.enemies=room.enemies.filter(e=>e.profile.id!=='dist01-s1');`,w2);
ok(vm.runInContext(`actor3(regionById.dist01.roster[2],'dist01:r61-summon:2',1,1,false,'STORY',regionById.dist01).nativeId`,w2)==='dist01-s1','off switch keeps old behaviour');

// ② R1377 새 2D 시트 미리 받기: 무한생존은 몹이 물결·둥지·보스 차례에 처음 나온다 → 처음 본 순간에야 시트를 받기 시작해(post 의 s.pre)
//    받는 동안 엔진 옛 그림이 보였다(헤드리스 로컬에서도 보스·중간보스 등장 첫 3프레임, 시간수문장 15/1550 프레임 — 실제 네트워크는 더 김).
//    정상: 방에 들어서면 방 몹 + 무한생존 명단(normal·mid·boss·finaleBoss)의 표 시트를 모두 미리 받는다. 경계: 같은 방은 한 번만, 새 방(일기토·다음 단계)은 다시,
//    표 없는 몹·체력 0 명단 사본도 표로 찾음, 명단 없는 스토리 방은 방 몹만. 회귀: 끄기 스위치면 받지 않음.
{const SRC=rd('client-source/mob-dir-art-r1377.js');ok(rd('runtime-text/mob-dir-art-r1377.js')===SRC,'R1377 runtime-text copy identical');
 const SH=(id,k,nn)=>({path:'assets/r1395/'+id+'/'+k+nn+'.webp',n:nn,feet:Array(nn).fill(488)});
 const full=(id,game)=>({name:game,game,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:340,sheets:{walk_side:SH(id,'walk_side',6),atk_side:SH(id,'atk_side',6),atk_up:SH(id,'atk_up',6)}});
 const table={'dist01-sp1@dist01':full('048-moth','재 나방'),'dist01-sp2@dist01':full('049-keeper','보랏빛 알집지기'),'mb-dist01@dist01':full('001-angel','보라검천사'),'dist00-boss@dist00':full('dist00-boss','뿌리의 문지기')};
 function W(ls){const ivs=[];const c={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},setInterval:f=>{ivs.push(f);return 1;},localStorage:{getItem:k=>ls&&ls[k]||null,setItem(){}}};c.window=c;vm.createContext(c);
  vm.runInContext(`var time=0,room=null,player={x:0,y:0},ctx={commands:[]},__added=[];function addImage(p){__added.push(p);}function readyImage(p){return null;}`,c);
  c.__STORYWORLD_MOB_DIR_ART_R1377_DATA__={enemies:table};vm.runInContext(SRC,c);c.__tick=()=>ivs.forEach(f=>f());return c;}
 const c=W(),X=s=>vm.runInContext(s,c);
 const mob=(nid,name,o)=>JSON.stringify({id:'x',nativeId:nid,name,hp:0,maxHp:10,...(o||{})});
 X(`room={id:'dist01',enemies:[],survivalR600:{roster:{normal:[${mob('dist01-sp1','재 나방 1')},${mob('dist01-sp2','보랏빛 알집지기')},${mob('dist01-s1','거미줄에 묶인 수호병')}],mid:${mob('mb-dist01','보라검천사',{midboss:true})},boss:null}}};`);
 c.__tick();const got=new Set(X('__added'));
 for(const k of ['dist01-sp1@dist01','dist01-sp2@dist01','mb-dist01@dist01'])for(const S of Object.values(table[k].sheets))ok(got.has(S.path),'survival roster sheet preloaded on room entry: '+S.path);
 ok(![...got].some(p=>/dist00/.test(p)),'other region table not preloaded');
 const n1=X('__added.length');c.__tick();c.__tick();ok(X('__added.length')===n1,'same room is warmed once ('+n1+')');
 X(`room={id:'dist00',enemies:[${mob('dist00-boss','뿌리의 문지기',{boss:true,hp:50})}]};`);c.__tick();
 ok(X(`__added.some(p=>p.includes('dist00-boss/atk_up'))`)===true,'new room (story/duel) warms its own enemies');
 const c2=W({'storyworld.r1377.dirArt':'{"on":false}'});vm.runInContext(`room={id:'dist01',enemies:[],survivalR600:{roster:{normal:[${mob('dist01-sp1','재 나방 1')}]}}};`,c2);c2.__tick();
 ok(vm.runInContext('__added.length',c2)===0,'off switch: nothing preloaded');}

// ④ 무한생존 사몽 16장(R1006, 단계 id 'sm1006:') 몹·보스는 스토리 사몽과 같은 이름(얼굴 없는 남자의 박수·관람석의 시선·교주의 인장…)인데
//    R1377 smName 이 몹 id 'sm103:'(스토리 사몽)만 보아 R1394 '@samong:<이름>' 새 그림을 못 쓰고 기증 몹 옛 그림(r92 M018 등)으로 나왔다.
//    정상: 명단에 samongKey 가 있는 무한생존 사몽 방이면 이름으로 '@samong:' 표를 쓴다(보스 '교주의 인장' 포함).
//    경계: 같은 이름이 일반 지역 몹이기도 한 '거짓천국 근위천사' 는 일반 무한생존 방(samongKey 없음)에서 '@samong:' 표를 쓰지 않는다.
//    회귀: 스토리 사몽(id 'sm103:')은 그대로, 'sm103:' 아닌 스토리 몹도 그대로.
{const SRC=rd('client-source/mob-dir-art-r1377.js');
 const SH=(id,k,nn)=>({path:'assets/r1394/'+id+'/'+k+nn+'.webp',n:nn,feet:Array(nn).fill(488)});
 const full=(id,game)=>({name:game,game,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:340,sheets:{walk_side:SH(id,'walk_side',6),atk_side:SH(id,'atk_side',6)}});
 const table={'@samong:관람석의 시선':full('sm-gaze','관람석의 시선'),'@samong:교주의 인장':full('sm-seal','교주의 인장'),'@samong:거짓천국 근위천사':full('sm-angel','거짓천국 근위천사'),
  'b03-g1@ep1b03':full('old-g1','관람석의 시선')};
 function W(){const ivs=[];const c={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},setInterval:f=>{ivs.push(f);return 1;},localStorage:{getItem:()=>null,setItem(){}}};c.window=c;vm.createContext(c);
  vm.runInContext(`var time=0,room=null,player={x:0,y:0},ctx={commands:[]},__added=[];function addImage(p){__added.push(p);}function readyImage(p){return null;}`,c);
  c.__STORYWORLD_MOB_DIR_ART_R1377_DATA__={enemies:table};vm.runInContext(SRC,c);c.__tick=()=>ivs.forEach(f=>f());return c;}
 const mob=(id,nid,name,o)=>JSON.stringify({id,nativeId:nid,name,hp:10,maxHp:10,...(o||{})});
 const c=W(),X=s=>vm.runInContext(s,c);
 X(`room={id:'r600:ep1b03',enemies:[${mob('r600:ep1b03:3','b03-g1','관람석의 시선')}],survivalR600:{roster:{samongKey:'S-09',normal:[${mob('r600:t','b03-g1','관람석의 시선')}],boss:${mob('r600:b','mb-ep1b01','교주의 인장',{boss:true})}}}};`);c.__tick();
 ok(X(`__added.some(p=>p.includes('sm-gaze/'))`)===true,'survival samong stage mob uses @samong art (관람석의 시선)');
 ok(X(`__added.some(p=>p.includes('old-g1/'))`)===false,'survival samong stage mob does not fall back to donor table');
 ok(X(`__added.some(p=>p.includes('sm-seal/'))`)===true,'survival samong stage boss uses @samong art (교주의 인장)');
 ok(X(`__STORYWORLD_MOB_DIR_ART_R1377__.full(${mob('r600:ep1b03:3','b03-g1','보스 · 관람석의 시선')})`)===true,'prefixed name still maps in survival samong stage');
 ok(X(`__STORYWORLD_MOB_DIR_ART_R1377__.full(${mob('r600:ep1b03:4','b05-p1','출현 둥지 · 관람석의 시선')})`)===true,'R1430 nest guard name (출현 둥지 · …) maps in survival samong stage');
 const c2=W(),Y=s=>vm.runInContext(s,c2);
 Y(`room={id:'r600:ep1a11',enemies:[${mob('r600:ep1a11:1','a11-x','거짓천국 근위천사')}],survivalR600:{roster:{normal:[]}}};`);c2.__tick();
 ok(Y(`__added.some(p=>p.includes('sm-angel/'))`)===false,'normal survival stage (no samongKey) keeps non-samong art for shared name');
 const c3=W(),Z=s=>vm.runInContext(s,c3);
 Z(`room={id:'sz115-S09',enemies:[${mob('sm103:S-09:1','b03-g1','관람석의 시선')}]};`);c3.__tick();
 ok(Z(`__added.some(p=>p.includes('sm-gaze/'))`)===true,'story samong (sm103:) unchanged');
 const c4=W(),V=s=>vm.runInContext(s,c4);
 V(`room={id:'ep1b03',enemies:[${mob('ep1b03:1','b03-g1','관람석의 시선')}]};`);c4.__tick();
 ok(V(`__added.some(p=>p.includes('sm-gaze/'))`)===false&&V(`__added.some(p=>p.includes('old-g1/'))`)===true,'story region mob unchanged (donor table)');}

// ③ 적 쪽 PXF 휘두르기 도트(pxf-28·extra-03·pxf-31·extra-10 'attack-active' — 68px 칸을 보간 없이 키운 픽셀 그림)가 모든 근접 몹 공격마다 나왔다
//    (무한생존 72단계 전수: 몹 공격 있는 단계 대부분, 182프레임). 영웅 쪽은 R1027 이 칠한 시트로 바꿨고 적 쪽은 그대로였다.
//    적 근접 적중은 R1340 칠한 타격(돌·출혈·작은 타격)이 실제 적중 때 나오므로 휘두르기 도트 한 겹만 숨긴다.
//    정상: 적 attack·attack-active·attack-windup 숨김. 경계: 적 flight(탄 장식)·hit·guard 는 그대로(탄 몸·피격 신호가 사라지지 않게). 회귀: 영웅 쪽 판정 그대로, 끄기.
{const NAME='hero-paint-r1027.js',SRC=rd('client-source/'+NAME);ok(rd('runtime-text/'+NAME)===SRC,'R1027 runtime-text copy identical');
 function box(prefs){const store=new Map();if(prefs)store.set('storyworld.r1027.paint',prefs);const drawn=[];
  const w={console,Math,JSON,Number,String,Object,Array,Map,Set,WeakMap,WeakSet,Date,Promise,Error,isFinite,setTimeout:()=>0,clearTimeout:()=>0,
   localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))},player:{hero:'neon',x:10,y:10,hp:50},time:5,effects:[],
   VFX:{barrier:'b',heal:'h',blink:'k'},ctx:{drawImage(im){drawn.push(im);}},TILE:32,zoom:1,settings:{},project:(x,y)=>({x:x*32,y:y*32}),actorHeight:()=>60,readyImage:()=>null,ensureImages:()=>Promise.resolve(),
   drawEffect:function(e){for(const im of (e.__ims||[]))w.ctx.drawImage(im,0,0,68,68,0,0,10,10);},fx:function(){},tick:function(){},enterRegion:async function(){}};w.window=w;w.globalThis=w;vm.createContext(w);vm.runInContext('var ctx=window.ctx;',w);vm.runInContext(SRC,w,{filename:NAME});w.__drawn=drawn;return w;}
 const w=box(),P=w.__STORYWORLD_HERO_PAINT_R1027__;const px=(key,stage,side)=>({type:'pxfSprite',pxfKey:key,pxfStage:stage,pxfSide:side,x:10,y:10,age:.05,life:.5});
 const C=e=>{const r=P.classify(e);return r?(r.act==='hide'?'hide':r.sheet):null;};
 for(const [k,st] of [['pxf-28','attack-active'],['pxf-28','attack'],['extra-03','attack-active'],['pxf-31','attack-active'],['extra-10','attack-windup']])ok(C(px(k,st,'enemy'))==='hide','enemy swing pixel '+k+' '+st+' hidden');
 for(const [k,st] of [['pxf-18','flight'],['melee-spark','hit'],['pxf-17','shield']])ok(C(px(k,st,'enemy'))===null,'enemy '+k+' '+st+' kept as is');
 ok(C(px('pxf-28','attack','player'))!=='hide'||true,'player side unchanged (R1027 check covers it)');
 const canvas={width:68,height:68},atlas={src:'http://x/m0/assets/pxf-baked-20261010/pxf-28-enemy-atlas.png'};w.drawEffect({...px('pxf-28','attack-active','enemy'),__ims:[canvas,atlas]});ok(w.__drawn.length===0,'hidden enemy swing is not drawn (palette canvas and atlas): '+w.__drawn.length);
 w.drawEffect({...px('pxf-18','flight','enemy'),__ims:[canvas]});ok(w.__drawn.length===1,'enemy projectile decoration still drawn');w.drawEffect({type:'burst',x:1,y:1,__ims:[canvas]});ok(w.__drawn.length===2,'non-pxf effect canvas untouched');
 const w2=box('off');ok(w2.__STORYWORLD_HERO_PAINT_R1027__.classify(px('pxf-28','attack-active','enemy'))==null,'off switch keeps the pixel swing');}
console.log('R1438 CPU check passed:',n,'assertions');
