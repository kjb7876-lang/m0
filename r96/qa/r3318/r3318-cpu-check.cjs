'use strict';
// R3318·R3319 CPU 검사: 게임을 켤 때 모든 지역 지도를 미리 만들지 않고, 일찍 온 그림의 테두리는 쓸 때 잰다. 결과는 전과 같다.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../..'),html=fs.readFileSync(process.env.INDEX||path.join(root,'runtime-text/index.html'),'utf8');
let n=0,bad=0;const ok=(name,v,d)=>{n++;if(!v)bad++;console.log(v?'PASS':'FAIL',name,v?'':JSON.stringify(d)??'');};
// ---- R3318: 조형물 던지기(R59) 준비를 실제 코드 조각으로 돌린다 ----
function scenery({coop='off',styled=['a','b']}={}){
 const at=html.indexOf('<script id="scenery-world-r59">'),head=html.indexOf('>',at)+1,end=html.indexOf(' function reservations(',head);if(at<0||end<0)throw Error('R59 조각을 못 찾음');
 const asked=[],made=[],actor=(id,boss)=>({id,boss,patterns:[{r58Variant:1,r58Action:0,name:'원래',windup:.5},{name:'그대로'}]});
 const zones=['a','b','c','ep1a08'].map(id=>({id,actors:[actor(id+'-boss',true),actor(id+'-mob',false)]}));
 const g={console,time:0,room:null,assets:new Map(),imageInventory:new Set(),register(){},regionById:Object.fromEntries(zones.map(z=>[z.id,{id:z.id}])),portable:{assetMap:{zones,assets:[]},runtimeAssetHashes:{},assetExists:{}},
  compileWorld:()=>'지음',makeRoom:(id,l)=>{const r={id,l,patterns:zones.find(z=>z.id===id)?.actors[0].patterns.map(p=>({...p}))};made.push(id);return r;}};
 g.window=g;g.StoryPhase1={sceneryPath59:s=>'assets/scenery-r59/'+s+'.webp'};g.__STORYWORLD_COOP_SIM_R62__={mode:()=>g.coop};g.coop=coop;
 g.__STORYWORLD_EXPLORATION__={layout:id=>{asked.push(id);return styled.includes(id)?{scenery59:{style:{props:['p','q','r']}}}:{scenery59:null};}};
 vm.createContext(g);vm.runInContext(html.slice(head,end)+'\nwindow.__t={enrich,metrics};})();',g);return {g,asked,made,zones};}
{const t=scenery();const r=t.g.compileWorld();ok('게임을 켜는 동안 지도를 하나도 묻지 않는다',t.asked.length===0,t.asked);ok('월드 짓기의 결과를 그대로 돌려준다',r==='지음',r);
 const a=t.g.makeRoom('a','STORY');ok('방을 만들 때 그 지역만 묻는다',new Set(t.asked).size===1&&t.asked[0]==='a',t.asked);
 ok('그 방의 보스가 조형물 던지기를 갖는다',a.patterns[0].r59PropThrow===true&&a.patterns[0].windup===1.02&&/^assets\/scenery-r59\//.test(a.patterns[0].impactSprite),a.patterns);
 ok('다른 기술과 일반 몹은 그대로',a.patterns[1].name==='그대로'&&!t.zones[0].actors[1].patterns[0].r59PropThrow);
 const k=t.asked.length;t.g.makeRoom('a','STORY');ok('같은 지역을 다시 만들 때는 다시 묻지 않는다',t.asked.length===k&&t.g.__t.metrics.bossPatterns===1,t.asked);
 t.g.makeRoom('c','STORY');ok('조형물이 없는 지역의 기술은 그대로',!t.zones[2].actors[0].patterns[0].r59PropThrow);
 const h=t.asked.length;t.g.makeRoom('ep1a08','STORY');t.g.makeRoom('없는지역','STORY');ok('병원과 모르는 지역은 묻지 않는다',t.asked.length===h,t.asked);
 t.g.compileWorld();t.g.makeRoom('b','STORY');ok('월드를 다시 지은 뒤에도 준비한다',t.zones[1].actors[0].patterns[0].r59PropThrow===true);}
{const t=scenery({coop:'host'});t.g.compileWorld();t.g.makeRoom('a','STORY');ok('함께 하기에서는 예전처럼 손대지 않는다',t.asked.length===0&&!t.zones[0].actors[0].patterns[0].r59PropThrow,t.asked);
 t.g.coop='off';t.g.makeRoom('a','STORY');ok('혼자로 돌아오면 준비한다',t.zones[0].actors[0].patterns[0].r59PropThrow===true);}
{const t=scenery();t.g.__t.enrich();ok('바깥에서 부르는 enrich() 는 전처럼 모든 지역을 본다',t.zones[0].actors[0].patterns[0].r59PropThrow&&t.zones[1].actors[0].patterns[0].r59PropThrow);}
// ---- R3319: 그림 테두리 ----
async function loader(state,box={x:1,y:2,w:30,h:40}){const s=html.indexOf('function addImage('),later=html.indexOf('\nfunction cropLaterR3319(',s),e=html.indexOf('\nfunction imageCrop(',s);if(s<0||e<0)throw Error('addImage 를 못 찾음');
 const log={crops:0},assets=new Map();class Image{constructor(){this.naturalWidth=64;this.naturalHeight=48;}set src(_){queueMicrotask(()=>this.onload());}decode(){return Promise.resolve();}}
 const g={Image,Error,Promise,Map,Object,String,console,location:{protocol:'https:',href:'https://g/'},document:{baseURI:'https://g/',readyState:state},navigator:{userAgentData:{}},assets,imageCache:new Map(),register:p=>(assets.set(p,{}),p),urlFor:p=>p,safeImageURL153:String,imageCrop:()=>{log.crops++;return box&&{...box};},setTimeout:()=>0,clearTimeout(){}};g.window=g;
 vm.runInNewContext(html.slice(s,e),g);const row=await g.addImage('a.webp').promise;return {log,row,g,later};}
(async()=>{
 {const {log,row}=await loader('loading');ok('스크립트를 읽는 동안 온 그림은 바로 재지 않는다',log.crops===0,log);ok('처음 읽을 때 한 번 재고 값이 같다',JSON.stringify(row.crop)==='{"x":1,"y":2,"w":30,"h":40}'&&row.crop.w===30&&log.crops===1,log);ok('펼치기로도 값이 나온다',{...row}.crop.h===40);}
 {const {log,row}=await loader('loading');row.crop={x:9};ok('다른 코드가 넣은 값이 이긴다',row.crop.x===9&&log.crops===0,log);}
 {const {row}=await loader('loading',null);ok('잴 수 없는 그림은 전처럼 null',row.crop===null);}
 {const {log,row}=await loader('loading');row.image.naturalWidth=0;ok('재기 전에 비워진 그림은 재지 않고 null',row.crop===null&&log.crops===0,log);}
 for(const s of ['interactive','complete']){const {log,row}=await loader(s);ok(`다 읽은 뒤(${s})에는 전처럼 imageCrop 을 부른다`,log.crops===1&&row.crop.w===30,log);}
 console.log(bad?`R3318 FAIL ${bad}/${n}`:`R3318 ALL PASS ${n}`);process.exit(bad?1:0);
})();
