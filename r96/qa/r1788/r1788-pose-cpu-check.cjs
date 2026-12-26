// R1788 계산 검사 ⑤: 배치·소환된 영웅의 자세는 그 영웅의 것이고, 굳지 않는다.
//  사용자 말: "슬레이어영웅이 무한생존에서 공격및 스킬사용시 2디영웅이미지 이상하게나오는버그있어 관련해서모든영웅전수조사게선".
//  게임에서 잰 것(2026-12-24, 헤드리스): 조종 영웅이 순간이동한 직후(.26초 안) 배치한 슬레이어·환도·윤서하·네온은 그 뒤 45칸 내내 돌진 그림 한 장(윤서하·네온은 옛 그림)이었다 —
//   공격하고 스킬을 써도 자세가 바뀌지 않았다. 맞은 직후(.34초 안)면 쉴 때마다 맞는 자세였다.
//  까닭: 배치·소환 몸은 조종 영웅의 사본이다. 맞음·돌진·궁극기 자세의 시계(hurtAnim·dashAnim·ultimateAnim)가 함께 복사되는데, 엔진은 조종 영웅의 시계만 줄이고
//   몸을 만드는 네 파일(배치 R720 · 윤서하의 평행세계 소집 R949 · 헌터의 사냥 분대 R952 · EGO 의 소환 R1157)의 시계 목록에는 그 셋이 빠져 있었다.
//   ① 언제 불러도 첫 순간부터 제 자세   ② 공격하면 공격 자세, 쉬면 쉬는 자세   ③ 싸우다 그 시계가 켜져도 제 시간에 꺼진다   ④ 조종 영웅의 시계·자세는 그대로다
//   ⑤ 멈춘 화면·이상한 값에서도 안전하다   ⑥ 궁극기 자세가 남아 제자리에 못 박히지 않는다(R720 planted)
//  자세를 고르는 줄은 엔진(index.html)에서 그대로 오려 온다. 화면은 브라우저로 따로 본다.
const {field,poseOf,POSE,T8,FILES,src}=require('./field.cjs');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,300)));};
ok('엔진의 자세 고르는 줄: 맞음 > 궁극기 > 돌진 > 스킬 > 공격 순',/hurtAnim > 0 \? 'hit'\s*: p\.ultimateAnim > 0 \? 'ultimate'\s*: p\.dashAnim > 0 \? 'dash'\s*: p\.skillAnim > 0 \? 'skill'/.test(POSE)&&poseOf({hurtAnim:.1})==='hit'&&poseOf({attackAnim:.1})==='attack'&&poseOf({})==='idle');
const CLOCK={hurtAnim:[.34,'맞은 직후','hit'],dashAnim:[.26,'순간이동 직후','dash'],ultimateAnim:[1.05,'궁극기 중','ultimate']},STUCK=new Set(Object.values(CLOCK).map(v=>v[2]));
const seen=(F,by)=>F.shown.filter(s=>s.by===by),poses=L=>[...new Set(L.map(s=>s.pose))],heroes=L=>[...new Set(L.map(s=>s.hero))];

// 몸을 부르는 네 길. call 은 조종 영웅의 시계가 켜진 그 순간에 부른다
const WAYS={
 r720:{name:'배치 영웅',make:()=>field('gunner',[],{files:['r720']}).foe(50,48),call:F=>F.place('slayer','hwando','seoha','neon'),want:4},
 r949:{name:'윤서하가 부른 영웅',make:()=>{const F=field('seoha',[],{camp:false,files:['r949']}).foe(50,52);F.E.qaTrio(['slayer','hwando','neon']);F.E.qaForce('heroes');return F;},call:F=>F.C.hitEnemy(F.C.room.enemies[0],1,{kind:'basic',sourceHero:'seoha'}),want:1/* R2740: 한 번에 한 명 */},
 r952:{name:'헌터의 사냥 분대',make:()=>{const F=field('hunter',[],{camp:false,files:['r952']}).foe(50,52);return F;},call:F=>{F.S.force('squad');F.me.attackCD=0;F.C.basicAttack();},want:2},
 r1157:{name:'EGO 가 부른 영웅',make:()=>{const F=field('ego',[],{camp:false,files:['r1157']}).foe(50,52);F.Q.qaRandom(()=>0);/* 늘 같은 영웅을 부른다 */return F;},call:F=>F.Q.qaSummon(),want:1}};

for(const [by,W] of Object.entries(WAYS)){
 // 견줄 바탕: 시계가 모두 꺼진 채 부른 경우
 const F0=W.make().run(.1);W.call(F0);F0.run(3);const B=seen(F0,by);ok(`${W.name} · 바탕: 조용할 때 부르면 제 자세`,heroes(B).length>=W.want&&poses(B).includes('attack')&&!poses(B).some(p=>STUCK.has(p))&&F0.errs()===0,{영웅:heroes(B),자세:poses(B),오류:F0.errs()});
 for(const [k,[sec,when,pose]] of Object.entries(CLOCK)){const F=W.make().run(.1);F.me[k]=sec;const at=F.me[k];W.call(F);const own=F.me[k];F.run(3);const L=seen(F,by),first=heroes(L).map(h=>L.find(s=>s.hero===h).pose);
  ok(`① ${W.name} · 조종 영웅이 ${when}에 불러도 첫 순간부터 제 자세`,heroes(L).length>=W.want&&!first.some(p=>STUCK.has(p)),{영웅:heroes(L),첫자세:first});
  ok(`① ${W.name} · ${when}에 부른 뒤 3초 동안 '${pose}' 로 굳지 않는다`,L.length>0&&!L.some(s=>s.pose===pose),{굳은칸:L.filter(s=>s.pose===pose).length,모두:L.length});
  ok(`② ${W.name} · ${when}에 불러도 공격 자세와 쉬는 자세가 바탕과 같다`,L.length>0&&poses(L).sort().join()===poses(B).sort().join(),{자세:poses(L),바탕:poses(B)});
  ok(`④ ${W.name} · 부르는 순간 조종 영웅의 시계는 그대로(${at}초), 뒤에는 엔진이 줄인다`,own===at&&F.me[k]===0&&F.back,{own,뒤:F.me[k],back:F.back});}
 // ③ 싸우다 켜진 시계도 제 시간에 꺼진다(그 몸 차례에 스킬이 켜는 경우 — 엔진 dash() 는 .18초를 켠다)
 for(const [k,[,,pose]] of Object.entries(CLOCK)){const F=W.make().run(.1);let left=1,who=null,on=0;F.C.swing=p=>{if(p!==F.me&&left-->0){p[k]=.18;who=p;on=F.C.time;}};W.call(F);F.run(3);const L=F.shown.filter(s=>s.p===who&&s.t>on+.26);
  ok(`③ ${W.name} · 싸우다 ${k} 가 켜져도 제 시간(.18초) 뒤 꺼진다`,!!who&&L.length>10&&!L.some(s=>s.pose===pose),{굳은칸:L.filter(s=>s.pose===pose).length,모두:L.length});}
}

// ── 배치 영웅 열 명 모두 ──
for(const h of [...Object.keys(T8),'ego','persona']){const main=['gunner','persona'].includes(h)||h==='lauren'?'slayer':'gunner',F=field(main,[],{files:['r720']}).foe(50,48).run(.1);F.me.dashAnim=.26;F.me.hurtAnim=.34;F.place(h);F.run(3);const L=seen(F,'r720');
 ok(`① 배치 ${h}: 돌진하며 맞는 순간에 놓아도 제 자세`,F.placed[0]===true&&L.length>10&&poses(L).includes('attack')&&!poses(L).some(p=>STUCK.has(p)),{놓임:F.placed,자세:poses(L)});}
// 교대: 조종 영웅이 바뀌면 그 자리의 몸을 새로 만든다
{const F=field('gunner',['slayer'],{files:['r720']}).foe(50,48).run(1);F.me.hurtAnim=.34;F.me.dashAnim=.26;F.me.hero='slayer';F.shown.length=0;F.run(3);const L=seen(F,'r720');
 ok('① 맞으며 교대해도, 자리를 이어받은 영웅은 제 자세',heroes(L).join()==='gunner'&&poses(L).includes('attack')&&!poses(L).some(p=>STUCK.has(p)),{영웅:heroes(L),자세:poses(L)});}

// ── ⑤ 멈춘 화면·이상한 값 ──
{const F=field('gunner',[],{files:['r720']}).foe(50,48).run(.1);F.place('slayer');F.run(.2);const b=F.D.bodies()[0];b.dashAnim=.18;F.C.modal=true;F.run(1);const held=b.dashAnim;F.C.modal=false;F.run(.3);ok('⑤ 창이 열려 멈춘 동안에는 시계도 멈추고, 닫으면 마저 줄어든다',held===.18&&b.dashAnim===0,{held,뒤:b.dashAnim});}
{const F=field('gunner',[],{files:['r720']}).foe(50,48).run(.1);F.place('slayer');F.run(.2);const b=F.D.bodies()[0];let good=true;for(const v of [NaN,undefined,null,-3,'x',Infinity])for(const k of Object.keys(CLOCK)){b[k]=v;F.run(.1);if(v===Infinity){b[k]=0;continue;}if(b[k]!==0)good=false;}ok('⑤ 빈 값·음수·글자가 들어와도 0 으로 돌아온다',good&&F.errs()===0,F.errs());}
{const F=field('gunner',[],{files:['r720']}).foe(50,48).run(.1);F.place('slayer');F.run(.2);const b=F.D.bodies()[0];for(const k of Object.keys(CLOCK))b[k]=.0001;F.run(.05);ok('⑤ 거의 끝난 시계(.0001초)는 다음 걸음에 정확히 0',Object.keys(CLOCK).every(k=>b[k]===0),Object.fromEntries(Object.keys(CLOCK).map(k=>[k,b[k]])));}

// ── ⑥ 못 박힘 ──
{const F=field('gunner',[],{files:['r720']}).run(.1);F.me.ultimateAnim=1.05;F.place('slayer');F.run(2);const b=F.D.bodies()[0];ok('⑥ 조종 영웅의 궁극기 중에 놓아도 제자리에 못 박히지 않는다(planted 아님)',b&&F.D.pure.planted(b)===false,b&&{ultimateAnim:b.ultimateAnim});}
// 네 파일이 같은 목록을 쓴다 — 하나만 고쳐지고 나머지가 남는 일을 막는다
{const L=Object.values(FILES).map(f=>(/TIMERS=\[([^\]]*)\]/.exec(src(f))||[])[1]);ok('네 파일의 시계 목록이 같다',L.every(v=>v&&v===L[0]),L.map(v=>v?.length));}

console.log(bad?`R1788 pose: ${bad}/${n} FAILED`:`R1788 pose: ${n} PASSED`);process.exit(bad?1:0);
