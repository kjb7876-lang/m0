// R1398 강화 위험 영역(보스 패턴 예고 리워크 1차) CPU 검사 — 사용자 2026-11-29 "보스 패턴 예고 및 스킬 VFX 리워크"
//  보는 것: 빌드 연결, 기존 표식 fallback, 강화 표식이 엔진 판정식(index.html footprintContains154 원문)과 같은 모양인지,
//           진행률이 엔진 시간값만 읽는지(쓰지 않음), 표식 정리(상태 없음), R1369 알파 규칙, 품질 단계, 깜빡임 없음.
//  모래상자(가짜 기록기)라서 브라우저 화면·GPU·실기기는 보지 않는다.   node r96/qa/r1398/r1398-cpu-check.cjs
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const R=path.resolve(__dirname,'../..'),ROOT=path.resolve(R,'..');let n=0,warns=0;
const ok=(c,m,d)=>{if(!c)console.log('FAIL',m,d===undefined?'':JSON.stringify(d));assert(c,m);n++;console.log('PASS',m);};
const warn=(c,m)=>{if(!c){warns++;console.log('WARN',m);}else console.log('PASS',m);};
const rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const F='telegraph-plus-r1398.js',html=rd('runtime-text/index.html'),src=rd('client-source/'+F);
// ---- 빌드 연결 ----
ok(fs.existsSync(path.join(R,'runtime-text',F))&&src===rd('runtime-text/'+F),'runtime-text 사본과 같음');
{const tag='<script src="./'+F+'"></script>';ok(html.split(tag).length===2,'index.html 태그 한 번');ok(html.includes('\n'+tag+'\n'),'자기 줄');
 const at=html.indexOf(tag);ok(at>html.indexOf('"./vfx-r98.js"')&&at>html.indexOf('"./warning-shapes-r1103.js"')&&at>html.indexOf('"./fx-alpha-rules-r1369.js"'),'태그 자리: R98·R1103·R1369 뒤(그 훅들의 바깥)');
 ok(at<html.indexOf('"./enemy-attack-tempo-r601.js"')&&at<html.indexOf('"./combat-flow-r425.js"'),'태그 자리: R601(실제 경과 시간 되돌림)·R425(설정 줄) 앞');}
ok(fs.readFileSync(path.join(ROOT,'scripts','verify-r96-public.py'),'utf8').includes("'"+F+"'"),'공개 확인 목록');
ok(rd('runtime-inputs.json').includes('"'+F+'"')&&rd('runtime-manifest.json').includes('"'+F+'"'),'runtime-inputs·manifest 목록');
ok(!/\r/.test(src),'원본 LF');
warn(/node r96\/qa\/r1398\/r1398-cpu-check\.cjs/.test(fs.readFileSync(path.join(ROOT,'.github','workflows','pages.yml'),'utf8')),'pages.yml 검사 단계(워크플로 변경 금지 세션이라 미등록 — 병합 담당이 추가)');
ok(!/\btick\s*=\s*function/.test(src)&&!/setInterval|setTimeout/.test(src),'tick 감싸기·타이머 없음(따로 만든 공격 시계 없음)');
ok(!/\b(hurt|damage|applyDamage)\s*\(/.test(src)&&!/(?<!SENT)\.(hp|damage|elapsed|rangedWindup|warning|age|impactAt|warningAt)\s*[-+*/]?=[^=]/.test(src),'판정·시간 값에 쓰지 않음(정적)');
// ---- 엔진 판정식 원문 ----
const grab=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>=0&&j>i,'engine source '+a);return html.slice(i,j);};
const ENGINE=grab('function segmentDistance(','\n')+'\n'+grab('function footprintContains154(','function traceFootprint154(');
// ---- 모래상자 ----
const PRELUDE=`
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
${ENGINE}
let time=10,zoom=1,effects=[],hazards=[],room={enemies:[]},settings={lowFx:false},ctx=null,legacy=0,panelHtml='';
function project(x,y){return{x:x*10,y:y*10};}
function strokeFootprint154(g,stage,color='#e4c6ea'){if(!g)return;legacy++;ctx.save();ctx.fillStyle=color;ctx.globalAlpha*=.075;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(1,1);ctx.fill();ctx.globalAlpha=.48;ctx.stroke();ctx.restore();}
let groundArt=0;function drawNativeGroundArt154(path,rect,g,alpha,stage){groundArt++;ctx.save();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(2,2);ctx.fill();ctx.restore();return true;}
function drawHazard(h){if(h.groundStage)drawNativeGroundArt154('art',null,h.footprint154,.2,h.groundStage);if(h.noStroke)return;if(h.footprint154)strokeFootprint154(h.footprint154,h.stage||(h.age<h.warning?'warning':'active'));}
function drawEnemy(e){const a=e.attack;if(e.groundStage)drawNativeGroundArt154('art',null,a&&a.footprint154,.2,e.groundStage);if(a&&a.footprint154){const W=a.castWindup150??a.shape154.windup;strokeFootprint154(a.footprint154,a.elapsed<W?'warning':a.elapsed<W+a.shape154.active?'active':'recovery','#dcc4a3');}
 if(e.rangedWindup>0&&e.rangedSnapshot154)strokeFootprint154(e.rangedSnapshot154.geometry,'warning','#dcc4a3');if(e.late)strokeFootprint154(e.late,'warning');}
let effectDraws=0;function drawEffect(e){effectDraws++;if(e.lateMark)strokeFootprint154(e.lateMark,'warning');}
let midDraw=null;function draw(){for(const h of hazards)drawHazard(h);if(midDraw)midDraw();for(const e of room.enemies)drawEnemy(e);for(const e of effects)drawEffect(e);}
function tick(dt){time+=dt;effects.forEach(e=>e.age+=dt);effects=effects.filter(e=>e.age<e.life);}
function openPanel(h){panelHtml=h;}
`;
class Rec{constructor(){this.reset();}
 reset(){this.commands=[];this.stack=[];this.paths=[];this.cur=null;this.owner={id:'scene',kind:'scene'};Object.assign(this,{globalAlpha:1,globalCompositeOperation:'source-over',fillStyle:'#000',strokeStyle:'#000',lineWidth:1,lineJoin:'miter',lineCap:'butt'});}
 scope(o,f){const p=this.owner;this.owner=o;try{return f();}finally{this.owner=p;}}
 st(){return{globalAlpha:this.globalAlpha,fillStyle:this.fillStyle,strokeStyle:this.strokeStyle,lineWidth:this.lineWidth,globalCompositeOperation:this.globalCompositeOperation};}
 save(){this.stack.push(this.st());}restore(){const s=this.stack.pop();if(s)Object.assign(this,s);}
 beginPath(){this.paths=[];this.cur=null;}moveTo(x,y){this.cur={points:[[x,y]],closed:false};this.paths.push(this.cur);}lineTo(x,y){if(!this.cur)this.moveTo(x,y);else this.cur.points.push([x,y]);}closePath(){if(this.cur)this.cur.closed=true;}
 push(kind,d){if(this.globalAlpha<=0)return;this.commands.push({kind,owner:{...this.owner},paths:this.paths.map(p=>({points:p.points.map(q=>q.slice()),closed:p.closed})),style:this.st(),...d});}
 fill(rule='nonzero'){if(typeof rule!=='string')throw Error('rule');this.push('fill',{rule});}stroke(){this.push('stroke',{});}
 clip(rule){if(typeof rule!=='string')throw Error('clip');}transform(){}drawImage(){this.push('image',{});}}
function load({store={},tele=true,coop='off',tier=null,legacy2d=false}={}){
 const r98={telegraph:tele},win={__STORYWORLD_VFX_R98__:{prefs:()=>({...r98})},__STORYWORLD_COOP_SIM_R62__:{mode:()=>coop}};
 if(tier!=null)win.__STORYWORLD_MOBILE_TIER_R1023__={tier:()=>tier,pcGrade:()=>tier>=3};
 let clock=0;const sb={window:win,localStorage:{getItem:k=>store[k]??null,setItem(k,v){store[k]=v;}},performance:{now:()=>clock},document:{getElementById:()=>null},Math,Number,JSON,Object,Array,Set,Map,WeakMap,String,RegExp,console,Infinity};
 vm.createContext(sb);vm.runInContext(PRELUDE,sb);const rec=new Rec();
 const run=c=>vm.runInContext(c,sb);sb.__rec=legacy2d?{save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},fill(){sb.__plain=(sb.__plain||0)+1;},stroke(){},globalAlpha:1}:rec;run('ctx=__rec');
 vm.runInContext(src,sb);const A=win.__STORYWORLD_TELEGRAPH_PLUS_R1398__;
 const frame=()=>{rec.reset();clock+=250;run('draw()');return rec.commands;};
 return {A,sb,run,rec,frame,store,r98,adv:ms=>{clock+=ms;}};}
const mine=c=>String(c.owner.id).startsWith('r1398:'),pts=c=>c.paths.flatMap(p=>p.points).map(([x,y])=>[x/10,y/10]);
const boss=(g,el,W=1,extra={})=>({id:7,boss:true,x:g.originX??g.x,y:g.originY??g.y,attack:{id:1,footprint154:Object.freeze(g),elapsed:el,shape154:{windup:W,active:.2,recovery:.3},...extra}});
const ARC={shape:'arc',x:5,y:5,originX:5,originY:5,angle:.6,radius:3,width:.9},LINE={shape:'line',x:2,y:2,originX:2,originY:2,angle:1.1,radius:6,width:.5},CAP={shape:'capsule',x:2,y:2,originX:2,originY:2,angle:-.7,radius:5,width:.4},
 CIR={shape:'circle',x:8,y:8,radius:2.2},DON={shape:'donut',x:8,y:8,radius:4,innerRadius:1.5},CRO={shape:'cross',x:9,y:9,radius:5,width:.6},SAFE={shape:'safe',x:9,y:9,radius:2};

{const {A}=load();ok(!!A&&['set','prefs','inspect','setTexture','supports','active','refresh'].every(k=>typeof A[k]==='function'),'API');
 const I=A.inspect();ok(['strokeFootprint154','drawHazard','drawEnemy','drawEffect','draw','openPanel'].every(k=>I.installed.includes(k))&&!I.installed.includes('tick'),'끼운 곳(tick 없음)',I.installed);
 ok(I.presentationOnly&&!I.gameplayChanged&&!I.timersCreated&&!I.savesTouched&&I.browserVerified===false&&I.finalArt===false,'inspect 표시(브라우저 미검증·최종 아트 아님)');
 ok(A.prefs().enhanced===true&&A.defaultEnhanced===true,'강화 기본 켜짐(예고 표시가 켜진 때에만 보임)');}
// 1) 예고 표시가 꺼져 있으면(기본·기존 세이브) 아무것도 바꾸지 않는다
{const {A,sb,run,frame}=load({tele:false});run('room.enemies=[__e]'.replace('__e',JSON.stringify(boss(ARC,.5))));const cs=frame();
 ok(cs.length===2&&!cs.some(mine),'예고 표시 꺼짐: 기존 표식 호출 그대로(명령 2개), 강화 표식 0',cs.length);ok(run('effects.length')===0&&A.inspect().stats.enhanced===0&&A.active()===false,'표지 항목도 넣지 않음');}
{const {frame,run}=load({tele:false,coop:'host'});run('room.enemies=['+JSON.stringify(boss(ARC,.5))+']');ok(frame().some(mine),'협동 중에는 R98 과 같이 보임');}
// 2) 켜짐: 기존 표식 명령은 빠지고 강화 표식이 같은 자리 판정으로 그려진다
const shapeCheck=(name,g,el)=>{const {A,run,frame,sb}=load();sb.__g=Object.freeze({...g});sb.__el=el;run('room.enemies=[{id:7,boss:true,x:1,y:1,attack:{id:1,footprint154:__g,elapsed:__el,shape154:{windup:1,active:.2,recovery:.3}}}]');
 const before=run('JSON.stringify(room.enemies)'),cs=frame();
 ok(cs.length>0&&cs.every(mine),name+': 기존 표식 명령 빠짐·강화 표식만',cs.length);ok(run('legacy')===1,name+': 기존 표식 사슬은 그대로 한 번 호출됨(훅·통계 유지)');
 ok(cs.every(c=>c.owner.kind==='hazard'&&c.owner.groundAligned===true),name+': 주인 = 바닥 위험(hazard·groundAligned)');
 ok(cs.every(c=>c.kind==='fill'?c.style.globalAlpha<=.30+1e-9:c.style.globalAlpha<=.70+1e-9),name+': R1369 규칙(면 ≤.30·선 ≤.70)',cs.map(c=>[c.kind,+c.style.globalAlpha.toFixed(3)]));
 ok(run('JSON.stringify(room.enemies)')===before,name+': 공격·도형 값 그대로(읽기만)');
 const inside=(x,y)=>run(`footprintContains154(__g,${x},${y},.02)`);
 if(g.shape!=='safe'){const bad=cs.filter(c=>c.kind==='fill').flatMap(pts).filter(([x,y])=>!inside(x,y));ok(bad.length===0,name+': 모든 면 꼭짓점이 엔진 판정(footprintContains154) 안',bad.slice(0,3));}
 return {cs,run,A,inside};};
{const {cs}=shapeCheck('반달 참격(arc·보스)',ARC,.5);
 const full=cs.find(c=>c.kind==='fill'),far=Math.max(...pts(full).map(([x,y])=>Math.hypot(x-5,y-5)));ok(Math.abs(far-3)<1e-6,'부채꼴 바깥 반지름 = 판정 반지름',far);
 const angs=pts(full).filter(([x,y])=>Math.hypot(x-5,y-5)>2.9).map(([x,y])=>Math.atan2(y-5,x-5)-.6);ok(Math.abs(Math.max(...angs)-.9)<1e-6&&Math.abs(Math.min(...angs)+.9)<1e-6,'부채꼴 반각 = 판정 width',[Math.min(...angs),Math.max(...angs)]);
 const band=cs.filter(c=>c.kind==='fill').find(c=>{const d=pts(c).map(([x,y])=>Math.hypot(x-5,y-5));return Math.min(...d)>1.9&&Math.max(...d)<=3+1e-6;});ok(!!band,'보스 근접 부채꼴에 반달 띠(판정 바깥 둘레, 판정 안쪽)');
 const prog=cs.filter(c=>c.kind==='fill').map(c=>Math.max(...pts(c).map(([x,y])=>Math.hypot(x-5,y-5)))).some(d=>Math.abs(d-1.5)<1e-6);ok(prog,'진행률 면 = 반지름×(elapsed/windup) = 1.5');}
{const {cs}=shapeCheck('직선(line)',LINE,.25);const full=pts(cs.find(c=>c.kind==='fill'));ok(full.length===4,'직선은 사각 띠 4꼭짓점(부채꼴로 바꾸지 않음)',full.length);
 const c=Math.cos(1.1),s=Math.sin(1.1),al=full.map(([x,y])=>(x-2)*c+(y-2)*s),pe=full.map(([x,y])=>Math.abs(-(x-2)*s+(y-2)*c));ok(Math.abs(Math.max(...al)-6)<1e-6&&Math.abs(Math.min(...al))<1e-6&&pe.every(v=>Math.abs(v-.5)<1e-6),'길이 = radius·반폭 = width');
 ok(cs.filter(c=>c.kind==='fill').some(k=>Math.abs(Math.max(...pts(k).map(([x,y])=>(x-2)*c+(y-2)*s))-1.5)<1e-6),'진행률 띠 끝 = 길이×0.25');}
shapeCheck('반달 참격 초반(의도 쐐기 포함)',ARC,.2);shapeCheck('돌진·광선(capsule)',CAP,.6);shapeCheck('돌진·광선 초반(의도 쐐기 포함)',CAP,.2);shapeCheck('원형 폭발(circle)',CIR,.4);shapeCheck('교차(cross)',CRO,.7);
{const {cs,inside}=shapeCheck('도넛(donut)',DON,.5);ok(cs.some(c=>c.kind==='fill'&&c.rule==='evenodd'),'도넛 면은 evenodd(가운데 구멍 비움)');
 const ring=cs.find(c=>c.kind==='stroke'&&pts(c).every(([x,y])=>Math.abs(Math.hypot(x-8,y-8)-1.5)<1e-6));ok(!!ring&&ring.style.strokeStyle!==cs.find(c=>c.kind==='fill').style.fillStyle,'도넛 안쪽 안전 구멍은 다른 색 테');}
{const {cs,A}=shapeCheck('안전 구역(safe)',SAFE,.5);ok(cs.every(c=>pts(c).every(([x,y])=>Math.hypot(x-9,y-9)<=2+1e-6)),'safe: 안전 원만 그림(바깥 위험 면은 덧칠하지 않음)');
 ok(cs.find(c=>c.kind==='fill').style.fillStyle===A.palette.safe.face&&A.palette.safe.face!==A.palette.major.face,'안전 = 옥빛(위험 자색과 구분)');}
// 3) 진행률은 엔진 시간값을 따라 한 방향으로만, 화면 시간으로 깜빡이지 않음
{const {run,frame,sb}=load();sb.__g=Object.freeze({...CIR});const fa=[];
 for(const el of [.1,.3,.5,.7,.9]){sb.__el=el;run('room.enemies=[{id:7,boss:true,x:1,y:1,attack:{id:1,footprint154:__g,elapsed:__el,shape154:{windup:1,active:.2,recovery:.3}}}]');fa.push(frame().find(c=>c.kind==='fill').style.globalAlpha);}
 ok(fa.every((v,i)=>!i||v>fa[i-1]),'면 알파는 진행률에 따라 단조 증가(점멸 없음)',fa);
 const a1=JSON.stringify(frame().map(c=>c.style.globalAlpha));run('time+=.037');const a2=JSON.stringify(frame().map(c=>c.style.globalAlpha));ok(a1===a2,'같은 진행률이면 화면 시간이 흘러도 알파 같음(시간 사인 깜빡임 없음)');}
// 4) 단계: 발동·회수, 그리고 사라짐(상태 없음)
{const {run,frame,sb,A}=load();sb.__g=Object.freeze({...ARC});const at=el=>{sb.__el=el;run('room.enemies=[{id:7,boss:true,x:1,y:1,attack:{id:1,footprint154:__g,elapsed:__el,shape154:{windup:1,active:.2,recovery:.3}}}]');return frame();};
 const act=at(1.02),recv=at(1.45);ok(act.length>0&&act.every(mine)&&!act.some(c=>c.kind==='stroke'&&c.style.lineWidth<1.5),'발동: 진행 앞선 없음·면+테');
 const fl=act.find(c=>c.kind==='fill').style,rf=recv.find(c=>c.kind==='fill');ok(fl.fillStyle===A.palette.major.flash,'발동 순간 섬광 색');ok(!rf||rf.style.globalAlpha<fl.globalAlpha,'회수: 잔광이 옅어짐');
 run('room.enemies[0].attack=null');ok(frame().length===0,'공격 취소·사망(attack 없음) → 다음 프레임 표식 0');
 at(.5);run('room={enemies:[]};effects=[];hazards=[]');ok(frame().length===0,'맵 전환·복원(room·effects 교체) → 표식 0');ok(A.inspect().queued===0,'대기열 비어 있음');}
// 5) effects 가 바뀌어도(되감기·스냅샷) 바로 복구 — 기존/강화 번갈아 깜빡이지 않음
{const {run,frame}=load();run('room.enemies=['+JSON.stringify(boss(ARC,.5))+']');const kinds=[];
 for(let i=0;i<4;i++){if(i%2)run('effects=[]');else run('effects=[{type:"r1398-tele",x:0,y:0,age:0,life:1e9}]');const cs=frame();kinds.push(cs.length>0&&cs.every(mine));run('tick(1/60)');}
 ok(kinds.every(Boolean),'effects 교체·방장 스냅샷 사본 뒤에도 매 프레임 강화 표식',kinds);ok(run('effects.filter(e=>e.type==="r1398-tele").length')<=1,'표지 항목은 최대 하나');}
// 6) fallback: 강화 끔 / 모르는 도형 / 상한 / draw 밖 / 그린 뒤 / Legacy 2D
{const {A,run,frame,store}=load();run('room.enemies=['+JSON.stringify(boss(ARC,.5))+']');ok(frame().every(mine),'켜짐 확인');A.set({enhanced:false});const cs=frame();
 ok(cs.length===2&&!cs.some(mine),'강화 끔 → 기존 흰 실선 표식 그대로');ok(run('effects.length')===0,'끄면 표지 항목 치움');ok(JSON.parse(store['storyworld.r1398.telegraph']).enhanced===false,'저장');
 A.set({enhanced:true});ok(frame().every(mine),'다시 켬');}
{const {A}=load({store:{'storyworld.r1398.telegraph':'{"enhanced":false}'}});ok(A.prefs().enhanced===false&&A.active()===false,'저장값 복원(끔)');}
{const {A,run,frame}=load();run('room.enemies=['+JSON.stringify(boss({shape:'spiral',x:1,y:1,radius:2},.5))+']');const cs=frame();ok(cs.length===2&&!cs.some(mine)&&A.inspect().stats.unsupported===1,'모르는 도형 → 기존 표식');
 run('room.enemies=['+JSON.stringify(boss({shape:'arc',x:1,y:1,angle:NaN,radius:2,width:1},.5))+']');ok(!frame().some(mine),'NaN 좌표 → 기존 표식');}
{const {A,run,frame}=load();run('hazards=Array.from({length:30},(_,i)=>({id:i+1,owner:null,age:.2,warning:1,life:2,footprint154:{shape:"circle",x:i,y:1,radius:1}}))');const cs=frame();
 const ids=new Set(cs.filter(mine).map(c=>c.owner.id));ok(ids.size===A.quality.high.cap&&cs.filter(c=>!mine(c)).length===(30-A.quality.high.cap)*2,'상한 24 넘는 표식은 기존 표식으로',[ids.size,cs.length]);}
{const {run,rec,sb}=load();sb.__g={shape:'circle',x:1,y:1,radius:1};rec.reset();run('strokeFootprint154(__g,"warning")');ok(rec.commands.length===2&&!rec.commands.some(mine),'draw() 밖 호출 → 기존 표식');}
{const {run,frame}=load();run('effects=[{type:"x",x:0,y:0,age:0,life:9,lateMark:{shape:"circle",x:1,y:1,radius:1}}];hazards=[{id:1,owner:null,age:.2,warning:1,life:2,footprint154:{shape:"circle",x:3,y:3,radius:1}}]');
 const cs=frame();ok(cs.some(mine)&&cs.filter(c=>!mine(c)).length===0,'effects 순회 중(표지 앞) 생긴 표식도 같은 프레임에 그림',cs.length);
 run('effects=[effects.find(e=>e.type==="r1398-tele"),{type:"x",x:0,y:0,age:0,life:9,lateMark:{shape:"circle",x:1,y:1,radius:1}}]');const c2=frame();ok(c2.filter(c=>!mine(c)).length===2,'표식을 그린 뒤에 온 호출 → 기존 표식(잃지 않음)',c2.length);}
{const {A,run,sb}=load({legacy2d:true});run('room.enemies=['+JSON.stringify(boss(ARC,.5))+'];draw()');ok(sb.__plain===1&&A.inspect().stats.enhanced===0,'Legacy 2D 캔버스(기록기 없음) → 기존 표식');}
// 7) 보스 패턴 장판 시간(row150)·일반 장판(age/warning)·원거리 조준(rangedWindup)
{const {run,frame,sb}=load();run('hazards=[{id:3,owner:null,storyPattern5:{},stage:"flight",row150:{warningAt:9,releaseAt:9.6,impactAt:11},footprint154:{shape:"circle",x:4,y:4,radius:2}}]');const cs=frame();
 ok(cs.filter(c=>c.kind==='fill').some(c=>Math.abs(Math.max(...pts(c).map(([x,y])=>Math.hypot(x-4,y-4)))-1)<1e-6),'보스 패턴: (time−warningAt)/(impactAt−warningAt)=0.5 → 반지름 1',cs.length);
 /* R1398-7 사양 변경(사용자 확정: 예고는 보스·중간보스만) — 아래 장판·원거리 단언은 주인을 보스로 바꿔 같은 경로를 계속 검사한다. 일반 몹 쪽은 17) 에서 '예고 없음'으로 검사. */
 run('hazards=[{id:4,type:"field",owner:7,x:4,y:4,radius:2,age:.3,warning:1.2,life:3,noStroke:true},{id:5,type:"field",owner:7,x:9,y:9,radius:2,age:.3,warning:1.2,life:3,noStroke:true,r62Field:{}}];room.enemies=[{id:7,boss:true}]');const c2=frame();
 const ids=[...new Set(c2.filter(mine).map(c=>c.owner.id))];ok(ids.length===1&&ids[0]==='r1398:h:4','표식 호출 없는 일반 장판 = 원 판정 직접, 협동 격자 장판(r62Field)은 건드리지 않음',ids);
 ok(run('Object.keys(hazards[0]).join()')==='id,type,owner,x,y,radius,age,warning,life,noStroke','장판 객체에 쓴 것 없음');
 run('hazards=[{id:6,type:"field",owner:7,x:4,y:4,radius:2,age:.3,warning:1.2,life:0,noStroke:true,r61Field:{}}];room.enemies=[{id:7,boss:true}]');const c2b=frame();ok(!c2b.some(mine),'R1398-3: tick 이 life=0 을 건 장판(R61 취소·사망·이동, 다음 tick 에 제거) → 강화 표식 없음',c2b.length);
 sb.__s={geometry:Object.freeze({...CAP})};run('hazards=[];room.enemies=[{id:8,midboss:true,x:2,y:2,rangedWindup:.8,rangedSnapshot154:__s}]');frame();run('room.enemies[0].rangedWindup=.2');const c3=frame();
 const cc=Math.cos(-.7),ss=Math.sin(-.7);ok(c3.length>0&&c3.every(mine)&&c3.filter(c=>c.kind==='fill').some(c=>{const m=Math.max(...pts(c).map(([x,y])=>(x-2)*cc+(y-2)*ss));return Math.abs(m-(5*.75+.4))<1e-6;}),'원거리 조준: 남은 시간 비율(1−.2/.8=.75)만큼 차오름',c3.length);
 /* R1398-7: 예전 단언 '일반 몹은 주묵 팔레트'는 일반 몹 예고가 없어져 대상이 사라짐 → 같은 원거리 경로에서 중간보스는 보스 자색 팔레트로 바꿔 검사 */
 ok(c3.some(c=>String(c.style.fillStyle).includes('78,26,104')),'원거리 조준(중간보스) = 보스 자색 팔레트');}
// 8) 품질 단계
{const count=o=>{const L=load(o);L.run('room.enemies=['+JSON.stringify(boss(ARC,.2))+']');return [L.frame().length,L.A.inspect().quality];};
 const hi=count({}),mid=count({tier:1}),low=count({tier:0});ok(hi[1]==='high'&&mid[1]==='mid'&&low[1]==='low','품질: PC high·모바일 mid·최저 low',[hi,mid,low]);ok(hi[0]>mid[0]&&mid[0]>low[0]&&low[0]>=3,'단계가 낮을수록 그리기 명령이 적음(low = 면+경계+진행 선)',[hi[0],mid[0],low[0]]);
 const L=load();L.run('settings.lowFx=true');L.A.refresh();ok(L.A.inspect().quality==='low','lowFx → low');L.A.set({quality:'mid'});ok(L.A.inspect().quality==='mid','품질 수동 지정');}
// 9) Dots 시트 계약(등록된 시트 없음)
{const {A}=load();ok(A.textures().length===0,'기본 등록 시트 없음(임시 표식 = 최종 아트 아님)');ok(A.setTexture('arc',{path:'a.webp',cell:[256,256],cols:4,frames:8,fps:12,stage:'release',alpha:.9})===true&&A.textures()[0].sheets[0].alpha<=.3,'setTexture 계약·알파 ≤.30');
 ok(A.setTexture('arc',{path:1})===false&&A.setTexture('blob',{})===false&&A.setTexture('arc',null)===true&&A.textures().length===0,'잘못된 명세 거절·해제');}
// 10) R1398-2 R241 운석(발자국 표식 호출 없음) = 엔진 원 판정(distance<radius)·age/warning 그대로, 강화 끄면 없음
{const {A,run,frame}=load();run('hazards=[{id:21,type:"meteor-r241",owner:7,x:6,y:6,radius:1.5,age:.5,warning:1,life:1.45,damage:5,r241Meteor:{k:0}}];room.enemies=[{id:7,boss:true}];effects=[]');
 const fills=frame().filter(c=>mine(c)&&c.kind==='fill'),rad=c=>Math.max(...pts(c).map(([x,y])=>Math.hypot(x-6,y-6)));
 ok(fills.some(c=>Math.abs(rad(c)-1.5)<1e-6)&&fills.some(c=>String(c.style.fillStyle).includes('78,26,104')),'운석: 같은 원(반지름 1.5)·보스 자색',fills.length);
 ok(fills.some(c=>Math.abs(rad(c)-.75)<1e-6),'운석 진행률 = age/warning(.5) → 반지름 .75');
 ok(run('Object.keys(hazards[0]).join()')==='id,type,owner,x,y,radius,age,warning,life,damage,r241Meteor'&&A.inspect().stats.meteors>=1,'운석 객체에 쓴 것 없음');
 A.set({enhanced:false});ok(frame().filter(mine).length===0,'강화 끔 → 운석 테 없음(기존과 같음)');}
// ======== R1398-4 ========
// 11) 도넛 안전 영역: 위험 면(evenodd)이 안전 원(d < innerRadius) 안의 어떤 점도 칠하지 않음 — 모든 품질·진행률·단계
const inPolyEO=(paths,x,y)=>{let c=0;for(const P of paths){const p=P.points.map(([a,b])=>[a/10,b/10]);for(let i=0,j=p.length-1;i<p.length;j=i++){const [xi,yi]=p[i],[xj,yj]=p[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c++;}}return c%2===1;};
const safeProbe=(cx,cy,ri)=>{const out=[];for(const f of [.2,.6,.9,.99,.9995])for(let i=0;i<720;i++){const a=i*TAU2/720;out.push([cx+Math.cos(a)*ri*f,cy+Math.sin(a)*ri*f]);}return out;},TAU2=Math.PI*2;
{const cases=[['DON 4/1.5',{shape:'donut',x:8,y:8,radius:4,innerRadius:1.5}],['독수렁 포위환 5.2/2.05',{shape:'donut',x:8,y:8,radius:5.2,innerRadius:2.05}],['얇은 고리 2.2/2.1',{shape:'donut',x:8,y:8,radius:2.2,innerRadius:2.1}]];
 for(const [name,G] of cases)for(const tier of [null,1,0])for(const el of [.1,.5,.95,1.05,1.3]){const L=load(tier==null?{}:{tier});L.sb.__g=Object.freeze({...G});L.run('room.enemies=[{id:7,boss:true,x:8,y:8,attack:{id:1,footprint154:__g,elapsed:'+el+',shape154:{windup:1,active:.2,recovery:.3}}}]');
  const cs=L.frame().filter(mine),fills=cs.filter(c=>c.kind==='fill');const tag=name+' q='+L.A.inspect().quality+' el='+el;
  if(!fills.length){ok(false,tag+': 면 있음');}
  const bad=fills.filter(c=>safeProbe(G.x,G.y,G.innerRadius).some(([x,y])=>inPolyEO(c.paths,x,y)));
  const danger=cs.filter(c=>c.kind==='stroke'&&c.style.strokeStyle!==L.A.palette.safe.rim).filter(c=>pts(c).some(([x,y])=>Math.hypot(x-G.x,y-G.y)<G.innerRadius-1e-9));
  if(bad.length||danger.length)ok(false,tag+': 안전 원 침범 없음',{fills:bad.length,strokes:danger.length});}
 ok(true,'도넛 3종 × 품질 3 × 단계 5: 위험 면이 안전 원(d<innerRadius, 0.9995ri 까지 3600점) 을 칠하지 않음·위험색 테가 안전 원 안에 없음');
 {const L=load();L.sb.__g=Object.freeze({shape:'donut',x:8,y:8,radius:2,innerRadius:1.9995});L.run('room.enemies=[{id:7,boss:true,x:8,y:8,attack:{id:1,footprint154:__g,elapsed:.5,shape154:{windup:1,active:.2,recovery:.3}}}]');const cs=L.frame();
  ok(!cs.some(mine)&&cs.length===2&&L.A.supports({shape:'donut',x:0,y:0,radius:2,innerRadius:1.9995})===false,'다각형으로 안전 원을 지킬 수 없는 아주 얇은 고리 → 기존 표식(fallback)');}
 {const {A}=load();ok(A.supports({shape:'donut',x:0,y:0,radius:2,innerRadius:2})===false&&A.supports({shape:'donut',x:0,y:0,radius:2,innerRadius:3})===false,'innerRadius ≥ radius(위험 고리 없음) → 기존 표식');}}
// 12) 시트 하네스: readyImage/addImage 가짜(요청 기록) + drawImage 원본 좌표 기록
function texLoad(o={},imgs={}){const L=load(o);L.loads=[];L.sb.addImage=p=>{L.loads.push(p);return {};};L.sb.readyImage=p=>imgs[p]?{ready:true,image:imgs[p]}:null;
 L.rec.drawImage=function(im,sx,sy,sw,sh){this.push('image',{src:[sx,sy,sw,sh],im:im.tag});};return L;}
const IMG=(tag,w,h)=>({tag,naturalWidth:w,naturalHeight:h});
const atk=(g,el)=>'room.enemies=[{id:7,boss:true,x:1,y:1,attack:{id:1,footprint154:Object.freeze('+JSON.stringify(g)+'),elapsed:'+el+',shape154:{windup:1,active:.2,recovery:.3}}}]';
const imgs=c=>c.filter(k=>k.kind==='image');
// 12a) 반각 > 90° 부채꼴은 시트 생략(코드 도형 유지), ≤ 90° 는 시트
{const L=texLoad({},{'c.webp':IMG('c',2048,1024)});L.A.setTexture('arc',{path:'c.webp',cell:512,cols:4,frames:8,fps:12});
 L.run(atk(ARC,.5));ok(imgs(L.frame()).length===1,'반각 .9 rad 부채꼴 → 시트 그림');
 L.run(atk({...ARC,width:1.8},.5));const cs=L.frame();ok(imgs(cs).length===0&&cs.some(c=>mine(c)&&c.kind==='fill')&&L.A.inspect().stats.textureFallback>=1,'반각 1.8 rad(전체 >180°) 부채꼴 → 시트 생략·코드 도형은 그대로');
 L.run(atk({...ARC,width:Math.PI},.5));ok(imgs(L.frame()).length===0,'원 전체 부채꼴 → 시트 생략');}
// 12b) 차지 프레임 = 공격 시작부터의 엔진 경과(전역 time 무관) · progress 동기 · 비반복은 마지막 프레임 유지
{const L=texLoad({},{'c.webp':IMG('c',2048,1024)});L.A.setTexture('circle',{path:'c.webp',cell:512,cols:4,frames:8,fps:12});
 const src=el=>{L.run(atk(CIR,el));const im=imgs(L.frame())[0];return im&&im.src.slice(0,2).join();};
 const a=src(.5);L.run('time+=.37');ok(a==='1024,512'&&src(.5)===a,'loop 차지: elapsed .5 × 12fps = 6번 칸(전역 time 이 흘러도 같음)',a);ok(src(0)==='0,0','공격 시작(elapsed 0) = 0번 칸');
 L.A.setTexture('circle',{path:'c.webp',cell:512,cols:4,frames:8,fps:12,sync:'progress'});ok(src(.5)==='0,512'&&src(.99)==='1536,512','progress 차지: u .5 → 4번, 발동 직전 → 마지막 7번');
 L.A.setTexture('circle',{path:'c.webp',cell:512,cols:4,frames:8,fps:12,loop:false});ok(src(.95)==='1536,512','비반복 차지: 프레임을 다 돌면 사라지지 않고 마지막 칸 유지');}
// 12c) 발동 프레임 = 실제 발동 시점(elapsed − windup)부터 · 1회 재생 뒤 그리지 않음 · since 없는 발동 호출은 처음 본 엔진 시각부터
{const L=texLoad({},{'r.webp':IMG('r',2560,1024)});L.A.setTexture('circle',{path:'r.webp',cell:512,cols:5,frames:10,fps:20,stage:'release'});
 L.run(atk(CIR,1.1));let im=imgs(L.frame())[0];ok(im&&im.src.slice(0,2).join()==='1024,0','발동 .1초 뒤 = 2번 칸(20fps)',im&&im.src);
 L.run(atk(CIR,1.0));im=imgs(L.frame())[0];ok(im&&im.src.slice(0,2).join()==='0,0','발동 순간(elapsed = windup) = 0번 칸');
 const longRec=el=>'room.enemies=[{id:7,boss:true,x:1,y:1,attack:{id:1,footprint154:Object.freeze('+JSON.stringify(CIR)+'),elapsed:'+el+',shape154:{windup:1,active:.2,recovery:2}}}]';
 L.run(longRec(1.45));ok(imgs(L.frame()).length===1,'발동 .45초 = 9번 칸(아직 재생 중)');L.run(longRec(1.55));ok(imgs(L.frame()).length===0&&L.frame().some(c=>mine(c)&&c.kind==='fill'),'1회 재생(10칸/20fps = .5초) 뒤에는 시트 없음(잔광 면은 남음)');ok(L.A.textures()[0].sheets[0].loop===false,'release loop 기본 = 1회');
 L.run('room.enemies=[];hazards=[{id:9,owner:null,stage:"active",footprint154:Object.freeze({shape:"circle",x:3,y:3,radius:1})}]');
 const f1=L.frame(),i1=imgs(f1)[0],c1=f1.find(c=>mine(c)&&c.kind==='fill');L.run('time+=.3');const f2=L.frame(),i2=imgs(f2)[0],c2=f2.find(c=>mine(c)&&c.kind==='fill');
 ok(i1&&i1.src.slice(0,2).join()==='0,0'&&i2&&i2.src.slice(0,2).join()==='512,512'&&L.A.inspect().stats.sinceSeen>=2,'시간값 없는 발동 호출: 처음 본 엔진 시각부터 since(.3초 → 6번 칸)',[i1&&i1.src,i2&&i2.src]);
 ok(c1.style.fillStyle===L.A.palette.minor.flash&&c2.style.fillStyle!==L.A.palette.minor.flash,'시간값 없는 발동: 섬광이 계속 최대로 멈추지 않음');
 L.run('time-=1');const f3=L.frame();ok(imgs(f3)[0]&&imgs(f3)[0].src.slice(0,2).join()==='0,0','되감기(time 감소) → 발동 시각 다시 잼');
 ok(L.run('Object.keys(hazards[0]).join()')==='id,owner,stage,footprint154','장판 객체에 쓴 것 없음');}
// 12d) 지연 로딩·품질·모바일 50% 시트
{const spec={path:'full.webp',cell:512,cols:4,frames:8,fps:12,half:'half.webp'},rel={path:'rel.webp',cell:512,cols:5,frames:10,fps:20,stage:'release'};
 {const L=texLoad();L.A.setTexture('arc',spec);L.A.setTexture('arc',rel);ok(L.loads.length===0,'setTexture 만으로는 요청하지 않음(지연)');L.run(atk(ARC,.5));L.frame();L.frame();L.frame();
  ok(L.loads.join()==='full.webp','PC high: 그린 단계(차지)의 원본만 1회 요청(release·half 미요청, 매 프레임 재요청 없음)',L.loads);}
 {const L=texLoad({tier:1},{'half.webp':IMG('h',1024,512)});L.A.setTexture('arc',spec);L.run(atk(ARC,.5));const im=imgs(L.frame())[0];
  ok(L.loads.length===0&&im&&im.im==='h'&&im.src.join()==='512,256,256,256'&&L.A.inspect().stats.textureHalf===1,'모바일 mid: 50% 시트(cell 256) 사용·원본 미요청',im);}
 {const L=texLoad({tier:1});L.A.setTexture('arc',{...spec,half:undefined});L.run(atk(ARC,.5));L.frame();ok(L.loads.join()==='full.webp','half 없는 시트는 mid 에서도 원본(하위 호환)');}
 {const L=texLoad({tier:0});L.A.setTexture('arc',spec);L.run(atk(ARC,.5));const cs=L.frame();ok(L.loads.length===0&&imgs(cs).length===0&&L.A.inspect().stats.textureSkippedLow>=1&&cs.some(mine),'low 품질: 시트 요청·그리기 없음(코드 표식만)');}
 {const L=texLoad();L.A.setTexture('arc',spec);L.A.set({enhanced:false});L.run(atk(ARC,.5));L.frame();ok(L.loads.length===0,'강화 끔: 시트 요청 없음');}
 {const L=texLoad({tele:false});L.A.setTexture('arc',spec);L.run(atk(ARC,.5));L.frame();ok(L.loads.length===0,'예고 표시 꺼짐: 시트 요청 없음');}
 {const L=texLoad();L.A.setTexture('arc',spec);L.run(atk(ARC,.5));L.frame();const r=L.A.releaseTextures();ok(r.registryCleared===true&&r.engineCacheReleased===false&&r.gpuReleased===false&&L.A.requestedSheets().length===0&&L.A.textures().length===0,'해제: 등록·요청 기록만 지움 — 엔진 캐시·GPU 해제는 미지원으로 보고',r);}
 ok(texLoad().A.setTexture('arc',{...spec,half:{path:3}})===false,'잘못된 half 명세 거절');}
// 12e) 공유: arc↔cone(엔진 판정 같은 분기) 공유, line↔capsule(판정 다름) 공유 안 함
{const L=texLoad({},{'k.webp':IMG('k',2048,1024),'l.webp':IMG('l',3072,768)});L.A.setTexture('cone',{path:'k.webp',cell:512,cols:4,frames:8,fps:12});L.A.setTexture('line',{path:'l.webp',cell:[768,192],cols:4,frames:8,fps:12});
 L.run(atk(ARC,.5));ok(imgs(L.frame()).length===1,'arc 표식이 cone 시트를 씀');L.run(atk(CAP,.5));ok(imgs(L.frame()).length===0,'capsule 표식은 line 시트를 쓰지 않음');L.run(atk(LINE,.5));ok(imgs(L.frame()).length===1,'line 표식은 line 시트');
 const P={},F=new Function('g','x','y','r','const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));'+ENGINE+';return footprintContains154(g,x,y,r);');const a={shape:'arc',x:0,y:0,originX:0,originY:0,angle:.3,radius:3,width:.8},c={...a,shape:'cone'},l={shape:'line',x:0,y:0,originX:0,originY:0,angle:.3,radius:3,width:.5},k={...l,shape:'capsule'};let same=true,diff=0;
 for(let i=0;i<400;i++){const x=Math.cos(i*7.3)*4*((i%13)/13),y=Math.sin(i*5.1)*4*((i%7)/7);if(F(a,x,y,0)!==F(c,x,y,0))same=false;if(F(l,x,y,0)!==F(k,x,y,0))diff++;}if(F(l,-.3,0,0)!==F(k,-.3,0,0))diff++;
 ok(same&&diff>0,'엔진 판정 원문: arc≡cone, line≠capsule(둥근 끝)',{same,diff});}
// 12f) setTexture 하위 호환: 예전 명세·반환값·textures() 필드
{const {A}=load();ok(A.setTexture('circle',{path:'a.webp',cell:[256,256],cols:4,frames:8,fps:12})===true&&A.setTexture('circle',{path:'b.webp',cell:256,cols:5,frames:10,fps:20,stage:'release',loop:false})===true,'예전 명세 그대로 받음');
 const sh=A.textures()[0].sheets;ok(['path','cell','cols','frames','fps','loop','stage','alpha'].every(k=>k in sh[0])&&sh.find(r=>r.stage==='charge').loop===true&&sh.length===2,'textures() 예전 필드 유지·charge loop 기본 반복');}
// ======== R1398-5: 납품 시트 등록 모듈(telegraph-assets-r1398.js) — 실제 파일을 본체 뒤에 실행 ========
{const FA='telegraph-assets-r1398.js',asrc=rd('client-source/'+FA),DIR='assets/r1398/';
 const KINDS=[['arc','charge'],['arc','release'],['circle','charge'],['circle','release'],['line','charge'],['line','release'],['donut','charge']];
 const FILES=KINDS.flatMap(([k,s])=>[DIR+'tele-'+k+'-'+s+'.webp',DIR+'tele-'+k+'-'+s+'-half.webp']);
 // 13a) 빌드 연결(이미지 내용은 읽지 않음 — 존재·목록만)
 ok(fs.existsSync(path.join(R,'runtime-text',FA))&&asrc===rd('runtime-text/'+FA)&&!/\r/.test(asrc),'시트 등록 모듈: runtime-text 사본과 같음·LF');
 {const t0='<script src="./'+F+'"></script>',t1='<script src="./'+FA+'"></script>';ok(html.split(t1).length===2&&html.includes('\n'+t1+'\n'),'시트 등록 모듈: index.html 태그 한 번·자기 줄');
  ok(html.indexOf(t1)>html.indexOf(t0)&&html.indexOf(t1)<html.indexOf('"./combat-guide-r1249.js"')&&html.indexOf(t1)<html.indexOf('"./enemy-attack-tempo-r601.js"'),'시트 등록 모듈 자리: 본체(telegraph-plus-r1398) 뒤·combat-guide-r1249(·R601) 앞');}
 ok(!html.includes(DIR),'index.html 에 시트 직접 로드(img·preload) 없음');
 const vp=fs.readFileSync(path.join(ROOT,'scripts','verify-r96-public.py'),'utf8');ok(vp.includes("'"+FA+"'")&&FILES.every(f=>vp.includes("'"+f+"'")),'공개 확인 목록: 등록 모듈·시트 14장');
 ok(FILES.every(f=>fs.existsSync(path.join(R,'runtime-text',f))),'납품 시트 14장 존재(runtime-text/assets/r1398)',FILES.filter(f=>!fs.existsSync(path.join(R,'runtime-text',f))));
 {const inp=rd('runtime-inputs.json'),man=rd('runtime-manifest.json');const miss=[FA,...FILES].filter(f=>!inp.includes('"'+f+'"')||!man.includes('"'+f+'"'));ok(miss.length===0,'runtime-inputs·manifest 에 등록 모듈·시트 14장(sync-r99.py 로 등록)',miss);}
 // 13b) 등록 내용 = 명세 그대로(본체 setTexture 실제 사용)
 const withAssets=(o={},imgs={})=>{const L=texLoad(o,imgs);L.run(asrc);L.S=L.sb.window.__STORYWORLD_TELEGRAPH_ASSETS_R1398__;return L;};
 {const L=withAssets(),I=L.S.inspect(),tx=L.A.textures(),get=(k,s)=>(tx.find(t=>t.kind===k)||{sheets:[]}).sheets.find(r=>r.stage===s);
  ok(I.registered.length===7&&I.rejected.length===0&&I.error===null&&I.eagerLoads===0,'등록 7개·거절 0',I);
  ok(tx.map(t=>t.kind).sort().join()==='arc,circle,donut,line','등록 도형 = arc·circle·line·donut(cone 은 alias, capsule·cross·safe 없음)',tx.map(t=>t.kind));
  const want={arc:{charge:[512,512,4,8,12],release:[512,512,5,10,20]},circle:{charge:[512,512,4,8,12],release:[512,512,5,10,20]},line:{charge:[768,192,4,8,12],release:[768,192,4,8,24]},donut:{charge:[512,512,4,8,12]}};let bad=[];
  for(const [k,s] of KINDS){const r=get(k,s),w=want[k][s],ch=s==='charge',p=DIR+'tele-'+k+'-'+s;
   const good=r&&r.path===p+'.webp'&&r.cell[0]===w[0]&&r.cell[1]===w[1]&&r.cols===w[2]&&r.frames===w[3]&&r.fps===w[4]&&r.loop===ch&&r.sync==='clock'&&Math.abs(r.alpha-(ch?.12:.22))<1e-9&&r.half&&r.half.path===p+'-half.webp'&&r.half.cell[0]===w[0]/2&&r.half.cell[1]===w[1]/2&&r.prefetch===!ch;
   if(!good)bad.push([k,s,r]);}
  ok(bad.length===0,'7개 명세: 경로·cell·cols·frames·fps·loop·sync clock·alpha(.12/.22)·half(cell 절반)·release 만 prefetch',bad);
  ok(!get('donut','release'),'donut release 시트 없음(명세 없음 → 코드 표식)');ok(L.loads.length===0,'등록만으로는 요청 0(지연)');
  ok(FILES.every(f=>!f.includes('..')&&!/^(https?:|data:|blob:)/i.test(f)),'경로 = 엔진 register 가 받는 상대 경로(엔진 urlFor·R1308 라우팅을 그대로 탐)');}
 {let threw=false;const L={};try{const w={};const c=vm.createContext({window:w});vm.runInContext(asrc,c);L.I=w.__STORYWORLD_TELEGRAPH_ASSETS_R1398__.inspect();}catch(e){threw=true;}
  ok(!threw&&L.I.registered.length===0&&typeof L.I.error==='string','본체 없으면 등록 안 함·예외 없음(코드 표식 그대로)',L.I);}
 // 13c) 콜드/준비 이미지 로더(가짜): 첫 공격 = 예고 중 같은 도형·같은 품질 release 예열, 준비 전 발동 프레임은 코드 표식, 준비 뒤에는 실제 발동 시각에 맞춘 칸
 const LC=DIR+'tele-line-charge',LR=DIR+'tele-line-release';
 const lineAt=el=>atk(LINE,el),nonImg=cs=>JSON.stringify(cs.filter(c=>c.kind!=='image').map(c=>[c.kind,c.owner.id,c.style,c.paths]));
 {const pool={},L=withAssets({},pool),B=texLoad();
  L.run(lineAt(.2));const f1=L.frame();ok(L.loads.join()===LC+'.webp,'+LR+'.webp','PC high 콜드: 예고 첫 프레임에 line charge + 같은 품질 release 원본 1회씩(half·다른 도형 미요청)',L.loads);
  L.frame();L.run(lineAt(.6));L.frame();ok(L.loads.length===2&&L.A.inspect().stats.texturePrefetch===1,'중복 요청 없음(예열 1회)',L.loads);
  B.run(lineAt(.2));ok(nonImg(f1)===nonImg(B.frame()),'콜드 예고: 코드 표식 명령 = 시트 없는 기본과 같음');
  L.run(lineAt(1.1));const before=L.run('JSON.stringify(room.enemies)+"|"+time');const c1=L.frame();B.run(lineAt(1.1));const b1=B.frame();
  ok(imgs(c1).length===0&&c1.some(c=>mine(c)&&c.kind==='fill')&&nonImg(c1)===nonImg(b1)&&L.A.inspect().stats.textureColdRelease>=1,'콜드 발동(첫 공격 release 미준비): 그 프레임은 코드 표식 그대로(빠지는 프레임 없음)');
  ok(L.run('JSON.stringify(room.enemies)+"|"+time')===before,'공격·시계 값 그대로(로딩이 시각을 밀지 않음)');
  pool[LR+'.webp']=IMG('lr',3072,384);L.run(lineAt(1.1));let im=imgs(L.frame())[0];ok(im&&im.im==='lr'&&im.src.join()==='1536,0,768,192','준비 뒤: 발동 .1초 × 24fps = 2번 칸(실제 발동 시각 기준, 로드 시각 아님)',im);
  L.run(lineAt(1.15));const c2=L.frame();im=imgs(c2)[0];ok(im&&im.src.join()==='2304,0,768,192'&&c2.find(c=>c.kind==='image').style.globalAlpha<=.22+1e-9,'발동 .15초 = 3번 칸·release 알파 ≤ .22',im);
  L.run(lineAt(1.2));B.run(lineAt(1.2));ok(nonImg(L.frame())===nonImg(B.frame()),'준비 뒤에도 코드 표식 층은 그대로(시트는 덧그림)');
  pool[LC+'.webp']=IMG('lc',3072,384);L.run(lineAt(.5));const c3=L.frame(),ci=c3.find(c=>c.kind==='image');ok(ci&&ci.im==='lc'&&ci.style.globalAlpha<=.12+1e-9,'charge 시트 준비 뒤 그림·알파 ≤ .12',ci&&[ci.im,ci.style.globalAlpha]);
  ok(L.loads.length===2,'준비 뒤에도 재요청 없음',L.loads);}
 {const pool={},L=withAssets({tier:1},pool);L.run(lineAt(.2));L.frame();ok(L.loads.join()===LC+'-half.webp,'+LR+'-half.webp','모바일 mid 콜드: half 두 장만(PC 원본 미요청)',L.loads);
  pool[LR+'-half.webp']=IMG('lrh',1536,192);L.run(lineAt(1.1));const im=imgs(L.frame())[0];ok(im&&im.im==='lrh'&&im.src.join()==='768,0,384,96'&&L.loads.length===2,'mid 준비 뒤: half cell(384×96) 2번 칸',im);}
 {const L=withAssets({tier:0});L.run(lineAt(.2));L.frame();L.run(lineAt(1.1));const cs=L.frame();ok(L.loads.length===0&&imgs(cs).length===0&&cs.some(mine),'low: 요청 0·코드 표식만');}
 {const L=withAssets();L.A.set({enhanced:false});L.run(lineAt(.2));L.frame();L.run(lineAt(1.1));L.frame();ok(L.loads.length===0,'강화 끔: 요청 0');}
 {const L=withAssets({tele:false});L.run(lineAt(.2));L.frame();L.run(lineAt(1.1));L.frame();ok(L.loads.length===0,'예고 표시 꺼짐: 요청 0');}
 // 13d) 도형별: 필요한 종류만
 {const L=withAssets();L.run(atk(DON,.3));L.frame();L.run(atk(DON,1.1));L.frame();ok(L.loads.join()===DIR+'tele-donut-charge.webp','donut: charge 만(release 시트 없음 → 코드 표식)',L.loads);}
 {const L=withAssets();L.run(atk(CAP,.3));L.frame();ok(L.loads.length===0,'capsule: line 시트 공유 안 함 → 요청 0');}
 {const L=withAssets();L.run(atk({...ARC,shape:'cone'},.3));L.frame();ok(L.loads.join()===DIR+'tele-arc-charge.webp,'+DIR+'tele-arc-release.webp','cone: arc 시트 alias(charge+release 예열)',L.loads);}
 {const L=withAssets();L.run(atk({...ARC,width:1.8},.3));L.frame();L.run(atk({...ARC,width:1.8},1.1));const cs=L.frame();ok(L.loads.length===0&&cs.some(mine),'반각 >90° 부채꼴: 시트 요청 0·코드 표식');}
 {const L=withAssets();L.run(atk(CIR,.3));L.frame();ok(L.loads.join()===DIR+'tele-circle-charge.webp,'+DIR+'tele-circle-release.webp','circle: circle 두 장만(다른 도형 미요청)',L.loads);}
 {const L=withAssets();L.run('hazards=[{id:1,owner:null,age:.2,warning:1,life:2,footprint154:{shape:"line",x:1,y:1,originX:1,originY:1,angle:0,radius:4,width:.5}},{id:2,owner:null,age:.4,warning:1,life:2,footprint154:{shape:"line",x:3,y:3,originX:3,originY:3,angle:1,radius:4,width:.5}}]');L.frame();L.frame();
  ok(L.loads.length===2,'같은 도형 공격 여럿: 요청 2(charge·release 각 1회)',L.loads);}
 {const pool={[DIR+'tele-arc-charge.webp']:IMG('ac',2048,1024)},L=withAssets({},pool);L.run(atk(ARC,.5));const cs=L.frame();ok(imgs(cs).length===1&&L.loads.join()===DIR+'tele-arc-release.webp','이미 준비된 charge 는 요청 안 함·release 만 예열',L.loads);}
 // 13e) 해제: 등록·요청 기록만(엔진 캐시 해제 미지원 보고 유지)
 {const L=withAssets();L.run(atk(CIR,.3));L.frame();const r=L.A.releaseTextures();ok(r.engineCacheReleased===false&&L.A.textures().length===0&&L.A.requestedSheets().length===0,'releaseTextures: 등록·요청 기록만 지움');}}
// 17) R1398-7 보스 전용 공격 예고(사용자 확정 2026-11-29: 보스·중간보스만 예고, 일반·정예 몹은 예고 없이 공격)
{const mob=(id,g,el,extra={})=>({id,x:g.originX??g.x,y:g.originY??g.y,attack:{id:id*10,footprint154:g,elapsed:el,shape154:{windup:1,active:.2,recovery:.3}},...extra});
 const J=v=>JSON.stringify(v);
 // a) 일반 몹: 강화 켬·예고 표시 켬에서 단계마다 명령 0(흰 실선·강화 면 모두 없음), 기존 사슬은 한 번 돌고 명령만 빠짐
 for(const el of [.3,1.1,1.35]){const L=load();L.run('room.enemies=['+J(mob(9,ARC,el))+']');const cs=L.frame();
  ok(cs.length===0&&L.run('legacy')===1&&L.A.inspect().stats.minorSuppressed===1,'일반 몹 근접(elapsed '+el+'): 예고 명령 0 · 기존 사슬 1회(명령만 뺌)',[cs.length,L.run('legacy')]);
  ok(L.run('effects.length')===0&&L.A.inspect().stats.enhanced===0,'일반 몹만 있는 프레임: 표지·강화 표식 없음');}
 // b) 강화 끔: 일반 몹 0, 보스만 기존 흰 실선
 {const L=load();L.A.set({enhanced:false});L.run('room.enemies=['+J(mob(9,ARC,.5))+','+J(boss(CIR,.5))+']');const cs=L.frame();
  ok(cs.length===2&&!cs.some(mine),'강화 끔: 보스만 기존 표식(명령 2), 일반 몹 기존 표식도 없음',cs.length);}
 // c) 예고 표시 꺼짐(기본): 보스 기존 동작 그대로, 일반 몹 0
 {const L=load({tele:false});L.run('room.enemies=['+J(mob(9,ARC,.5))+','+J(boss(CIR,.5))+']');ok(L.frame().length===2,'예고 표시 꺼짐: 보스 기존 표식 호출만(일반 몹 0)');}
 // d) 정예·보스 판별(엔진 majorActor3 = boss===true||midboss===true)
 {const L=load();L.run('room.enemies=['+J(mob(9,ARC,.5,{elite:true}))+']');ok(L.frame().length===0,'정예(elite, boss 아님) = 예고 없음');
  L.run('room.enemies=['+J(mob(9,ARC,.5,{elite:true,boss:true}))+']');ok(L.frame().every(mine)&&L.A.inspect().stats.enhanced===1,'정예이면서 boss:true(엔진 보스) = 강화 예고');
  L.run('room.enemies=['+J(mob(9,ARC,.5,{midboss:true}))+']');ok(L.frame().every(mine),'중간보스(midboss:true) = 강화 예고');
  L.run('majorActor3=e=>!!e&&(e.boss===true||e.midboss===true);room.enemies=['+J(mob(9,ARC,.5,{boss:'yes'}))+']');ok(L.frame().length===0&&L.A.isMajor({boss:true})&&!L.A.isMajor({boss:'yes'}),'판별은 엔진 majorActor3(엄격 true)');}
 // e) 보스가 소환한 일반 몹·분신: 자신의 공격은 예고 없음, 같은 프레임 보스 공격은 예고
 {const L=load();L.run('room.enemies=['+J(boss(CIR,.5))+','+J(mob(11,LINE,.4,{boss:false,midboss:false,r61Summoned:{version:1,owner:7,kind:'mob'}}))+','+J(mob(12,CAP,.4,{boss:false,midboss:false,r61Clone:true,r61Summon:{kind:'clone',owner:7}}))+']');const cs=L.frame();
  const ids=[...new Set(cs.filter(mine).map(c=>c.owner.id))];ok(cs.every(mine)&&ids.length===1&&ids[0]==='r1398:e:7:m','소환몹·분신 예고 없음, 보스만 강화(소환은 보스로 취급 안 함)',ids);}
 // f) 장판 소유권: 보스 장판 예고 유지 · 일반 몹 장판 없음 · 소환몹 장판 없음 · 주인 불명은 기존 동작+기록
 {const L=load();L.run('room.enemies=[{id:7,boss:true},{id:9},{id:11,boss:false,midboss:false,r61Summoned:{owner:7}}];hazards=[{id:31,owner:7,age:.3,warning:1,life:2,footprint154:{shape:"circle",x:3,y:3,radius:1}},{id:32,owner:9,age:.3,warning:1,life:2,footprint154:{shape:"circle",x:6,y:3,radius:1}},{id:33,type:"field",owner:11,x:9,y:9,radius:2,age:.3,warning:1.2,life:3,noStroke:true},{id:34,type:"meteor-r241",r241Meteor:{k:0},owner:9,x:12,y:12,radius:1.5,age:.5,warning:1,life:1.45}]');
  const cs=L.frame(),ids=[...new Set(cs.filter(mine).map(c=>c.owner.id))];ok(cs.every(mine)&&ids.length===1&&ids[0]==='r1398:h:31','보스 장판만 강화 예고 — 일반 몹 장판·소환몹 field·일반 몹 운석 없음',ids);
  const S=L.A.inspect().stats;ok(S.minorSuppressed===1&&S.minorFields===1&&S.meteors===0,'일반 장판 억제·field 제외·운석 제외 집계',[S.minorSuppressed,S.minorFields,S.meteors]);
  L.run('hazards=[{id:41,owner:99,age:.3,warning:1,life:2,footprint154:{shape:"circle",x:3,y:3,radius:1}}]');const c2=L.frame();const I=L.A.inspect();
  ok(c2.length>0&&c2.every(mine)&&I.ownerUnknown.some(u=>u.kind==='hazard:?:owner-missing'),'주인 불명 장판: 판정하지 않고 기존 동작(강화) + ownerUnknown 기록',I.ownerUnknown);
  {const M=load();M.run('hazards=[{id:43,owner:null,storyPattern5:{},row150:{warningAt:9,releaseAt:9.6,impactAt:11},footprint154:{shape:"circle",x:4,y:4,radius:2}}]');const c=M.frame();
   ok(c.length>0&&c.every(mine)&&M.A.inspect().ownerUnknown.length===0,'주인 없는 보스 패턴 표(storyPattern5) 장판 = 보스 예고(주인 불명으로 기록 안 함)',M.A.inspect().ownerUnknown);}
  L.run('hazards=[{id:42,owner:9,friendly:true,age:.3,warning:1,life:2,footprint154:{shape:"circle",x:3,y:3,radius:1}}]');ok(L.frame().length===2,'아군 장판(friendly) = 손대지 않음(기존 표식)');}
 // g) 바닥 예고 그림: 일반 몹 warning/flight 없음, active·recovery 유지(공격 이펙트), 보스는 그대로
 {const L=load();L.run('room.enemies=['+J(mob(9,ARC,.5,{groundStage:'warning'}))+']');L.frame();ok(L.run('groundArt')===0,'일반 몹 바닥 예고 그림(warning) 없음');
  L.run('room.enemies=['+J(mob(9,ARC,.5,{groundStage:'flight'}))+']');L.frame();ok(L.run('groundArt')===0,'일반 몹 바닥 예고 그림(flight) 없음');
  L.run('room.enemies=['+J(mob(9,ARC,1.1,{groundStage:'active'}))+']');const ca=L.frame();ok(L.run('groundArt')===1&&ca.length===1,'일반 몹 발동 그림(active) 유지(공격 이펙트)');
  L.run('room.enemies=['+J(mob(9,ARC,1.3,{groundStage:'recovery'}))+']');L.frame();ok(L.run('groundArt')===2,'일반 몹 잔흔(recovery) 유지');
  L.run('room.enemies=['+J({...boss(ARC,.5),groundStage:'warning'})+']');L.frame();ok(L.run('groundArt')===3,'보스 바닥 예고 그림 그대로');
  L.run('room.enemies=[{id:7,boss:true},{id:9}];hazards=[{id:51,owner:9,noStroke:true,groundStage:"warning",age:.2,warning:1,life:2}]');L.frame();ok(L.run('groundArt')===3,'일반 몹 장판 바닥 예고 그림 없음');}
 // h) 원거리 조준·Legacy 2D·시트 요청
 {const L=load();L.sb.__s={geometry:Object.freeze({...CAP})};L.run('room.enemies=[{id:8,x:2,y:2,rangedWindup:.6,rangedSnapshot154:__s}]');ok(L.frame().length===0,'일반 몹 원거리 조준선 없음');}
 {const L=load({legacy2d:true});L.run('room.enemies=['+J(mob(9,ARC,.5))+'];draw()');ok(!L.sb.__plain&&L.run('legacy')===0&&L.A.inspect().stats.minorSkipped===1,'Legacy 2D: 일반 몹 기존 표식 호출 자체를 건너뜀');
  L.run('room.enemies=['+J(boss(ARC,.5))+'];draw()');ok(L.sb.__plain===1,'Legacy 2D: 보스는 기존 표식 그대로');}
 {const L=load();let adds=[];L.sb.addImage=p=>adds.push(p);L.sb.readyImage=()=>null;
  for(const k of ['arc','circle','line'])L.A.setTexture(k,{path:'t-'+k+'-c.webp',cell:512,cols:4,frames:8,fps:12,stage:'charge'}),L.A.setTexture(k,{path:'t-'+k+'-r.webp',cell:512,cols:5,frames:10,fps:20,stage:'release',loop:false,prefetch:true});
  L.run('room.enemies=['+J(mob(9,ARC,.5))+','+J(mob(10,CIR,.5))+','+J(mob(12,LINE,1.05))+']');L.frame();L.frame();
  ok(adds.length===0&&L.A.requestedSheets().length===0&&L.A.inspect().stats.texturePrefetch===0,'일반 몹: 예고 시트 요청·예열 0',adds);
  L.run('room.enemies=['+J(boss(ARC,.5))+']');L.frame();ok(adds.length===2&&adds.includes('t-arc-c.webp')&&adds.includes('t-arc-r.webp'),'보스: 예고 시트 요청·예열 그대로(high 원본)',adds);}
 // i) 보스 품질 정책 그대로(PC high · 모바일 mid · 최저 low)
 {const q=t=>{const L=load(t==null?{}:{tier:t});L.run('room.enemies=['+J(boss(ARC,.5))+']');L.frame();return L.A.inspect().quality;};ok(q(null)==='high'&&q(3)==='high'&&q(1)==='mid'&&q(0)==='low','보스 품질 high/mid/low 정책 그대로');}
 // j) 설정 이름·R425·R170 연결(정적)
 ok(/보스 공격 예고/.test(src)&&/보스만 기존 흰 실선/.test(src),'설정 줄 이름 = 보스 공격 예고(끄면 보스만 기존 표식)');
 for(const f of ['combat-flow-r425.js','combat-r170.js']){const s=rd('client-source/'+f);ok(/__STORYWORLD_TELEGRAPH_PLUS_R1398__\?\.quietEnemy\?\.\(e\)===true/.test(s)&&s===rd('runtime-text/'+f),f+': 일반 몹 신호 숨김을 quietEnemy 로 물음 · runtime-text 사본과 같음');}
 {const L=load();ok(L.A.quietEnemy({id:1})&&L.A.quietEnemy({id:1,elite:true})&&!L.A.quietEnemy({id:1,boss:true})&&!L.A.quietEnemy({id:1,midboss:true})&&!L.A.quietEnemy({id:1,friendly:true})&&!L.A.quietEnemy(null),'quietEnemy: 일반·정예 true, 보스·중간보스·아군·없음 false');}}
console.log('R1398 CPU',n,'passed',warns?('· WARN '+warns):'');
