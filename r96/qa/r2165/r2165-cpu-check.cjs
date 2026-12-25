// R2165 — 사몽 마지막 '윤서하의 진료기록' 창을 Escape·뒤로 가기로 닫아도 에필로그 장면이 이어지는지 진짜 엔진으로 본다.
'use strict';const fs=require('node:fs'),path=require('node:path');const R=path.join(__dirname,'..','..');
let fails=0;const ok=(n,v,d)=>{if(!v)fails++;console.log((v?'PASS ':'FAIL ')+n+(v||d===undefined?'':' '+JSON.stringify(d)));};
const SKIP="for(let i=0;i<300&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);";
(async()=>{
 ok('실행본이 원본과 같다',fs.readFileSync(path.join(R,'client-source','samong-r103.js'),'utf8')===fs.readFileSync(path.join(R,'runtime-text','samong-r103.js'),'utf8'));
 const {createHarness}=require('../harness.cjs');const h=createHarness({timeoutMs:60000});await h.boot();await h.run("newGame('hwando')");h.run(SKIP);
 const open=()=>h.run("window.__after=0;__STORYWORLD_SAMONG_R103__.record(()=>{window.__after++;});"),st=()=>JSON.parse(h.run("JSON.stringify({modal:!!modal,scene:storyScene?storyScene.key||'':null,after:__after})"));
 const EPI=/ending:epilogue/,finish=()=>h.run('for(let i=0;i<300&&storyScene;i++)advanceScene();');
 open();let s=st();ok('기록 창이 열린다',s.modal&&!s.scene,s);
 h.run("document.getElementById('r103End').onclick()");s=st();ok("'다음' 단추를 누르면 에필로그 장면이 나온다",EPI.test(s.scene||'')&&s.after===0,s);finish();s=st();ok('에필로그가 끝나면 한 번만 다음으로 넘어간다',!s.scene&&s.after===1,s);h.run(SKIP);
 for(const [n,c]of[['Escape(closePanel)','closePanel()'],['뒤로 가기(closePanel(true))','closePanel(true)']]){open();h.run(c);s=st();ok(n+'로 닫아도 에필로그 장면이 나온다',EPI.test(s.scene||''),s);finish();s=st();ok(n+': 끝나면 한 번만 넘어간다',!s.scene&&s.after===1,s);h.run(SKIP);}
 h.run('showMenu()');h.run('closePanel()');s=st();ok('그 뒤의 메뉴 닫기는 그대로(에필로그가 다시 안 나온다)',!s.modal&&!s.scene&&s.after===1,s);
 open();h.run('showMenu()');h.run('closePanel()');s=st();ok('기록 창이 다른 창으로 바뀐 뒤 닫아도 에필로그를 잃지 않는다',EPI.test(s.scene||''),s);finish();h.run(SKIP);
 console.log('R2165 CPU: '+(fails?fails+' FAIL':'모두 통과'));process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
