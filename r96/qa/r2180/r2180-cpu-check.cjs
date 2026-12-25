// R2180 — R1788 심사 권고 둘(실패 먼저).
//  ① 배치 영웅 발밑 고리가 톱니처럼 거칠다: 계단진 코드 선 + 8배 줄인 흰 테 → 부드러운 그림 한 장(영웅색). 그림이 없으면 예전 길.
//  ② 배치한 미카엘라의 금빛 기둥이 몹 머리를 하얗게 날린다: R1267 밝기 조율이 조종 영웅이 미카엘라일 때만 돌아 배치 영웅 기둥은 빠져 있었다.
//     (조종 영웅용 제한을 통째로 걸면 기둥이 투명도 .03 으로 사라져, 몸통만 권고대로 옅게 한다)
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
const rd=f=>{try{return fs.readFileSync(path.join(R,f),'utf8');}catch(_){return '';}},C=f=>rd('client-source/'+f);
let pass=0,fail=0;const ok=(n,c,info)=>{if(c){pass++;console.log('PASS',n);}else{fail++;console.log('FAIL',n,info===undefined?'':JSON.stringify(info).slice(0,300));}};
const SHEET='assets/r2180/foot-ring.webp',near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;

// ── 연결 ──
for(const f of ['dots-status-r1153.js','hero-defense-r720.js','michaela-flashguard-r1267.js'])ok(f+' 배포 사본 = 원본',C(f).length>0&&C(f)===rd('runtime-text/'+f));
ok('고리 그림이 매니페스트에 있다',rd('runtime-manifest.json').includes(SHEET)&&rd('runtime-inputs.json').includes(SHEET));
{let b=null;try{b=fs.readFileSync(path.join(R,'runtime-text',SHEET));}catch(_){}ok('고리 그림이 있고 60KB 이하 webp',!!b&&b.length>500&&b.length<60000&&b.toString('latin1',8,12)==='WEBP',b&&b.length);}
{const y=rd('../.github/workflows/pages.yml');ok('CI 가 이 검사 둘을 돌린다',y.includes('node r96/qa/r2180/r2180-cpu-check.cjs')&&y.includes('python3 r96/qa/r2180/r2180-asset-check.py'));}

// ── ① 고리 그리기 ──
function ringEnv({ready=true,mix=true,canvas=true}={}){const g={console,Math,Map,Set,WeakMap,WeakSet,Object,Array,Number,String,JSON,Date,Promise,isFinite,localStorage:{getItem:()=>mix?null:'{"mix":false}',setItem(){}}};g.window=g;vm.createContext(g);
 vm.runInContext(`var time=10,zoom=1,TILE=34,settings={},player={id:'me',hero:'lauren',x:0,y:0,hp:1},room={id:'z',enemies:[],props:[]},effects=[];function project(x,y){return{x,y};}function actorHeight(){return 66;}function tick(){}function drawEffect(){}
  var READY=${ready};function readyImage(p){return READY?{image:{src:p,naturalWidth:1280,naturalHeight:64}}:null;}function ensureImages(){return Promise.resolve();}
  var seen=[],st=[],ctx={globalAlpha:1,globalCompositeOperation:'source-over',translate(){},rotate(){},beginPath(){},ellipse(){seen.push({op:'ellipse'});},fill(){seen.push({op:'fill'});},stroke(){seen.push({op:'stroke'});},save(){st.push([ctx.globalAlpha,ctx.globalCompositeOperation]);},restore(){[ctx.globalAlpha,ctx.globalCompositeOperation]=st.pop();},
   drawImage(im,...a){seen.push({op:'image',tint:im.__storyworldStaticTint||null,im,a,alpha:ctx.globalAlpha,mode:ctx.globalCompositeOperation});}};
  var baked=[],document={createElement(){const c={width:0,height:0,fills:[],getContext(){return ${canvas}?{drawImage(im){c.from=im.src;},fillRect(...r){c.fills.push([this.fillStyle,this.globalCompositeOperation,...r]);},globalAlpha:1,globalCompositeOperation:'source-over',fillStyle:''}:null;}};baked.push(c);return c;}};`,g);
 vm.runInContext(C('dots-status-r1153.js'),g);return {g,Z:g.__STORYWORLD_DOTS_STATUS_R1153__};}
{const {g,Z}=ringEnv(),r=Z.foot?.(200,100,34,'#d8b15a',1,0),L=g.seen.slice();
 ok('고리: 그림만 세 번(웅덩이·고리·도는 빛) 그리고 코드 선은 긋지 않는다',r===true&&L.length===3&&L.every(s=>s.op==='image'),L.map(s=>s.op));
 ok('고리: 새 그림을 물들인 것이고 렌더러가 받는 바뀌지 않는 표지가 있다',L.length===3&&L.every(s=>s.im.from===SHEET&&s.tint&&s.tint.immutable===true&&s.tint.path.includes('foot-ring')&&s.tint.path.includes('#d8b15a')));
 ok('고리: 영웅색으로 칠하되 그림 모양 안에만(source-atop)',g.baked.length===1&&g.baked[0].fills.length>=1&&g.baked[0].fills[0][0]==='#d8b15a'&&g.baked[0].fills.every(f=>f[1]==='source-atop'),g.baked[0]?.fills);
 const mid=s=>[s.a[4]+s.a[6]/2,s.a[5]+s.a[7]/2];ok('고리: 셋 다 발 자리 한가운데에, 칸 비율 2:1 그대로',L.length===3&&L.every(s=>near(mid(s)[0],200)&&near(mid(s)[1],100)&&near(s.a[6],s.a[7]*2)&&near(s.a[6],68)),L.map(s=>s.a));
 ok('고리: 칸이 시트(1280×64) 안',L.length===3&&L.every(s=>s.a[0]>=0&&s.a[0]+s.a[2]<=1280&&s.a[1]===0&&s.a[3]===64));
 ok('고리: 예전보다 진하지 않다(웅덩이 ≤.25, 고리 ≤.78, 도는 빛 ≤.9)',L.length===3&&L[0].alpha<=.25+1e-9&&L[0].mode==='source-over'&&L[1].alpha<=.78+1e-9&&L[2].alpha<=.9&&L[2].mode==='lighter',L.map(s=>[s.alpha,s.mode]));
 ok('고리: 그린 뒤 투명도·섞기를 되돌린다',g.ctx.globalAlpha===1&&g.ctx.globalCompositeOperation==='source-over');
 const fr=new Set();for(let i=0;i<16;i++){g.seen.length=0;Z.foot?.(0,0,34,'#d8b15a',i/8,0);if(g.seen[2])fr.add(g.seen[2].a[0]);}ok('고리: 빛이 여덟 칸을 다 돈다',fr.size===8&&!fr.has(0)&&!fr.has(128),[...fr]);
 g.seen.length=0;Z.foot?.(0,0,34,'#d8b15a',-3.3,0);ok('고리: 음수 시간에도 칸이 시트 안',g.seen.length===3&&g.seen.every(s=>s.a[0]>=0&&s.a[0]<=1152),g.seen.map(s=>s.a[0]));
 ok('고리: 같은 색은 한 번만 물들인다',g.baked.length===1);Z.foot?.(0,0,34,'#3366ff',1,0);ok('고리: 다른 영웅색은 따로',g.baked.length===2);
 for(let i=0;i<60;i++)Z.foot?.(0,0,34,'#0000'+(16+i).toString(16),1,0);const n=g.baked.length;Z.foot?.(0,0,34,'#0000'+(75).toString(16),1,0);ok('고리: 색이 아무리 많아도 다시 그리기는 정상, 방금 색은 기억',g.baked.length===n&&n===62,[n,g.baked.length]);}
for(const [nm,a] of [['x NaN',[NaN,1,34,'#fff',1,0]],['y 무한',[1,Infinity,34,'#fff',1,0]],['크기 0',[1,1,0,'#fff',1,0]],['크기 음수',[1,1,-5,'#fff',1,0]],['색 없음',[1,1,34,undefined,1,0]],['색 빈 글자',[1,1,34,'',1,0]]]){const {g,Z}=ringEnv();ok('고리 경계: '+nm+' → false, 아무것도 안 그림',Z.foot?.(...a)===false&&g.seen.length===0);}
for(const [nm,o] of [['그림이 아직 없음',{ready:false}],['꺼 둠(mix=false)',{mix:false}],['캔버스를 못 만듦',{canvas:false}]]){const {g,Z}=ringEnv(o);ok('고리 경계: '+nm+' → false(예전 길로)',Z.foot?.(1,1,34,'#fff',1,0)===false&&g.seen.length===0);}

// ── ① 배치 영웅(R720)이 새 고리를 쓰고, 안 되면 예전 고리 ──
{const src=C('hero-defense-r720.js'),at=src.indexOf('function drawAlly(p)'),fn=src.slice(at,src.indexOf('\n// R1148',at));
 const run=(X,far=false)=>{const rec=[],g={Math,Array,window:{},rec};vm.createContext(g);vm.runInContext(`var own=null,RING_SECS=4,zoom=1,TILE=34,stats={draws:0,heroDraws:0},fail=e=>{throw e;},fin=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),G=(f,d)=>{try{return f();}catch(_){return d;}};
  var st={slots:[{hero:'lauren'}]},allies=[{x:6,y:5,ringAt:-9,face:null,loadAt:0,prop:null,body:{x:6,y:5}}],P={r720Slot:0};allies[0].prop=P;var heroArt={lauren:{idle:{front:'f'}}};
  var slotStats=()=>({lv:2,radius:3}),stage=()=>({centre:0,arena:0}),now=()=>9,actorHeight=()=>66,project=(x,y)=>({x:(x-y)*34+480,y:(x+y)*17}),anchorOf=()=>({x:${far?8:6},y:5}),info=()=>({color:'#b98cff'}),baseOf=h=>h,readyImage=()=>({}),load=()=>{},as=(a,f)=>f(),drawHero=()=>rec.push({k:'body'}),formFx=()=>{},allyMark=()=>{},sideOf=()=>null,sideHold=()=>false;
  var ctx={globalAlpha:1,save(){},restore(){},beginPath(){},setLineDash(){},ellipse(){},fill(){rec.push({k:'fill',own});},stroke(){rec.push({k:'stroke',own});},fillRect(){}};ctx.scope=(o,f)=>{const p=own;own=o;try{return f();}finally{own=p;}};`,g);
  g.X1153=X(rec,g);vm.runInContext(fn+'\ndrawAlly(P);',g);return rec;};
 const withFoot=v=>(rec,g)=>()=>({foot:(...a)=>{rec.push({k:'foot',a,own:g.own});return v;},deploy:()=>{rec.push({k:'deploy',own:g.own});}});
 const a=run(withFoot(true));ok('배치: 새 고리를 그리면 코드 웅덩이·선·흰 테는 그리지 않는다',a.map(r=>r.k).join()==='foot,body',a.map(r=>r.k));
 ok('배치: 새 고리도 바닥 표시(contact, 눕힘)로 묶이고 영웅색을 받는다',a[0]?.k==='foot'&&a[0].own?.kind==='contact'&&a[0].own.groundAligned===true&&a[0].own.id==='r720:ring:0'&&a[0].a[2]===34&&a[0].a[3]==='#b98cff'&&a[0].a[0]===514&&a[0].a[1]===187,a[0]);
 const b=run(withFoot(true),true);ok('배치: 자리를 비웠을 때의 점선 표식은 그대로',b.map(r=>r.k).join()==='foot,stroke,body',b.map(r=>r.k));
 const c=run(withFoot(false));ok('배치: 새 고리를 못 그리면 예전 고리 그대로(빈 발밑 없음)',c.map(r=>r.k).join()==='foot,fill,stroke,deploy,body',c.map(r=>r.k));
 const d=run((rec)=>()=>null);ok('배치: 고리 모듈이 없어도 예전 코드 고리',d.map(r=>r.k).join()==='fill,stroke,body',d.map(r=>r.k));}

// ── ② 기둥 ──
const W=960,H=540;
function gEnv(hero='slayer',store={}){const g={console,Math,Date,Number,String,Array,Map,Set,WeakSet,WeakMap,Object,JSON,Float64Array,Int8Array,isFinite,localStorage:{_s:{...store},getItem(k){return this._s[k]??null;},setItem(k,v){this._s[k]=String(v);}}};g.window=g;vm.createContext(g);
 vm.runInContext(`var time=0,zoom=1,player={hero:${JSON.stringify(hero)},x:1,y:1,hp:9},room={id:'z'},effects=[];function readyImage(){return null;}function project(x,y){return{x,y};}function actorHeight(){return 66;}var ctx={};function tick(){}function drawEffect(){}window.StoryPhase1={ThreeRenderer:function(){}};window.StoryPhase1.ThreeRenderer.prototype.render=function(){};`,g);vm.runInContext(C('michaela-flashguard-r1267.js'),g);return g;}
const CAP=.666;/* R1475 적중·시전 최대 투명도(사용자) — 뒤에서 이 값으로 자르므로, 자른 뒤에도 낮아져야 화면이 실제로 옅어진다 */
const M7='assets/r1041/fx-m7-michaela-sky-pillar.webp';
function cmd(id,hero,{w=60,h=60,x=100,foot=400,alpha=1,op='lighter',src=''}={}){return {kind:'image',sourcePath:src,r720Hero:hero,owner:{id,kind:'effect'},points:[[x,foot-h],[x+w,foot-h],[x+w,foot],[x,foot]],style:{globalAlpha:alpha,globalCompositeOperation:op}};}
function play(g,make,n=60){let c=null;for(let i=0;i<n;i++){g.time=+(g.time+1/60).toFixed(6);vm.runInContext('time='+g.time+';tick()',g);c=make(i);const r=new g.StoryPhase1.ThreeRenderer();r.renderer={domElement:{width:W,height:H}};r.render({commands:c,viewport:{width:W,height:H,dpr:1}});}return c;}
const beam=h=>cmd('r563:pillar:1.0:3:beam',h,{w:240,h:480,x:200,src:M7}),sheet=h=>cmd('r563:pillar:1.0:3:sheet',h,{w:76,h:400});
const A=c=>c.map(v=>v.style.globalAlpha),P=c=>JSON.stringify(c.map(v=>v.points));
{const mk=()=>[cmd('r563:pillar:1.0:3:sheet','michaela',{w:76,h:400,alpha:.5}),cmd('r563:pillar:1.0:3:beam','michaela',{w:240,h:480,x:200,src:M7,alpha:.5})],c=play(gEnv('slayer'),mk),[s,b]=A(c).map(v=>v/.5);
 ok('기둥: 배치 미카엘라의 기둥 몸통은 20~35% 옅어진다',s<=.8&&s>=.65,s);ok('기둥: 둘레 빛줄기는 조금만(5~20%) 옅어져 기술이 사라지지 않는다',b<=.95&&b>=.8,b);
 ok('기둥: 자리와 크기는 그대로',P(c)===P(mk()));
 const f=A(play(gEnv('slayer'),mk,1));ok('기둥: 첫 칸부터 같은 밝기(시간이 지나며 점점 어두워지지 않음)',near(f[0],.5*s)&&near(f[1],.5*b),[f,s,b]);
 const hot=A(play(gEnv('slayer'),()=>[sheet('michaela'),beam('michaela')]));ok('기둥: 가장 밝은 순간에도 최대 투명도(.666)보다 20% 넘게 낮다',hot[0]<=CAP*.8+1e-9&&hot[1]<=CAP*.8+1e-9&&hot[0]>=.4&&hot[1]>=.4,hot);
 const half=A(play(gEnv('slayer'),()=>[cmd('r563:pillar:1:3:sheet','michaela',{alpha:.3})]));ok('기둥: 이미 옅은 것은 그 비율로만',near(half[0],.3*s),half);
 for(const [nm,x] of [['r563:sky:1.0',1],['r563:pillar:12.250:-3.1:sheet',s],['r948:tower:1',1],['r102:3',1]])ok('기둥만 고른다: '+nm,near(A(play(gEnv('slayer'),()=>[cmd(nm,'michaela',{alpha:.5})]))[0],.5*x));}
{const g=gEnv('slayer');g.time=1/60;const cm=[sheet('michaela')],r=new g.StoryPhase1.ThreeRenderer();r.renderer={domElement:{width:W,height:H}};for(let i=0;i<3;i++)r.render({commands:cm,viewport:{width:W,height:H,dpr:1}});const one=A(play(gEnv('slayer'),()=>[sheet('michaela')],1))[0];ok('기둥: 같은 장면을 여러 번 그려도 한 번만 옅어진다',one<1&&near(cm[0].style.globalAlpha,one),[cm[0].style.globalAlpha,one]);}
for(const [nm,copy] of [['목록만 새로',l=>l.slice()],['명령까지 베껴',l=>l.map(c=>({...c,style:{...c.style}}))]]){const g=gEnv('slayer');g.time=1/60;let l=[sheet('michaela'),beam('michaela')];const r=new g.StoryPhase1.ThreeRenderer();r.renderer={domElement:{width:W,height:H}};for(let i=0;i<3;i++){r.render({commands:l,viewport:{width:W,height:H,dpr:1}});if(i<2)l=copy(l);}
 const one=A(play(gEnv('slayer'),()=>[sheet('michaela'),beam('michaela')],1)),got=A(l);ok('기둥: 그리기 감싸개가 '+nm+' 넘겨도 한 장면에 한 번만 옅어진다',one[0]<1&&near(got[0],one[0])&&near(got[1],one[1]),[got,one]);}
{const mk=()=>[cmd('r101:7','slayer',{w:300,h:300}),cmd('r102:3',undefined,{w:300,h:300}),sheet('hunter'),sheet(undefined)];ok('기둥: 다른 영웅과 조종 영웅의 이펙트는 그대로',A(play(gEnv('slayer'),mk)).every(v=>v===1));}
{const c=A(play(gEnv('michaela'),()=>[sheet(undefined),beam(undefined)]));ok('기둥: 조종 미카엘라는 예전 조율(.35/.75) 그대로',near(c[0],.35,.02)&&near(c[1],.75,.02),c);const g=gEnv('michaela'),d=A(play(g,()=>[sheet('michaela')]));ok('기둥: 조종도 미카엘라면 두 번 옅어지지 않는다',near(d[0],.35,.02),d);}
{const c=A(play(gEnv('slayer',{'storyworld.r1267.genesis':'off'}),()=>[sheet('michaela')]));ok('기둥: 제네시스 조율을 끄면 손대지 않는다',c[0]===1,c);const d=A(play(gEnv('slayer',{'storyworld.r1267.flashGuard':'off'}),()=>[sheet('michaela')]));ok('기둥: 깜빡임 제한만 꺼도 밝기 조율은 된다',d[0]<1&&d[0]>=.4,d);}
{const g=gEnv('slayer');play(g,()=>[null,{owner:null},{kind:'image',r720Hero:'michaela'},{r720Hero:'michaela',owner:{id:'r563:pillar:1:3:sheet'},style:{globalAlpha:NaN}},sheet('michaela')],3);const r=new g.StoryPhase1.ThreeRenderer();r.render({commands:null});r.render({});r.render(null);ok('기둥: 깨진 명령·빈 장면에도 오류가 없다',g.__STORYWORLD_FLASH_GUARD_R1267__.inspect().stats.errors===0,g.__STORYWORLD_FLASH_GUARD_R1267__.inspect().stats);}
console.log(`${pass}/${pass+fail}`);process.exit(fail?1:0);
