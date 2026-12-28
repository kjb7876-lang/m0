// R3375 무한의 탑 완전 3D: 한 장면보다 짧게 누른 키보드·마우스 공격과 공명이 한 번은 전투 계산에 닿는가 (순수 함수 + 실제 처리기 연결)
//  실제 게임에서의 확인은 r3375-browser.mjs. GPU·실기기·사람 플레이는 보지 않는다.
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.resolve(__dirname,'../../..'),F='tower-full3d-r1487.js',src=fs.readFileSync(`${R}/r96/client-source/${F}`,'utf8');
let bad=0,n=0;const ok=(c,m,x)=>{n++;let v=false;try{v=typeof c==='function'?c():c;}catch(e){x=String(e);}console.log((v?'ok   ':'FAIL ')+m+(v||x===undefined?'':' '+JSON.stringify(x)));if(!v)bad++;};
const el=()=>({style:{},getContext:()=>null,appendChild(){},setAttribute(){},addEventListener(){},querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});
const win={},ctx={window:win,navigator:{webdriver:false,maxTouchPoints:0},location:{search:''},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},console,performance:{now:()=>0},requestAnimationFrame:()=>0,cancelAnimationFrame(){},setInterval:()=>0,clearInterval(){},setTimeout:()=>0,clearTimeout(){},getComputedStyle:()=>({display:'none'}),addEventListener(){},removeEventListener(){},
 document:{getElementById:()=>null,querySelector:()=>null,createElement:el,addEventListener(){},removeEventListener(){},baseURI:'http://x/',head:null,body:null,documentElement:null,hidden:false,pointerLockElement:null}};
Object.assign(win,ctx,{window:win});vm.runInNewContext(src,ctx);const P=win.__STORYWORLD_TOWER_FULL3D_R1487__.pure;
const I=()=>({keys:new Set(),cam:new Set(),atk:false,katk:false,guard:false,mguard:false});
// 한 장면 = 전투 계산(t 가 늘고 atk 를 읽음) 뒤 padTick. 실제 순서(step → 화면 갱신)와 같다
const frame=(s,t,k)=>{const seen=s[k];P.padTick(s,t);return seen;};
for(const [k,name] of [['atk','공격'],['guard','공명']]){
 ok(()=>{const s=I();P.tapDown(s,k,1);P.tapUp(s,k,1);const a=frame(s,1.043,k),b=frame(s,1.086,k);return a===true&&b===false&&s[k]===false;},`${name}: 장면 사이에 눌렀다 떼면 다음 한 장면에만 눌린 것으로 본다`);
 ok(()=>{const s=I();P.tapDown(s,k,1);const a=frame(s,1.016,k);P.tapUp(s,k,1.016);return a===true&&s[k]===false;},`${name}: 이미 한 장면 읽힌 누름은 떼는 즉시 멈춘다(회귀: 떼고 나서 한 번 더 치지 않음)`);
 ok(()=>{const s=I();P.tapDown(s,k,1);P.tapUp(s,k,1);P.tapDown(s,k,1);frame(s,1.04,k);return s[k]===true;},`${name}: 떼자마자 다시 누르면 이어진다(경계)`);
 ok(()=>{const s=I();P.tapUp(s,k,5);return s[k]===false&&frame(s,5.04,k)===false;},`${name}: 누르지 않은 것을 떼도 아무 일 없다(경계)`);
 ok(()=>{const s=I();P.tapDown(s,k,1);P.tapUp(s,k,1);s.padOff=null;s[k]=false;/* 창 벗어남·일시정지 = dropHeld */P.tapUp(s,k,1);return frame(s,1.04,k)===false&&!s[k];},`${name}: 비운 뒤에는 남은 톡이 되살아나지 않는다(경계)`);}
ok(()=>{const s=I();s.katk=true;P.tapDown(s,'atk',1);frame(s,1.04,'atk');P.tapDown(s,'atk',1.04);P.tapUp(s,'atk',1.04,true);frame(s,1.08,'atk');return s.atk===true;},'A 를 누른 채 클릭을 톡 해도 이어진다');
ok(()=>{const s=I();P.padDown(s,'atk',1);P.padUp(s,1,1);P.padTick(s,1.01);const a=s.atk;P.padTick(s,1.07);return a===true&&s.atk===false;},'터치 단추의 0.06초 규칙은 그대로(회귀)');
const body=(a,b)=>src.slice(src.indexOf('function '+a),src.indexOf('function '+b)),K=body('onKey','onQuarterKey'),M=body('onPointer','touchDown');
ok((K.match(/tapDown\(/g)||[]).length>=2&&(K.match(/tapUp\(/g)||[]).length>=2,'키보드 A·D 가 톡 규칙을 쓴다');ok((M.match(/tapDown\(/g)||[]).length>=2&&(M.match(/tapUp\(/g)||[]).length>=2,'왼쪽·오른쪽 클릭이 톡 규칙을 쓴다');
ok(fs.readFileSync(`${R}/r96/runtime-text/${F}`,'utf8')===src,'원본 = 사본');
console.log(JSON.stringify({checks:n,failed:bad}));process.exit(bad?1:0);
