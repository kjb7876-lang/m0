'use strict';
// R3293 — 제미나이 663번의 '출구 반응·구슬 흡입·환경음' 가운데 지금 게임에 실제로 비어 있던 것.
//  ① 닫힌 진행 문(보스 구역 문·출구 문) 앞에서 무엇을 누를지 보이고, 아직 못 가는 다음 지역을 가리키던 '워프 …' 줄은 뺀다.
//  ② 포인트 구슬을 주우면 영웅에게 빨려 들고, 소리가 없던 적 드롭 구슬에 줍는 소리. 줍는 거리·점수·저장은 그대로.
//  ③ 늪지대의 배경음 = 물소리(전에는 바람).
// CPU 검사(화면·소리 검증 아님).
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.resolve(__dirname,'../../..'),R=p=>fs.readFileSync(path.join(ROOT,p),'utf8');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(c)console.log('ok  ',m);else{bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d));}};
let code='';try{code=R('r96/client-source/door-orb-r3293.js');}catch(_){}
function mk(o={}){const texts=[],draws=[],sounds=[],els={hint:{textContent:''}},phase={v:'phase' in o?o.phase:'route'};
 const c={console,Math,Map,Set,WeakMap,Object,Array,Number,String,JSON,time:10,zoom:1,TILE:52,started:true,modal:null,loading:false,zone:'dist01',layer:'STORY',KR291:{i:'C'},effects:[],els,texts,draws,sounds,phase,claims:{},gate:false,quest:0,
  localStorage:{getItem:k=>o.store?.[k]??null},player:{x:5,y:9,hp:100},
  $:id=>els[id]||null,project:(x,y)=>({x:(x-y)*32,y:(x+y)*16}),actorHeight:()=>60,readyImage:()=>({image:{width:64,height:64}}),addImage(){},sound:k=>sounds.push(k),soundProfiles:{pickup:[1]},
  updateHUD(){els.hint.textContent=o.hint??'워프 ↘ 16m · 늪지대의 뿔악마 / 길잡이로 이동 가능';},drawExits(){},drawEffect(e){draws.push(['base',e.type]);},tick(dt){c.time+=dt;for(const e of c.effects)e.age+=dt;c.effects=c.effects.filter(e=>e.age<e.life);}};
 c.ctx={save(){},restore(){},translate(){},rotate(){},fillText:(t,x,y)=>texts.push([t,x,y]),drawImage:(...a)=>draws.push(['img',c.ctx.globalAlpha,...a.slice(-4)]),globalAlpha:1};
 c.room={id:'dist01',layer:'STORY',props:[],exploration:{bossDoorId:'door-0',worldR74:{doors:[{id:'door-0',x:20,y:20},{id:'door-2',x:5,y:6}]}}};c.window=c;
 c.__STORYWORLD_WORLD_COMBAT_R78__={controlled:()=>o.controlled!==false,state:()=>phase.v?{phase:phase.v}:null};
 c.__STORYWORLD_NPC_R790__={inspect:()=>({zone:'dist01',gate:c.gate})};c.__STORYWORLD_QUEST_GATE_R1093__={inspect:()=>({left:c.quest})};
 c.__STORYWORLD_ROUTES_R72__={visibleDirections:()=>phase.v==='done'?['e']:[],status:()=>({open:phase.v==='done'})};
 c.__STORYWORLD_PROGRESSION_R62__={state:p=>p===c.player?{pointDropClaimsR64:c.claims}:{pointDropClaimsR64:{}}};
 vm.createContext(c);let err=null;try{vm.runInContext(code,c);}catch(e){err=e;}c.err=err;c.api=c.__STORYWORLD_DOOR_ORB_R3293__;c.hud=()=>{c.updateHUD();return els.hint.textContent;};c.label=()=>{texts.length=0;c.drawExits();return texts.map(t=>t[0]);};return c;}
{const c=mk();ok(!!code&&!c.err&&!!c.api,'새 겹이 오류 없이 올라온다',String(c.err||''));if(!c.api){console.log(`\nR3293 CPU: ${n-bad}/${n} 통과`);process.exit(1);}}
// ① 문
{const c=mk({phase:'exit'});ok(/C를 눌러/.test(c.hud())&&/출구 문/.test(c.hud()),'출구 문 앞: 아래 줄이 누를 키를 알려 준다',c.hud());ok(c.label().some(t=>/^C · /.test(t)),'문 위에도 같은 글이 뜬다',c.label());
 c.player.y=9.19;ok(/C를 눌러/.test(c.hud()),'경계: 누르기가 닿는 3.2칸 바로 안');c.player.y=9.21;ok(!/C를 눌러/.test(c.hud())&&!c.label().length,'경계: 닿지 않으면 누르라고 하지 않는다',c.hud());ok(!/워프/.test(c.hud()),'아직 못 가는 다음 지역으로 길을 가리키지 않는다',c.hud());}
{const c=mk({phase:'door'});Object.assign(c.player,{x:20,y:22});ok(/보스 구역/.test(c.hud())&&c.label().length===1,'보스 구역 문 앞',c.hud());Object.assign(c.player,{x:5,y:8});ok(!c.label().length&&!/눌러/.test(c.hud()),'아직 못 여는 출구 문 앞에서는 누르라고 하지 않는다');}
for(const ph of['route','rally','boss'])ok((()=>{const c=mk({phase:ph});c.player.y=8;return !c.label().length&&!/눌러/.test(c.hud());})(),ph+' 단계의 출구 문 = 안내 없음');
{const c=mk({phase:'done'});c.player.y=8;ok(/워프/.test(c.hud())&&!c.label().length,'회귀: 문이 열린 뒤의 안내는 건드리지 않는다',c.hud());}
{const c=mk({phase:'exit',hint:'포탈 · C를 눌러 이동 · 다음'});c.player.y=12;ok(c.hud()==='포탈 · C를 눌러 이동 · 다음','회귀: 다른 안내 줄은 그대로');}
{const c=mk({phase:null});c.player.y=8;ok(/워프/.test(c.hud()),'회귀: 구역 미로가 아닌 지역은 그대로');}
{const c=mk({phase:'exit'});c.player.y=8;c.gate=true;ok(!c.label().length&&!/눌러/.test(c.hud()),'먼저 받을 것이 남은 문(인물 관문)에서는 열라고 하지 않는다');c.gate=false;c.quest=1;ok(!c.label().length,'곁일이 남은 문도 같다');c.quest=0;c.modal='x';ok(!c.label().length,'창이 떠 있으면 없음');c.modal=null;c.player.hp=0;ok(!c.label().length,'쓰러졌으면 없음');}
// ② 구슬
const orb=(id,x,y,r64)=>r64?{id:'point:'+id,x,y,path:'o.webp',passivePointDropR64:true,pointDropIdR64:id,amountR64:2}:{id:'r108orb:'+id,x,y,path:'o.webp',r108Orb:{id,amount:1}};
const fx=c=>c.effects.filter(e=>/r3293/.test(e.type));
{const c=mk();c.room.props=[orb('a',5.8,9.4,true),orb('b',12,12,true)];c.tick(.016);ok(!fx(c).length,'줍기 전에는 아무 일도 없다');c.claims.a=true;c.room.props=c.room.props.slice(1);c.tick(.016);ok(fx(c).length===1&&fx(c)[0].x===5.8,'주운 구슬은 있던 자리에서 영웅에게 빨려 든다',fx(c));ok(c.sounds.filter(k=>k==='pickup').length===1,'소리가 없던 적 드롭 구슬에 줍는 소리 한 번',c.sounds);
 const pos=[];for(let i=0;i<40&&fx(c).length;i++){c.draws.length=0;c.drawEffect(fx(c)[0]);const im=c.draws.filter(d=>d[0]==='img').pop();if(im)pos.push([im[2]+im[4]/2,im[3]+im[5]/2,im[1]]);c.tick(.016);}
 const h=c.project(c.player.x,c.player.y),d=pos.map(p=>Math.hypot(p[0]-h.x,p[1]-(h.y-33)));ok(d.at(-1)<8,'영웅 몸에서 끝난다',d.at(-1));ok(d[4]-d[5]<d.at(-3)-d.at(-2),'갈수록 빨라진다');ok(pos.length*.016<=.45,'0.45초 안에 끝난다');ok(!fx(c).length,'끝나면 치워진다');ok(pos.every(p=>p[2]<=1&&p[2]>=0),'불투명도 범위 안');}
{const c=mk();c.room.props=[orb('k',5.5,9,false)];c.tick(.016);c.claims.k=true;c.room.props=[];c.tick(.016);ok(fx(c).length===1&&!c.sounds.length,'상자 구슬은 이미 제 소리가 있어 겹쳐 내지 않는다',c.sounds);}
{const c=mk();c.room.props=[orb('a',5.5,9,true)];c.tick(.016);c.room.props=[];c.tick(.016);ok(!fx(c).length&&!c.sounds.length,'줍지 않았는데 사라진 구슬(동료가 주움·정리)은 빨려 들지 않는다');}
{const c=mk();c.room.props=[orb('a',5.5,9,true)];c.tick(.016);c.claims.a=true;c.room={...c.room,id:'dist02',props:[]};c.tick(.016);ok(!fx(c).length,'지역을 옮긴 것을 주운 것으로 보지 않는다');}
{const c=mk();c.room.props=Array.from({length:7},(_,i)=>orb('m'+i,5+i*.1,9,true));c.tick(.016);for(let i=0;i<7;i++)c.claims['m'+i]=true;c.room.props=[];c.tick(.016);ok(fx(c).length===7&&c.sounds.length===1,'한꺼번에 여럿을 주워도 소리는 한 번',[fx(c).length,c.sounds.length]);}
{const c=mk();const before=JSON.stringify([c.player,c.claims]);c.room.props=[orb('a',8,9,true)];for(let i=0;i<30;i++)c.tick(.016);ok(JSON.stringify([c.player,c.claims])===before&&c.room.props[0].x===8,'규칙은 그대로: 멀리 있는 구슬을 끌어오거나 대신 줍지 않는다');c.drawEffect({type:'other'});ok(c.draws.at(-1)[1]==='other','다른 이펙트는 그대로 넘긴다');}
{const c=mk({phase:'exit',store:{'storyworld.r3293.feel':'0'}});c.player.y=8;c.room.props=[orb('a',5.5,9,true)];c.tick(.016);c.claims.a=true;c.room.props=[];c.tick(.016);ok(/워프/.test(c.hud())&&!c.label().length&&!fx(c).length&&!c.sounds.length,'끄면 모두 예전대로');}
// ③ 배경음
{const m=/const RULES=(\[[\s\S]*?\]\]);/.exec(R('r96/client-source/ambience-r664.js')),rules=vm.runInNewContext(m[1]),bed=z=>rules.find(r=>r[0].test(z))?.[1];ok(bed('dist02')==='water','늪지대의 뿔악마 = 물소리',bed('dist02'));for(const z of['dist00','dist01','dist03','dist06','last301'])ok(bed(z)==='wind','회귀: '+z+' 는 바람 그대로');}
// 연결
const idx=R('r96/runtime-text/index.html'),yml=R('.github/workflows/pages.yml'),pub=R('scripts/verify-r96-public.py');ok(idx.split('./door-orb-r3293.js').length===2,'index.html 태그 하나');ok(idx.indexOf('./door-orb-r3293.js')>idx.indexOf('./portal-interaction-r83.js'),'포탈 안내보다 뒤에 올라온다');ok(pub.includes('door-orb-r3293.js'),'공개판 확인 목록');for(const t of['r3292-window','r3293'])ok(yml.includes('node r96/qa/r3292/'+t+'-cpu-check.cjs'),'CI 줄 '+t);
for(const f of['door-orb-r3293.js','ambience-r664.js'])ok((()=>{try{return R('r96/runtime-text/'+f)===R('r96/client-source/'+f);}catch(_){return false;}})(),f+' 사본 같음');
console.log(`\nR3293 CPU: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
