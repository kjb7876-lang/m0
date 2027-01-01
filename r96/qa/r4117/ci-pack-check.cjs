/* R4117: CI 는 r96/ci-packs 의 묶음을 풀어 r96/qa 를 채운다. 사용자가 고치라고 한 검사(maze-integration, 병원 두 보스를 한 명씩, 2027-01-01)가 묶음의 옛 판으로 되돌아가지 않는지. prepare-r96-ci.py 뒤에 돌린다. */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),R=path.resolve(__dirname,'../../..');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
const spec=JSON.parse(fs.readFileSync(path.join(R,'r96/ci-inputs.json'))),own=spec.files.filter(f=>f.tracked),git=p=>execFileSync('git',['show','HEAD:r96/'+p],{cwd:R,maxBuffer:1<<26});
T(own.length===1&&own[0].path==='qa/maze-integration.cjs','저장소 것을 쓰는 검사는 이 하나뿐 '+own.map(f=>f.path));
T(git('qa/maze-integration.cjs').equals(fs.readFileSync(path.join(R,'r96/qa/maze-integration.cjs'))),'묶음을 푼 뒤에도 저장소의 maze-integration 그대로');
T(/state==='hidden'&&e\.hp>0/.test(fs.readFileSync(path.join(R,'r96/qa/maze-integration.cjs'),'utf8')),'감독이 먼저, 집도의는 살아서 기다림을 보는 판');
T(spec.files.filter(f=>!f.runtimePath&&!f.tracked).every(f=>fs.statSync(path.join(R,'r96',f.path)).size===f.bytes),'나머지 묶음 파일은 그대로 풀림 '+spec.files.length);
console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);
