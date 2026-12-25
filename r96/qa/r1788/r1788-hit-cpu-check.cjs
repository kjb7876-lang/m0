// R1788 계산 검사 ⑥: 맞은 자리의 그림(R411)은 때린 영웅의 것이다.
//  기억사수로 플레이하면 배치한 윤서하의 얼음 탄이 맞을 때도 기억사수의 폭발이 터졌다(헌터처럼 제 그림이 없는 영웅의 화살까지).
//  까닭: 탄은 나중에 조종 영웅 차례에 맞는다. R411 은 그 순간의 player.hero 만 보고 그림을 골랐다. 때린 영웅은 R720 이 알려 준다(__STORYWORLD_ACTING_ALLY_R720__).
//   ① 배치 영웅의 탄·늦은 타격 → 그 영웅의 그림, 제 그림이 없는 영웅이면 없음   ② 뒤집기도 때린 영웅 쪽에서   ③ 조종 영웅·배치 영웅이 직접 친 것·이야기 모드는 전과 같다
const {field,TAG,T8}=require('./field.cjs');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,300)));};
const OWN={gunner:'hit-explosion',slayer:'hit-fire',seoha:'hit-ice-spikes',neon:'hit-chain-lightning',lauren:'hit-teleport'},ALL=[...Object.keys(T8),'ego','persona'],baseOf=h=>({ego:'hwando',persona:'lauren'}[h]||h);
const camp=(main,friends)=>{const F=field(main,friends,{files:['r411','r720']}).run(.2);F.A=F.C.__STORYWORLD_SKILL_SHEETS_R411__;F.eid=0;
 // 조종 영웅 차례에 들어가는 타격 하나 → 새로 나온 그림(없으면 null)
 F.late=(s,at={x:60,y:60})=>{F.C.time+=1;const e={id:'t'+(++F.eid),hp:9,...at},had=new Set(F.A.inspect().active.map(a=>a.name+a.x+a.y)),r=F.C.hitEnemy(e,5,s),L=F.A.inspect().active.filter(a=>a.side==='hero'&&!had.has(a.name+a.x+a.y));return {r,name:L.length===1?L[0].name:L.length?L.map(a=>a.name).join():null};};return F;};

ok('견줄 표: 그림이 있는 영웅은 다섯',(()=>{const A=camp('gunner',[]).A;return JSON.stringify(Object.entries(A.heroes).sort())===JSON.stringify(Object.entries(OWN).sort());})(),camp('gunner',[]).A.heroes);
for(const main of Object.keys(OWN)){const friends=ALL.filter(h=>baseOf(h)!==baseOf(main));
 for(let i=0;i<friends.length;i+=4){const set=friends.slice(i,i+4);if(new Set(set.map(baseOf)).size!==set.length)set.splice(set.findIndex((h,k)=>set.findIndex(q=>baseOf(q)===baseOf(h))!==k),1);const F=camp(main,set);
  for(const h of set){const got=F.late({kind:'projectile',sourceHero:baseOf(h),r720Hero:h}),want=OWN[h]||null;ok(`① ${main} 로 플레이 · 배치 ${h} 의 탄이 맞으면 ${want||'그림 없음'}`,F.placed.every(Boolean)&&got.r===true&&got.name===want,got);}
  const mine=F.late({kind:'projectile',sourceHero:main});ok(`③ ${main} 자신의 탄은 그대로 ${OWN[main]}`,mine.name===OWN[main],mine);}}
{const F=camp('michaela',['seoha','gunner']);ok('① 제 그림이 없는 미카엘라로 플레이해도 배치 윤서하의 탄은 얼음',F.late({sourceHero:'seoha',r720Hero:'seoha'}).name===OWN.seoha);ok('③ 미카엘라 자신의 탄에는 여전히 없음',F.late({sourceHero:'michaela'}).name===null);}
// ② 뒤집기: 때린 영웅이 적의 오른쪽에 있으면 뒤집는다(조종 영웅은 늘 왼쪽 멀리)
{const F=camp('gunner',['seoha']);F.me.x=10;F.me.y=54;const her=F.D.allies()[0],flips=[];F.C.ctx.scale=(x,y)=>flips.push(Math.sign(x));F.C.ctx.scope=(o,f)=>f();
 const flip=(dx,s)=>{F.C.time+=1;F.C.hitEnemy({id:'f'+dx+(s.r720Hero||''),hp:9,x:her.x+dx,y:her.y},5,s);flips.length=0;const e=F.C.effects.find(q=>q.type==='r411-sheet-fx');F.C.drawEffect(e);return flips.at(-1);};
 const S={sourceHero:'seoha',r720Hero:'seoha'};ok('② 배치 윤서하의 왼쪽 적: 윤서하 쪽에서 뒤집는다',flip(-3,S)===-1);ok('② 배치 윤서하의 오른쪽 적: 뒤집지 않는다',flip(3,S)===1);ok('③ 조종 영웅의 타격은 조종 영웅 쪽에서',flip(3,{sourceHero:'gunner'})===1);}
// ③ 배치 영웅이 제 차례에 직접 친 것·표시가 되돌아오는지·배치 규칙이 없을 때
{const F=camp('gunner',['slayer','lauren']);F.C.drawEffect=()=>{};F.foe(50,48);const seen=new Set();F.run(3,()=>{for(const a of F.A.inspect().active)seen.add(a.name);});ok('③ 배치 슬레이어·라우렌이 제 차례에 직접 친 것은 전처럼 제 그림(기억사수의 폭발 아님)',seen.size>0&&!seen.has(OWN.gunner)&&[...seen].every(v=>v===OWN.slayer||v===OWN.lauren),[...seen]);ok('③ 끝난 뒤 주인 표시가 남지 않는다',F.back&&(F.C[TAG]??null)===null);}
{const F=field('slayer',[],{camp:false,files:['r411']}).run(.1);F.C.time+=1;F.C.hitEnemy({id:'s',hp:9,x:52,y:52},5,{sourceHero:'slayer'});ok('③ 이야기 모드(R720 없음)는 전과 같다',F.C.__STORYWORLD_SKILL_SHEETS_R411__.inspect().active.some(a=>a.name===OWN.slayer));}
{const F=camp('gunner',['neon']);F.C.__STORYWORLD_NEON_LAUREN_R437__={ownsHit:h=>h==='neon'};ok('③ R437 이 맡은 배치 네온의 탄에는 R411 그림을 띄우지 않는다',F.late({sourceHero:'neon',r720Hero:'neon'}).name===null);ok('③ 그때도 조종 기억사수의 탄은 그대로',F.late({sourceHero:'gunner'}).name===OWN.gunner);}
{const F=camp('gunner',['seoha']);F.D.remove(0);const g=F.late({sourceHero:'seoha',r720Hero:'seoha'});ok('① 이미 치운 윤서하가 쏜 탄이 뒤늦게 맞아도 얼음이고 멈추지 않는다',g.r===true&&g.name===OWN.seoha&&F.errs()===0,g);}
console.log(bad?`R1788 hit: ${bad}/${n} FAILED`:`R1788 hit: ${n} PASSED`);process.exit(bad?1:0);
