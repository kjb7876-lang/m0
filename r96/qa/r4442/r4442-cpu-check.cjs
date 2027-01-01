/* R4442 둘만의 보스 싸움을 나태에 잠식된 남자(ep1b02 의 끝 보스)로. 약속은 r4097/duel-check.cjs. 무기 끝 거리는 보스 동작 스레드가 새 몸(#2218)에서 잰, 닿는 순간 몸 가운데에서 끝까지.
 * 쓰레기 산을 등에 진 청년이라 첫 치기는 등짐으로 밀고, 둘째는 자루로 내리친다. */
require('../r4097/duel-check.cjs')({zone:'ep1b02',id:'b02-boss',keep:'쓰레기 산 장면 공격',tips:{chop:2.22,sweep:2.15,twin:[2.58,2.37],crush:2.26},extra:async({run,T})=>{
 const D='window.__STORYWORLD_BOSS_DUEL_R4093__',s=run(`(()=>{const B=${D}.pure.BOSSES['b02-boss'],P=B?.moves;return P?JSON.stringify([P.crush.windup>=1.45,P.crush.recovery>=1.9,P.sweep.shape.shape==='arc'&&P.sweep.shape.angle>=1.2,P.twin.shape.shape==='capsule',P.crush.shape.radius>=.7,B.rage>1]):''})()`);
 T(s==='[true,true,true,true,true,true]','돌리기는 넓은 부채꼴, 첫 치기는 곧은 줄, 덮치기는 둥근 자리, 광폭화해도 끝낼 수 있음 '+s);
 T(/잠식된 남자/.test(run("window.__e.name")),'잠식된 남자로 잰 것 '+run('window.__e.name'));
}});
