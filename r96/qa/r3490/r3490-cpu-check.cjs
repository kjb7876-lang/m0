// R3490 몹·보스는 3D 로만(사용자 2026-12-30 "모든몹은 고품질 3d화해서 나와야해 작업완료되면 2d몹나오는설정등은 제거하거나 숨겨나" · "모두 고품질 3d몹만 나오게 할건데") CPU 검사.
//  실제 오버레이(R1326·R1385·R1389·R1396)와 R3490 을 vm 에서 돌리고 가짜 DOM 에 버튼을 세운다. 브라우저 화면은 r3490-browser.mjs.
//  정상 = 2D 를 골라 둔 사람도 3D, 버튼·말풍선·설정 줄이 안 보임 / 경계 = 저장소가 막혀도, 뜻 없는 값, 두 번 불러도 / 회귀 = 자동 검사 화면·주소 지정·되돌리기 열쇠는 예전 그대로
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',F='mob3d-only-r3490.js',KEY='storyworld.r1396.mob3d',BACK='storyworld.r3490.pick2d',WAS='storyworld.r3490.was';
let n=0;const eq=(a,b,m)=>{assert.strictEqual(a,b,m);n++;},ok=(c,m)=>{assert.ok(c,m);n++;};
function load({ls={},search='',webdriver=false,room={id:'ep1b03',layer:'STORY'},broken=false,twice=false,master=true}={}){
 const store={...ls},win={},styles=[],ctx={window:win,navigator:{webdriver},location:{search},room,console,performance:{now:()=>1},setInterval:()=>({unref(){}}),
  document:{head:{appendChild:e=>styles.push(e)},createElement:()=>({}),getElementById:id=>styles.find(e=>e.id===id)||null,querySelector:()=>null,body:{classList:{contains:()=>false}}},
  localStorage:{getItem:k=>{if(broken)throw Error('막힘');return k in store?store[k]:null;},setItem:(k,v)=>{if(broken)throw Error('막힘');store[k]=String(v);},removeItem:k=>{delete store[k];}}};
 for(const f of ['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js',...(master?['mob3d-master-r1396.js']:[]),F,...(twice?[F]:[])])vm.runInNewContext(fs.readFileSync(CS+f,'utf8'),ctx);
 const css=styles.filter(e=>e.id==='r3490Css').map(e=>e.textContent).join('');
 return {M:win.__STORYWORLD_MOB3D_MASTER_R1396__,A:win.__STORYWORLD_MOB3D_ONLY_R3490__,D:()=>win.__STORYWORLD_MOB_DIM_R1385__,store,css,styles,trash:()=>win.__STORYWORLD_MOB_DIM_R1385__.use('r1316','trash',false)};}
const HIDDEN=['#mob3dSwitchR1780','#mob3dTipR1780','#mob3dMasterR1396Row'],hidden=c=>HIDDEN.every(s=>c.includes(s))&&/display:none!important/.test(c);
// 1) 2D 를 골라 둔 사람도 3D, 버튼·말풍선·설정 줄 숨김. 고른 값은 되돌릴 수 있게 적어 둔다
{const a=load({ls:{[KEY]:'off'}});eq(a.M.on(),true,'2D 를 골라 둔 사람도 3D');eq(a.trash(),true,'몹 3D');eq(a.M.want3d(),true,'보스 3D');ok(hidden(a.css),'버튼·말풍선·설정 줄 숨김');eq(a.store[WAS],'off','고른 값은 적어 둠');eq(a.A.active(),true,'켜짐');
 const b=load({ls:a.store});eq(b.M.on(),true,'다시 열어도 3D');eq(b.store[WAS],'off','적어 둔 값이 지워지지 않음');}
// 2) 고른 적 없는 사람·3D 를 고른 사람은 저장값을 건드리지 않는다
{const a=load();eq(a.M.on(),true,'고른 적 없음 3D');ok(hidden(a.css),'숨김');eq(Object.keys(a.store).length,0,'아무것도 저장하지 않음');}
{const a=load({ls:{[KEY]:'on'}});eq(a.trash(),true,'3D 를 고른 사람');eq(Object.keys(a.store).length,1,'그대로');}
// 3) 2D 를 골라 둔 사람의 무한생존·이야기의 문도 3D
{const a=load({ls:{[KEY]:'off'},room:{id:'dist01',layer:'STORY',survivalR600:{roster:{normal:[]}}}});eq(a.D().survival3d(),true,'무한생존 3D');eq(a.trash(),true,'무한생존 몹 3D');}
// 4) 경계: 막힌 저장소, 뜻 없는 값, 두 번 불러오기, 마스터가 없을 때
{const a=load({broken:true});eq(a.trash(),true,'저장소가 막혀도 3D');ok(hidden(a.css),'막혀도 숨김');}
for(const v of ['','null','OFF'])eq(load({ls:{[KEY]:v}}).M.on(),true,'뜻 없는 값 '+v);
{const a=load({twice:true,ls:{[KEY]:'off'}});eq(a.styles.filter(e=>e.id==='r3490Css').length,1,'두 번 불러도 한 번만');eq(a.store[WAS],'off','적어 둔 값 그대로');}
load({master:false});n++;
// 5) 되돌리기: 열쇠 하나로 버튼과 2D 선택이 돌아온다
{const a=load({ls:{[KEY]:'off',[BACK]:'on'}});eq(a.M.on(),false,'되돌리면 2D 선택이 살아남');eq(a.css,'','버튼 다시 보임');eq(a.A.active(),false,'꺼짐');}
{const a=load({ls:{[KEY]:'off'}});a.store[BACK]='on';const b=load({ls:a.store});eq(b.M.on(),false,'이 판을 연 뒤에 되돌려도 2D 선택이 돌아옴');eq(WAS in b.store,false,'적어 둔 값은 한 번만 씀');b.M.set(true);eq(load({ls:b.store}).M.on(),true,'되돌린 뒤 3D 를 고르면 그대로 3D');}
// 6) 회귀: 자동 검사 브라우저와 주소 지정은 예전 그대로(기존 장면 검사가 2D·3D 를 골라 찍는다)
{const a=load({webdriver:true});eq(a.M.mode(),'legacy','자동 검사 기본 그대로');eq(a.css,'','자동 검사 화면 그대로');}
{const a=load({webdriver:true,ls:{[KEY]:'off'}});eq(a.M.on(),false,'자동 검사가 고른 2D 그대로');}
{const a=load({search:'?mob3d96=0'});eq(a.M.on(),false,'주소로 정한 2D 는 그대로');}
// 7) 빌드 연결: 스위치(R1396) 뒤에 실리고, 배포본이 같고, CI 가 돌린다
{const html=fs.readFileSync(ROOT+'/r96/runtime-text/index.html','utf8'),at=f=>html.indexOf(f);ok(at(F)>at('mob3d-master-r1396.js')&&at('mob3d-master-r1396.js')>0,'스크립트 순서');
 eq(fs.readFileSync(ROOT+'/r96/runtime-text/'+F,'utf8'),fs.readFileSync(CS+F,'utf8'),'배포본 같음');
 ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('node r96/qa/r3490/r3490-cpu-check.cjs'),'CI 검사 줄');ok(fs.readFileSync(ROOT+'/scripts/verify-r96-public.py','utf8').includes(F),'공개판 기대 목록');}
console.log('R3490 CPU check OK',n,'assertions');
