'use strict';
// R4638: 모델의 동작 표(extras.clips)가 크기를 바꾸는 뼈는 card.grow 목록에도 있어야 게임이 그 크기를 그린다(Node, GPU 없음)
//  네 공격을 새로 지으며 목록을 무기만으로 갈아치운 모델에서, 무너질 때만 뜨는 어두운 눈·후광·지폐가 늘 보이고 빛이 숨 쉬지 않았다.
//  1) 동작 표가 작게 줄이거나(0.9 아래) 숨 쉬게 하는 뼈가 목록에 있다  2) 서 있을 때 줄어 있는 뼈는 모든 동작에 표가 있다(없으면 1 로 튀어나온다)
const fs=require('fs'),path=require('path'),D=path.join(__dirname,'../../runtime-text/assets/r1590');let n=0,bad=0;
const own=/* 몸통·팔이 부푸는 몫만 적힌 옛 표(보이는 것이 달라지지 않음) */new Set(['hips','chest','foreL','foreR','armR','armL','head','thL','lgR0','lgL0']);
for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.glb')&&(!process.env.ONLY||process.env.ONLY.split(',').some(x=>f.includes(x))))){
  const b=fs.readFileSync(path.join(D,f));if(b.readUInt32LE(0)!==0x46546c67)continue;const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString('utf8'));
  const X=[...(j.scenes||[]),...(j.nodes||[])].map(h=>h.extras).find(x=>x&&x.clips&&x.card);if(!X)continue;n++;const L=new Set(X.card.grow||[]),C=X.clips,E=[];
  const lost=new Set();for(const c in C)for(const k in C[c].grow||{})if(!L.has(k)&&(!own.has(k)||Math.min(...C[c].grow[k].map(x=>x[1]))<.9))lost.add(k);if(lost.size)E.push('목록에 없음 '+[...lost]);
  for(const v of 'SFB'){const I=C['idle'+v]?.grow||{};for(const k in I)if(Math.max(...I[k].map(x=>x[1]))<.9){const m=Object.keys(C).filter(c=>c.endsWith(v)&&!c.startsWith('duel')/* duel 은 sweep·crush 로 나눠 쓰는 재료 */&&!C[c].grow?.[k]);if(m.length)E.push(`${k}: 서 있을 때 ${I[k][0][1]} 인데 표가 없는 동작 ${m}`);}}
  if(E.length){bad++;console.log('FAIL',f,E.join(' / ').slice(0,400));}
}
console.log(`R4638 크기가 바뀌는 조각: ${n-bad}/${n} ${bad?'실패 '+bad:'모두 통과'}`);process.exit(bad||!n?1:0);
