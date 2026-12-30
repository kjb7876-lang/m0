'use strict';
// R3606 새 에피소드 묶음의 자료 모양을 등록 전에 모두 거른다(검수 자료 SW0039 의 거절 조건 37개를 옮김).
// 잘못된 자료가 등록을 통과하면 그 지역을 그릴 때 게임이 멈춘다. 거절하면 표는 한 글자도 바뀌지 않아야 한다.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const R=path.join(__dirname,'../..'),C=path.join(R,'client-source'),html=fs.readFileSync(path.join(R,'runtime-text/index.html'),'utf8');
const names=[...html.matchAll(/<script src="\.\/(story-set-r1740-[^"]+\.js)"/g)].map(m=>m[1]);
function load(p,source=null,legacy=true){const ctx={window:{},localStorage:{getItem:()=>null,setItem(){}},console,setTimeout(){},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0}};vm.createContext(ctx);if(legacy)for(const n of names)vm.runInContext(fs.readFileSync(path.join(C,n),'utf8'),ctx,{filename:n});vm.runInContext(source??fs.readFileSync(p,'utf8'),ctx);return ctx.window.__STORYWORLD_STORY_SET_R1740__;}
// From repository root: node /path/to/boundary.cjs [candidate.js]
const file=path.join(C,'story-set-r1740.js'),J=JSON.stringify,s=load(file),baseline=J(s.data);
assert.equal(names.length,11);
{const v=load(file,null,false),r=v.registerEpisode({episodeId:'combined',coreVersion:'1.0',storySetR1740:JSON.parse(baseline)});
 console.log(r.ok&&J(v.data)===baseline?'PASS':'FAIL','본편 묶음 11개('+Object.keys(s.data.zone).length+'지역·그림 '+Object.keys(s.data.art).length+')의 모양은 하나도 거절되지 않는다',r.reason||'');if(!r.ok)process.exitCode=1;}
const room=id=>({layer:'STORY',id,exploration:{}});
function make(id){
 const art=['zzAtlas',0,0,8,8,4,8,[[-.5,-.5,.5,.5]],1,[2,4],[0,0,'lamp',[.1,.2,.3]],[0,0]];
 return {episodeId:id,coreVersion:'1.0',storySetR1740:{atlas:{zzAtlas:['assets/r1740/atlas/test.webp',16,8,2]},art:{zzArt:art},zone:{[id]:{any:true,props:[['zzArt',3,5,{l:.7}]],keep:['door'],hide:['extra'],solid:[[1,1,2,2]],lights:[[1,2,'lamp',[1,1,1]]]}}}};
}
const cases={
 solid:z=>z.solid='x',lights:z=>z.lights='x',keep:z=>z.keep='x',foot:(z,a)=>a[7]='x',
 hide:z=>z.hide=[{}],box:z=>z.solid=[null],light:z=>z.lights=[[1,2,'tag','bad']],footRow:(z,a)=>a[7]=[{}],
 glow:(z,a)=>a[10]={},rgb:(z,a)=>a[10][3]='bad',anim:(z,a)=>a[9]=[0,1],sheet:(z,a)=>a[9]=[3,1],pivot:(z,a)=>a[11]={},
 options:z=>z.props[0][3]='bad',seat:(z,a,k)=>k.seat={trial:{0:'bad'}},look:(z,a,k)=>k.look={trial:'bad'},device:(z,a,k)=>k.device={trial:'bad'},
 split:z=>z.split={x:1,a:'x',b:[1,2,3]},decal:z=>z.decal=[['assets/test.webp',1,2,3,4,{win:'x'}]],line:z=>z.line=[[1,1,1,null]],beam:z=>z.beam=[null],flow:z=>z.flow=[null],shade:z=>z.shade={},walls:z=>z.walls=[null],swap:z=>z.swap='bad',
 open:z=>z.open={},apron:z=>z.apron={},footExtreme:(z,a)=>a[7]=[[1e21,1,1e21,2]],solidExtreme:z=>z.solid=[[0,0,1e12,1e12]],unsafeSeat:(z,a,k)=>k.seat={trial:{0:[1e21,2]}},
 empty:(z,a,k)=>k.zone.trial=undefined,missing:(z,a,k)=>k.toJSON=()=>({atlas:k.atlas}),invalid:(z,a,k)=>k.toJSON=()=>null,late:(z,a,k)=>k.zone.last={props:[['absent',0,0]]},loop:(z,a,k)=>z.ref=k,
 malformedDomain:(z,a,k,p)=>p.rewards=1,locked:(z,a,k,p,s)=>Object.preventExtensions(s.data.zone)
};
let pass=0;
for(const [name,edit] of Object.entries(cases)){
 const t=load(file),p=make('trial'),k=p.storySetR1740;edit(k.zone.trial,k.art.zzArt,k,p,t);
 let result,err;
 try{result=t.registerEpisode(p);
  if(result.ok&&['solid','lights','foot','keep','glow','rgb','box'].includes(name)){const r=room('trial');t.rowsOf(r);t.hideOf({id:'test'},t.specOf(r));}
 }catch(e){err=e.name+' '+e.message}
 const clean=J(t.data)===baseline;
 let retry=false;
 if(clean&&name!=='locked')retry=t.registerEpisode(make('trial')).ok;
 const ok=result?.ok===false&&!err&&clean&&(retry||name==='locked');
 if(ok)pass++;
 console.log(ok?'PASS':'FAIL',name,result?.ok?'accepted':result?.reason||'threw',clean?'unchanged':'MUTATED',err||'',retry?'retry OK':'');
}
const v=load(file),p=make('trial'),r=room('trial');
assert(v.registerEpisode(p).ok);p.storySetR1740.zone.trial.props.length=0;
const m=v.rowsOf(r);assert.equal(m.rows.length,1);assert.equal(m.boxes.length,2);assert.equal(m.lamps.length,2);assert(v.hit(m,3,5,.1));assert(!v.hideOf({id:'door'},m.z));assert(v.hideOf({id:'extra'},m.z));
assert(!v.specOf({...r,layer:'SURVIVAL'}));
const snapshot=J(v.data);assert(!v.registerEpisode(make('trial')).ok);assert.equal(J(v.data)===snapshot,true);
for(const [section,rows] of Object.entries(s.data))for(const [key,val] of Object.entries(rows))assert.equal(J(v.data[section][key])===J(val),true);
console.log('PASS valid snapshot, boxes, lamps, collision, hide, survival exclusion, duplicate and legacy data');
console.log('atomic reject',pass,'/',Object.keys(cases).length);if(pass!==Object.keys(cases).length)process.exitCode=1;
// 경계값: 끝값은 받고 바로 밖은 거절한다
let edge=0;const edges=[
 ['좌표 4095',true,z=>z.props[0][1]=4095],['좌표 4096',false,z=>z.props[0][1]=4096],
 ['상자 65536칸',true,z=>z.solid=[[0,0,252,252]]],['상자 65536칸 넘음',false,z=>z.solid=[[0,0,253,252]]],
 ['뒤집힌 상자',false,z=>z.solid=[[2,1,1,2]]],['점 하나짜리 상자',true,z=>z.solid=[[1,1,1,1]]],
 ['그림판에 꼭 맞는 움직임',true,(z,a)=>a[9]=[2,4]],['그림판을 넘는 움직임',false,(z,a)=>a[9]=[3,4]],
 ['빛 없음(null)',true,(z,a)=>a[10]=null],['가리개 글자 목록',true,z=>z.hide=[]]];
for(const [name,want,edit] of edges){const t=load(file),p=make('trial');edit(p.storySetR1740.zone.trial,p.storySetR1740.art.zzArt);let r;try{r=t.registerEpisode(p);if(r.ok)t.rowsOf(room('trial'));}catch(e){r={ok:null,reason:e.message};}
 const good=r.ok===want&&(want||J(t.data)===baseline);if(good)edge++;console.log(good?'PASS':'FAIL','경계',name,r.ok?'받음':r.reason);}
console.log('경계값',edge,'/',edges.length);if(edge!==edges.length)process.exitCode=1;
