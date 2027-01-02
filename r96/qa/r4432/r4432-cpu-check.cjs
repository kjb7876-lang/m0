/* R4432 둘만의 보스 싸움을 초천사의 웃는 가면(천사의 가면, ep1a11)으로. 약속은 r4097/duel-check.cjs. 칼끝 거리는 보스 동작 스레드가 새 몸(#2210)에서 잰 값(몸 가운데에서, 닿는 순간). */
require('../r4097/duel-check.cjs')({zone:'ep1a11',id:'mb-ep1a11',keep:'천사의 가면 장면 공격',tips:{chop:1.5,sweep:1.45,twin:[1.7,1.5],crush:1.65},extra:async({run,T})=>{
 const D='window.__STORYWORLD_BOSS_DUEL_R4093__',s=run(`(()=>{const P=${D}.pure.BOSSES['mb-ep1a11']?.moves;return P?JSON.stringify([P.crush.windup>=1.45,P.crush.recovery>=1.9,P.sweep.shape.shape==='arc'&&P.sweep.shape.angle>=1.2,P.twin.shape.shape==='capsule',P.crush.step>=1.5]):''})()`);
 T(s==='[true,true,true,true,true]','후리기는 넓은 부채꼴, 첫 찌르기는 곧은 줄, 솟구쳐 떨어지기는 크게 내딛음 '+s);
 T(run("window.__e.name")==='초천사의 웃는 가면','웃는 가면으로 잰 것 '+run('window.__e.name'));
}});
