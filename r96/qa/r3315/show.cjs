// mem.mjs 가 적은 JSON 의 마지막 칸을 읽는다: 캔버스를 만든 곳, 같은 그림을 다시 받은 곳, 풀린 그림
const r=require(process.argv[2]),l=r[r.length-1],P=(t,L)=>console.log('\n'+t+'\n'+L.map(x=>x.join(' ')).join('\n'));
P('캔버스(MB 장 만든 곳)',l.cvBy.slice(0,14));P('다시 받은 곳',l.again);P('많이 받은 그림',l.askTop.slice(0,12).map(x=>[x[0].slice(0,70),x[1]]));const u=l.topImg.filter(x=>x[0]==='쓰임');P('풀린 그림',u.slice(0,30).map(x=>[x[1],x[2],x[3].slice(-45)]));P('GL',l.topTex.slice(0,16));
