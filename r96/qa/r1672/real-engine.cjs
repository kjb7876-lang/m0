// 빌드된 진짜 게임(site)을 Node 안에서 켜서 직접 돌리는 도우미. R1672·R1674 의 실제 엔진 검사가 함께 쓴다. 그림·GPU·손맛 검증은 아니다.
const fs=require('fs'),path=require('path'),{createHarness}=require('../harness.cjs');
const hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
async function openGame({seed=11,timeoutMs=900000,cheat=true,journey=true,steady=false}={}){
 const h=createHarness({timeoutMs,...(steady?{seed}:{})}),run=s=>h.run(s);
 // 하네스의 가짜 그림은 모두 1024×1024 라, 그보다 큰 원화 시트를 쓰는 적은 자세 칸이 그림 밖으로 나가 '공격 그림 없음'으로 막힌다 → 진짜 파일 머리에서 크기를 읽어 준다
 const sizeOf=file=>{let fd;try{fd=fs.openSync(file,'r');const b=Buffer.alloc(64);fs.readSync(fd,b,0,64,0);const k=b.toString('latin1',12,16);if(b.toString('latin1',1,4)==='PNG')return[b.readUInt32BE(16),b.readUInt32BE(20)];if(k==='VP8X')return[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(k==='VP8 ')return[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];if(k==='VP8L'){const v=b.readUInt32LE(21);return[1+(v&16383),1+((v>>>14)&16383)];}}catch(_){}finally{if(fd!==undefined)fs.closeSync(fd);}return null;};
 {const I=h.context.Image,seen=new Map();h.context.Image=class extends I{get src(){return super.src;}set src(s){const f=decodeURIComponent(String(s).replace(/^https?:\/\/[^/]+\//,'').replace(/^\.\//,'').split(/[?#]/)[0]);if(!seen.has(f))seen.set(f,/^(data|blob):/.test(f)?null:sizeOf(path.join(h.site,f)));const d=seen.get(f);if(d){this.naturalWidth=this.width=d[0];this.naturalHeight=this.height=d[1];}super.src=s;}};}
 const boot=await h.boot();if(!boot.booted)throw Error('boot '+JSON.stringify(boot.errors));
 // 브라우저처럼 모두 실린 뒤 load 를 알린다(하네스는 알리지 않는다). 늦게 감싸는 파일 50여 개가 이때 선다
 // steady 면 그보다 먼저 DOMContentLoaded 도 알린다(R4290: 이것이 없어 보스 구역에 떨어진 영웅을 입구로 옮기는 R171 같은 스무 곳 남짓이 안 켜져 있었다). 게임을 켜는 boot() 는 위에서 이미 불렀으니 빼고
 if(steady){h.context.document.readyState='interactive';for(const o of [h.context.document,h.context])for(const f of [...(o._events?.DOMContentLoaded||[])])if(!/^\(\)=>boot\(\)$/.test(String(f)))try{f.call(o,{type:'DOMContentLoaded',target:h.context.document});}catch(e){run(`logError(Error(${JSON.stringify('DOMContentLoaded: '+(e?.message||e))}))`);}}
 h.context.document.readyState='complete';for(const f of [...(h.context._events?.load||[])])f({type:'load'});
 // 예약 함수는 게임 시간만큼 직접 돌린다(하네스는 모아 두기만 한다)
 let clock=0;const pump=dt=>{clock+=dt*1000;for(const [id,t] of [...h.timerTasks]){t.due??=clock+(+t.ms||0);if(clock>=t.due){h.timerTasks.delete(id);try{t.f();}catch(_){}}}};
 const skip=()=>run('for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);');
 if(journey){await run("newGame('hwando')");skip();}if(cheat)await run("__STORYWORLD_CHEAT777__.activate('777')");skip();/* cheat:false = 777 없이 레벨 1 새 여정 그대로, journey:false = 처음 화면에서 멈춤(무한생존을 바로 시작할 때) — R2130 성장 검사 */
 run(`(()=>{let s=${seed>>>0};Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};})()`);
 const go=async z=>{h.context.__z=z;await run("__STORYWORLD_CHEAT777__.go(__z,'STORY')");if(run('__STORYWORLD_PROGRESSION_R71__.difficultyState().open')){run("__STORYWORLD_PROGRESSION_R71__.selectDifficulty('normal')");await run('__STORYWORLD_PROGRESSION_R71__.confirmDifficulty()');}skip();return run('zone');};
 // 그림은 약속(Promise)으로 준비되므로 틈틈이 쉬어 준다(안 쉬면 자세 그림이 끝내 준비되지 않아 적이 못 때리는 것처럼 보인다)
 const rest=()=>new Promise(r=>setImmediate(r)),step=async(sec,each)=>{const n=Math.max(1,Math.round(sec*30));for(let i=0;i<n;i++){run('player.hp=typeof maxHP==="function"?maxHP():player.hp;tick(1/30)');pump(1/30);skip();if(i%5===4)await rest();if(each&&each(i)===false)return i;}await rest();return n;};
 const hero=()=>run('({x:player.x,y:player.y})'),
  // 영웅을 옮긴다. 군무(R706)가 막 끝나며 제자리로 되돌려 놓으면 다시 옮긴다
  warp=async(x,y)=>{for(let k=0;k<8;k++){run(`player.x=${x};player.y=${y};player.nav=[]`);await step(1/30);if(hyp(hero(),{x,y})<2)return true;}return false;};
 const free=(x,y,r=.3)=>!run(`blocked(${x},${y},${r},room)`),reach=e=>run(`(()=>{const a=room.exploration.entry,b={x:${e.x},y:${e.y}};if(clearLine(a,b,room))return true;const p=findPath({x:a.x,y:a.y},b,room,.3);return !!(p&&p.length);})()`);
 // 늦게 서는 감싸기(R1547 등)까지 한 번 세워 둔다
 const settle=async()=>{await go('dist02');for(let i=0;i<120;i++)pump(.25);await step(.5);};
 return {h,run,pump,skip,go,step,rest,hero,warp,free,reach,settle};}
module.exports={openGame,hyp};
