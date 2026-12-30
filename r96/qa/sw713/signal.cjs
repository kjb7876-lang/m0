'use strict';
// 심사 1차 지적: 일곱 갈래 신호의 두 번째 타격이 안 읽힌다(줄이 머리 위로 사라졌다가 0.08초 만에 떨어짐).
// 첫 타와 둘째 타 사이에 줄이 가슴 높이에서 둘째 방향을 미리 가리켜야 한다. 판정 시각·자리는 그대로.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'../r3052'),file=fs.readFileSync(path.join(base,'r3052-cpu-check.cjs'),'utf8'),end=file.indexOf('const calm=');assert(end>0);
const world=Function('require','__dirname',file.slice(0,end)+'\nreturn world;')(require,base);
let bad=0;const ok=(name,fn)=>{try{fn();console.log('PASS',name);}catch(e){bad++;console.log('FAIL',name,'—',String(e.message).split('\n')[0]);}};
function start(low){const w=world('ep1b08');w.c.settings.lowFx=low;w.e.r1640Quiet=100;w.run(5);assert(w.N.cast('일곱 갈래 신호'));return w;}
const rakes=w=>w.F.kit.strands.filter(q=>q.kind==='r3052-rake'),reach=(w,s)=>Math.hypot(s.p[3][0]-w.e.x,s.p[3][2]-w.e.y),ang=(w,s)=>Math.atan2(s.p[3][2]-w.e.y,s.p[3][0]-w.e.x),turn=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
for(const low of [false,true]){const tag=low?' (저사양)':'';
 ok('판정 시각은 그대로다'+tag,()=>{const A=start(low).N.kit.now();assert.equal(A.hits.length,2);assert(Math.abs(A.hits[0].t-1.1)<1e-9);assert(Math.abs(A.hits[1].t-1.76)<1e-9);});
 ok('둘째 타 0.3초 전에는 일곱 줄이 모두 둘째 방향으로 뻗어 가슴 높이에 떠 있다'+tag,()=>{const w=start(low),f=start(low);w.run(1.76-.3);f.run(1.78);const a=rakes(w),b=rakes(f);assert.equal(a.length,7);assert.equal(b.length,7);
  a.forEach((s,i)=>{assert(turn(ang(w,s),ang(f,b[i]))<.06,`${i}번 방향 차이 ${turn(ang(w,s),ang(f,b[i])).toFixed(2)}`);assert(reach(w,s)>=4,`${i}번 길이 ${reach(w,s).toFixed(1)}`);assert(s.p[3][1]>=.6&&s.p[3][1]<=2.2,`${i}번 높이 ${s.p[3][1].toFixed(1)}`);assert(s.a>=.8,`${i}번 진하기 ${s.a.toFixed(2)}`);});});
 ok('첫 타가 끝난 뒤 둘째 타까지 줄이 한 번도 짧아지거나 사라지지 않는다'+tag,()=>{const w=start(low);w.run(1.1);for(let t=1.12;t<1.76;t+=.04){w.run(.04);for(const s of rakes(w)){assert(reach(w,s)>=3.6,`${t.toFixed(2)}초 길이 ${reach(w,s).toFixed(1)}`);assert(s.p[3][1]<=2.4,`${t.toFixed(2)}초 높이 ${s.p[3][1].toFixed(1)}`);}}});
 ok('첫 타의 들어올리기는 그대로 머리 위까지 간다'+tag,()=>{const w=start(low);w.run(.8);assert(rakes(w).every(s=>s.p[3][1]>4.5));});
}
console.log(bad?`FAIL ${bad}`:'PASS SW713 signal');process.exitCode=bad?1:0;
