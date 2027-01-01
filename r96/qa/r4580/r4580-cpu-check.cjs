// R4580 — 브라우저 없이 보는 약속들. node r96/qa/r4580/r4580-cpu-check.cjs
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..'),rd=f=>fs.readFileSync(path.join(root,f),'utf8');let bad=0,n=0;const ok=(k,v)=>{n++;if(!v)bad++;console.log((v?'PASS ':'FAIL ')+k);};
const s=rd('client-source/thread-window-r4580.js'),b=rd('client-source/play-r115.js'),h=rd('runtime-text/index.html');
ok('강화 모음이 없는 창의 .cards 는 감추지 않는다(도안이 사라지던 버그)',b.includes('#panel.r115bookOnly #r115Book~.cards{display:none}')&&!b.includes('#panel.r115bookOnly .cards{display:none}'));
ok('화면에 한 번만 실리고 한지 창 겹보다 뒤',h.split('thread-window-r4580.js').length===2&&h.indexOf('thread-window-r4580.js')>h.indexOf('ui-one-shape-r3570.js'));
ok('실행본과 원본이 같다',s===rd('runtime-text/thread-window-r4580.js')&&b===rd('runtime-text/play-r115.js'));
ok('도는 움직임·body:has 없음',!/@keyframes|body:has|infinite/.test(s));
ok('명령을 새로 만들지 않는다(엔진 단추만 옮긴다)',!/\.command\(|points\s*[-+]?=|saveGame|serializeSave/.test(s));
// 창에 적는 한도가 엔진의 한도와 같다
const cap=h.match(/caps=\{cooldown:(\d+),size:(\d+),speed:(\d+),slots:(\d+),equip:(\d+)\};if\(!s\.learned/),my=s.match(/CAP=\{cooldown:(\d+),size:(\d+),speed:(\d+),slots:(\d+),equip:(\d+)\}/);ok('강화 한도가 엔진과 같다',!!cap&&!!my&&cap.slice(1).join()===my.slice(1).join());
// 브라우저 기능이 없는 곳에서도 게임을 멈추지 않는다
const vm=require('vm');let threw=null;try{const w={localStorage:{getItem:()=>'off',setItem(){},removeItem(){}}},c={window:w,localStorage:w.localStorage,setTimeout:()=>0,performance:{now:()=>0},MutationObserver:class{observe(){}},document:{readyState:'complete',getElementById:()=>null,addEventListener(){}}};vm.runInNewContext(s,c);ok('저장된 끄기 값을 따른다',w.__STORYWORLD_THREAD_WINDOW_R4580__.inspect().on===false);}catch(e){threw=e;}ok('뼈대가 없는 화면에서도 멈추지 않는다',!threw);
console.log(`R4580 cpu: ${n-bad}/${n} ${bad?'FAIL':'PASS'}`);process.exit(bad?1:0);
