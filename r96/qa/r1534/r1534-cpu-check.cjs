// R1534 — 새 지역의 셰이더를 하나씩 만들고 기다리던 것을, 그리기 직전에 한꺼번에 만들기 시작하게. 진짜 three.js 를 가짜 WebGL 로 돌리지 않고 부르는 순서·모으는 대상만 본다(브라우저는 r1534-browser.mjs).
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..'),ROOT=path.resolve(R,'..'),F='shader-batch-r1534.js';
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('PASS',m);}else{fail++;console.log('FAIL',m);}};
const read=p=>{try{return fs.readFileSync(path.join(R,p),'utf8');}catch(_){return'';}},src=read('client-source/'+F),html=read('runtime-text/index.html');
function world(store={}){const timers=[];const props=new Map();const get=m=>{if(!props.has(m))props.set(m,{});return props.get(m);};const log=[];
 const renderer={properties:{get},compile(list,camera,target){const mats=[];list.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material]){get(m).currentProgram={};mats.push(m);}});let lights=0;list.traverseVisible(()=>lights++);log.push({mats,camera,target,lights});}};
 const mk=()=>({isScene:true,objs:[],traverseVisible(f){f(this);for(const o of this.objs)if(o.visible!==false)f(o);},onBeforeRender(){this.own=(this.own||0)+1;}});const scene=mk();
 const state={three:{renderer,scene}};const ctx={console,setInterval:f=>timers.push(f),performance:{now:()=>0},WeakSet,Set,Map,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};ctx.window=ctx;ctx.__STORYWORLD_PHASE1__={controller:{state}};
 vm.createContext(ctx);if(src)vm.runInContext(src,ctx);const tick=()=>timers.forEach(f=>f());tick();
 const cam=n=>({layers:{n}}),obj=(material,layer=1,x={})=>({isMesh:true,material,layers:{test:l=>l.n===layer},...x});
 return {ctx,scene,state,renderer,log,get,tick,mk,cam,obj,store,render:(s,c)=>s.onBeforeRender(renderer,s,c,null),api:ctx.__STORYWORLD_SHADER_BATCH_R1534__};}
{const w=world(),a={},b={},c={};w.scene.objs=[w.obj(a),w.obj(b),w.obj([c,a])];const cam=w.cam(1);w.render(w.scene,cam);
 ok(w.log.length===1&&w.log[0].mats.includes(a)&&w.log[0].mats.includes(b)&&w.log[0].mats.includes(c),'① 새 재질 여러 개는 그리기 전에 한 번에 시작');
 ok(w.log[0]?.camera===cam&&w.log[0]?.target===w.scene&&w.log[0]?.lights===0,'① 같은 카메라·진짜 장면의 조명으로(조명을 두 번 세지 않음)');
 ok(w.scene.own===1,'① 장면이 원래 하던 onBeforeRender 도 그대로');
 w.render(w.scene,cam);w.render(w.scene,cam);ok(w.log.length===1,'② 이미 만든 재질은 다시 시작하지 않음');
 w.scene.objs.push(w.obj({}));w.render(w.scene,cam);ok(w.log.length===1,'③ 새 재질이 하나뿐이면 원래 길에 맡김');
 const d={},e={};w.scene.objs.push(w.obj(d,2),w.obj(e,2));w.render(w.scene,cam);ok(w.log.length===1,'④ 다른 층(카메라에 안 보이는 것)은 만들지 않음');
 w.render(w.scene,w.cam(2));ok(w.log.length===2&&w.log[1].mats.length===2&&w.log[1].mats.includes(d),'④ 그 층을 그릴 때 만듦');
 w.scene.objs.push(w.obj({},1,{visible:false}),w.obj({},1,{visible:false}));w.render(w.scene,cam);ok(w.log.length===2,'⑤ 숨긴 물체의 재질은 만들지 않음');
 const g={},h={};w.get(g).currentProgram={};w.scene.objs.push(w.obj(g),w.obj(h));w.render(w.scene,cam);ok(w.log.length===2,'⑥ 이미 프로그램이 있는 재질은 세지 않음');
 w.scene.objs.push({isGroup:true,layers:{test:()=>true}},w.obj(null),w.obj(undefined));let threw=false;try{w.render(w.scene,cam);}catch(_){threw=true;}ok(!threw&&w.api?.inspect().errors===0,'⑦ 재질 없는 물체에 오류 없음');}
{const w=world();w.scene.objs=[w.obj({}),w.obj({})];w.renderer.compile=()=>{throw Error('gl');};let threw=false;try{w.render(w.scene,w.cam(1));w.render(w.scene,w.cam(1));}catch(_){threw=true;}ok(!threw&&w.api?.inspect().errors===1,'⑧ 만들기가 실패해도 그리기는 이어지고 같은 재질로 되풀이하지 않음');}
{const w=world();w.tick();w.tick();w.scene.objs=[w.obj({}),w.obj({})];w.render(w.scene,w.cam(1));ok(w.log.length===1&&w.scene.own===1,'⑨ 여러 번 걸어도 한 번만 감쌈');
 const s2=w.mk();w.state.three={renderer:w.renderer,scene:s2};w.tick();s2.objs=[w.obj({}),w.obj({})];w.render(s2,w.cam(1));ok(w.log.length===2&&w.api?.inspect().attached===2,'⑩ 그래픽을 다시 연결해 장면이 바뀌면 새 장면에 붙음');
 w.state.three=null;let t=false;try{w.tick();}catch(_){t=true;}ok(!t,'⑩ 그래픽이 끊긴 동안 오류 없음');}
{const w=world({'storyworld.r1534.shaderBatch':'off'});w.scene.objs=[w.obj({}),w.obj({})];w.render(w.scene,w.cam(1));ok(!!w.api&&w.log.length===0,'⑪ 끄기 설정');w.api?.set(true);w.render(w.scene,w.cam(1));ok(w.log.length===1,'⑪ 다시 켜면 바로 동작');}
ok(html.split('"./'+F+'"').length===2&&new RegExp('\\n<script src="\\./'+F.replace('.','\\.')+'"></script>\\n').test(html),'⑫ index.html 에 따로 한 줄로 한 번');
ok(src&&src===read('runtime-text/'+F),'⑫ client-source 와 runtime-text 같음');
for(const p of ['scripts/verify-r96-public.py','.github/workflows/pages.yml'])ok(fs.readFileSync(path.join(ROOT,p),'utf8').includes(p.endsWith('py')?F:'r1534-cpu-check.cjs'),'⑫ 연결 '+p);
ok(read('runtime-manifest.json').includes(F),'⑫ 배포 목록');
console.log(`r1534: ${pass}/${pass+fail}`);process.exit(fail?1:0);
