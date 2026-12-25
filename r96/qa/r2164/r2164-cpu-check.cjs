// R2164 — 지역에 들어갈 때 그림을 못 받아도(잠깐 끊긴 인터넷) ① 까닭과 '다시 읽기' 단추가 나오고 ② 연결이 돌아오면 새로 고침 없이 들어가지는지 진짜 엔진으로 본다.
'use strict';const fs=require('node:fs'),path=require('node:path');const R=path.join(__dirname,'..','..');
let fails=0;const ok=(n,v,d)=>{if(!v)fails++;console.log((v?'PASS ':'FAIL ')+n+(v||d===undefined?'':' '+JSON.stringify(d)));};
const SKIP="for(let i=0;i<300&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);";
(async()=>{
 for(const f of['region-retry-r2164.js']){const a=path.join(R,'client-source',f),b=path.join(R,'runtime-text',f);ok(f+': 실행본이 원본과 같다',fs.existsSync(a)&&fs.existsSync(b)&&fs.readFileSync(a,'utf8')===fs.readFileSync(b,'utf8'));}
 const {createHarness}=require('../harness.cjs');const h=createHarness({timeoutMs:60000});await h.boot();await h.run("newGame('hwando')");h.run(SKIP);
 // 그림 받기를 끊었다 잇는 스위치. 엔진의 200ms 다시 받기 타이머는 손으로 돌린다.
 h.run("window.__off=false;window.__only=null;window.__asked=0;{const B=Image;Image=class extends B{set src(v){window.__asked++;if(window.__off&&(!window.__only||String(v).includes(window.__only))){queueMicrotask(()=>this.onerror?.({type:'error'}));}else super.src=v;}get src(){return super.src;}};}");
 const pump=async pr=>{let done=false,out;pr.then(v=>{done=true;out=v;},e=>{done=true;out='던짐 '+String(e?.message||e).slice(0,80);});
  for(let i=0;i<4000&&!done;i++){for(const[id,t]of[...h.timerTasks])if(t.ms===200){h.timerTasks.delete(id);try{t.f();}catch(_){}}await new Promise(r=>setImmediate(r));}return done?out:'늦음';};
 const enter=z=>pump(Promise.resolve(h.run(`enterRegion('${z}',null,{layer:'STORY',restore:true,difficultyR63:'normal'})`)));
 const st=()=>JSON.parse(h.run("JSON.stringify({z:room.id,modal:!!modal,loading:!!loading,retry:/id=\"retryRegion\"/.test(document.getElementById('panel').innerHTML),off:__off})"));
 // ① 모든 그림이 끊김
 h.run("__off=true;for(const k of[...imageCache.keys()])imageCache.delete(k);");let r=await enter('dist00'),s=st();
 ok('끊긴 채 들어가면 제자리에 남고 오류를 밖으로 던지지 않는다',r===false&&s.z==='hub'&&!s.loading,[r,s]);ok('까닭과 다시 읽기 단추가 나온다',s.modal&&s.retry,s);ok('인터넷으로 연 게임에는 연결을 확인하라고 알린다(ZIP 안내 아님)',/인터넷 연결/.test(h.run("document.getElementById('panel').innerHTML"))&&!/ZIP/.test(h.run("document.getElementById('panel').innerHTML")));
 {const H=h.run("document.getElementById('panel').innerHTML");ok('다시 읽기 단추가 진단 글보다 위에 있다',H.indexOf('retryRegion')>0&&H.indexOf('retryRegion')<H.indexOf('readout'));}
 // ② 연결이 돌아옴: 단추를 눌러 들어간다
 h.run('__off=false;');h.run("document.getElementById('retryRegion')?.onclick?.()");await pump(new Promise(async z=>{for(let i=0;i<900&&h.run('loading||room.id')!=='dist00';i++)await new Promise(q=>setImmediate(q));z(1);}));h.run(SKIP);s=st();
 ok('연결이 돌아온 뒤 단추를 누르면 새로 고침 없이 들어간다',s.z==='dist00'&&!s.modal,s);
 // ③ 단추를 안 누르고 문으로 다시 들어가도 된다(앞에서 못 받은 그림을 잊는다)
 await enter('hub');h.run(SKIP);h.run("__off=true;for(const k of[...imageCache.keys()])imageCache.delete(k);");await enter('dist00');h.run('__off=false;closePanel(true);');r=await enter('dist00');h.run(SKIP);s=st();ok('문으로 다시 들어가도 된다',r===true&&s.z==='dist00',[r,s]);
 // ④ 저장 불러오기는 부른 쪽이 까닭을 보여 주므로 그대로 던진다
 h.run("window.__sv=JSON.stringify(serializeSave());__off=true;for(const k of[...imageCache.keys()])imageCache.delete(k);");r=await pump(Promise.resolve(h.run('restoreSave(JSON.parse(__sv))')));h.run('__off=false;');
 r=await pump(Promise.resolve(h.run('restoreSave(JSON.parse(__sv))')));h.run(SKIP);s=st();ok('연결이 돌아오면 저장도 새로 고침 없이 불러와진다',s.z==='dist00'&&!s.loading&&String(r).indexOf('던짐')<0,[r,s]);
 // ⑤ 한 장만 없으면 그 그림을 알려 준다
 await enter('hub');h.run(SKIP);h.run("__off=true;__only='world-r80/';for(const k of[...imageCache.keys()])if(k.includes('world-r80/'))imageCache.delete(k);");r=await enter('dist00');s=st();ok('한 장만 없으면 어느 그림인지 안내에 나온다',r===false&&s.retry&&h.run("document.getElementById('panel').innerHTML").includes('world-r80/'),[r,s]);h.run('__off=false;__only=null;closePanel(true);');
 // ⑥ 싸우는 도중 못 받은 그림(몹 시트 등)은 잠시 뒤 다시 받아 본다, 없는 파일을 쉬지 않고 부르지는 않는다
 const P='assets/r74/props.png';h.run(`__off=true;imageCache.delete('${P}');`);await pump(Promise.resolve(h.run(`ensureImages(['${P}']).catch(()=>false)`)));
 let n0=h.run('__asked');for(let i=0;i<20;i++)await pump(Promise.resolve(h.run(`ensureImages(['${P}']).catch(()=>false)`)));ok('못 받은 직후에는 거듭 부르지 않는다',h.run('__asked')-n0===0,h.run('__asked')-n0);
 h.run(`__off=false;{const a=imageCache.get('${P}');if(a&&Number.isFinite(a.retryAtR2164))a.retryAtR2164=Date.now()-1;}`);r=await pump(Promise.resolve(h.run(`ensureImages(['${P}']).then(()=>true,()=>false)`)));ok('시간이 지나면 다시 받는다',r===true&&h.run(`!!imageCache.get('${P}')?.ready`),r);
 ok('다시 받기 간격은 4초에서 시작해 60초를 넘지 않는다',h.run("typeof imageRetryGapR2164==='function'&&imageRetryGapR2164(1)===4000&&imageRetryGapR2164(2)===8000&&imageRetryGapR2164(50)===60000")===true);
 console.log('R2164 CPU: '+(fails?fails+' FAIL':'모두 통과'));process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
