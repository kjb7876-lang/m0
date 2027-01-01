/* R4439 하드의 앞쪽 보스가 둘만의 싸움 때문에 지나치게 길어지지 않는다: 같은 자동 전투로 예전 싸움의 1.1~1.55배. 첫 지역의 보라검천사가 약 150초에서 270초로 늘어난 것을 몹 수 스레드가 찾았다.
 * 진짜 엔진(빌드한 site)으로 그 지역 레벨의 환도가 끝까지 싸운다(length.cjs). 그리지 않고 재므로 견줌에만 쓴다. */
const {execFile}=require('child_process'),path=require('path');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
const one=(z,id,df,duel)=>new Promise(r=>execFile(process.execPath,[path.join(__dirname,'length.cjs'),'hwando',duel,'11',df],{env:{...process.env,ZONE:z,BID:id,LIM:'260'},timeout:280000},(e,o)=>{const m=/초 ([\d.]+) 남은 ([\d.]+)/.exec(o||'');r(m?{t:+m[1],left:+m[2]}:{t:0,left:9,e:String(e||o).slice(0,200)});}));
(async()=>{const Z=[['dist01','mb-dist01','보라검천사'],['dist02','mb-dist02','늪의 군주'],['dist03','mb-dist03','핏빛추격자'],['dist04','mb-dist04','타락천사'],['dist05','mb-dist05','전령의 그림자']],jobs=Z.flatMap(([z,id])=>['on','off'].map(d=>[z,id,d])),R={};
 await Promise.all([0,1,2].map(async()=>{for(let j;(j=jobs.shift());)R[j[0]+j[2]]=await one(j[0],j[1],process.env.DF||'hard',j[2]);}));
 for(const [z,,nm] of Z){const a=R[z+'off'],b=R[z+'on'],k=b.t/a.t;T(a.left===0&&b.left===0&&k>=1.1&&k<=1.55,`${nm}: 예전 ${a.t}초, 지금 ${b.t}초(${k.toFixed(2)}배)${a.e||b.e||''}`);}
 console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
