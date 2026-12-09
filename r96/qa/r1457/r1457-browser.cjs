// R1457 브라우저 검사(헤드리스) — 빌드된 게임을 띄워 사몽 원문(전역)에 편집본 2판 문장이 있고,
// 어미를 고치기 전 옛 사몽 문장이 어느 전역 데이터·지역 기록·portable-data 에도 남지 않았는지, 새 문장마다 녹음이 이어지는지 본다.
// 사용: (site 폴더를 정적 서버로 띄운 뒤) node r96/qa/r1457/r1457-browser.cjs http://127.0.0.1:4396/
'use strict';
const {chromium}=require('playwright');const URL_=(process.argv[2]||'http://127.0.0.1:4396/')+'?cdn=off';
const OLD=["분명 누군가를 만나러 가는 길이었다는 생각에 허공으로 손을 뻗었다가, 그 자리에 아무도 없는 것을 보고서야 머쓱하게 손을 거둔다.", "예전에는 어쩌다 한 번씩 겪는 열병 같았으나, 이제는 자리에 눕자마자 오늘 밤에 마주할 지옥부터 걱정하게 된다.", "더 이상 생각하지 않으려고 어둠 속에서 눈을 부릅뜬 채 버티다가도, 끝내 무거운 눈꺼풀을 다시 감고 만다.", "나는 한기를 느끼며 이불을 목까지 고쳐 덮는다.", "겁에 질린 그들에게는 내 다그침마저 복종해야 하는 새로운 명령으로 들릴지 몰랐기 때문이다.", "서로 다른 출구처럼 보이던 갈림길들이, 실은 전부 똑같은 감옥에 닿아 있었던 모양이다.", "아직은 무 자르듯 가려낼 만큼 충분히 들여다보지 못했던 탓이다.", "내 몸이 불편하다는 하소연을 꺼내기도 전에, 남들의 평온한 자리를 흔들었다고 먼저 고개 숙여 사과해야 하는 곳이었던 모양이다.", "교주는 그 간절한 마음을 귀신같이 알아내고, 사랑받으려면 어떻게 웃어야 하는지 그 표정의 규격부터 정해 주었던 모양이다.", "여자가 떨리는 손을 뻗었다.", "어두운 주전자 바닥에 엉켜 모인 중심 매듭을 칼끝으로 더듬어 찾은 뒤, 단숨에 위로 당겨 베었다.", "나는 밖으로 나가는 계단에 올렸던 발을 다시 슬며시 내렸다."],NEW=["분명 누군가를 만나러 가는 길이었다는 생각에 허공으로 손을 뻗었다가, 그 자리에 아무도 없는 것을 보고서야 머쓱하게 손을 거두고는 하였다.", "예전에는 어쩌다 한 번씩 겪는 열병 같았으나, 이제는 자리에 눕자마자 오늘 밤에 마주할 지옥부터 걱정하게 되었다.", "더 이상 생각하지 않으려고 어둠 속에서 눈을 부릅뜬 채 버티다가도, 끝내 무거운 눈꺼풀을 다시 감고 말았다.", "나는 한기를 느끼며 이불을 목까지 고쳐 덮었다.", "겁에 질린 그들에게는 내 다그침마저 복종해야 하는 새로운 명령으로 들릴지도 몰랐기 때문이었다.", "서로 다른 출구처럼 보이던 갈림길들이, 실은 전부 똑같은 감옥에 닿아 있었던 모양이었다.", "아직은 무 자르듯 가려낼 만큼 충분히 들여다보지 못했던 탓이었다.", "내 몸이 불편하다는 하소연을 꺼내기도 전에, 남들의 평온한 자리를 흔들었다고 먼저 고개 숙여 사과해야 하는 곳이었던 모양이었다.", "교주는 그 간절한 마음을 귀신같이 알아내고, 사랑받으려면 어떻게 웃어야 하는지 그 표정의 규격부터 정해 주었던 모양이었다.", "여자가 떨리는 손을 뻗고 있었다.", "어두운 주전자 바닥에 엉켜 모인 중심 매듭을 칼끝으로 더듬어 찾은 뒤, 단숨에 위로 당겨 베어 버렸다.", "나는 밖으로 나가는 계단에 올렸던 발을 다시 슬며시 내려 보았다."];
let n=0,failed=0;const ok=(name,c,d='')=>{n++;if(!c)failed++;console.log((c?'PASS ':'FAIL ')+name+(c||d===''?'':' :: '+JSON.stringify(d).slice(0,300)));};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto(URL_,{waitUntil:'domcontentloaded',timeout:120000});
 await p.waitForFunction(()=>typeof regions!=='undefined'&&regions.length>10&&window.__STORYWORLD_SAMONG_TEXT_R103__,null,{timeout:180000});await p.waitForTimeout(3000);
 const r=await p.evaluate(([OLD,NEW])=>{const norm=s=>String(s).replace(/\s+/g,' ');const S=window.__STORYWORLD_SAMONG_TEXT_R103__;const sam=norm(Object.values(S.sections).flatMap(s=>s.blocks.flatMap(b=>b.paras)).join(' '));
  const hits=new Set();const seen=new WeakSet();const walk=(x,path,d)=>{if(!x||typeof x!=='object'||seen.has(x)||d>9)return;seen.add(x);let ks;try{ks=Object.keys(x)}catch(_){return}for(const k of ks){let v;try{v=x[k]}catch(_){continue}if(typeof v==='string'){if(v.length>=10){const t=norm(v);for(const o of OLD)if(t.includes(o))hits.add(path+': '+o.slice(0,20));}}else if(v&&typeof v==='object'&&!(v instanceof Node))walk(v,path+'.'+k,d+1);}};
  for(const k of Object.keys(window)){if(['window','self','top','parent','frames','globalThis'].includes(k))continue;let v;try{v=window[k]}catch(_){continue}if(v&&typeof v==='object'&&!(v instanceof Node))walk(v,k,0);}
  try{walk(regions,'regions',0);}catch(_){}
  const pd=norm(document.getElementById('portable-data')?.textContent||'');for(const o of OLD)if(pd.includes(o))hits.add('portable-data: '+o.slice(0,20));
  const V=window.__STORYWORLD_VOICE_R381__;return{newIn:NEW.filter(s=>sam.includes(s)).length,hits:[...hits],voiced:NEW.filter(s=>V&&V.has(s)).length};},[OLD,NEW]);
 ok('samong text carries every edited sentence ('+NEW.length+')',r.newIn===NEW.length,r.newIn);
 ok('earlier samong wording is nowhere in runtime data',!r.hits.length,r.hits.slice(0,6));
 ok('every edited sentence finds a recording (earlier take reused)',r.voiced===NEW.length,r.voiced);
 ok('no page errors while booting',!errs.length,errs);
 await b.close();console.log(JSON.stringify({total:n,failed}));process.exit(failed?1:0);})().catch(e=>{console.error(e);process.exit(2);});
