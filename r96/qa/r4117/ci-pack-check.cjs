/* R4117: CI 는 r96/ci-packs 의 묶음을 풀어 r96/qa 를 채운다. 사용자가 고치라고 한 검사(maze-integration, 병원 두 보스를 한 명씩, 2027-01-01)가 묶음의 옛 판으로 되돌아가지 않는지. prepare-r96-ci.py 뒤에 돌린다. */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),R=path.resolve(__dirname,'../../..');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
const spec=JSON.parse(fs.readFileSync(path.join(R,'r96/ci-inputs.json'))),own=spec.files.filter(f=>f.tracked),git=p=>execFileSync('git',['show','HEAD:r96/'+p],{cwd:R,maxBuffer:1<<26});
const OWN=['qa/maze-integration.cjs','qa/r86/progression-777-finale.cjs'/* 문턱의 두 보스도 한 명씩(같은 사용자 선택) */];
T(own.map(f=>f.path).sort().join()===OWN.join(),'저장소 것을 쓰는 검사는 이 둘뿐 '+own.map(f=>f.path));
for(const p of OWN)T(git(p).equals(fs.readFileSync(path.join(R,'r96',p))),'묶음을 푼 뒤에도 저장소의 것 그대로 '+p);
T(/c103-boss/.test(fs.readFileSync(path.join(R,'r96',OWN[1]),'utf8'))&&/The second Samong boss follows only after the first falls/.test(fs.readFileSync(path.join(R,'r96',OWN[1]),'utf8')),'첫 보스가 쓰러진 뒤에야 둘째가 오는 것을 보는 판');
T(/state==='hidden'&&e\.hp>0/.test(fs.readFileSync(path.join(R,'r96/qa/maze-integration.cjs'),'utf8')),'감독이 먼저, 집도의는 살아서 기다림을 보는 판');
T(spec.files.filter(f=>!f.runtimePath&&!f.tracked).every(f=>fs.statSync(path.join(R,'r96',f.path)).size===f.bytes),'나머지 묶음 파일은 그대로 풀림 '+spec.files.length);
console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);
