/* R4119 둘만의 보스 싸움을 중독을 부르는 주사기 환영체(주사실, ep1a09)로. 약속은 r4097/duel-check.cjs. 바늘 끝 거리는 보스 동작 스레드가 새 몸(#2205)에서 잰 값(내딛는 만큼은 뺌).
 * 다음 지역의 오만의 폐허핵이 같은 이름표(mb-ep1a10)를 쓰므로 지역까지 보고 고른다. */
require('../r4097/duel-check.cjs')({zone:'ep1a09',id:'mb-ep1a10',key:'ep1a09|mb-ep1a10',keep:'주사실 장면 공격',tips:{chop:1.1,sweep:1.65,twin:[1.7,1],crush:1.3},extra:async({run,T})=>{
 const D='window.__STORYWORLD_BOSS_DUEL_R4093__',s=run(`(()=>{const P=${D}.pure.BOSSES['ep1a09|mb-ep1a10']?.moves;return P?JSON.stringify([P.crush.windup>=1.45,P.crush.recovery>=1.9,P.sweep.shape.shape==='arc'&&P.sweep.shape.angle>=1.2,P.twin.shape.shape==='capsule',P.crush.shape.radius>=.5&&P.chop.shape.radius>=.45,P.crush.step>=.8]):''})()`);
 T(s==='[true,true,true,true,true,true]','휘두르기는 넓은 부채꼴, 첫 찌르기는 곧은 줄, 꽂기는 둥근 자리 '+s);
 T(run("window.__e.name")==='중독을 부르는 주사기 환영체','주사기 환영체로 잰 것 '+run('window.__e.name'));
 T(run(`!${D}.pure.BOSSES['mb-ep1a10']`),'다음 지역의 폐허핵과 섞이지 않게 지역까지 적음');
}});
