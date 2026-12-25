// R2490 무한의 탑 완전 3D 에 개선된 3D 보스(R1590) 적용 CPU 검사(사용자 2026-12-25 "무한의탑은 개선된 3d보스로 왜적용안했는지 적용하셈 버그없이").
//  보는 것: ① 50층 모두 새 모델을 찾고 파일·동작이 다 있음 ② 예고가 끝나는 순간 = 무기가 닿는 순간(모든 층, 보통·광폭화) ③ 자리 옮김·깊이·그림판 크기의 경계값
//   ④ 켜고 끄기(자동 검사 브라우저는 정하지 않으면 옛 모델) ⑤ 난이도·피해·판정 수치 그대로 ⑥ 탑·새 보스 파일·빌드 연결 ⑦ 못 받으면 옛 모델. 실제 그림은 r2490-browser.mjs 가 본다.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',RT=ROOT+'/r96/runtime-text/';
let n=0;const bad=[];const ok=(c,m,d)=>{n++;if(!c)bad.push(m+(d===undefined?'':' '+JSON.stringify(d)));};const near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
const F='tower-boss3d-r2490.js',read=f=>fs.existsSync(f)?fs.readFileSync(f,'utf8'):'';
const src=read(CS+F),tower=read(CS+'tower-full3d-r1487.js'),atel=read(CS+'boss3d-atelier-r1590.js');
ok(src,'새 파일 있음');for(const f of [F,'tower-full3d-r1487.js','boss3d-atelier-r1590.js'])ok(read(RT+f)&&read(RT+f)===read(CS+f),'runtime-text 사본 같음: '+f);
function load({webdriver=false,mob3d=null,key=null}={}){const win={};win.window=win;const store={};if(mob3d!=null)store['storyworld.r1396.mob3d']=mob3d;if(key!=null)store['storyworld.r2490.boss']=key;
 win.StoryPhase1={ThreeRenderer:class{render(){}}};win.__STORYWORLD_MOB3D_MASTER_R1396__={explicit:()=>mob3d!=null,on:()=>mob3d==='1',prefer3d(){}};
 const doc={getElementById:()=>null,querySelector:()=>null,createElement:()=>({style:{},getContext:()=>null,appendChild(){},setAttribute(){}}),addEventListener(){},baseURI:'http://x/',head:null,documentElement:null};
 const ctx={window:win,navigator:{webdriver},localStorage:{getItem:k=>k in store?store[k]:null,setItem(){}},location:{search:''},console,performance:{now:()=>0},requestAnimationFrame:()=>0,setInterval:()=>0,setTimeout:()=>0,clearTimeout(){},document:doc,URL,Math,Object,Number,String,Array,Promise};win.addEventListener=()=>{};win.localStorage=ctx.localStorage;
 ctx.globalThis=win;vm.createContext(ctx);for(const f of [...'abcde'].map(c=>'boss3d-kinds-'+c+'.js').concat('boss3d-atelier-r1590.js','tower-full3d-r1487.js',F)){const s=read(CS+f);if(s)vm.runInContext(s,ctx,{filename:f});}
 return win;}
const W=load(),B=W.__STORYWORLD_TOWER_BOSS3D_R2490__,A=W.__STORYWORLD_BOSS3D_R1590__,T=W.__STORYWORLD_TOWER_FULL3D_R1487__,rig=A&&A.rig;
ok(B&&B.pure,'새 보스 API');ok(rig,'보스 파일이 rig 를 내보냄');for(const k of ['ready','kind','find','modules','dress','stageOf','warm','frame','free'])ok(rig&&typeof rig[k]==='function','rig.'+k);
// ① 50층
const floors=JSON.parse(read(__dirname+'/floors.json'));ok(floors.length===50,'층 표 50줄');
const info=f=>{const b=fs.readFileSync(f),l=b.readUInt32LE(12),j=JSON.parse(b.slice(20,20+l).toString('utf8'));for(const o of [...(j.nodes||[]),...(j.scenes||[])])if(o.extras&&o.extras.clips)return o.extras.clips;return null;};// 모델 정보는 마디나 장면에 적혀 있다
const seen=new Set();
for(const q of floors){const id=rig&&rig.find(q.name,q.zone),K=id&&rig.kind(id),tag=q.f+'층 '+q.name;ok(K&&/^assets\/r1590\/.+\.glb$/.test(K.glb),tag+': 새 모델 찾음');if(!K)continue;seen.add(K.glb);ok(A.glbFor(q.name,q.zone)===K.glb,tag+': 쿼터뷰와 같은 모델');
 const p=[ROOT+'/r96/',CS,RT].map(d=>d+K.glb).find(f=>fs.existsSync(f));ok(p,tag+': 파일 있음',K.glb);if(!p)continue;const C=info(p),g=k=>C&&(C[k]||C[k+'S']);
 for(const k of ['idle','walk','hit','death',...K.melee,K.cast])ok(g(k),tag+': 동작 '+k);
 // ② 예고 끝 = 닿는 순간
 for(const [k,w] of [[K.melee[0],.55],[K.melee[1]||K.melee[0],.8],[K.cast,.45],[K.cast,.6]])for(const mul of [1,1.66]){const m=g(k),e=w/Math.sqrt(mul);if(!m)continue;const at=A.warp(m,e,e);ok(near(at,m.hit,.09),tag+': '+k+' 닿는 순간',{at:+at.toFixed(3),hit:m.hit,wind:+e.toFixed(3)});let last=-1,mono=true;for(let t=0;t<=e+.3;t+=.02){const v=A.warp(m,t,e);if(!(v>=last-1e-9))mono=false;last=v;}ok(mono,tag+': '+k+' 동작이 거꾸로 감기지 않음');}
 const end=B&&B.pure.endAt(K);ok(end>=3.2&&end<=5.4&&end>=(K.ash?K.ash[0]+K.ash[1]:0),tag+': 다 쓰러진 뒤 다음 층',{end,ash:K.ash});}
ok(seen.size>=45,'층마다 다른 모델(되풀이 다섯 이하)',seen.size);
// 없는 보스·망가진 값
if(rig){ok(rig.find('없는 보스','dist00')===null,'모르는 이름 = null(옛 모델로)');ok(rig.find('보라검천사','없는 지역')===null,'다른 지역 = null');ok(rig.find('','')===null&&rig.find(null,null)===null,'빈 값 = null');ok(rig.find('중간보스 · 보라검천사','dist01')!==null,'앞말이 붙어도 찾음');}
// ③ 순수 계산 경계
if(B){const P=B.pure;for(const a of [0,.5,Math.PI/2,Math.PI,-2.9,7]){const v=P.unspin(1.3,-2.1,a),c=Math.cos(a),s=Math.sin(a);ok(near(v.x*c+v.z*s,1.3)&&near(-v.x*s+v.z*c,-2.1),'자리 옮김 되돌리면 그대로 '+a);}
 // 깊이: three 의 원근 행렬과 같은 값, 카메라 뒤·바로 앞에서도 0~1
 const near0=.08,far=90,a=-(far+near0)/(far-near0),b=-2*far*near0/(far-near0);ok(near(P.depthOf(a,b,5,0),((a*-5+b)/5)*.5+.5),'깊이 = 원근 깊이');ok(P.depthOf(a,b,5,.8)<P.depthOf(a,b,5,0),'앞으로 당기면 더 가까움');for(const d of [0,.01,.5,89,200,NaN])ok(P.depthOf(a,b,d,.8)>=0&&P.depthOf(a,b,d,.8)<=1,'깊이 0~1: '+d);
 // 그림판 크기는 조금 다가갈 때마다 새로 만들지 않는다
 let u=0,chg=0;for(let d=3;d<14;d+=.02){const v=P.step(u,d*.001);if(v!==u)chg++;u=v;ok(u>=d*.001*.62&&u<=d*.001*1.0001,'화면보다 거칠지 않음');}ok(chg<=12,'3~14 m 멀어지는 동안 그림판 바꿈 ≤ 12',chg);{let c2=0,q=P.step(0,.006);for(let i=0;i<200;i++){const v=P.step(q,.006*(1+.03*Math.sin(i)));if(v!==q)c2++;q=v;}ok(c2<=1,'흔들려도 왔다 갔다 안 함',c2);}for(const v of [0,-1,NaN,Infinity])ok(P.step(.01,v)===.01,'망가진 값은 앞 값 그대로');
 ok(near(P.wrap(3*Math.PI),Math.PI,1e-9)||near(P.wrap(3*Math.PI),-Math.PI,1e-9),'각도 감기');}
// ④ 켜고 끄기
{const on=o=>{const w=load(o).__STORYWORLD_TOWER_BOSS3D_R2490__;return w&&w.on();};ok(on({})===true,'기본 켜짐');ok(on({mob3d:'0'})===true,'2D 로 정해 둔 사람도 탑은 새 3D');ok(on({key:'off'})===false,'끄면 옛 모델');ok(on({webdriver:true})===false,'자동 검사 기본 = 옛 모델(옛 검사 그대로)');ok(on({webdriver:true,mob3d:'1'})===true,'자동 검사에서 3D 를 정하면 새 모델');}
// ⑤ 수치 그대로
{const P=T&&T.pure,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);ok(P&&eq(P.BOSS_PAT,{swing:{wind:.55,rec:.6,cd:2.2,range:4.6,arc:120},slam:{wind:.8,rec:.8,cd:6,r:3.6},meteor:{wind:.45,rec:.6,cd:9,n:3,delay:1.1,r:2},volley:{wind:.6,rec:.5,cd:7,n:5,spread:24,speed:9,life:2.4}}),'보스 패턴 수치 그대로',P&&P.BOSS_PAT);ok(P&&eq(P.ENRAGE,{at:.3,size:1.06,mul:1.66,regen:.006}),'광폭화 수치 그대로');
 ok(tower.includes('SIZE=fz({hero:1.75,boss:3.1,heroR:.4,bossR:1.15})'),'몸 크기·판정 반지름 그대로');ok(P&&eq([P.BOSS_DMG,P.HERO_DMG],JSON.parse(read(__dirname+'/damage-before.json')||'[]')),'피해 수치 그대로');}
// ⑥ 연결
{const t=read(RT+'index.html'),i=s=>t.indexOf('src="./'+s+'"');ok(i('boss3d-atelier-r1590.js')>0&&i('boss3d-atelier-r1590.js')<i('tower-full3d-r1487.js')&&i('tower-full3d-r1487.js')<i(F),'스크립트 차례');ok(t.split('src="./'+F+'"').length===2,'태그 한 번');ok(read(ROOT+'/scripts/verify-r96-public.py').includes(F),'공개판 확인 목록');ok(read(ROOT+'/.github/workflows/pages.yml').includes('r2490-cpu-check.cjs'),'CI 줄');ok(['runtime-inputs.json','runtime-manifest.json'].some(f=>[ROOT+'/r96/'+f,ROOT+'/'+f,CS+f,RT+f].some(p=>read(p).includes(F))),'빌드 목록');}
// ⑦ 못 받으면 옛 모델
ok(/BD\(\)[\s\S]{0,260}glb\(R\.spec\.glb\|\|BOSS_GLB\)/.test(tower),'새 모델을 못 받으면 옛 모델로 이어짐');
if(bad.length){console.error('R2490 cpu: '+(n-bad.length)+'/'+n+' 통과, 실패 '+bad.length);for(const b of bad.slice(0,25))console.error(' ✗ '+b);process.exit(1);}
console.log('R2490 cpu: '+n+'/'+n+' 통과');
