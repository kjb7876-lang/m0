/* R4430 둘만의 보스 싸움을 오만의 폐허핵(격리구역, ep1a10)으로. 약속은 r4097/duel-check.cjs. 주먹 끝 거리는 보스 동작 스레드가 새 몸(#2207)에서 잰 값(몸 가운데에서, 닿는 순간).
 * 앞 지역의 주사기 환영체가 같은 이름표(mb-ep1a10)를 쓰므로 지역까지 보고 고른다. 맨주먹이라 짧은 대신 파고든다. */
require('../r4097/duel-check.cjs')({zone:'ep1a10',id:'mb-ep1a10',key:'ep1a10|mb-ep1a10',keep:'격리구역 장면 공격',tips:{chop:.6,sweep:1.35,twin:[1.05,.6],crush:.6},extra:async({run,T})=>{
 const D='window.__STORYWORLD_BOSS_DUEL_R4093__',s=run(`(()=>{const P=${D}.pure.BOSSES['ep1a10|mb-ep1a10']?.moves;return P?JSON.stringify([P.crush.windup>=1.45,P.crush.recovery>=1.9,P.sweep.shape.shape==='arc'&&P.sweep.shape.angle>=1.2,P.twin.shape.shape==='capsule',P.crush.shape.radius>=.8&&P.chop.shape.radius>=.6,P.crush.step>=1.8,P.chop.step>=1]):''})()`);
 T(s==='[true,true,true,true,true,true,true]','후리기는 넓은 부채꼴, 첫 주먹은 곧은 줄, 찍기는 둥근 자리, 짧은 만큼 파고듦 '+s);
 T(run("window.__e.name")==='오만의 폐허핵','폐허핵으로 잰 것 '+run('window.__e.name'));
 T(run(`${D}.pure.BOSSES['ep1a09|mb-ep1a10'].moves!==${D}.pure.BOSSES['ep1a10|mb-ep1a10']?.moves`),'앞 지역의 주사기 환영체와 다른 표');
}});
