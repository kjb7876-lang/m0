'use strict';
// Real engine R63/R77/dedicated 777 save functions in an isolated game-state fixture.
// The asset loader and low-level room creation are stubbed, including failure after load.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_TEST_TREE||path.join(__dirname,'../..'));
const runtime=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
const html=runtime('index.html'),real=process.env.SW_OLD_REAL?fs.readFileSync(process.env.SW_OLD_REAL,'utf8'):runtime('real-mode-r376.js');
function chunk(s,a,b,start=0){const i=s.indexOf(a,start),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j);}
const r63=chunk(html,"const COOP_KEY='difficultyR63',STORE_KEY=",'const POINT_DROP_BOSS_CHANCE');
const r63start=html.indexOf(r63),r63save=chunk(html,' const serializeBase=serializeSave;',' function restoreLoadedHealth',r63start);
const r63restore=chunk(html,' const restoreBase=restoreSave;',' function appendMapButton',r63start);
const r71confirm=chunk(html,'function r71ConfirmDifficulty(){','picker=function(id,from,options=');
const r77=chunk(html,'function takeNextNormal(destination,l,from=zone)','function continueCheck(scene,key,generation)');
const cheat=html.indexOf("const SLOT=SAVE+'.cheat777'");
const nativeSave=chunk(html,' const saveBase=saveGame;',' const restoreBase=restoreSave;',cheat);
const keys=['restU2','last304','last305','last301','last302','last303','restLast3','kair01'];
const route=Object.fromEntries(keys.map(id=>{
 const i=html.indexOf('{"id":"'+id+'","index":');assert(i>0);
 const meta=JSON.parse(html.slice(i,html.indexOf(',"sourceWorld":',i))+'}');
 return [id,{records:meta.rest?[]:['fixture'],safe:meta.rest,next:meta.next,previous:meta.previous,exits:{north:meta.next},chapterIndex:meta.chapterIndex}];
}));
for(let i=1;i<keys.length;i++)assert.equal(route[keys[i-1]].next,keys[i]);
const modes='hapil.storyworld.campaign-r63.maps.v1',slot='qa.cheat777',normal='qa.normal';
function mk({enabled=true,cinema=true,coop='off',pref=true,guide=false,from='restU2',tier='easy'}={}){
 const data=new Map([['qa.normal','{"original":true}']]), writes=[];
 const sb={console,zone:from,layer:'STORY',regionById:{...route,last999:{records:[],safe:false}},enabled,switching:false,started:true,player:{hp:100},time:10,loading:false,storyScene:null,world:{},guide,coop,cinema,writes,firstPending:()=>({id:'last304'}),report:[],visited:new Set(),levelLocked:false,sceneRecord:null,failBefore:null,failAfter:null,overlap:null,
  localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>{data.set(k,String(v));writes.push([k,String(v)]);},removeItem:k=>data.delete(k)},
  toast:m=>sb.report.push(m),warn:m=>sb.report.push(m),escapeHTML:s=>s,openPanel(){sb.pickers++},pickers:0,button(id,f){sb.buttons[id]=f},buttons:{},closePanel(){},setInterval(){},setTimeout(){},addEventListener(t,f){if(t==='click')sb.click=f},notes:[],
 };
 sb.window=sb;sb.room={id:from,layer:'STORY',enemies:[]};sb.world['STORY:'+from]=sb.room;
 sb.__STORYWORLD_TEST_STORAGE_B1__={store:sb.localStorage};sb.__STORYWORLD_COOP_SIM_R62__={mode:()=>sb.coop};
 sb.__STORYWORLD_CHEAT777__={active:()=>sb.enabled};sb.__STORYWORLD_CINEMA_MODE_R370__={prefs:()=>({on:sb.cinema})};
 sb.__STORYWORLD_ROUTES_R72__={permit(id,role,l){return !sb.loading&&!sb.levelLocked&&['STORY','DREAM'].includes(l)&&route[sb.zone]?.[role]===id},status(){return {open:true,role:'next',destination:'last304'}}};
 vm.createContext(sb);const run=s=>vm.runInContext(s,sb);
 run(`var lastOptions; const SLOT='qa.cheat777',applyCaps=()=>{},completeHold=()=>{};
 function layerKey(id,l){return l+':'+id;} function completed(){return false;} function ensurePointState(){}function syncPointDrops(){}function exportPointState(){return {};}function restoreLoadedHealth(){return true;}
 function canTravel(){return !room.engaged&&!room.finalizing;}
 function saveGame(){return false;}
 function serializeSave(){return {zone,layer,enemyHp:room.enemies[0]?.hp,tier:room.difficultyR63};}
 async function restoreSave(raw){if(raw.fixtureRestoreFail)return false;return true;}
 async function enterRegion(id,from,opt){
   lastOptions=opt;if(loading)return false;loading=true;
   if(overlap){const hold=overlap;overlap=null;await hold;}
   if(failBefore){loading=false;if(failBefore==='throw')throw Error('asset failure');return false;}
   layer=opt.layer||layer;zone=id;room=world[layer+':'+id]??(world[layer+':'+id]={id,layer,enemies:[{id:'boss',hp:100,maxHp:100,boss:true}]});
   loading=false;saveGame(false);
   sceneRecord={timeMul:__STORYWORLD_REAL_MODE_R376__.timeMul(),active:__STORYWORLD_REAL_MODE_R376__.active(),tier:room.difficultyR63};
   if(!opt.restore)storyScene={id,part:'pre'};
   if(failAfter){if(failAfter==='throw')throw Error('supplemental failure');return false;}
   return true;
 }
 (()=>{let intent=null;function cancelIntent(){intent=null;}function mode(){return coop;}function cheat(){return enabled;}function api(){return __STORYWORLD_ROUTES_R72__;}function note(kind){notes.push(kind);}
 `+r77+`
 __STORYWORLD_GUIDE_R77__=Object.freeze({takeNextNormal});
 window.armFixture=function(){intent={from:zone,destination:'last304',layer,expires:Date.now()+4000,direction:'north'};};})();
 (()=>{`+r63+r63save+r63restore+r71confirm+`let r71Difficulty;function r71Note(){} function r71DifficultyName(t){return t;} function updateHUD(){} window.realConfirm=function(id,options,tier='hard'){r71Difficulty={open:true,confirmed:null,mapId:id,layer,selected:tier,from:null,options,context:window,transitions:0};return r71ConfirmDifficulty();}; __r63={mode:mapMode,choose:setMapMode};})();
 `+nativeSave);
 run(`const enterOuter=enterRegion;enterRegion=async function(...args){if(beforeR63)await beforeR63;const result=await enterOuter.apply(this,args);if(result===true&&lateFail)throw Error('late wrapper rejected');return result;};`);sb.lateFail=false;sb.beforeR63=null;
 run(runtime('guide-difficulty-r189.js'));run(real);
 sb.__STORYWORLD_GUIDE_TIER_R189__.set(tier);sb.api=sb.__STORYWORLD_REAL_MODE_R376__;sb.api.set({on:pref});sb.writes.length=0;
 return sb;
}
const s=t=>JSON.stringify({settings:t.localStorage.getItem(modes),slot:t.localStorage.getItem(slot),normal:t.localStorage.getItem(normal),maps:t.api.maps(),tiers:t.serializeSave().campaignDifficultyR63.maps,picked:t.api.inspect().stats.picked});
const txt=x=>JSON.parse(JSON.stringify(x));
const jump={travel777R72:true},next={r72Portal:'next'};
(async()=>{
 let n=0;
 for(const [id,from,opt] of [...keys.map(id=>[id,'hub',jump]),['last304','restU2',next],['kair01','restLast3',next],['last304','restU2',{...next,layer:'DREAM'}]]){
  const g=mk({from});const was=s(g);
  assert.equal(await g.enterRegion(id,null,opt),true,'expected direct/forward arrival '+id);
  const isReal=!route[id].safe, expected=isReal?'hard':'normal', k=(opt.layer||'STORY')+':'+id;
  assert.equal(g.zone,id);assert.equal(g.pickers,0);assert.equal(g.api.active(),isReal);assert.equal(g.__r63.mode(id,g.layer),expected);
  if(isReal){
   assert.equal(g.sceneRecord.timeMul,1.8);assert.equal(g.sceneRecord.active,false,'do not commit active state before success');
   assert.equal(g.room.enemies[0].hp,80);
   assert.deepEqual(g.writes.map(x=>x[0]),[modes,slot]);
   const raw=JSON.parse(g.localStorage.getItem(slot));assert.equal(raw.zone,id);assert.equal(raw.layer,g.layer);
   assert.equal(raw.enemyHp,80);assert.equal(raw.campaignDifficultyR63.maps[k],'hard');
   assert.deepEqual(raw.realModeR376.maps,[k]);assert.equal(g.localStorage.getItem(normal),'{"original":true}');
  }
  assert.notEqual(s(g),was);n++;
 }
 console.log('777 real-map/forward portal/safe room routes incl DREAM:',n+'/'+n);
 for(const [cfg,opt,id,want,expectPicker] of [
  [{}, {},'last304',undefined,1],[{guide:true},{},'last304',undefined,1],[{from:'restLast3'},next,'last304',undefined,1],
  [{enabled:false},jump,'last304',undefined,1],[{cinema:false},jump,'last304',undefined,1],
  [{coop:'host'},jump,'last304',undefined,1],[{coop:'guest'},jump,'last304',undefined,0],
  [{},{restore:true},'last304','normal',0],[{},{...jump,fastTravelR63:true},'last304','normal',0],
  [{},{...jump,difficultyR63:'easy'},'last304','easy',0],
  [{from:'last304'},jump,'last304','normal',0],[{},jump,'last999','normal',0],
  [{from:'last305'},{r72Portal:'previous'},'last304','normal',0],
  [{pref:false},jump,'last304','easy',0]
 ]){
  const g=mk(cfg);await g.enterRegion(id,null,opt);assert.equal(g.pickers,expectPicker,JSON.stringify([cfg,opt,id]));assert.equal(g.room.difficultyR63,want);assert.equal(g.api.active(),false);
  if(opt.fastTravelR63||opt.restore||opt.difficultyR63)assert.equal(g.api.maps().length,0);
 }
 const manual=mk();manual.click({target:{closest:()=>({id:'campaignHardR63'})}});
 await manual.enterRegion('last304',null,{...jump,difficultyR63:'hard',fastTravelR63:true});assert.equal(manual.room.difficultyR63,'hard');assert.equal(manual.api.active(),false);
 const story=mk({enabled:false,guide:true});story.armFixture();await story.enterRegion('last304',null,next);
 assert.equal(story.api.active(),true,'ordinary valid R77 guide token keeps existing cinema rule');
 console.log('boundary guards and unchanged explicit/story behavior: 16/16');
 let count=0;
 for(const stage of ['failBefore','failAfter','lateFail'])for(const failure of [true,'throw'])for(const type of ['new','prior','prior-real'])for(const opt of [jump,next]){
  if(stage==='lateFail'&&failure!==true)continue;
  const t=mk();
  if(type==='prior')t.__r63.choose('last304','STORY','easy');
  if(type==='prior-real'){await t.enterRegion('last304',null,jump);t.storyScene=null;t.zone='restU2';t.room=t.world['STORY:restU2'];t.api.set({on:false});}
  const before=s(t);t.writes.length=0;t[stage]=failure;
  const p=t.enterRegion('last304',null,opt);
  if(failure==='throw'||stage==='lateFail')await assert.rejects(p,/failure|rejected/);else assert.equal(await p,false);
  assert.equal(s(t),before,stage+' '+type);assert.deepEqual(t.writes,[],'zero writes on failure');
  t[stage]=null;t.storyScene=null;t.zone='restU2';t.room=t.world['STORY:restU2'];const retry=t.lastOptions;
  const second=await t.enterRegion('last304',null,retry);assert.equal(second,true);
  assert.equal(t.room.difficultyR63,type==='prior-real'?'easy':'hard');assert.equal(t.api.active(),type!=='prior-real');count++;
 }
 console.log('failed load/late entry rollback and retry:',count+'/'+count);
 const t=mk();t.failBefore=true;await t.enterRegion('last304',null,jump);const retry=t.lastOptions;t.failBefore=false;t.cinema=false;
 assert.equal(await t.enterRegion('last304',null,retry),false);assert.equal(t.pickers,1);assert.equal(t.localStorage.getItem(modes),null);
 const h=mk();let release;h.overlap=new Promise(resolve=>{release=resolve;});const once=h.enterRegion('last304',null,jump);
 assert.equal(h.loading,true);assert.equal(await h.enterRegion('kair01',null,jump),false);
 assert.deepEqual(h.writes,[]);release();assert.equal(await once,true);assert.equal(h.pickers,0);assert.equal(h.writes.length,2);
 const x=mk();let proceed;x.beforeR63=new Promise(resolve=>{proceed=resolve;});const pending=x.enterRegion('last304',null,next);x.levelLocked=true;proceed();
 assert.equal(await pending,false);assert.deepEqual(x.writes,[]);assert.equal(x.api.maps().length,0);assert.equal(x.pickers,0);
 const saved=txt(h.serializeSave());const prior=txt(h.serializeSave().campaignDifficultyR63);
 const raw={campaignDifficultyR63:{version:1,maps:{'STORY:last304':'easy'}},realModeR376:{version:1,maps:[]}};
 assert.equal(await h.restoreSave({...raw,fixtureRestoreFail:true}),false);assert.deepEqual(txt(h.serializeSave().campaignDifficultyR63),prior);assert.equal(h.api.active(),true);
 assert.equal(await h.restoreSave(raw),true);assert.deepEqual(txt(h.serializeSave().campaignDifficultyR63),raw.campaignDifficultyR63);
 assert.equal(await h.restoreSave(saved),true);assert.deepEqual(txt(h.serializeSave().campaignDifficultyR63),saved.campaignDifficultyR63);
 assert.deepEqual(txt(h.api.maps()),saved.realModeR376.maps);assert.equal(h.localStorage.getItem(normal),'{"original":true}');
 console.log('concurrency, portal gate change, retry after cinema off, cancelled restore and save roundtrip: PASS');
 function moveOut(g){g.zone='restU2';g.room=g.world['STORY:restU2'];g.storyScene=null;}
 for(const [opt,l] of [[jump,'STORY'],[next,'STORY'],[jump,'DREAM']]){
  const g=mk();g.layer=l;g.room=Object.assign(g.room,{layer:l});g.world[l+':restU2']=g.room;
  assert.equal(await g.enterRegion('last304',null,{...opt,layer:l}),true);assert.equal(g.api.active(),true);
  const old=g.localStorage.getItem(normal);
  moveOut(g);g.cinema=false;g.writes.length=0;
  assert.equal(await g.realConfirm('last304',{...opt,layer:l}),true);
  assert.equal(g.api.active(),false,'manual hard must remove 777 automatic real overlay');
  assert.equal(g.room.difficultyR63,'hard');assert.equal(g.room.enemies[0].hp,40);
  assert.equal(g.api.maps().length,0);assert.deepEqual(g.writes.map(x=>x[0]),[modes,slot]);
  const raw=JSON.parse(g.localStorage.getItem(slot));
  assert.deepEqual(raw.realModeR376.maps,[]);assert.equal(raw.enemyHp,40);
  assert.equal(raw.campaignDifficultyR63.maps[l+':last304'],'hard');
  assert.equal(g.localStorage.getItem(normal),old);
 }
 console.log('777 automatic room → cinema off → genuine R71 manual hard with no overlay: 3/3');
 for(const stage of ['failBefore','failAfter','lateFail'])for(const mode of [true,'throw'])for(const opt of [jump,next]){
  if(stage==='lateFail'&&mode!==true)continue;
  const g=mk();assert.equal(await g.enterRegion('last304',null,opt),true);
  moveOut(g);g.cinema=false;g.writes.length=0;const before=s(g);
  g[stage]=mode;
  const req=g.realConfirm('last304',opt,'easy');
  if(mode==='throw'||stage==='lateFail')await assert.rejects(req,/failure|rejected/);else assert.equal(await req,false);
  assert.equal(s(g),before);assert.deepEqual(g.writes,[]);
  g[stage]=null;moveOut(g);assert.equal(await g.enterRegion('last304',null,g.lastOptions),true);
  assert.equal(g.api.active(),false);assert.equal(g.room.difficultyR63,'easy');assert.equal(g.room.enemies[0].hp,20);
 }
 console.log('genuine R71 777 manual choice failed/throw/late and retried: 10/10');
 const legacy=mk({enabled:false,guide:true});legacy.armFixture();assert.equal(await legacy.enterRegion('last304',null,next),true);
 assert.equal(legacy.api.active(),true);moveOut(legacy);legacy.cinema=false;
 assert.equal(await legacy.realConfirm('last304',{}),true);
 assert.equal(legacy.api.active(),true,'ordinary R71 hard selection behavior unchanged');
 const fresh=mk({cinema:false});assert.equal(await fresh.realConfirm('last304',jump),true);
 assert.equal(fresh.api.active(),false);assert.equal(fresh.room.difficultyR63,'hard');
 console.log('ordinary R71 and never-real 777 manual behavior unchanged');
 
})().catch(e=>{console.error(e);process.exitCode=1;});

