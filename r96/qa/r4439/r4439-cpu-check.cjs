/* R4439 하드의 앞쪽 보스가 둘만의 싸움 때문에 지나치게 길어지지 않는다: 같은 자동 전투로 예전 싸움의 1.1~1.55배. 첫 지역의 보라검천사가 약 150초에서 270초로 늘어난 것을 몹 수 스레드가 찾았다.
 * 진짜 엔진(빌드한 site)으로 그 지역 레벨의 환도가 끝까지 싸운다(length.cjs). 그리지 않고 재므로 견줌에만 쓴다. */
const {execFile}=require('child_process'),path=require('path');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
/* 한 판은 국면이 바뀌는 때에 따라 크게 흔들려 세 판의 평균으로 본다. 둘만의 싸움을 끈 판은 씨앗이 달라도 거의 같아 한 판 */const SEEDS=['11','12','13'];
const one=(z,id,df,duel,seed)=>new Promise(r=>execFile(process.execPath,[path.join(__dirname,'length.cjs'),'hwando',duel,seed,df],{env:{...process.env,ZONE:z,BID:id,LIM:'260'},timeout:280000},(e,o)=>{const m=/초 ([\d.]+) 남은 ([\d.]+)/.exec(o||'');r(m?{t:+m[1],left:+m[2]}:{t:0,left:9,e:String(e||o).slice(0,200)});}));
(async()=>{const Z=[['dist01','mb-dist01','보라검천사'],['dist02','mb-dist02','늪의 군주'],['dist03','mb-dist03','핏빛추격자'],['dist04','mb-dist04','타락천사'],['dist05','mb-dist05','전령의 그림자']],jobs=Z.flatMap(([z,id])=>[...SEEDS.map(s=>[z,id,'on',s]),[z,id,'off','11']]),R={};
 await Promise.all([0,1,2].map(async()=>{for(let j;(j=jobs.shift());)R[j[0]+j[2]+j[3]]=await one(j[0],j[1],process.env.DF||'hard',j[2],j[3]);}));
 for(const [z,,nm] of Z){const a=R[z+'off11'],B=SEEDS.map(s=>R[z+'on'+s]),t=B.reduce((s,q)=>s+q.t,0)/B.length,k=t/a.t;T(a.left===0&&B.every(q=>q.left===0)&&k>=1.1&&k<=1.55,`${nm}: 예전 ${a.t}초, 지금 ${B.map(q=>q.t).join('·')} 평균 ${t.toFixed(1)}초(${k.toFixed(2)}배)${a.e||B.find(q=>q.e)?.e||''}`);}
 console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
