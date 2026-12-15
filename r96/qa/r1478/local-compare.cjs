'use strict';
// R1478 QA: local-census.cjs 가 적은 결과 두 묶음(고친 뒤 / 끈 것)을 견준다. 지표는 steady-walk-metrics.cjs(브라우저 검사와 같은 코드).
//  node r96/qa/r1478/local-compare.cjs on1.json,on2.json off1.json,off2.json [--zones]
const fs=require('fs'),path=require('path');const M=require(path.join(__dirname,'steady-walk-metrics.cjs'));
const [,,onF,offF,...rest]=process.argv;if(!onF||!offF){console.error('usage: local-compare.cjs <on.json,...> <off.json,...> [--zones]');process.exit(2);}
const load=list=>list.split(',').flatMap(f=>fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):[]);
const acc={},cell={};let skipped=0;
for(const [m,F] of [['on',onF],['off',offF]])for(const R of load(F)){if(R.err||!R.rows){skipped++;continue;}
 const kind=R.tg==='boss'?'boss':'mobs',s=M.summarize(R,kind==='boss'?(en=>en.boss||en.mid):(en=>!en.boss&&!en.mid));
 for(const key of [kind+' ALL',kind+' '+R.scen]){acc[key]=acc[key]||{};acc[key][m]=acc[key][m]?M.add(acc[key][m],s):s;}
 const ck=kind+' '+R.zone+' '+R.scen;cell[ck]=cell[ck]||{};cell[ck][m]=cell[ck][m]?M.add(cell[ck][m],s):s;}
const f=o=>{if(!o)return '-';const p=M.per10(o);return `n${String(p.n).padStart(3)} turn ${p.turn} zig ${p.zig} rev ${p.rev} radial ${p.radial} stutter ${p.stutter} flipQuick ${p.flipQuick} poseFlick ${p.poseFlick} atk ${p.atk} noAtk ${p.noAtk} stand% ${p.standNear} score ${p.score}`;};
const show=T=>{for(const k of Object.keys(T).sort()){console.log(k.padEnd(22),'ON ',f(T[k].on));console.log(''.padEnd(22),'OFF',f(T[k].off));}};
show(acc);if(rest.includes('--zones'))show(cell);
if(rest.includes('--md')){/* 문서용 표: 적 하나·10초당 횟수, 끔 → 켬 */
 const P=k=>({on:M.per10(acc[k].on),off:M.per10(acc[k].off)}),row=(label,key,m,b)=>`| ${label} | ${m.off[key]} → ${m.on[key]} | ${b.off[key]} → ${b.on[key]} |`;
 const m=P('mobs ALL'),b=P('boss ALL');console.log(`\n| 지표(적 하나·10초당) | 몹 ${m.off.n}→${m.on.n}마리·회 (끔 → 켬) | 보스·중간보스 ${b.off.n}→${b.on.n}마리·회 (끔 → 켬) |\n|---|---|---|`);
 for(const [label,key] of [['꺾음 turn','turn'],['번갈아 꺾음 zig','zig'],['방향 뒤집힘 rev','rev'],['다가왔다 물러남 radial','radial'],['멈칫거림 stutter','stutter'],['빠른 좌우 뒤집힘 flipQuick','flipQuick'],['준비 자세 깜빡임 poseFlick','poseFlick'],['**갈팡질팡 점수 score**','score'],['공격 시작 atk','atk']])console.log(row(label,key,m,b));
 console.log(`\n| 상황 | 몹 점수 (끔 → 켬) | 보스 점수 (끔 → 켬) |\n|---|---|---|`);
 for(const [label,sc] of [['영웅이 서 있음','stand'],['영웅이 돌아다님','dash'],['자동 전투','auto']]){const mm=P('mobs '+sc),bb=P('boss '+sc);console.log(`| ${label} | ${mm.off.score} → ${mm.on.score} | ${bb.off.score} → ${bb.on.score} |`);}}
for(const kind of ['mobs','boss']){let better=0,worse=0,same=0;const rat=[];for(const k of Object.keys(cell)){if(!k.startsWith(kind))continue;const c=cell[k];if(!c.on||!c.off)continue;const a=M.per10(c.on).score,b=M.per10(c.off).score;if(a<b)better++;else if(a>b)worse++;else same++;if(b>0)rat.push(a/b);}
 rat.sort((x,y)=>x-y);console.log(kind,'지역×상황 칸: 나아짐',better,'나빠짐',worse,'같음',same,'| ON÷OFF 점수 중앙값',rat.length?rat[Math.floor(rat.length/2)].toFixed(2):'-','범위',rat.length?rat[0].toFixed(2)+'~'+rat[rat.length-1].toFixed(2):'-');}
if(skipped)console.log('건너뛴 실행(오류·표본 없음)',skipped);
