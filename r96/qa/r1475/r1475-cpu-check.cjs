// R1475 적중·시전 이펙트 불투명도 기본 66.6% + 간이설정 33.3/66.6/77.7 + 이펙트 종류별 일관 상한
//  사용자 2026-12-11 06:06Z "적중시전이펙트 불투명도 기본37%로 셋팅" → 06:13Z "기본값 0.666으로해줘 간단설정에서 0.333/0.666/0.777 설정가능하게 하고 이펙트별로 불투명도 어느정도 일관성있게 작업"
//  A. R1271 기본값 .666, 세부설정 슬라이더 0.1% 단위(66.6 그대로 보임).
//  B. 간이설정(R114 '간이설정' 구역 음량 줄 앞, 없으면 '전투 화면' 구역)에 단추 셋 33.3%·66.6%·77.7%, 누르면 값 저장·눌림 표시.
//  C. 저장값: 예전 기본값 .4 그대로인 것만 한 번 .666(표식 set1475), 사용자가 고른 다른 값은 그대로.
//  D. 그리기: 시전 소용돌이 = 값, 적중(drawEffect, R1369 꺼짐) = 값·큰 것 ×.75.
//  E. R1369 공통 규칙 일관 상한(값 X): 적중 첫 .1초 X → 꼬리 X×.25/.6, 기타 시전·스킬 X, 몸 위 겹침 X×.5, 위험 범위·배경은 슬라이더와 무관(그대로).
//  node r96/qa/r1475/r1475-cpu-check.cjs   (헤드리스 CPU 모래상자 — GPU·실기기 미검증)
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const R=path.resolve(__dirname,'../..'),ROOT=path.resolve(R,'..');let n=0;const ok=(c,m,d)=>{if(!c)console.log('FAIL',m,d===undefined?'':JSON.stringify(d));assert(c,m);n++;console.log('PASS',m);};
const rd=f=>fs.readFileSync(path.join(R,f),'utf8');const near=(a,b)=>Math.abs(a-b)<1e-9;
const H=rd('client-source/hit-translucent-r1271.js'),X=rd('client-source/fx-alpha-rules-r1369.js');
ok(H===rd('runtime-text/hit-translucent-r1271.js')&&X===rd('runtime-text/fx-alpha-rules-r1369.js'),'runtime-text 사본과 같음');
ok(/node r96\/qa\/r1475\/r1475-cpu-check\.cjs/.test(fs.readFileSync(path.join(ROOT,'.github','workflows','pages.yml'),'utf8')),'pages.yml 검사 단계');
// 간이설정 정리(PC R1015·휴대폰 R142)가 이 줄을 '더 보기' 안으로 접지 않게
{const U=rd('client-source/ui-clean-r1015.js'),M=rd('client-source/mobile-settings-r142.js');ok(U===rd('runtime-text/ui-clean-r1015.js')&&M===rd('runtime-text/mobile-settings-r142.js'),'R1015·R142 사본 같음');
 ok(/const SETTINGS_KEEP=\[[^\]]*'hitAlphaQuickR1475'/.test(U),'B PC 간이설정에서 바로 보임(R1015 SETTINGS_KEEP)');}
// ---- R1271 모래상자(DOM 흉내) ----
function detach(c){const p=c&&c.parentNode;if(p&&p.children){const i=p.children.indexOf(c);if(i>=0)p.children.splice(i,1);}c.parentNode=null;}
function el(tag){return {tag,id:'',children:[],dataset:{},attrs:{},className:'',textContent:'',parentNode:null,
 append(...c){for(const x of c)this.appendChild(x);},appendChild(c){detach(c);c.parentNode=this;this.children.push(c);return c;},
 setAttribute(k,v){this.attrs[k]=String(v);},insertBefore(c,ref){detach(c);const i=this.children.indexOf(ref);c.parentNode=this;if(i<0)this.children.push(c);else this.children.splice(i,0,c);return c;},
 querySelector(sel){const m=/^:scope>\.([\w-]+)$/.exec(sel);return m?this.children.find(k=>(' '+k.className+' ').includes(' '+m[1]+' '))||null:null;},getAttribute(k){return this.attrs[k]??null;},
 querySelectorAll(sel){const out=[];const walk=e=>{for(const k of e.children){if(sel==='button'&&k.tag==='button')out.push(k);walk(k);}};walk(this);return out;}};}
function all(root){const out=[];const walk=e=>{for(const k of e.children){out.push(k);walk(k);}};walk(root);return out;}
function hload(saved,{hosts=true}={}){const win={},ctx={globalAlpha:1},seen=[],store={};if(saved!==undefined)store['storyworld.r1271.hitAlpha']=JSON.stringify(saved);
 const grid=el('div'),quick=el('section');quick.id='quickSettingsR114';const combat=el('div');combat.id='combatScreenR1021';
 const doc={readyState:'complete',createElement:el,
  querySelector:s=>hosts&&/settings/.test(s)?grid:null,
  getElementById:id=>{if(!hosts)return null;if(id==='quickSettingsR114')return quick;if(id==='combatScreenR1021')return combat;return [...all(grid),...all(quick),...all(combat)].find(k=>k.id===id)||null;}};
 const sb={window:win,store,localStorage:{getItem:k=>store[k]??null,setItem(k,v){store[k]=v;}},Math,Number,JSON,Object,Array,Set,Map,WeakMap,WeakSet,String,isFinite,console,
  document:doc,showSettings:undefined,addEventListener(){},setInterval(){},ctx};
 sb.StoryPhase1={ThreeRenderer:function(){}};sb.StoryPhase1.ThreeRenderer.prototype.render=function(){};win.StoryPhase1=sb.StoryPhase1;
 sb.drawEffect=function(e){seen.push({type:e.type,a:ctx.globalAlpha});};vm.createContext(sb);vm.runInContext(H,sb);return {A:win.__STORYWORLD_HIT_TRANSLUCENT_R1271__,sb,ctx,seen,store,grid,quick,combat};}
const open=L=>{L.sb.showSettings=function(){return 'ok';};L.A.install();return L.sb.showSettings();};
// A. 기본값·세부 슬라이더
{const {A}=hload();ok(near(A.level(),.666),'A 기본 불투명도 .666',A.level());}
{const L=hload();ok(open(L)==='ok','A 설정창 원래 반환값');const inp=all(L.grid).find(c=>c.id==='hitAlphaR1271'),out=all(L.grid).find(c=>c.tag==='output');
 ok(!!inp&&inp.min==='20'&&inp.max==='100','A 세부 슬라이더 20~100 그대로');ok(inp.step==='0.1','A 0.1% 단위',inp.step);ok(+inp.value===66.6,'A 처음 값 66.6',inp.value);
 ok(!!out&&out.textContent==='66.6%','A 표시 66.6%',out&&out.textContent);inp.value='36';inp.oninput();ok(near(L.A.level(),.36),'A 슬라이더가 값을 바꿈',L.A.level());}
// B. 간이설정 단추
{const L=hload();const vol=el('div');vol.className='r114-volumes';L.quick.appendChild(el('div'));L.quick.appendChild(vol);open(L);const row=all(L.quick).find(c=>c.id==='hitAlphaQuickR1475');ok(!!row,'B 간이설정 구역에 줄 있음');
 ok(L.quick.children.indexOf(row)===1&&L.quick.children[2]===vol,'B 음량 줄 바로 앞',L.quick.children.map(c=>c.id||c.className));ok(!all(L.combat).some(c=>c.id==='hitAlphaQuickR1475'),'B 전투 화면 구역엔 없음');
 const bs=row.querySelectorAll('button');ok(bs.length===3,'B 단추 셋',bs.length);ok(bs.map(b=>b.textContent).join(',')==='33.3%,66.6%,77.7%','B 단추 글자',bs.map(b=>b.textContent));
 ok(bs[1].getAttribute('aria-pressed')==='true'&&bs[0].getAttribute('aria-pressed')==='false','B 기본 66.6 눌림');
 bs[0].onclick();ok(near(L.A.level(),.333),'B 33.3% 누름 → .333',L.A.level());ok(/"level":0\.333/.test(L.store['storyworld.r1271.hitAlpha']||''),'B 저장',L.store);
 ok(bs[0].getAttribute('aria-pressed')==='true'&&bs[1].getAttribute('aria-pressed')==='false','B 눌림 표시 바뀜');
 bs[2].onclick();ok(near(L.A.level(),.777),'B 77.7% → .777',L.A.level());
 const inp=all(L.grid).find(c=>c.id==='hitAlphaR1271');ok(+inp.value===77.7,'B 세부 슬라이더도 같이 바뀜',inp.value);
 L.sb.showSettings();ok(all(L.quick).filter(c=>c.id==='hitAlphaQuickR1475').length===1,'B 다시 열어도 한 줄');
 ok(JSON.stringify(L.A.presets)==='[0.333,0.666,0.777]','B 프리셋 노출',L.A.presets);}
{const L=hload();const vol=el('div');vol.className='r114-volumes';L.quick.appendChild(vol);const more=el('details');more.id='moreSettingsR142';L.quick.appendChild(more);open(L);
 const row=all(L.quick).find(c=>c.id==='hitAlphaQuickR1475');more.appendChild(row);// 휴대폰 R142 가 '더 보기'로 접음
 L.A.quickRow();ok(row.parentNode===L.quick&&L.quick.children.indexOf(row)===L.quick.children.indexOf(vol)-1&&!more.children.includes(row),'B 휴대폰 더 보기로 접혀도 다시 음량 줄 앞으로',L.quick.children.map(c=>c.id||c.className));}
{const L=hload();const g=L.sb.document.getElementById;L.sb.document.getElementById=id=>id==='quickSettingsR114'?null:g(id);open(L);ok(!!all(L.combat).find(c=>c.id==='hitAlphaQuickR1475'),'B 간이설정 구역 없으면 전투 화면 구역 끝');}
{const L=hload(undefined,{hosts:false});let err=null;try{open(L);}catch(e){err=e;}ok(!err&&L.A.inspect().lastError===null,'B 설정 구역 없어도 오류 없음',L.A.inspect().lastError);}
// C. 저장값 이관
{const {A,store}=hload({level:.4,cut1297:true});ok(near(A.level(),.666),'C 예전 기본값 .4 저장 → .666 한 번',A.level());ok(/set1475/.test(store['storyworld.r1271.hitAlpha']||''),'C 표식 저장',store);}
{const {A}=hload({level:.4,cut1297:true,set1475:true});ok(near(A.level(),.4),'C 표식 뒤 사용자가 고른 .4 는 그대로',A.level());}
{const {A}=hload({level:.6});ok(near(A.level(),.666),'C R1297 전 기본 .6 → .4 → .666',A.level());}
{const {A}=hload({level:.8,cut1297:true});ok(near(A.level(),.8),'C 사용자가 고른 .8 그대로',A.level());}
{const {A}=hload({level:.25,cut1297:true});ok(near(A.level(),.25),'C 사용자가 고른 .25 그대로',A.level());}
{const {A,store}=hload();A.set({level:.5});ok(/set1475/.test(store['storyworld.r1271.hitAlpha']||''),'C 저장할 때 표식 함께',store);}
{const {A}=hload({on:false});ok(near(A.level(),.666)&&A.inspect().prefs.on===false,'C 끄기 설정 유지',A.inspect().prefs);}
// D. 그리기
{const {sb,ctx,seen}=hload();ctx.globalAlpha=1;sb.drawEffect({type:'burst',size:1});ok(near(seen.at(-1).a,.666),'D 적중 .666',seen.at(-1).a);
 ctx.globalAlpha=1;sb.drawEffect({type:'burst',size:2.4});ok(near(seen.at(-1).a,.666*.75),'D 큰 적중 ×.75',seen.at(-1).a);
 ctx.globalAlpha=1;sb.drawEffect({type:'sigil',size:1});ok(seen.at(-1).a===1,'D 적중 아닌 효과 그대로');}
{const {A,sb}=hload();const frame={commands:[{kind:'image',sourcePath:'assets/r100/sig-aura-red.webp',style:{globalAlpha:1}},{kind:'image',sourcePath:'assets/r100/sig-gather-teal.webp',style:{}},{kind:'image',sourcePath:'assets/r100/sig-hit-red.webp',style:{globalAlpha:1}}]};
 A.install();new sb.StoryPhase1.ThreeRenderer().render(frame);
 ok(near(frame.commands[0].style.globalAlpha,.666)&&near(frame.commands[1].style.globalAlpha,.666),'D 시전 소용돌이 .666',frame.commands.map(c=>c.style.globalAlpha));
 ok(frame.commands[2].style.globalAlpha===1,'D sig-hit 명령은 이 길에서 그대로');}
// ---- E. R1369 일관 상한 ----
function xload(level){const win={},store={};const sb={window:win,store,localStorage:{getItem:k=>store[k]??null,setItem(k,v){store[k]=v;}},Math,Number,JSON,Object,Array,Set,Map,WeakMap,WeakSet,String,RegExp,isFinite,console,setInterval(){},performance:{now:()=>0},
  document:{readyState:'complete'},addEventListener(){},time:0,W:960,H:540,TILE:34,zoom:1,player:{x:0,y:0,hp:100,visible:true},room:{enemies:[]},project:(x,y)=>({x:x*100+480,y:y*100+300}),actorHeight:()=>60,ctx:{globalAlpha:1}};
 if(level!==undefined)win.__STORYWORLD_HIT_TRANSLUCENT_R1271__={level:()=>level};
 function CS(){this.projection={width:960,height:540};this.got=null;}CS.prototype.render=function(c){this.got=c.map(x=>({...x,style:{...x.style}}));return 'drawn';};
 const scene=new CS();win.__STORYWORLD_PHASE1__={controller:{state:{three:{commands:scene}}}};sb.drawEffect=function(e){const c=sb.ctx;if(Array.isArray(c.commands))c.commands.push(...(e.cmds||[]));};
 vm.createContext(sb);vm.runInContext(X,sb);const A=win.__STORYWORLD_FX_ALPHA_R1369__;A.install();return {A,sb,scene};}
let K=0;const FAR=[2000,2000,2010,2010];const q=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const img=(kind,id,sp,a=1)=>({kind:'image',key:id+':'+(K++),owner:{kind,id},sourcePath:sp,points:q(...FAR),clips:[],order:K,style:{globalAlpha:a}});
function caps(level,a=1){const L=xload(level);const C=[img('effect','r101:aura-back:hero','assets/r100/fx-c1-ground-ring.webp',a),img('hazard','r1229:meteor:7','assets/r1229/meteor-impact.webp',a),img('effect','r1338:enrage:boss','assets/r1338/enrage-flame.webp',a),img('effect','r999:skill:1','assets/r999/cast.webp',a)];
 const cats=C.map(c=>L.A.classify(c));L.scene.render(C);const o=L.scene.got.filter(c=>!/r1369in/.test(c.key));const m={};cats.forEach((k,i)=>m[k]=o[i].style.globalAlpha);return m;}
function hits(level){const L=xload(level);const cmds=[];L.sb.ctx={globalAlpha:1,commands:cmds};
 L.sb.drawEffect({type:'burst',age:.05,life:.45,size:1,cmds:[img('scene','scene','assets/vfx/burst.webp')]});
 L.sb.drawEffect({type:'burst',age:.3,life:.45,size:1,cmds:[img('scene','scene','assets/vfx/burst.webp')]});
 L.scene.render(cmds);return L.scene.got.map(c=>c.style.globalAlpha);}
for(const x of [.333,.666,.777]){const a=caps(x),h=hits(x);
 ok(['body','danger','background','other'].every(k=>k in a),'E 분류 넷 '+x,a);
 ok(near(h[0],x),'E '+x+' 적중 첫 .1초 = 값',h[0]);ok(near(h[1],x*.25/.6),'E '+x+' 적중 꼬리 = 값×.25/.6',h[1]);
 ok(near(a.other,x),'E '+x+' 기타 시전·스킬 = 값',a.other);ok(near(a.body,x*.5),'E '+x+' 몸 위 겹침 = 값×.5',a.body);
 ok(near(a.danger,.7)&&near(a.background,.35),'E '+x+' 위험 범위 .7·배경 .35 그대로',a);
 ok(h[0]>=a.body&&near(h[0],a.other),'E '+x+' 일관: 적중 첫 순간 = 시전 ≥ 몸 위',[h[0],a.other,a.body]);}
{const a=caps(.666,.2);ok(near(a.other,.2)&&near(a.body,.2),'E 이미 더 옅은 이펙트는 올리지 않음',a);}
{const u=caps(undefined),h=hits(undefined);ok(near(u.danger,.7)&&near(u.body,.3)&&near(u.other,.5)&&near(h[0],.6)&&near(h[1],.25),'E 회귀: R1271 없으면 R1369 원래 상한',[u,h]);}
{const a=caps(1),h=hits(1);ok(a.other<=1&&h[0]<=1&&near(a.danger,.7),'E 100% 도 위험·배경 그대로',[a,h]);}
// F. R1475b(코디네이터 12-11 07:39Z, 사몽 보스 스레드 발견): 보스 위험 스킬이 그림 이름 낱말(brand·poison·halo·orbit·mist)로 '몸 위 겹침'·제외에 잘못 잡히지 않게
{const L=xload(.666);const cl=(id,p,kind='effect')=>L.A.classify({kind:'image',owner:{kind,id},sourcePath:p});
 const BAD=[['r1346:mb-dist02:1:0.00','assets/r1358/mb-dist02-poison-leaf-ring.webp'],['r1346:mb-ep1a11:1:0.00','assets/r1358/mb-ep1a11-smiling-halo.webp'],['r1346:dist01:1:0.00','assets/r438/fx/enemy-curse-brand.webp'],
  ['r1346:x:1:0.00','assets/r438/fx/enemy-poison-mist.webp'],['r1040:boss:field:7','assets/r438/fx/enemy-poison-mist.webp'],['r1040:boss:pattern:3','assets/r438/fx/enemy-curse-brand.webp'],
  ['r1464:fin:s4:12','assets/r1464/fx/s4-black-loop-fx24.webp'],['r1464:fin:s9:12','assets/r1464/fx/s9-orbit-fx24.webp'],['r1462:sn01:3:1.00','assets/r1462/sn01/skill_fx8.webp'],['r330:hazard:poison:2','assets/r330/poison-aura.webp']];
 for(const [id,p] of BAD)ok(cl(id,p)==='danger','F 보스 위험 스킬은 danger: '+id+' '+p,cl(id,p));
 ok(cl('r9:any','assets/x/halo.webp','hazard')==='danger','F hazard 주인은 낱말과 무관하게 danger',cl('r9:any','assets/x/halo.webp','hazard'));
 // 회귀: 영웅 몸 위 낙인·오라, 광폭화 배경, 날씨 안개, 몹·영웅 몸 그림은 그대로
 ok(cl('r1358:brand:hero','assets/r1358/brand-sheet.webp')==='body','F 회귀: 영웅 낙인은 몸 위 겹침');
 ok(cl('r101:aura-back:hero','assets/r100/fx-c1-ground-ring.webp')==='body','F 회귀: 영웅 오라 body');
 ok(cl('r1338:enrage:boss','assets/r1338/enrage-flame.webp')==='background','F 회귀: 보스 광폭화 불길 배경');
 ok(cl('r77:weather','assets/r77/fog.webp')===null,'F 회귀: 날씨 안개 제외');
 // QA 권고(12-11 07:49Z): 보스 주인이라도 비·눈·날씨 그림은 예전처럼 제외(독 안개 mist·fog 만 위험 범위로)
 ok(cl('r330:hazard:drop:3','assets/r1468/blood-rain-drop.webp','hazard')===null,'F 회귀: 재해 피의 비(hazard·rain)는 예전처럼 제외',cl('r330:hazard:drop:3','assets/r1468/blood-rain-drop.webp','hazard'));
 ok(cl('r1346:x:1:0','assets/r438/fx/boss-snow-weather.webp')===null,'F 회귀: 보스 주인 눈·날씨 그림 제외');
 ok(cl('r1346:x:1:0','assets/r438/fx/boss-portal.webp')===null,'F 회귀: 보스 주인 포탈 그림 제외');
 ok(cl('r1040:boss:field:2','assets/r438/fx/enemy-poison-fog.webp')==='danger','F 보스 독 fog 도 위험 범위');
 ok(cl('r1346:x:1:0','assets/mobs/kair-guardian/idle_side4.webp')===null,'F 회귀: 보스 주인이라도 몸 그림 폴더는 제외');
 ok(cl('r1153:st:p:poison','assets/r1153/status-poison.webp')==='body','F 회귀: 상태이상 독 표식은 몸 위');
 // 그리기 값: 위험 범위 상한 .7(슬라이더 무관)
 const c={kind:'image',key:'k1',owner:{kind:'effect',id:'r1346:mb-dist02:1:0.00'},sourcePath:'assets/r1358/mb-dist02-poison-leaf-ring.webp',points:q(...FAR),clips:[],order:1,style:{globalAlpha:1}};
 L.scene.render([c]);ok(near(L.scene.got[0].style.globalAlpha,.7),'F 독수렁 잎 포위 그림 .7(예전 .3/.333)',L.scene.got[0].style.globalAlpha);}
console.log('R1475 CPU 검사 통과',n);
