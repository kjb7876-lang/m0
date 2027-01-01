// R4230 기세 흐름 검사: EGO +77% 가 한 번에 뛰지 않고 서서히 오르내리는지, 크기·합계는 그대로인지, 옛 규칙(끄기·상한·되감기)이 지켜지는지 본다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const C=f=>{try{return fs.readFileSync(path.join(__dirname,'../../client-source',f),'utf8');}catch(_){return '';}};
const FLOW=C('power-flow-r4230.js'),R274=C('manual-bonus-r274.js'),R286=C('mobile-bonus-r286.js');
function world({mobile=false,store={}}={}){const ctx={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},Math,String,Number,Array,Object,JSON,performance:{now:()=>0},matchMedia:()=>({matches:mobile})};ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(`var auto=false,guide=false,time=0,route=[],room={engaged:true,enemies:[{x:1,y:0,hp:1e9}]};var player={x:0,y:0,ego:0,hp:100,attackCD:0,blinkCD:0,specialCD:0,invReason:'',invincible:0};
 var dealt=[],taken=[],swings=0;function hitEnemy(e,v){dealt.push(v);return true}function hurt(d){if(player.invincible>0)return'invulnerable';taken.push(d);return'hit'}function gainResonance(){}function moveActor(){}function maxHP(){return 100}
 function tick(dt){time+=dt;for(const k of ['attackCD','blinkCD','specialCD','ego'])player[k]=Math.max(0,player[k]-dt);if(!(player.attackCD>0)){player.attackCD=.6;swings++;}}`,ctx);
 for(const s of [FLOW,R274,R286])vm.runInContext(s,ctx);return ctx;}
const run=(c,s)=>vm.runInContext(s,c);let n=0;const bad=[];const ok=(m,v)=>{n++;if(!v){bad.push(m);console.log('실패: '+m);}};
const near=(a,b,e)=>Math.abs(a-b)<=e;
const hit=c=>{run(c,'dealt=[];hitEnemy(room.enemies[0],100)');return run(c,'dealt[0]')/254;};
const speed=(c,dt=1/60)=>{const v=run(c,`(()=>{const o=player.attackCD;player.attackCD=9;const w=tick(${dt});const r=(9-player.attackCD)/${dt};player.attackCD=o;return r;})()`);return v;};
const ego=c=>run(c,'player.ego=0;tick(1/60);player.ego=3');
const adv=(c,s,dt=1/60)=>run(c,`for(let i=0;i<${Math.round(s/dt)};i++)tick(${dt})`);
try{
 ok('새 파일이 있다',FLOW.length>0);
 // 1) 갑자기 뛰지 않는다
 {const c=world();adv(c,1);const d0=hit(c),v0=speed(c);ok('켜지기 전에는 그대로',near(d0,1,1e-6)&&near(v0,1,1e-6));ego(c);
  let pd=d0,pv=v0,jd=0,jv=0,peak=1,vp=1;const row=[];for(let i=0;i<40;i++){adv(c,.25);const d=hit(c),v=speed(c);row.push(d);jd=Math.max(jd,Math.abs(d-pd));jv=Math.max(jv,Math.abs(v-pv));pd=d;pv=v;peak=Math.max(peak,d);vp=Math.max(vp,v);if(i%8===7&&i<24)ego(c);}
  ok('.25초 사이 피해가 0.30배 넘게 뛰지 않는다('+jd.toFixed(3)+')',jd<=.30);ok('.25초 사이 공격 속도가 0.06배 넘게 뛰지 않는다('+jv.toFixed(3)+')',jv<=.06);
  ok('그래도 충분히 강해진다('+peak.toFixed(2)+')',peak>=1.6);}
 // 2) 한 겹의 크기: 계속 켜 두면 능력치 +77% 에 닿고, 공격 속도는 1.35배 아래
 {const c=world();const S=()=>run(c,'__STORYWORLD_MANUAL_R274__.statMult()');for(let i=0;i<5;i++){ego(c);adv(c,6.95);}
  ok('한 겹이 이어지면 능력치가 +77% 에 닿는다('+S().toFixed(3)+')',near(S(),1.77,.06));const v=speed(c);ok('공격 속도 배수는 1.1~1.35 ('+v.toFixed(3)+')',v>=1.1&&v<=1.35);}
 // 3) 합계 보존: 한 번 켠 EGO 의 겹×시간 = 7초
 {const c=world();ego(c);let sum=0;for(let i=0;i<60*60;i++){run(c,'tick(1/60)');sum+=(run(c,'__STORYWORLD_MANUAL_R274__.statMult()')-1)/.77/60;}ok('한 번의 EGO 가 주는 양은 7초 그대로('+sum.toFixed(2)+')',near(sum,7,.25));ok('끝나면 완전히 1로 돌아온다',run(c,'__STORYWORLD_MANUAL_R274__.statMult()')===1);}
 // 4) 프레임이 들쭉날쭉해도 같은 크기
 {const v=[1/60,1/30,.1].map(dt=>{const c=world();run(c,'player.ego=3');adv(c,3,dt);return run(c,'__STORYWORLD_MANUAL_R274__.statMult()');});ok('60·30·10장에서 같은 세기('+v.map(x=>x.toFixed(3))+')',Math.max(...v)-Math.min(...v)<=.03);}
 // 5) 경계·회귀
 {const c=world();ego(c);adv(c,3);run(c,'time=0;tick(1/60)');ok('시간이 되감기면 기세가 남지 않는다',run(c,'__STORYWORLD_MANUAL_R274__.statMult()')<1.02);}
 {const c=world();ego(c);adv(c,3);run(c,'__STORYWORLD_MANUAL_R274__.set(false)');ok('보상을 끄면 바로 1배',near(hit(c)*2.54,1,1e-6));run(c,'__STORYWORLD_MANUAL_R274__.set(true);tick(1/60)');ok('다시 켜도 옛 기세가 없다',run(c,'__STORYWORLD_MANUAL_R274__.statMult()')<1.02);}
 {const c=world();run(c,'auto=true');ego(c);adv(c,3);ok('반자동이면 기세가 안 쌓인다',run(c,'__STORYWORLD_MANUAL_R274__.statMult()')===1);}
 {const c=world();for(let i=0;i<9;i++){ego(c);adv(c,.1);}adv(c,5);const v=speed(c);ok('일곱 겹이어도 공격 속도 상한 2.5',v<=2.5+1e-6);run(c,'taken=[];hurt(100)');ok('받는 피해는 절반 아래로 안 내려간다',near(run(c,'taken[0]'),50,1e-6));}
 {const c=world({mobile:true});for(let i=0;i<9;i++){ego(c);adv(c,.1);}adv(c,5);ok('모바일도 합쳐 2.5 를 안 넘는다',speed(c)<=2.5+1e-6);const m=world({mobile:true});ok('모바일 기본 1.77 그대로',near(speed(m),1.77,1e-6));ego(m);adv(m,6);const v=speed(m);ok('모바일에서 한 겹이 얹는 속도도 1.35배 아래('+(v/1.77).toFixed(3)+')',v/1.77>1.05&&v/1.77<=1.35);}
 {const c=world({store:{'storyworld.r4230.flow':'{"on":false}'}});ego(c);adv(c,.1);ok('끄기 설정이면 옛 방식(바로 1.77)',near(run(c,'__STORYWORLD_MANUAL_R274__.statMult()'),1.77,1e-6)&&near(speed(c),1.77,1e-6));}
 // 6) 알아보기: 기세가 켜져 있으면 세기·겹을 알려 준다
 {const c=world();ok('기세가 없으면 표시 0',run(c,'__STORYWORLD_POWER_FLOW_R4230__.cue().level')===0);ego(c);adv(c,3);const q=run(c,'__STORYWORLD_POWER_FLOW_R4230__.cue()');ok('기세가 있으면 표시가 선다',q.level>.3&&q.level<=1&&q.stacks===1);}
}catch(e){bad.push(String(e.message));console.log('실패(멈춤): '+e.message);}
// 7) 빌드 연결
{const R=path.join(__dirname,'../..'),rd=f=>{try{return fs.readFileSync(path.join(R,f),'utf8');}catch(_){return '';}},idx=rd('runtime-text/index.html');
 ok('런타임 사본이 같다',FLOW&&rd('runtime-text/power-flow-r4230.js')===FLOW);ok('스크립트 태그',idx.includes('<script src="./power-flow-r4230.js"></script>'));
 ok('공개 검증 목록',rd('../scripts/verify-r96-public.py').includes('power-flow-r4230.js'));ok('CI 줄',rd('../.github/workflows/pages.yml').includes('r96/qa/r4230/r4230-cpu-check.cjs'));}
console.log(JSON.stringify({ok:!bad.length,checks:n,failed:bad.length}));process.exit(bad.length?1:0);
