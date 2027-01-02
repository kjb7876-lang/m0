/* R4435 둘만의 보스 싸움을 루시퍼(천사의 가면, ep1a11)로. 약속은 r4097/duel-check.cjs. 손끝 거리는 보스 동작 스레드가 새 몸(#2211)에서 잰 값(몸 가운데에서, 닿는 순간). 맨손이라 짧은 대신 파고든다. */
require('../r4097/duel-check.cjs')({zone:'ep1a11',id:'a11-boss',keep:'천사의 가면 장면 공격',tips:{chop:.75,sweep:.88,twin:[.94,.75],crush:.77},extra:async({run,T})=>{
 const D='window.__STORYWORLD_BOSS_DUEL_R4093__',s=run(`(()=>{const b=${D}.pure.BOSSES['a11-boss'],P=b?.moves;return P?JSON.stringify([P.crush.windup>=1.45,P.crush.recovery>=1.9,P.sweep.shape.shape==='arc'&&P.sweep.shape.angle>=1.2,P.twin.shape.shape==='capsule',P.crush.step>=1.8,P.chop.step>=.8,b.rage>=1.5]):''})()`);
 T(s==='[true,true,true,true,true,true,true]','후리기는 넓은 부채꼴, 첫 밀치기는 곧은 줄, 짧은 만큼 파고듦, 이야기 끝 보스라 광폭화 몫 '+s);
 T(/^루시퍼/.test(run("window.__e.name")),'루시퍼로 잰 것 '+run('window.__e.name'));
}});
