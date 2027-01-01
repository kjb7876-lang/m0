/* R4097 둘만의 보스 싸움을 보라검천사(거미동굴)로. 약속은 duel-check.cjs */
require('./duel-check.cjs')({zone:'dist01',id:'mb-dist01',keep:'거미줄 장면 공격',extra:async({run,T})=>{
 /* 싸움터 한가운데 바닥에 그려진 납작한 보라검이 푸른 기둥처럼 보여 두 몸을 가렸다(12-31 촬영) → 거미줄만 있는 그림으로 */
 const t=require('fs').readFileSync(require('path').join(__dirname,'../../runtime-text/story-set-r1740-p1.js'),'utf8').split('\n').find(l=>l.startsWith('"dist01":{"props"')),m=[...t.matchAll(/(p1-web[\w-]*)\.webp",([\d.]+),([\d.]+),([\d.]+),([\d.]+)/g)].filter(q=>+q[2]<=16&&+q[4]>=16&&+q[3]<=13&&+q[5]>=13);
 T(m.length===2&&m.every(q=>q[1]==='p1-web-bare'),'싸움터 한가운데 바닥에 칼 그림이 없음 '+m.map(q=>q[1]));}});
