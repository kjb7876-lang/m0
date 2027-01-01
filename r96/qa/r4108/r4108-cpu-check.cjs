/* R4108 둘만의 보스 싸움을 발록(dist06)으로. 약속은 r4097/duel-check.cjs. 칼끝 거리는 보스 동작 스레드가 새 몸(#2190)에서 잰 값(내딛는 만큼은 뺌). 이 싸움에서는 발밑에 번지며 저절로 붙던 불(r431)이 쉰다 */
require('../r4097/duel-check.cjs')({zone:'dist06',id:'dist06-boss',keep:'발록의 장면 공격',tips:{chop:2.1,sweep:1.95,twin:[1.95,1.9],crush:2.15},extra:async({run,T,play,G})=>{
 const s=run("(()=>{const P=window.__STORYWORLD_BOSS_DUEL_R4093__.pure.BOSSES['dist06-boss']?.moves;return P?JSON.stringify([P.crush.windup>=1.55,P.crush.recovery>=2.1,P.sweep.shape.angle>=1.2]):''})()");
 T(s==='[true,true,true]','뛰어올라 내리찍기가 가장 길게 보이고 가장 오래 빈다 '+s);
 /* 이야기 끝 보스는 체력 30%부터 받는 피해가 1.66배 줄고 스스로 아문다(R205). 여기에 '빈틈 밖 .32배'까지 겹치면 아무리 베어도 안 줄었다 → 광폭화한 뒤에도 한 칼의 깊이가 거의 그대로 */
 const cut=r=>run(`(()=>{const e=window.__e;e.r205Enraged=${r};e.hp=e.maxHp*.9;const h=e.hp;hitEnemy(e,40,{});return h-e.hp})()`),A=cut(false),B=cut(true);run('window.__e.r205Enraged=false');
 T(A>0&&B/A>=.85&&B/A<=1.05,'광폭화해도 한 칼의 깊이가 거의 그대로 '+(B/A).toFixed(2));
}});
