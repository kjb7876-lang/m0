// R4350 일반 몹과 보스 둘레의 먹선도 뺐다(사용자 2026-12-31 11:03Z 카드 "몹·보스 모두 빼기") — 지금·뺀 모습을 같은 순간으로 견준 뒤의 답.
//  ① 3D 몹의 둘레 껍질(먹선·흰 테)은 일반·중간보스·끝 보스 모두 안 그려짐(엔진이 메시 visible 을 다시 켜도)  ② 몸 재질과 몸의 명암은 그대로
//  ③ 새 3D 보스(R1590)의 카드: 먹선도 바깥 한지빛도 0, 겹친 팔다리 사이의 안쪽 선과 편이 된 손님의 푸른 테는 그대로  ④ 되돌리기 storyworld.r4350.outline='on'
//  ⑤ 3D 가 뜨기 전에 잠깐 보이는 2D 몹·보스·영웅(R409)도 선이 없음. 여러 3D 덧씌우기가 몸을 알아보는 이름표(r409Outlined)와 몸 그림은 그대로
//  옛 코드로 재 보기: R4350_SRC=<예전 mob-ink-half-r3585.js 가 든 폴더>. 보스는 R1590 무대를 쓴다(먼저 python3 scripts/build-r96.py)
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),SRC=process.env.R4350_SRC||path.join(R,'client-source');
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
class Mat{constructor(o={}){this.userData={};this.opacity=1;this.visible=true;Object.assign(this,o);}onBeforeCompile(){}customProgramCacheKey(){return 'k';}}
const load=ls=>{const w={};w.window=w;w.__STORYWORLD_BOSS_LIFE_R1484__={apply:()=>9};const sb={window:w,localStorage:{getItem:k=>{if(ls==='throw')throw Error('막힘');return ls[k]??null;}},console};vm.createContext(sb);vm.runInContext(fs.readFileSync(path.join(SRC,'mob-ink-half-r3585.js'),'utf8'),sb);return w;};
const TAGS=[...new Set(fs.readdirSync(path.join(R,'client-source')).filter(f=>/^mob-3d-/.test(f)).flatMap(f=>[...fs.readFileSync(path.join(R,'client-source',f),'utf8').matchAll(/name='(r1\d+[a-z]?-ink-shell)'/g)].map(m=>m[1])))];
const mob=()=>{const body={isMesh:true,name:'body',visible:true,userData:{},material:new Mat()},S=TAGS.map(name=>({isMesh:true,name,visible:true,userData:{},material:new Mat()})),all=[body,...S];return{body,S,i:{g:{parent:{},traverse(f){all.forEach(f);}},actions:{},meshes:all}};};
// three 는 메시와 재질이 둘 다 visible 일 때만 그린다
const drawn=S=>S.filter(o=>{o.visible=true;/* 엔진이 다시 켠다 */return o.visible&&o.material.visible!==false&&o.material.opacity>0;}).length;
const go=(ls,e,times=3)=>{const w=load(ls),q=mob();for(let k=0;k<times;k++)w.__STORYWORLD_BOSS_LIFE_R1484__.apply(q.i,e,false,k);return{w,...q};};
ok(TAGS.length>=9,'둘레 껍질을 두르는 몹 파일',TAGS);
for(const [k,e] of Object.entries({'일반 몹':{hp:9},'중간 보스':{hp:9,midboss:true},'끝 보스(예전 3D)':{hp:9,boss:true}})){const q=go({},e);ok(drawn(q.S)===0,k+': 둘레선이 안 그려짐',drawn(q.S));ok(q.body.material.visible&&q.body.material.opacity===1,k+': 몸은 그대로');}
{const a=go({'storyworld.r3585.ink':'off'},{hp:9});ok(drawn(a.S)===0,'몸 명암을 예전으로 돌려도 둘레선은 안 그려짐');const b=go('throw',{hp:9});ok(drawn(b.S)===0,'저장소가 막혀도 안 그려짐');}
{const a=go({'storyworld.r4350.outline':'on'},{hp:9}),b=go({'storyworld.r4350.outline':'on'},{hp:9,boss:true});ok(a.S.every(o=>o.material.visible&&o.material.opacity===.5),'되돌리기를 켜면 일반 몹은 예전 절반');ok(b.S.every(o=>o.material.visible&&o.material.opacity===1),'되돌리기를 켜면 끝 보스는 예전 그대로');}
// 그림판 흉내는 R1217 검사의 것을 쓴다
{const t=fs.readFileSync(path.join(R,'qa/r1217/r1217-shader-cpu-check.cjs'),'utf8'),kit=t.slice(t.indexOf('class Ctx'),t.indexOf('const ctx={console')),{Canvas,sprite}=new Function(kit+';return{Canvas,sprite};')(),src=fs.readFileSync(path.join(SRC,'combat-read-r409.js'),'utf8');
 const bake=(on,kind)=>{const c={console,performance:{now:()=>0},setInterval:()=>0,document:{createElement:()=>new Canvas()},player:{hero:'slayer'},room:{enemies:[]},localStorage:{getItem:k=>on&&k==='storyworld.r4350.outline'?'on':null,setItem(){}}};c.window=c;vm.createContext(c);vm.runInContext(src,c);
  const q={kind:'image',image:sprite(),mutable:false,owner:{kind,id:kind+':1'},sourceRect:[0,0,40,50],points:[[0,0],[40,0],[40,50],[0,50]],order:1,style:{filter:'none',globalAlpha:1}};c.__STORYWORLD_COMBAT_READ_R409__.process([q]);
  const W=q.image.width,pad=(W-40)/2,at=(x,y)=>[...q.image.px.slice(((y+pad)*W+x+pad)*4,((y+pad)*W+x+pad)*4+4)];let rim=0;for(let y=-pad;y<50+pad;y++)for(let x=-pad;x<40+pad;x++)if((x<8||x>=32||y<5||y>=45)&&at(x,y)[3]>0)rim++;return{mark:q.r409Outlined,body:at(20,25),rim};};
 for(const [k,m] of [['enemy','2D 몹·보스'],['hero','2D 영웅']]){const a=bake(false,k),b=bake(true,k);ok(a.rim===0,m+': 몸 바깥에 선이 한 점도 없음',a.rim);ok(a.mark===k&&a.body.join()==='200,40,40,255',m+': 몸과 이름표는 그대로',a);ok(b.rim>50,m+': 되돌리기를 켜면 예전 선',b.rim);}}
(async()=>{const {stage}=require('../r1590/stage.cjs'),dt=1/60,ink=async(on,id)=>{const S=await stage({storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss();if(on)S.W.__STORYWORLD_MOB_INK_R3585__={outline:()=>true};ok(await S.ready(e),'보스가 새 3D 로 섬');for(let k=0;k<6;k++)S.draw(dt,e);const L=S.live();return{u:L.quad.material.uniforms,L,S};};
 const a=await ink(false),b=await ink(true);
 ok(a.u.uInk.value.w===0&&a.u.uPap.value.w===0,'새 3D 보스: 먹선도 바깥 테도 0',[a.u.uInk.value.w,a.u.uPap.value.w]);ok(a.L.ov.material.uniforms.uInk===a.u.uInk,'영웅과 겹칠 때의 그림도 같은 값');
 ok(b.u.uInk.value.w>.7&&b.u.uPap.value.w>.2,'되돌리기를 켜면 예전 둘레선',[b.u.uInk.value.w,b.u.uPap.value.w]);ok(a.u.uEdge.value.x===b.u.uEdge.value.x,'몸 안쪽 선은 그대로',a.u.uEdge.value.x);
 ok(!!a.S.card()?.visible,'보스 몸은 그대로 보임');
 const src=fs.readFileSync(path.join(R,'client-source/boss3d-atelier-r1590.js'),'utf8');ok(/endsWith\('~g'\)\?new T\.Vector4\(112\/255,164\/255,1,\.72\)/.test(src),'편이 된 손님의 푸른 테는 그대로');
 for(const f of ['boss3d-atelier-r1590.js','mob-ink-half-r3585.js'])ok(fs.readFileSync(path.join(R,'client-source',f),'utf8')===fs.readFileSync(path.join(R,'runtime-text',f),'utf8'),f+' 실행 폴더 사본');
 ok(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('qa/r4350/r4350-mob-cpu-check.cjs'),'배포 검사 목록에 있음');
 console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
