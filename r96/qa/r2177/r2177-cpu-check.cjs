// R2177: verify-cpu 를 잡 여럿으로 나눈 뒤에도 모든 잡이 똑같이 준비하고, 배포가 모두 기다리는지 본다.
// 12-27 사용자 카드 "셋으로 나누기": 두 잡이 2시간 한도에 걸려 verify-cpu·verify-cpu-2·verify-cpu-3 셋으로, 걸린 시간 기준으로 나눔(검사 줄은 그대로).
'use strict';
const fs=require('fs'),path=require('path');
const yml=fs.readFileSync(path.resolve(__dirname,'../../../.github/workflows/pages.yml'),'utf8');
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log((v?'PASS ':'FAIL ')+n+(v?'':' '+x));};
const job=name=>{const m=yml.match(new RegExp('^  '+name+':\\n((?:(?:    .*)?\\n)+)','m'));return m?m[1]:'';};
const NAMES=['verify-cpu','verify-cpu-2','verify-cpu-3'],J=NAMES.map(job);
const needs=(job('deploy').match(/needs: \[([^\]]*)\]/)||[,''])[1].split(',').map(s=>s.trim());
ok('배포는 세 엔진 검사 잡을 모두 기다린다',NAMES.every(x=>needs.includes(x)),JSON.stringify(needs));
const steps=j=>j.split(/^      - /m).slice(1),setup=j=>steps(j).slice(0,5).join('\0');
ok('세 잡의 준비 다섯 단계가 같다',J.every(j=>/checkout[^]*setup-node[^]*setup-python[^]*build-r96\.py[^]*prepare-r96-ci\.py[^]*prepare-handoff-baselines\.py[^]*playwright@/.test(setup(j)))&&J.every(j=>setup(j)===setup(J[0])));
const total=J.reduce((a,j)=>a+steps(j).length,0);
ok('세 잡을 합친 단계가 나누기 전 두 잡 948단계에 새 잡의 준비·확인 여섯을 더한 954보다 적지 않다',total>=954,String(total));
J.forEach((j,i)=>{const n=NAMES[i];
 ok(n+' 한도 120분',/^    timeout-minutes: 120$/m.test(j));
 ok(n+' 엔진 검사가 준비 단계 말고도 있고, GitHub 한도 1000단계보다 넉넉히 적다',steps(j).length>10&&steps(j).length<900,String(steps(j).length));
 ok(n+' 끝에 배포 바이트를 다시 확인',/R96_RELEASE_BYTES_ONLY: '1'\n        run: python scripts\/verify-r96-release\.py/.test(j));
 ok(n+' 실패를 숨기지 않는다',j!==''&&!/continue-on-error|\n    if:/.test(j));});
const names=[...yml.matchAll(/^          name: (r96-\S.*)$/gm)].map(m=>m[1]);
ok('올리는 증거 이름이 겹치지 않는다',new Set(names).size===names.length,JSON.stringify(names));
console.log(bad?`R2177 ${bad} FAILED`:'R2177 ok');process.exit(bad?1:0);
