// R3300 지형에 막히지 않는 길 찾기 — 빌드된 진짜 게임을 Node 안에서 돌려, 같은 자리에서 켰을 때와 껐을 때를 견준다. 그림·GPU·손맛 검증은 아니다.
//  사용자 2026-12-27 "보스및 일반몹 ai, 플레이어 길찾기 ai 특히 지형에 막혀서 움직임제한되는거 이거 개선상향해줘". 전 지역 전후 수치는 nav-census.cjs, docs/terrain-nav-r3300.md.
//  쓰기: node r3300-play-check.cjs [mob|hero]   (없으면 둘 다)
const C=require('./nav-census.cjs'),only=process.argv[2]||'';const rows=[];const ok=(n,p,d)=>{rows.push(!!p);console.log(p?'ok  ':'FAIL',n,p?'':JSON.stringify(d??null));};
const seedOf=z=>C.rng(11*7919+[...z+'mob'].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7));
const enter=async(G,z)=>{G.run('guide=false;auto=false;room.engaged=false;room.finalizing=false');await G.go(z);if(G.run('room.id')!==z)throw Error('못 들어감 '+z);await G.step(.6);};
(async()=>{
 if(only!=='hero'){const got={};for(const on of [true,false]){const G=await C.open(11);G.run(`__STORYWORLD_NAV_R3300__.set({on:${on}})`);/* 벽 너머 표본 스물은 분대가 여섯씩일 때의 수다: R3740(사용자 2026-12-30 몹 절반)을 끄고 길 찾기만 잰다 */G.run('window.__STORYWORLD_MOB_DENSITY_R3740__?.set({on:false})');const all=[];for(const z of ['last303','u201','ep1a10']){await enter(G,z);all.push(...await C.chase(G,z,'mob',seedOf(z),2));}got[on]=C.sum(all).mob;got['s'+on]=G.run('__STORYWORLD_NAV_R3300__.inspect()');}
  const a=got.true,b=got.false;console.log('켬',JSON.stringify(a),'\n끔',JSON.stringify(b));
  ok('벽 너머 적의 85% 넘게 제때 온다',a.n>=20&&a.okPct>=85,a);ok('제자리에 멎은 시간이 걸으라는 시간의 12%를 넘지 않는다',a.stallPct<=12,a);ok('껐을 때보다 10%p 넘게 더 온다',a.okPct>=b.okPct+10,{켬:a.okPct,끔:b.okPct});ok('껐을 때보다 덜 멎는다',a.stallPct<b.stallPct*.7,{켬:a.stallPct,끔:b.stallPct});
  ok('영웅에서 퍼지는 거리를 실제로 쓰고 오류가 없다',got.strue.stats.flow>0&&got.strue.stats.errors===0&&got.sfalse.stats.flow===0,got.strue);}
 if(only!=='mob'){const G=await C.open(11);await enter(G,'dist01');const boss=C.sum(await C.chase(G,'dist01','boss',C.rng(5),2)).boss;ok('보스도 제 싸움터의 벽을 돌아 온다',boss&&boss.n>0&&boss.okPct===100,boss);
  const t=C.sum(await C.tap(G,'dist01',C.rng(7),16)),o=t['tap:open'],e=t['tap:edge'];ok('트인 바닥을 누르면 닿는다',o.n>=5&&o.okPct===100,o);ok('벽을 눌러도 거절하지 않고 그 곁까지 간다',e.n>=5&&e.okPct===100,e);
  const k=C.sum(await C.keys(G,'dist01',C.rng(9),8)).keys;ok('방향키로 벽 모서리를 스쳐도 멎지 않는다',!k||k.okPct===100,k);}
 const bad=rows.filter(v=>!v).length;console.log(`R3300 play ${rows.length-bad}/${rows.length}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
