/* R4118 둘만의 보스 싸움을 병원 심부의 집도의(1408호 병원의 끝 보스)로. 약속은 r4097/duel-check.cjs. 칼끝 거리는 보스 동작 스레드가 새 몸(R4179, #2201)에서 잰 값(내딛는 만큼은 뺌).
 * 집도의는 감독과 이름표(nativeId)가 같아 제 id 로 가른다. */
require('../r4097/duel-check.cjs')({zone:'ep1a08',id:'ep1a08:maze-chief-r1',keep:'형광등 장면 공격',tips:{chop:1.1,sweep:1.4,twin:[1.7,1.05],crush:1},extra:async({run,T})=>{
 const s=run("(()=>{const B=window.__STORYWORLD_BOSS_DUEL_R4093__.pure.BOSSES,P=B['ep1a08:maze-chief-r1']?.moves,W=B['mb-ep1a08']?.moves;return P&&W?JSON.stringify([P!==W,P.crush.windup>=1.45,P.crush.recovery>=1.9,P.sweep.shape.angle>=1.2,P.crush.step>=1.4,['chop','sweep','twin'].every(k=>P[k].step>=.75&&P[k].step<=.95)]):''})()");
 T(s==='[true,true,true,true,true,true]','감독과 다른 표: 짧은 칼이라 더 깊이 내딛고, 덮치기는 멀리 뛰며 오래 빔 '+s);
 T(run("window.__e.name")==='병원 심부의 집도의','집도의로 잰 것 '+run('window.__e.name'));
}});
