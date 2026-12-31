// R4290 한 판(Node 진짜 엔진, 화면 없음): node play.cjs <영웅> <지역> <easy|normal|hard|hell> <manual|semi|guide|monkey> <씨앗> [초]
//  같은 줄이면 똑같이 되풀이된다. OUT=파일 이면 입력 기록까지 적고, REPLAY=그 파일 이면 봇 없이 적힌 키만 다시 누른다. SW_SITE=다른 빌드 폴더. LV=레벨
'use strict';const fs=require('fs'),path=require('path'),{openGame}=require('../r1672/real-engine.cjs');const HERE=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
async function game(spec,{replay=null,plant='',lv=+process.env.LV||0,hz=30,keep=null}={}){const {hero,zone,tier,mode,seed,limit=400}=spec,w0=Date.now(),G=await openGame({seed,journey:false,cheat:false,steady:true}),{run,h,pump,rest}=G;
 // 시계까지 게임 시간으로: 실제 시각을 읽는 코드가 있어도 같은 판이 되풀이된다
 let clock=0;h.context.performance.now=()=>clock;h.context.__now=()=>1798700000000+Math.floor(clock);run('Date=class extends Date{constructor(...a){super(...(a.length?a:[__now()]));}static now(){return __now();}}');
 // 다른 줄기에서 도는 계산(암호 해시)과 진짜 난수도 막는다: 끝나는 때가 판마다 달라 한 장면씩 어긋난다
 {const C=require('crypto');let q=(seed^0x4290)>>>0;const fill=a=>{for(let i=0;i<a.length;i++){q=(Math.imul(q,1664525)+1013904223)>>>0;a[i]=q>>>8;}return a;};h.context.crypto={getRandomValues:fill,randomUUID:()=>C.createHash('md5').update(String(q=(Math.imul(q,1664525)+1013904223)>>>0)).digest('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5'),subtle:{digest:(k,d)=>{const b=C.createHash(String(k.name||k).replace('-','').toLowerCase()).update(Buffer.from(d.buffer||d,d.byteOffset||0,d.byteLength)).digest();return Promise.resolve(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));}}};}
const go=dt=>{clock+=dt*1000;pump(dt);};
 await run(`newGame('${hero}')`);G.skip();for(const [id,t] of [...h.timerTasks])if(t.f?.name==='gate')h.timerTasks.delete(id);for(let i=0;i<120;i++)go(.25);
 run(HERE('watch.js'),'watch.js');run(HERE('pilot.js'),'pilot.js');h.context.__spec={...spec,replay,lv};
 run('BOT.past(__spec)');await run('BOT.enter(__spec)');for(let i=0;i<60&&run('loading');i++){run('tick(1/30)');go(1/30);await rest();}G.skip();run('BOT.grow(__spec)');if(plant)run(plant);run('BOT.start(__spec)');
 const dt=1/hz,step=run('BOT.step');let end='time',after=0,err='';const film=keep?[]:null;
 try{for(let i=0;i<limit*hz;i++){const r=step(dt);go(dt);if(i%5===4)await rest();if(keep){const k=keep(run);if(k)film.push(k);}
  if(r[0]<=0){run('BOT.died()');if(run('BOT.state().deaths')>=3){end='dead';break;}
   // 쓰러짐 창의 '여기서 다시 일어나기'(R3958)가 하는 일을 그대로 부른다. 못 쓰는 곳이면 거기서 끝
   for(let k=0;k<30;k++){go(dt);await rest();}let up=false;run("window.__up=null;Promise.resolve(window.__STORYWORLD_DEATH_RETRY_R3958__.retry()).then(v=>{window.__up=v})");for(let k=0;k<600&&run('__up===null');k++){go(dt);await rest();}if(run('__up')!==true){end='dead';break;}
   let ok=false;for(let k=0;k<600;k++){go(dt);await rest();if(run('player.hp>0&&!loading&&!modal')){ok=true;break;}run("if(modal&&player.hp>0)closePanel(true)");}if(!ok){run("BOT.state().W.hit('error',BOT.state().t,'','쓰러진 뒤 다시 일어나지 못함')");end='dead';break;}
   run("BOT.state().W.last=null");continue;}
  if(r[2]||r[1]!==zone){end='clear';if(++after>hz*3)break;}}}catch(e){err=String(e.stack||e).slice(0,600);end='broken';run('BOT.state()').W.found.push({k:'error',t:run('BOT.state().t'),frame:0,who:'',msg:err});}
 const R=JSON.parse(JSON.stringify(run('BOT.report()')));return {...spec,replay:undefined,end,...R,wall:+((Date.now()-w0)/1000).toFixed(0),...(film?{film}:{})};}
module.exports={game};
if(require.main===module){const [,,hero='hwando',zone='dist03',tier='hard',mode='manual',seed='11',limit='400']=process.argv;let S={hero,zone,tier,mode,seed:+seed,limit:+limit},o={};if(process.env.REPLAY){const f=JSON.parse(fs.readFileSync(process.env.REPLAY));S={hero:f.hero,zone:f.zone,tier:f.tier,mode:f.mode,seed:f.seed,limit:f.limit};o.replay=f.inputs;}
 game(S,o).then(r=>{if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(r));const {inputs,...q}=r;console.log(JSON.stringify({...q,inputs:inputs.length}));process.exit(0);}).catch(e=>{console.log(JSON.stringify({hero,zone,tier,mode,seed:+seed,end:'broken',found:[{k:'error',t:0,who:'시작',msg:String(e.stack||e).slice(0,500)}]}));process.exit(1);});}
