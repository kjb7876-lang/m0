'use strict';// R2170: 구슬 오른쪽 자리는 자아 회복도(R2100) 하나만 쓴다. 받는 피해(R1440)는 이름 위 한 줄. 실제 겹침은 r2170-browser.mjs 가 잰다.
const fs=require('fs'),path=require('path'),C=path.join(__dirname,'../../client-source');let bad=0;const ok=(n,p,d)=>{if(!p)bad++;console.log(p?'PASS':'FAIL',n,p?'':d);};
const hud=fs.readFileSync(path.join(C,'first-hud-r2069.js'),'utf8'),chip=fs.readFileSync(path.join(C,'self-recovery-r2100.js'),'utf8');
const rules=[...hud.matchAll(/\[PC\+'#hpBandR1440',`([^`]*)`\]/g)].map(m=>m[1]),r=rules[0]||'';
ok('PC 규칙이 하나뿐',rules.length===1,rules.length);
ok('자아 회복도는 구슬 줄 오른쪽 끝에 있다',/#r2100Chip\{margin-left:auto/.test(chip)&&chip.includes("'#heroStats .r93-orbs'"));
ok('받는 피해는 상태 상자 위쪽(구슬 줄과 다른 줄)',/(^|;)bottom:100%/.test(r)&&!/(^|;)top:/.test(r),r);
ok('한 줄로 이름과 왼쪽을 맞춘다',/(^|;)left:0/.test(r)&&/white-space:nowrap/.test(r),r);
process.exit(bad?1:0);
