// R4290 같은 봇을 진짜 브라우저에서 돌려 3D 몸이 보는 방향까지 본다(Node 판에는 3D 가 없다). 화면은 그리지 않고 그리기 직전 단계만 불러 방향을 읽는다(R4270 census-inpage 방식).
//  node face.mjs 결과.json '영웅 지역 난이도 갈래 씨앗 초' …   SW_URL=http://127.0.0.1:4410/m0/ (빌드된 site 를 정적 서버로)
import fs from 'node:fs';import {createRequire} from 'node:module';const req=createRequire(import.meta.url),{chromium}=req('playwright'),{zig,flick,spin}=req('./watch.js');
const [,,OUT,...SPECS]=process.argv,URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',HERE=n=>fs.readFileSync(new globalThis.URL('./'+n,import.meta.url),'utf8'),T0=Date.now(),lap=(...m)=>console.error(((Date.now()-T0)/1000).toFixed(0)+'s',...m);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),res=[];
const skip=p=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!loading)closePanel(true);});
for(const line of SPECS){const [hero,zone,tier,mode,seed,limit=40]=line.split(/\s+/),spec={hero,zone,tier,mode,seed:+seed,limit:+limit},errs=[];const ctx=await b.newContext({viewport:{width:640,height:360},deviceScaleFactor:1});
 try{await ctx.addInitScript(()=>{for(const [k,v] of Object.entries({'storyworld.r1396.mob3d':'on','storyworld.r183.scene3d':'{"on":false}','storyworld.r790.npc':'{"on":false}'}))localStorage.setItem(k,v);});const p=await ctx.newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push('page '+String(e.stack||e).slice(0,300)));await p.goto(URL);await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&!loading,null,{timeout:120000});
  await p.evaluate(h=>{newGame(h);},hero);await p.waitForFunction(()=>started&&!loading,null,{timeout:120000});await skip(p);await p.evaluate(HERE('watch.js'));await p.evaluate(HERE('pilot.js'));
  await p.evaluate(s=>{BOT.past(s);BOT.enter(s);},spec);await p.waitForFunction(z=>!loading&&room?.id===z,zone,{timeout:120000});await skip(p);await p.waitForTimeout(1500);await skip(p);await p.evaluate(s=>BOT.grow(s),spec);lap(line,'들어감');
  if(!await p.evaluate(()=>booted))throw Error('시작하기도 전에 게임이 멈춤: '+await p.evaluate(()=>String(errors.at(-1)).slice(0,200)));
  await p.evaluate(HERE('yaw.js'));
  // 3D 몸을 다 받을 때까지는 진짜로 그리며 기다린다(시간은 멈춘 채)
  await p.evaluate(()=>YAW.wait(true));const ready=await p.waitForFunction(()=>YAW.ready(),null,{timeout:45000,polling:500}).then(()=>1,()=>0);await p.evaluate(()=>YAW.wait(false));if(!ready)lap(line,'영웅 3D 를 못 받음');await p.evaluate(s=>YAW.start(s),spec);
  const gave=new Set();let end='time';for(let t=0;t<spec.limit;t+=1){const r=await p.evaluate(()=>YAW.run(1));if(r[0]<=0){end='dead';break;}if(r[2]||r[1]!==zone){end='clear';break;}
   for(let k=0;k<40;k++){const L=(await p.evaluate(()=>YAW.lack())).filter(n=>!gave.has(n));if(!L.length)break;await p.evaluate(()=>YAW.wait(true));await p.waitForTimeout(400);await p.evaluate(()=>YAW.wait(false));if(k===39)for(const n of L)gave.add(n);}}
  if(process.env.EVAL)lap(JSON.stringify(await p.evaluate(process.env.EVAL)));
  if(process.env.PEEK)lap(await p.evaluate(()=>YAW.peek()));
  const R=await p.evaluate(()=>({...BOT.report(),yaw:YAW.out()}));const f=R.found;for(const e of errs)f.push({k:'error',t:0,who:'',msg:e});
  const s=spin(R.yaw.hero);for(const t of s.L)f.push({k:'hero-spin',t,who:hero,msg:'1.2초 안에 한 바퀴'});let sec=0,Z=0,K=0,n=0;const by={};for(const m of R.yaw.mobs){const z=zig(m.S),k=flick(m.S);sec+=m.S.length>1?m.S.at(-1)[0]-m.S[0][0]:0;Z+=z.n;K+=k.n;n++;const q=by[m.k]??=[0,0];q[0]+=z.n;q[1]+=k.n;if(k.n>=2||z.n>=2)f.push({k:'mob-flicker',t:(k.L[0]??z.L[0]),who:m.k,msg:`왕복 ${z.n}번 · 좌우 깜빡 ${k.n}번`});}
  R.face={flat:[...gave],heroN:R.yaw.hero.length,spin:s.n,heroZig:zig(R.yaw.hero).n,mobs:n,mobSec:+sec.toFixed(0),zig:Z,flick:K,by};delete R.yaw;res.push({...spec,end,...R});lap(line,end,JSON.stringify(R.face));}catch(e){lap(line,'깨짐',String(e).slice(0,300));res.push({...spec,end:'broken',found:[{k:'error',t:0,who:'놀이판',msg:String(e).slice(0,300)}],errs});}
 await ctx.close();fs.writeFileSync(OUT,JSON.stringify(res));}
await b.close();
