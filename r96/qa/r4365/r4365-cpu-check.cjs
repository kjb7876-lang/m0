// R4365 바닥의 쪽지: 세 곳(R177 서사 수집물·R169 기억 쪽지·R162 단서조각)이 코드로 그은 네모 대신 구운 입체 그림을 쓰는가. 그림의 멋은 화면으로 따로 본다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
let bad=0,n=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' '+JSON.stringify(d)));};
const FILE='note-art-r4365.js',ATLAS='assets/r4365/notes.webp',has=fs.existsSync(path.join(R,'client-source',FILE));
function world({ready=true,off=false,mobileSolo='off'}={}){
 const log=[],box=[],asked=[];let depth=0;const T=[1,0,0,1,0,0];
 const ctx=new Proxy({save(){depth++;},restore(){depth--;},drawImage(...a){log.push(['img',...a]);},fillRect(...a){log.push(['fillRect',...a]);},stroke(){log.push(['stroke']);},fill(){log.push(['fill']);},scope(o,f){box.push(o);f();}},{get:(o,k)=>k in o?o[k]:k==='globalAlpha'?1:()=>{},set:(o,k,v)=>{o[k]=v;return true;}});
 const image={naturalWidth:1344,naturalHeight:784,tag:'notes'},el=()=>({style:{},setAttribute(){},appendChild(){},classList:{add(){},remove(){}}});
 const base={prop:0,effect:0},sb={window:{__STORYWORLD_FX_SPRITES_R106__:{on:()=>true,draw:(name,F,x,y,w,h,o)=>{log.push(['fx',name,w,h,o?.alpha]);return true;}},__STORYWORLD_COOP_SIM_R62__:{mode:()=>mobileSolo}},
  localStorage:{getItem:k=>off&&/r4365/.test(k)?'{"on":false}':null,setItem(){}},document:{getElementById:()=>null,createElement:el,querySelector:()=>null,addEventListener(){},head:el(),body:el()},addEventListener(){},setInterval(){},setTimeout(){},performance:{now:()=>0},Promise,Math,JSON,String,Array,Set,Map,WeakMap,WeakSet,Object,Number,console,Date,
  ctx,time:1,started:true,loading:false,room:{id:'ep1a09',props:[],enemies:[]},player:{x:5,y:5,hp:100},settings:{},readScenes:new Set(),regionById:{},blocked:()=>false,toast(){},actorHeight:()=>60,project:(x,y)=>({x:100+(x-y)*20,y:100+(x+y)*10}),
  readyImage:p=>p===ATLAS&&ready?{image,ready:true}:null,addImage:p=>asked.push(p),ensureImages:async l=>{asked.push(...l);},imageCache:new Map(),
  playScenes(){},drawProp(){base.prop++;},drawEffect(){base.effect++;},effects:[],advanceScene(){},interact(){},tick(){},async enterRegion(){}};
 sb.globalThis=sb;vm.createContext(sb);const err=[];for(const f of [...(has?[FILE]:[]),'samong-play-r162.js','play-r169.js','story-collect-r177.js'])try{vm.runInContext(C(f),sb,{filename:f});}catch(e){err.push(f+': '+e.message);}
 const draw=k=>{log.length=0;box.length=0;if(k==='memo')sb.drawProp({id:'a',x:6,y:5,r169Note:true});else if(k==='clue')sb.drawProp({id:'b',x:6,y:5,r162Frag:true});else{
   const row={note:{narrator:'〈강재헌〉'},chart:{narrator:'윤서하의 진료기록'},shard:{narrator:'〈미카엘라의 기억〉'},report:{}}[k];sb.__s=[{...row,key:'STORY:t:'+k+':'+draw.i++,text:'글'}];vm.runInContext('playScenes(__s,null)',sb);
   const D=sb.window.__STORYWORLD_STORY_COLLECT_R177__.inspect().docs();sb.drawEffect({type:'r177-docs'});const d=D[0];if(d){const x=sb.player.x,y=sb.player.y;sb.player.x=d.x;sb.player.y=d.y;const keep=log.slice();vm.runInContext('tick()',sb);sb.player.x=x;sb.player.y=y;log.length=0;log.push(...keep);}}
  return{log:log.slice(),box:box.slice(),depth};};draw.i=0;return{sb,draw,asked,err,base,image,api:()=>sb.window.__STORYWORLD_NOTE_ART_R4365__};}
const KINDS=['note','chart','shard','report','clue','memo'];
const flat=L=>L.filter(v=>/fillRect|stroke|^fill$/.test(v[0]));
{const w=world();ok('덧씌우기 파일이 있고 네 파일이 오류 없이 선다',has&&!w.err.length,w.err);
 const rows=new Set();let shadows=0;for(const k of KINDS){const {log,depth}=w.draw(k),im=log.filter(v=>v[0]==='img'),q=im[im.length-1];
  ok(k+': 코드로 그은 네모·줄 없이 구운 그림으로 그린다',flat(log).length===0&&im.length>0&&im.every(v=>v[1]===w.image),log.map(v=>v[0]));
  if(q){const[, ,sx,sy,sw,sh,,,dw,dh]=q;ok(k+': 칸이 그림 안에 있고 비율이 그대로다',sx>=0&&sy>=0&&sx+sw<=1344&&sy+sh<=784&&sw>0&&Math.abs(dw/dh-sw/sh)<.01,q.slice(2));rows.add(sy);ok(k+': 읽히는 크기(영웅 키의 .5~.9배 칸)',dh>=30&&dh<=54,dh);}
  if(im.length>=2)shadows++;ok(k+': 그리기 상태를 되돌려 놓는다',depth===0,depth);}
 ok('여섯 종류가 서로 다른 그림이다',rows.size===6,[...rows]);ok('여섯 종류 모두 바닥 그림자가 있다',shadows===6,shadows);
 ok('쪽지가 아닌 물건은 원래 그리기로 간다',(()=>{const b=w.base.prop;w.sb.drawProp({id:'z',x:1,y:1});return w.base.prop===b+1;})());}
{const w=world(),cells=[];for(let i=0;i<60;i++){w.sb.time=i/20;const im=w.draw('clue').log.filter(v=>v[0]==='img');if(im.length)cells.push(im[im.length-1][2]);}const u=new Set(cells);ok('시간에 따라 칸이 넘어간다(열두 칸, 이웃 칸으로만)',u.size===12&&cells.every((c,i)=>!i||[0,112,1232].includes(Math.abs(c-cells[i-1]))),[...u]);}
{const w=world({ready:false});for(const k of KINDS){const {log}=w.draw(k);ok(k+': 그림을 아직 못 받았을 때도 네모를 그리지 않고 빛만 둔다',flat(log).length===0&&log.some(v=>v[0]==='fx'),log.map(v=>v[0]));}
 ok('못 받은 그림은 스스로 부르되 매 그림마다 부르지 않는다',w.asked.filter(p=>p===ATLAS).length>=1&&w.asked.filter(p=>p===ATLAS).length<=2,w.asked);}
{const w=world({off:true});ok('끄면 예전 모양으로 돌아간다',flat(w.draw('memo').log).length>0&&flat(w.draw('clue').log).length>0&&flat(w.draw('note').log).length>0);}
{const w=world(),A=w.api();ok('모르는 종류·이상한 값은 쪽지로 그리거나 조용히 넘긴다',!!A&&(()=>{try{const a=A.draw('없는것',{x:1,y:1});const b=A.draw('note',{x:NaN,y:1});return a===true&&b===true;}catch(_){return false;}})());}
{const f=path.join(R,'runtime-text',FILE),h=fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8'),at=s=>h.indexOf('./'+s+'"');
 ok('게임에 들어가는 사본이 같고, 태그가 한 번, 쓰는 파일들보다 앞이다',fs.existsSync(f)&&fs.readFileSync(f,'utf8')===C(FILE)&&h.split('./'+FILE+'"').length===2&&['samong-play-r162.js','play-r169.js','story-collect-r177.js'].every(s=>at(FILE)<at(s)));
 const m=JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(v=>v.path);ok('파일 목록에 덧씌우기와 그림이 있다',m.includes(FILE)&&m.includes(ATLAS));}
console.log((bad?bad+' failed of ':'all passed ')+n);process.exitCode=bad?1:0;
