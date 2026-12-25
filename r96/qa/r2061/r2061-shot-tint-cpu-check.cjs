// R2064 협주탄 색 검사: 페르소나·EGO 가 쏘는 탄 그림은 덧씌우기 둘이 만진다.
//  · R1095(이펙트 수묵 색) = 원래 그림(rc134)의 탁한 색을 붉게 끌어올린다(채도 배율 최대 9).  · R1119 = 그 그림을 이미 붉게 그린 Dots 시트로 바꾼다.
//  둘 다 0.5초 타이머로 렌더러를 감싸서 어느 쪽이 먼저 도는지가 게임을 열 때마다 달랐다. R1095 가 먼저면 붉은 시트에 saturate(9) 가 남아 창·씨앗이 새빨갛게 탔다(영상에서 찾음).
//  완료 조건: 어떤 순서로 돌아도 화면에 가는 명령이 같다 — 시트에는 R1095 의 필터가 남지 않고, 시트를 아직 못 읽은 동안의 원래 그림에는 예전처럼 붙는다.
//  R2061_SRC=<폴더> 로 고치기 전 파일을 넣어 견줄 수 있다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'../..'),SRC=process.env.R2061_SRC||path.join(R,'client-source');
const rd=f=>{const p=path.join(SRC,f);return fs.readFileSync(fs.existsSync(p)?p:path.join(R,'client-source',f),'utf8');};
let n=0,fail=0;const ok=(c,m,v)=>{n++;if(!c)fail++;console.log((c?'ok   ':'FAIL ')+m+(v===undefined?'':' '+JSON.stringify(v)).slice(0,520));};
const KINDS=['clock','diamond','star','lance','shield','vortex','small-orb','eye','eclipse'];
function world({who='ego',ink=true,order=null}={}){
 const images=[],ivals=[],store={};let seen=null;const base=frame=>{seen=frame.commands.map(c=>({...c,style:{...c.style}}));return 'drawn';};
 const px=(w,h)=>{const d=new Uint8ClampedArray(w*h*4);for(let i=0;i<d.length;i+=4){d[i]=96;d[i+1]=86;d[i+2]=84;d[i+3]=255;}return {data:d,width:w,height:h};};
 const g=()=>({drawImage(){},clearRect(){},save(){},restore(){},scale(){},translate(){},fillRect(){},putImageData(){},createImageData:px,getImageData:(x,y,w,h)=>px(w,h),createRadialGradient:()=>({addColorStop(){}})});
 class Img{constructor(){images.push(this);this.naturalWidth=this.naturalHeight=0;}set src(v){this._s=v;}get src(){return this._s;}}
 const proto={render:base},state={three:null};
 const C={Math,Number,JSON,Object,Array,Map,Set,WeakMap,WeakSet,String,Error,URL,console,Uint8ClampedArray,Uint8Array,Float32Array,Promise,time:0,Image:Img,
  document:{createElement:t=>({tagName:t,width:300,height:150,getContext:g,style:{},appendChild(){}}),getElementById:()=>null,baseURI:'http://x/',addEventListener(){}},
  setInterval:f=>{ivals.push(f);return ivals.length;},setTimeout:()=>0,clearTimeout(){},requestAnimationFrame:()=>0,queueMicrotask(){},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},
  player:{hero:who==='neon'?'neon':'hwando',x:5,y:5},room:{id:'dist00',enemies:who==='boss'?[{id:'inner-evil-rc133',persona:true,hp:100,x:8,y:8}]:[{id:'mob',hp:10,x:8,y:8}]},
  StoryPhase1:{ThreeRenderer:{prototype:proto}},__STORYWORLD_PHASE1__:{controller:{state}},
  __STORYWORLD_INK_WASH_R1055__:{prefs:()=>({mode:'on'}),inspect:()=>({k:1,prefs:{mode:'on'}})},__STORYWORLD_EGO_SOVEREIGN_R1046__:{active:()=>who==='ego'}};
 C.performance={now:()=>C.time*1000};C.window=C;C.globalThis=C;vm.createContext(C);
 const at={};for(const f of ['fx-ink-r1095.js','persona-stride-r1104.js','persona-skill-fx-r1119.js']){const a=ivals.length;vm.runInContext(rd(f),C,{filename:f});at[f]=ivals.slice(a);}
 const I=C.__STORYWORLD_INK_FX_R1095__,P=C.__STORYWORLD_PERSONA_SKILL_FX_R1119__;if(!ink)I.set(false);I.refresh();
 const load=()=>{for(const im of images)if(im._s&&!im._d&&im.onload){im._d=true;im.naturalWidth=im.width=2048;im.naturalHeight=im.height=256;im.onload();}};
 // 진짜 감싸기: 렌더러는 두 덧씌우기보다 늦게 생기고 render 를 제 몸에 복사해 둔다(perf-r97). 먼저 깨어난 타이머가 안쪽, 나중 것이 바깥(먼저 돎)
 const real=first=>{const r={render:base};state.three=r;const L=['fx-ink-r1095.js','persona-stride-r1104.js'];if(first==='stride')L.reverse();for(const f of L)for(const t of at[f])t();return cmds=>{r.render({commands:cmds});return seen;};};
 return {C,I,P,load,real};}
let id=0;const shot=(kind,o={})=>({kind:'image',key:o.key||'shot'+(++id),order:3,image:{id:'raw'},owner:{kind:'projectile',id:'proj:1',...(o.op?{sourcePath:'assets/rc134/persona-skills/'+kind+'.png'}:{})},sourcePath:(o.edge?'r409:outline:effect:u:http://x/':'')+'assets/rc134/persona-skills/'+kind+'.png',sourceRect:[0,0,64,64],imageSize:[64,64],
 points:[[100,100],[140,100],[140,140],[100,140]],style:{globalAlpha:.9,globalCompositeOperation:'source-over',filter:o.filter??'none'}});
const glow=()=>({kind:'image',key:'g'+(++id),order:2,image:{id:'g'},owner:{kind:'effect',id:'r106-flare'},sourcePath:'r106fx:glow:255.198.72:214.222.234',sourceRect:[0,0,64,64],imageSize:[64,64],points:[[90,90],[150,90],[150,150],[90,150]],style:{globalAlpha:.5,globalCompositeOperation:'lighter',filter:'none'}});
const f0=c=>c.style.filter||'none';
// ① 두 순서로 직접: 탄 아홉 종, 날아가는 칸과 사라지는 칸, 필터가 원래 있던 때와 없던 때, 테두리판(R409)을 거친 그림과 주인에게 그림 경로가 적힌 탄까지
for(const who of ['ego','boss','neon'])for(const [form,extra] of [['보통 탄',{}],['테두리판을 거친 탄',{edge:1}],['주인에 경로가 적힌 탄',{op:1}]]){const bad=[];let seen=0;for(const pre of ['none','brightness(1.2)'])for(const ord of ['시트 먼저','색 먼저']){const w=world({who});w.P.process([shot('lance')]);w.load();
  const run=L=>{if(ord==='색 먼저'){w.I.process(L);w.P.process(L);}else{w.P.process(L);w.I.process(L);}return L;};
  for(const k of KINDS){w.C.time+=.05;const s=shot(k,{filter:pre,key:who+k+pre+ord,...extra}),was=s.style,L=run([s]);seen++;if(!s.r1119||f0(s)!==pre||s.style.globalAlpha!==.9||was.filter!==pre)bad.push([k,'날아감',ord,f0(s)]);
   for(let i=0;i<3;i++){w.C.time+=.09;const M=run([]);const c=M.find(x=>/-contact:/.test(x.sourcePath));if(!c||f0(c)!==pre)bad.push([k,'사라짐',ord,c?f0(c):'없음']);}w.C.time+=2;run([]);}}
 ok(!bad.length&&seen===36,'붉게 그린 시트에는 붉은 필터가 남지 않음, 두 순서 모두('+({ego:'EGO',boss:'페르소나 보스',neon:'보통 영웅'})[who]+', '+form+')',bad.slice(0,4));}
// ② 진짜 타이머 경쟁: 어느 덧씌우기가 먼저 렌더러를 감싸든 화면에 가는 명령이 같다
{const out={};for(const first of ['ink','stride']){const w=world(),draw=w.real(first);draw([shot('small-orb',{key:'warm'})]);w.load();const rows=[];for(let i=0;i<12;i++){w.C.time+=1/30;const s=[shot('small-orb',{key:'a'}),shot('lance',{key:'b'}),glow()];rows.push(draw(i<7?s:[glow()]).map(c=>[c.sourcePath.replace(/^assets.*\//,''),f0(c)]));}out[first]=rows;}
 ok(JSON.stringify(out.ink)===JSON.stringify(out.stride),'감싸는 순서가 바뀌어도 열두 장면의 그림과 필터가 똑같음',[out.ink[2],out.stride[2]]);
 const all=[...out.ink,...out.stride].flat();ok(all.some(r=>/small-orb-flight/.test(r[0]))&&all.some(r=>/-contact/.test(r[0]))&&all.filter(r=>/^r1119/.test(r[0])).every(r=>r[1]==='none'),'열두 장면에 날아가는 칸과 사라지는 칸이 모두 있고 필터가 없음');
 ok(all.filter(r=>/^r106fx/.test(r[0])).length===24&&all.filter(r=>/^r106fx/.test(r[0])).every(r=>/saturate|hue-rotate/.test(r[1])),'EGO 의 다른 이펙트는 예전처럼 붉은 먹빛으로 바뀜');}
// ③ 시트를 아직 못 읽은 동안: 탁한 원래 그림에는 예전처럼 붉은 필터가 붙는다
{const g=ord=>{const w=world(),s=shot('lance');if(ord){w.I.process([s]);w.P.process([s]);}else{w.P.process([s]);w.I.process([s]);}return [!!s.r1119,f0(s)];};const a=g(0),b=g(1);ok(!a[0]&&!b[0]&&a[1]===b[1]&&/saturate/.test(a[1]),'시트를 읽기 전 원래 그림은 두 순서 모두 붉은 필터',[a,b]);}
// ④ 끄기: 수묵 색을 끄면 필터 없음, 시트 바꾸기를 끄면 원래 그림 + 붉은 필터
{const w=world({ink:false});w.P.process([shot('eye')]);w.load();const s=shot('eye',{filter:'contrast(1.1)'});w.I.process([s]);w.P.process([s]);ok(s.r1119===true&&f0(s)==='contrast(1.1)'&&!s.r1095,'이펙트 수묵 색을 꺼도 시트는 그대로',f0(s));
 const v=world();v.P.set(false);const t=shot('eye');v.I.process([t]);v.P.process([t]);ok(!t.r1119&&/saturate/.test(f0(t)),'시트 바꾸기를 끄면 원래 그림에 붉은 필터',f0(t));}
// ⑤ 이상한 값: 필터 칸이 비어 있거나 style 이 없어도 멈추지 않는다
{const w=world();w.P.process([shot('star')]);w.load();const a=shot('star');delete a.style.filter;const b=shot('star');b.style=undefined;let err=null;try{w.I.process([a,b]);w.P.process([a,b]);}catch(e){err=String(e);}ok(!err&&(a.style.filter===undefined||a.style.filter==='none')&&a.r1119&&w.I.inspect().errors===0&&w.P.inspect().stats.errors===0,'필터나 style 이 비어도 안전',[err,a.style&&a.style.filter]);}
// ⑥ 배포 사본과 목록
if(!process.env.R2061_SRC){const m=JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')),t=JSON.stringify(m);for(const f of ['fx-ink-r1095.js','persona-skill-fx-r1119.js']){const s=fs.readFileSync(path.join(R,'client-source',f)),h=crypto.createHash('sha256').update(s).digest('hex');ok(s.equals(fs.readFileSync(path.join(R,'runtime-text',f)))&&t.includes(h),'원본과 배포 사본·목록 해시가 같음 '+f);}}
console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);
