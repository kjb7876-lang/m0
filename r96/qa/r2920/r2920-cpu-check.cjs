// R2920 몹·보스 기본 화면을 3D 로(사용자 2026-12-26 "기본화면 이제는 3d로 해줘") CPU 검사.
//  실제 오버레이(R1326·R1385·R1389·R1396)를 vm 에서 돌린다. 고른 적 없는 사람 = 3D, 직접 고른 사람 = 그 값, 늘 2D·늘 3D 인 곳과 자동 검사 화면은 그대로.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',KEY='storyworld.r1396.mob3d';
let n=0;const eq=(a,b,m)=>{assert.strictEqual(a,b,m);n++;},ok=(c,m)=>{assert.ok(c,m);n++;};
function load({ls={},search='',webdriver=false,room={id:'ep1b03',layer:'STORY'},duel=null,brokenStore=false}={}){
 const store={...ls},writes=[],win={__STORYWORLD_SURVIVAL_WINGS_R1430__:{duelSide:()=>duel}};
 const ctx={window:win,navigator:{webdriver},location:{search},room,console,performance:{now:()=>1},setInterval:()=>({unref(){}}),localStorage:{getItem:k=>{if(brokenStore)throw Error('막힘');return k in store?store[k]:null;},setItem:(k,v)=>{if(brokenStore)throw Error('막힘');writes.push(k);store[k]=String(v);}}};
 for(const f of ['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js'])vm.runInNewContext(fs.readFileSync(CS+f,'utf8'),ctx);
 const D=()=>win.__STORYWORLD_MOB_DIM_R1385__,M=win.__STORYWORLD_MOB3D_MASTER_R1396__;
 return {M,D,store,writes,room,trash:()=>D().use('r1316','trash',false)};}
const surv=(x={})=>({roster:{normal:[]},...x});

// 1) 고른 적 없음 → 3D: 표의 모든 종류가 '직접 켠 사람'과 똑같이 나온다
{const a=load(),b=load({ls:{[KEY]:'on'}}),T=a.M.table();let c=0;eq(a.M.on(),true,'기본 3D');eq(a.M.showing(),true,'버튼 표시 3D');eq(a.M.want3d(),true,'보스도 3D');
 for(const k of Object.keys(T)){const [t,i]=k.split(':');eq(a.D().use(t,i,false),b.D().use(t,i,false),'켠 것과 같음 '+k);if(a.D().use(t,i,false))c++;}ok(c>=200,'3D 종류 '+c);
 eq(a.D().use('r1316','없는-몹',true),false,'3D 모델이 없는 몹은 2D 그대로');}
// 2) 기본값은 '고른 것'으로 저장하지 않는다(나중에 기본이 바뀌어도 고른 적 없는 사람은 따라감)
{const a=load();eq(a.M.explicit(),false,'고른 것 아님');eq(a.writes.length,0,'저장하지 않음');eq(KEY in a.store,false,'키 없음');}
// 3) 직접 고른 사람은 그대로, 첫 번 누름은 2D 로 바뀌고 다시 열어도 2D
for(const [v,w] of [['off',false],['on',true]]){const a=load({ls:{[KEY]:v}});eq(a.M.on(),w,'저장 '+v);eq(a.trash(),w,'몹 '+v);eq(a.M.want3d(),w,'보스 '+v);eq(a.M.explicit(),true,'고른 것 '+v);}
{const a=load();eq(a.M.toggle(),false,'첫 누름 = 2D');eq(a.trash(),false,'즉시 2D');eq(a.store[KEY],'off','저장');const b=load({ls:a.store});eq(b.M.on(),false,'다시 열어도 2D');eq(b.M.toggle(),true,'또 누르면 3D');}
for(const v of ['','true','1','ON','null'])eq(load({ls:{[KEY]:v}}).M.on(),true,'경계: 뜻 없는 저장값('+v+')은 고른 적 없음 → 3D');
// 예전 개별 설정이 꺼져 있어도 고른 것으로 치지 않는다
eq(load({ls:{'storyworld.r1316.mob3d':'off','storyworld.r1389.scope':'off','storyworld.r1385.dimrule':'off'}}).trash(),true,'예전 개별 끄기는 무시');
{const a=load({brokenStore:true});eq(a.trash(),true,'저장소가 막혀도 3D');eq(a.M.toggle(),false,'막혀도 2D 로 전환');}
// 4) 주소가 가장 먼저
eq(load({search:'?mob3d96=0'}).M.on(),false,'?mob3d96=0');eq(load({search:'?mob3d96=1',ls:{[KEY]:'off'}}).M.on(),true,'?mob3d96=1');
// 5) 무한생존 본진·동·남·서 문 = 3D(동쪽 이야기의 문은 R3660, 사용자 2026-12-30), 탑 = 늘 3D
{const a=load({room:{id:'dist01',layer:'STORY',survivalR600:surv()}});eq(a.trash(),true,'무한생존 기본 3D');eq(a.D().survival3d(),true,'무한생존 3D 길');eq(a.D().liveCap(16),60,'한 화면 상한도 켠 것과 같음');}
for(const [side,w] of [['E',true],['S',true],['W',true],[null,true]]){const a=load({duel:side,room:{id:'last301',layer:'STORY',survivalR600:surv({duelR1430:true})}});eq(a.D().use('r1410','fallenKnight',false),w,'문 '+side);eq(a.M.want3d(),w,'문 보스 '+side);eq(a.M.showing(),w,'문 버튼 '+side);}
for(const ls of [{}, {[KEY]:'off'}])eq(load({ls,room:{id:'last301',layer:'STORY',towerR1431:true}}).D().use('r1410','fallenKnight',false),true,'탑 늘 3D');
eq(load({room:{id:'last301',layer:'STORY',towerR1431:true,tower2dR1431:true}}).D().use('r1410','fallenKnight',false),false,'탑에서 그래픽 연결이 끊기면 2D');
// 6) 2D 로 정해 둔 지역은 심사를 넘은 새 몹만 3D, 사몽 층은 표 그대로
for(const z of ['u204','u205','last302','last303'])eq(load({room:{id:z,layer:'STORY'}}).trash(),false,'2D 지역 '+z);
{const a=load({room:{id:'u204',layer:'STORY'}});eq(a.D().use('r1410','mechWatchSpider',false),true,'u204 새 몹 3D');}
eq(load({room:{id:'dist01',layer:'STORY',samongR103:{key:'S-01'}}}).trash(),false,'사몽은 이 표를 쓰지 않음');
// 7) 회귀: 자동 검사 브라우저는 정하지 않으면 예전 화면
{const a=load({webdriver:true});eq(a.M.mode(),'legacy','legacy');eq(a.M.want3d(),false,'기본 3D 보스 끔');eq(a.trash(),false,'예전 2D');}
eq(load({webdriver:true,ls:{[KEY]:'on'}}).trash(),true,'자동 검사도 정하면 따름');
// 7-1) 보스 표(R1590)도 '직접 켠 사람만' 나오던 줄(첫·일곱 번째 나팔)을 고른 적 없는 사람에게 연다. 2D 를 고른 사람에게는 안 나온다. 실제 그리기는 r1950·r1591 이 본다
ok(/const wanted=id=>on\(\)&&\(!KINDS\[id\]\.opt\|\|said\(\)>=0\);/.test(fs.readFileSync(CS+'boss3d-atelier-r1590.js','utf8')),'나팔 보스도 기본 3D');
// 8) 빌드 연결
eq(fs.readFileSync(ROOT+'/r96/runtime-text/mob3d-master-r1396.js','utf8'),fs.readFileSync(CS+'mob3d-master-r1396.js','utf8'),'배포본 같음');
ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('node r96/qa/r2920/r2920-cpu-check.cjs'),'CI 검사 줄');
console.log('R2920 CPU check OK',n,'assertions');
