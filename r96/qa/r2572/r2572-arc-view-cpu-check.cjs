// R2572 검사: 칼 궤적 겹이 장면마다 화면 크기를 다시 재지 않는가(Node, 그래픽 없음).
//  화면 글자가 바뀐 바로 뒤에 clientWidth 를 읽으면 브라우저가 배치를 억지로 다시 셈해, 휘두르지 않는 동안에도 한 장면에 4ms 쯤 들었다(렉 스레드가 뿌리의 문지기 전투에서 잼).
//  ① 환도: 가만히 1초·이어 베기 1초 동안 크기를 여덟 번 넘게 읽지 않는다 ② 화면 크기가 바뀌면 .35초 안에, 창 크기가 바뀌었다고 알려 오면 바로 새 크기를 쓴다 ③ EGO 도 같다
//  옛 파일로 돌리기: SRC=<두 파일이 든 폴더>
'use strict';
process.env.HWANDO_BODY='r1583';const fs=require('fs'),path=require('path'),vm=require('vm'),{SRC,SCALE}=require('../r1580/stage.cjs'),{film}=require('../r1585/eye.cjs'),code=f=>fs.readFileSync(process.env.SRC?path.join(process.env.SRC,f):SRC(f),'utf8'),FH='hwando-arc-follow-3d-r1353.js',FE='ego-arc-follow-3d-r1360.js',FB='hwando-body-r1583.js';
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));},PX=45.25;
const canvas=()=>{const e={w:PX*10,h:PX*10,reads:0,get clientWidth(){e.reads++;return e.w;},get clientHeight(){e.reads++;return e.h;}};return e;};
// 환도: 게임 차례대로 돌리며 장면마다 몇 번 읽었는지 적는다
async function hwando(sec,fn,each){let L=null;await film(sec,fn,{hz:60,dressed:S=>{const W=S.W;if(!L){L={el:canvas(),clock:5000,rows:[],on:{},i:0};const {camera}=S,v=new S.T.Vector3();const add=W.addEventListener;
   Object.assign(W,{effects:[],drawEffect(){},tick(){},TILE:34,zoom:1,started:true,readyImage:()=>({image:{naturalWidth:3072,naturalHeight:384}}),performance:{now:()=>L.clock},addEventListener:(k,f)=>{(L.on[k]=L.on[k]||[]).push(f);},project:(x,y)=>{v.set(x,0,y).project(camera);return{x:(v.x+1)/2*L.el.w,y:(1-v.y)/2*L.el.h};}});W.window=W.window||W;
   W.__STORYWORLD_PHASE1__.controller.state.three.renderer={domElement:L.el};W.__STORYWORLD_SKILL_FX_R292__={row:()=>({scale:3.6,frames:8,blend:'screen'})};vm.runInContext(code(FH),W,{filename:FH});S.pump();if(add)W.addEventListener=add;}
  L.clock+=1000/60;const r0=L.el.reads;each?.(L,L.i);S.W.tick(1/60);L.rows.push(L.el.reads);L.i++;}});return L;}
const per=(L,sec)=>{const a=L.rows;return a[a.length-1]-a[Math.max(0,a.length-1-Math.round(sec*60))];};
(async()=>{
 const idle=await hwando(1.6,()=>({foe:[1.45,-1.45]}));ok(per(idle,1)<=8,'환도: 가만히 서 있는 1초 동안 화면 크기를 여덟 번 넘게 읽지 않음',per(idle,1));
 const cut=await hwando(1.6,(t,i)=>({foe:[1.45,-1.45],attack:i>=0&&i%29===0}));ok(per(cut,1)<=8,'환도: 이어 베는 1초 동안도 여덟 번 넘게 읽지 않음',per(cut,1));
 {let at=0,seen=-1;const L=await hwando(1.6,()=>({foe:[1.45,-1.45]}),(L,i)=>{if(i===40){L.el.w=905;L.el.h=700;at=L.el.reads;}if(i>40&&seen<0&&L.el.reads>at)seen=(i-40)/60;});ok(seen>=0&&seen<=.35,'환도: 화면 크기가 바뀌면 .35초 안에 다시 잼(초)',+seen.toFixed(3));}
 {let at=0,seen=-1;const L=await hwando(1.2,()=>({foe:[1.45,-1.45]}),(L,i)=>{if(i===40){at=L.el.reads;for(const f of L.on.resize||[])f();}if(i>40&&seen<0&&L.el.reads>at)seen=i-40;});ok(seen>=0&&seen<=2,'환도: 창 크기가 바뀌었다는 알림이 오면 두 장면 안에 다시 잼(장면)',seen);}
 // EGO: 가짜 무대에서 베는 동안 record() 만 돌린다
 {const el=canvas(),timers=[],on={},V=class{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}project(){return this;}copy(o){return Object.assign(this,o);}},part=(name,x)=>({name,visible:true,getWorldPosition:v=>Object.assign(v,{x,y:.1,z:0})}),m=part('m',0),tip=part('BladeTip',.3),w={traverse:f=>f(tip)},g={visible:true,getObjectByName:k=>/weapon/.test(k)?w:m},scene={getObjectByName:()=>g};
  const last={w:1,move:'a',t:.3,idx:0},W={console,Math,Number,Object,String,Array,JSON,RegExp,isFinite,Map,Set,WeakMap,localStorage:{getItem:()=>null,setItem(){}},setInterval:f=>{timers.push(f);return 1;},setTimeout:f=>{timers.push(f);return 1;},clearInterval(){},performance:{now:()=>W.clock},clock:9000,time:3,addEventListener:(k,f)=>{(on[k]=on[k]||[]).push(f);},player:{hero:'hwando',x:0,y:0,egoSovereignR1046:{until:99}},effects:[],drawEffect(){},tick(){},readyImage:()=>null,TILE:34,zoom:1,started:true,project:()=>({x:0,y:0})};
  W.window=W;W.globalThis=W;W.__STORYWORLD_PHASE1__={controller:{state:{three:{T:{Vector3:V},scene,camera:{},renderer:{domElement:el}}}}};W.__STORYWORLD_SWORD_COMBO_R1347__={on:()=>true,inspect:()=>({hooks:1,last:{ego:last,hwando:last}}),pure:{MOVES:[{id:'a',windup:.2,strike:.4}]}};W.__STORYWORLD_HWANDO3D_R1302__={inspect:()=>({shown:true,hero:'ego'})};
  vm.createContext(W);vm.runInContext(code(FE),W,{filename:FE});for(let k=0;k<4;k++)for(const f of timers.slice())try{f();}catch(_){}
  const run=k=>{for(let i=0;i<k;i++){W.clock+=1000/60;W.time+=1/60;last.t=.2+(i%20)*.01;scene.onAfterRender?.();}};run(30);const a=el.reads;run(60);const b=el.reads;ok(a>0&&b-a<=8,'EGO: 베는 1초 동안 화면 크기를 여덟 번 넘게 읽지 않음 [처음 .5초, 그다음 1초]',[a,b-a]);const c=el.reads;for(const f of on.resize||[])f();run(2);ok(el.reads>c,'EGO: 창 크기 알림이 오면 두 장면 안에 다시 잼');}
 console.log(fail?'실패 '+fail+'/'+n:'통과 '+n+'/'+n);process.exitCode=fail?1:0;
})();
