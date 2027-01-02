/* R4116 둘만의 보스 싸움을 백의 안정화 감독(1408호 병원)으로. 약속은 r4097/duel-check.cjs. 바늘 끝 거리는 보스 동작 스레드가 새 몸(R4178, #2200)에서 잰 값(내딛는 만큼은 뺌) */
require('../r4097/duel-check.cjs')({zone:'ep1a08',id:'mb-ep1a08',keep:'형광등 장면 공격',tips:{chop:2.3,sweep:2.1,twin:[1.5,2.3],crush:1.5},extra:async({run,T,G})=>{
 const s=run("(()=>{const P=window.__STORYWORLD_BOSS_DUEL_R4093__.pure.BOSSES['mb-ep1a08']?.moves;return P?JSON.stringify([P.crush.windup>=1.45,P.crush.recovery>=1.9,P.sweep.shape.angle>=1.2,P.twin.shape.shape==='capsule',P.crush.shape.shape==='capsule',P.twin.step>=.55,P.crush.step>=.6]):''})()");
 T(s==='[true,true,true,true,true,true,true]','꿰뚫기가 가장 길게 보이고 오래 비며, 찌르기 둘은 좁은 줄이고 넉넉히 내딛음 '+s);
 /* 같은 지역의 집도의는 엔진에서 이름표(nativeId)가 같다. 목록 앞에 집도의가 서 있어도 지금 싸우는 감독의 싸움이 꺼지지 않고, 집도의를 대신 쥐지도 않는다 */
 run(`(()=>{const e=window.__e;window.__s={...e,id:e.id+':s',name:'병원 심부의 집도의',x:e.x+9,y:e.y,attack:null,hp:e.maxHp,spawnState:'dormant'};room.enemies=[window.__s,e];})()`);
 for(let i=0;i<8&&run("window.__STORYWORLD_BOSS_SCENES_R2951__.inspect().mode")!=='fight';i++)await G.step(1);
 let mine=0,his=0;await G.step(8,()=>{const q=run("[!!window.__e.attack?.r4093,!!window.__s.attack?.r4093]");mine+=q[0];his+=q[1];});run('room.enemies=[window.__e]');
 T(mine>30&&his===0,'이름표가 같은 집도의가 목록 앞에 있어도 감독의 싸움이 이어짐 '+mine+' / '+his);
}});
