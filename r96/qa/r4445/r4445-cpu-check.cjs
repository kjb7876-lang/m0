/* R4445 둘만의 보스 싸움을 레비아탄(ep1b03 의 끝 보스)으로. 약속은 r4097/duel-check.cjs. 거리는 보스 동작 스레드가 새 몸(#2221)에서 잰, 닿는 순간 몸 가운데에서 어깨에 감긴 뱀의 머리 끝까지(옆).
 * 뱀이 길어 바짝 붙으면 머리가 영웅을 넘어가 버린다 → 이 보스는 한 걸음 떨어진 데(1.65칸 밖, 머리가 1.9칸까지인 덮치기는 1.6칸 밖)에서 친다. */
require('../r4097/duel-check.cjs')({zone:'ep1b03',id:'b03-boss',keep:'목을 감은 뱀 장면 공격',tips:{chop:2.43,sweep:2.82,twin:[2.44,2.42],crush:2.37},extra:async({run,play,T})=>{
 const D='window.__STORYWORLD_BOSS_DUEL_R4093__',s=run(`(()=>{const B=${D}.pure.BOSSES['b03-boss'],P=B?.moves;return P?JSON.stringify([P.crush.windup>=1.45,P.crush.recovery>=1.9,P.sweep.shape.shape==='arc'&&P.sweep.shape.angle>=1.2,P.twin.shape.shape==='capsule',B.rage>1,['chop','sweep','twin'].every(k=>P[k].near>=1.65&&P[k].near<=1.9)&&P.crush.near>=1.6&&P.crush.near<=1.7/* 덮치기만 뱀 머리가 1.9칸까지라 그만큼 더 다가섬 */]):''})()`);
 T(s==='[true,true,true,true,true,true]','휩쓸기는 넓은 부채꼴, 물기는 곧은 줄, 광폭화해도 끝낼 수 있음, 내딛어도 1.65~1.9칸(덮치기는 1.6칸부터)에서 멈춤 '+s);
 T(/레비아탄/.test(run("window.__e.name")),'레비아탄으로 잰 것 '+run('window.__e.name'));
 // 정말 그 거리에서 치는가: 가만히 서 있는 영웅에게 닿는 순간의 둘 사이
 run('window.__gap=[];window.__gl=null');await play(40,()=>{run(`(()=>{const a=window.__e.attack;if(a?.r4093&&a.landed4093&&window.__gl!==a){window.__gl=a;window.__gap.push(Math.hypot(window.__e.x-player.x,window.__e.y-player.y));}})()`);});
 const g=[...run('window.__gap')].sort((a,b)=>a-b);T(g.length>=6&&g[g.length>>1]>=1.55&&g[g.length>>1]<=2.15,'닿는 순간 둘 사이의 가운데값 1.55~2.15칸(뱀 머리가 영웅 자리에) '+g.map(v=>v.toFixed(2)));
}});
