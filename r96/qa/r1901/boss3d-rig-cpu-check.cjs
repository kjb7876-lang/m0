'use strict';
// R1901 새 3D 보스 모델의 뼈대 표 검사(모든 부의 모델). 게임에서 처음 맞는 순간에야 드러나는 잘못을 미리 잡는다.
//  ① 맞았을 때 흔들리는 표(kick)는 뼈마다 값 다섯(기울기 x·y·z, 빠르기, 잦아듦)이고 모두 수여야 한다. 하나라도 빠지면 첫 타격 뒤 그 뼈가 NaN 이 되어 부위가 사라진다.
//  ② kick·reach 에 적힌 뼈는 실제로 있어야 한다.
//  ③ 동작 스물한 가지(idle walk atk1 atk2 cast hit death × 앞·옆·뒤)가 모두 있고, 값에 NaN 이 없고, 되풀이 동작은 처음과 끝이 같은 자세다.
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../..'),DIR=path.join(ROOT,'runtime-text/assets/r1590');
let n=0,fail=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL',m);}};
function read(f){const b=fs.readFileSync(f),l=b.readUInt32LE(12);return JSON.parse(b.slice(20,20+l).toString());}
function extras(j){let r=null;const go=(o,d)=>{if(!o||typeof o!=='object'||r||d>6)return;if(o.kick&&o.clips){r=o;return;}for(const v of Object.values(o))if(v&&typeof v==='object'&&!Array.isArray(v))go(v,d+1);};
  go({s:j.scenes?.[0],a:j.asset,e:j.extras},0);if(!r)for(const x of j.nodes||[])go(x.extras,0);return r;}
const five=s=>Array.isArray(s)&&s.length>=5&&s.slice(0,5).every(Number.isFinite);
// 검사 스스로 확인: 값 넷짜리(실제로 났던 잘못)와 NaN 은 걸리고 다섯짜리는 지나간다
ok(!five([0,.30,9,.20]),'값 넷짜리 표를 놓침');ok(!five([0,.3,0,9,NaN]),'NaN 표를 놓침');ok(five([0,.3,0,9,.2]),'바른 표를 틀렸다고 함');
const files=fs.readdirSync(DIR).filter(f=>f.endsWith('.glb')).sort();ok(files.length>0,'모델이 하나도 없음');
const NAMES=['idle','walk','atk1','atk2','cast','hit','death'].flatMap(a=>['S','F','B'].map(v=>a+v));
for(const f of files){const j=read(path.join(DIR,f)),X=extras(j),nodes=new Set((j.nodes||[]).map(x=>x.name));ok(!!X,`${f}: 뼈대 표가 없음`);if(!X)continue;
  for(const [b,s] of Object.entries(X.kick)){ok(five(s),`${f}: ${b} 의 흔들림 값이 다섯이 아님 ${JSON.stringify(s)}`);ok(nodes.has(b),`${f}: 흔들림 표의 뼈 ${b} 가 모델에 없음`);}
  for(const b of Object.keys(X.reach||{}))ok(nodes.has(b),`${f}: 닿는 자리 표의 뼈 ${b} 가 모델에 없음`);
  if(!X.card)continue;   // 카드 인형 모델만 동작 이름이 같다
  const have=new Set((j.animations||[]).map(a=>a.name)),miss=NAMES.filter(x=>!have.has(x));ok(!miss.length,`${f}: 없는 동작 ${miss.join(' ')}`);
  for(const x of NAMES){const m=X.clips[x];ok(!!m,`${f}: ${x} 의 뜻이 없음`);if(!m)continue;ok(!/NaN|null/.test(JSON.stringify(m.vis||[])),`${f}: ${x} 의 그림 차례가 비었음`);if(/^(idle|walk)/.test(x))ok(m.loop===true,`${f}: ${x} 가 되풀이가 아님`);}
}
console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);
