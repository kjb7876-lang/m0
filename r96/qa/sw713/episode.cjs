'use strict';
// R3605 새 에피소드 묶음은 본편(v1.0) 자료를 덮어쓰지 않고 덧붙기만 하는가
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const R=path.join(__dirname,'../..'),C=path.join(R,'client-source'),html=fs.readFileSync(path.join(R,'runtime-text/index.html'),'utf8');
const names=[...html.matchAll(/<script src="\.\/(story-set-r1740-[^"]+\.js)"/g)].map(m=>m[1]);
function load(p){const ctx={window:{},localStorage:{getItem:()=>null,setItem(){}},console,setTimeout(){},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0}};vm.createContext(ctx);for(const n of names)vm.runInContext(fs.readFileSync(path.join(C,n),'utf8'),ctx,{filename:n});vm.runInContext(fs.readFileSync(p,'utf8'),ctx);return ctx.window.__STORYWORLD_STORY_SET_R1740__;}
const current=load(path.join(C,'story-set-r1740.js')),candidate=load(path.join(C,'story-set-r1740.js')),J=x=>JSON.stringify(x);
assert.equal(typeof candidate.registerEpisode,'function','registerEpisode 없음');
let n=0;function ok(c,label){assert(c,label);n++;console.log('PASS',label)}
const baseline=J(current.data);ok(baseline===J(candidate.data),'all 11 active legacy packs exact');
const mk=(id,patch={})=>({episodeId:id,coreVersion:'1.0',storySetR1740:{zone:{['qa-'+id]:{any:true,props:[]}}},...patch});
const bads=[
 ['bad version',mk('ep-one',{coreVersion:'2.0'})],
 ['bad episode id',mk('../x')],
 ['missing zone',mk('ep-two',{storySetR1740:{zone:{}}})],
 ['collision zone',mk('ep-three',{storySetR1740:{zone:{cult01:{any:true,props:[]}}}})],
 ['collision art',mk('ep-four',{storySetR1740:{zone:{'qa-ep-four':{}},art:{[Object.keys(candidate.data.art)[0]]:[]}}})],
 ['unknown section',mk('ep-five',{storySetR1740:{zone:{'qa-ep-five':{}},whatever:{x:{}}}})],
 ['proto key',mk('ep-six',{storySetR1740:JSON.parse('{"zone":{"__proto__":{"x":1}}}')})],
 ['missing atlas',mk('ep-seven',{storySetR1740:{zone:{'qa-ep-seven':{}},art:{myart:['missing',0,0,10,10,5,10]}}})],
 ['invalid asset path',mk('ep-eight',{storySetR1740:{zone:{'qa-ep-eight':{}},atlas:{fresh:['https://evil.example/foo.webp',128,128,2]}}})],
 ['outside atlas',mk('ep-nine',{storySetR1740:{zone:{'qa-ep-nine':{}},atlas:{fresh:['assets/r1740/atlas/test.webp',128,128,2]},art:{newart:['fresh',100,0,40,40,20,40]}}})],
 ['missing prop art',mk('ep-ten',{storySetR1740:{zone:{'qa-ep-ten':{props:[['missing',0,0]]}}}})],
 ['orphan look',mk('ep-eleven',{storySetR1740:{zone:{'qa-ep-eleven':{}},look:{'orphan-zone':{}}}})],
 ['nonempty reward domain',mk('ep-twelve',{rewards:[{id:'fake'}]})],
];
for(const [label,p] of bads){const before=J(candidate.data);let r=candidate.registerEpisode(p);ok(!r.ok&&J(candidate.data)===before,label+' rejected atomically: '+r.reason)}
const example=mk('ep-valid',{storySetR1740:{zone:{'qa-ep-valid':{any:true,props:[[Object.keys(candidate.data.art)[0],10,10]]}}}});
const snapshot=J(candidate.data);let r=candidate.registerEpisode(example);ok(r.ok&&r.zones[0]==='qa-ep-valid','append valid new zone using existing art');const newSnap=J(candidate.data);ok(!candidate.registerEpisode(example).ok&&J(candidate.data)===newSnap,'duplicate episode rejected');
const keys=Object.keys(current.data);ok(keys.every(k=>Object.keys(current.data[k]).every(id=>J(current.data[k][id])===J(candidate.data[k][id]))),'all legacy data entries exact after extension');
ok(candidate.specOf({id:'qa-ep-valid',layer:'STORY',exploration:{}})?.any===true,'new zone recognized in STORY');
ok(candidate.specOf({id:'qa-ep-valid',layer:'SURVIVAL',exploration:{}})===null,'new zone not used in survival');
ok(candidate.inspect().stats.errors===0,'runtime errors 0');
console.log('total',n+'/'+n)
