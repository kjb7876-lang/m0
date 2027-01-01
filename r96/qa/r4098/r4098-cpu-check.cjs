/* R4098 둘만의 보스 싸움을 늪의 뿔악마 군주(악마의 늪지대)로. 약속은 r4097/duel-check.cjs. 물속 손(R474)은 이 지역의 것이라 남는다 */
require('../r4097/duel-check.cjs')({zone:'dist02',id:'mb-dist02',keep:'물밑 얼굴 장면 공격',tips:{chop:2.35,sweep:2.2,twin:[2.1,2.4],crush:2.3},extra:async({run,play,T})=>{
 const n=()=>run("JSON.stringify(window.__STORYWORLD_SWAMP_HANDS_R474__?.inspect?.().stats??null)"),a=n();await play(16);const b=n();
 T(a!=='null'&&a!==b,'물속 손은 싸움 중에도 올라옴 '+a.slice(0,90)+' → '+b.slice(0,90));}});
