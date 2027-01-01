// arms.mjs (R4532) 두 팔을 표로 적기: {동작:[[때, 오른팔 각, 길이, 왼팔 각, 길이]…]}. 각은 어깨에서 손목을 본 방향(화면 오른쪽 0, 위 90), 길이는 어깨에서 손목까지(m). null 이면 건드리지 않는다. 뒤에 팔꿈치의 쪽(오른팔, 왼팔)을 더 적을 수 있다.
// 사람 팔처럼: 앞·등모습에서는 팔꿈치가 늘 몸 바깥을 보고, 손은 어깨 앞을 가로지르지 않고 둥글게 돈다. 길이는 다 편 팔의 .7 아래로 줄이지 않는다
const up=(a,left)=>{const q=((a%360)+360)%360;return left?q>340||q<160:q>20&&q<200;};/* left: 그 팔이 화면 오른쪽에 있으면 참 */
export const arms=(M,ARM)=>{for(const [c,T] of Object.entries(ARM)){const v=c.at(-1);for(const [t,a,n,l,m,e,f] of T){const q=M[c].seg.flatMap(g=>g.keys).find(q=>Math.abs(q.t-t)<1e-3);if(!q)throw Error(`${c} ${t}: 팔 표의 때가 키에 없음`);
 if(a!=null){delete q.hand;q.ha=[a,n];if(v!=='S')q.el=v==='F'?(up(a,0)?-1:1):(up(a,1)?1:-1);}if(l!=null){delete q.off;q.oa=[l,m];if(v!=='S')q.elL=v==='F'?(up(l,1)?1:-1):(up(l,0)?-1:1);}if(e)q.el=e;if(f)q.elL=f;/* 옆모습의 팔꿈치 쪽은 손으로 적는다 */}}return M;};
