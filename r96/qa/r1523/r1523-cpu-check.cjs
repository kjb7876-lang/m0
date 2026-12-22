'use strict';
// R1523 CPU 검사: 조형물 밑동 묻기(R115) 판정 — 잘리는 줄이 가는 기둥만 묻고, 넓은 밑동은 끝까지 그린다. 실제 화면은 r1523-browser.mjs.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');const src=fs.readFileSync(path.join(R,'client-source','play-r113.js'),'utf8');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m);};
const m=src.match(/const CUT_WIDE=[^\n]*\nfunction sinkFor\([^\n]*\n/);ok(!!m,'묻기 판정 함수가 있음');
const F=m?vm.runInNewContext('(()=>{'+m[0]+'return sinkFor;})()',{Math}):()=>NaN;
const rows=(top,bot,k=100,cut=20)=>Array.from({length:k},(_,i)=>i>=k-cut?bot:top);
ok(F({f:1,rows:rows(.6,.06)},.05)===.05,'가는 기둥은 그대로 묻음');ok(F({f:1,rows:rows(.6,.5)},.05)===0,'넓은 밑동(뿌리·받침)은 묻지 않음');
ok(F({f:1,rows:rows(.6,.12)},.05)===.05&&F({f:1,rows:rows(.6,.13)},.05)===0,'경계 12%');
ok(F({f:1,rows:rows(.6,.06,100,5)},.05)===0,'끝은 가늘어도 잘리는 줄 둘레가 넓으면 묻지 않음');
ok(F({f:1,rows:rows(1,1)},.05)===.05&&F({f:1,rows:rows(1,.9)},.05)===0,'폭을 꽉 채운 상자만 예외로 묻음(90%는 묻지 않음)');
ok(F({f:.5,rows:rows(.06,.6)},.05)===.05,'아래 빈 칸(f<1)은 실제 밑동 줄로 잰다');
ok(F({f:1,rows:rows(.6,.06)},0)===0&&F(null,.05)===0&&F({f:1},.05)===0&&F({f:1,rows:rows(.6,.06)},NaN)===0,'묻기 없음·발자국 없음·NaN 은 0');
ok(/k115=sinkFor\(fp,k115\);/.test(src)&&/sinkPlan\}\)/.test(src),'그리기 길과 공개 함수가 같은 판정을 씀');
ok(src===fs.readFileSync(path.join(R,'runtime-text','play-r113.js'),'utf8'),'runtime-text 사본 일치');
console.log(`${n-bad}/${n} R1523 checks passed`);process.exitCode=bad?1:0;
