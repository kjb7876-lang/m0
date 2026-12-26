// R2461 평타 선입력 — 진짜 게임(빌드된 site)을 Node 안에서 켜고 사람처럼 A 를 톡톡 눌러 잰다. 그림·GPU·실제 손맛 검증은 아니다.
//  재는 것: 눌렀는데 버려진 평타가 있는가, 한 번 누르면 한 번만 나가는가, 다른 뜻(회피·창·쓰러짐)을 이기지 않는가, 꾹 누르기는 예전 그대로인가.
const {openGame}=require('../r1672/real-engine.cjs'),fs=require('fs'),path=require('path');
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(d===undefined?'':' '+JSON.stringify(d).slice(0,500)));};
(async()=>{
 const G=await openGame(),{h,run}=G;const FILE=path.join(__dirname,'../../client-source/combat-feel-r2461.js');
 if(!run('window.__STORYWORLD_COMBAT_FEEL_R2461__')&&fs.existsSync(FILE))run(fs.readFileSync(FILE,'utf8'));/* 옛 빌드에도 붙여 잴 수 있게 */
 const M=()=>run('window.__STORYWORLD_COMBAT_FEEL_R2461__');
 await G.settle();
 // 죽지 않고 움직이지 않는 적 하나를 칼 닿는 자리에 둔다. 나머지는 치운다
 run(`(()=>{const e=room.enemies.find(v=>v.hp>0&&!v.boss);room.enemies.splice(0,room.enemies.length,e);window.__foe=e;})()`);
 const pin=()=>run(`(()=>{const e=__foe;e.hp=e.maxHp=1e9;e.x=player.x+1.1;e.y=player.y;e.spawnState='active';e.attack=null;e.cd=9;e.graceUntil=time+9;player.hp=typeof maxHP==='function'?maxHP():player.hp;})()`);
 const DT=1/30,key=(type,k='a')=>{const ev={type,key:k,code:'Key'+k.toUpperCase(),repeat:false,target:{tagName:'BODY'},preventDefault(){},stopImmediatePropagation(){},stopPropagation(){}};h.context.event=ev;try{for(const f of [...(h.context._events?.[type]||[])])f(ev);}finally{h.context.event=undefined;}};
 const tick=async n=>{for(let i=0;i<n;i++){pin();run(`tick(${DT})`);G.pump(DT);}await G.rest();};
 const idle=async()=>{key('keyup');for(let i=0;i<40;i++)await tick(1);};
 // 평타 하나 = 대기 시간이 0 근처에서 다시 차오른 순간
 const count=async(n,each)=>{let c=0,prev=run('player.attackCD');for(let i=0;i<n;i++){await each(i);let v=run('player.attackCD');if(v>prev+1e-6&&!(prev>.06))c++;prev=v;await tick(1);v=run('player.attackCD');if(v>prev+1e-6&&prev<=DT+.03)c++;prev=v;}return c;};
 for(const hero of ['hwando','slayer','lauren']){
  run(`(()=>{player.hero='${hero}';player.attackCD=0;})()`);await idle();
  const N=300,hold=await count(N,async i=>{if(i===0)key('keydown');});await idle();
  // 0.27초마다 0.07초씩 톡톡(사람이 편하게 두드리는 빠르기)
  const tap=await count(N,async i=>{if(i%8===0)key('keydown');if(i%8===2)key('keyup');});await idle();
  ok(hero+': 톡톡 눌러도 꾹 누른 것의 95% 이상 나간다',hold>5&&tap>=hold*.95,{hold,tap,seconds:N*DT});
  ok(hero+': 톡톡이 꾹 누르기보다 빨라지지 않는다',tap<=hold+1,{hold,tap});
 }
 run("player.hero='hwando';player.attackCD=0");await idle();
 const cycle=async()=>{await idle();key('keydown');key('keyup');for(let i=0;i<20&&!(run('player.attackCD')<=.2&&run('player.attackCD')>.08&&!run('window.__STORYWORLD_HIT_SYNC_R1552__.pending()'));i++)await tick(1);return run('player.attackCD');};
 const comboAfter=async n=>{const c=run('player.combo');await tick(n);return run('player.combo')-c;};
 {const cd=await cycle();key('keydown');key('keyup');ok('대기 중에 눌렀다 뗀 한 번이 기억된다',!!M()&&M().inspect().pending===true,{cd});const c=await comboAfter(40);ok('기억한 한 번은 딱 한 번만 나간다',c===1,{c,cd});}
 {await cycle();key('keydown');key('keyup');key('keydown');key('keyup');key('keydown');key('keyup');const c=await comboAfter(40);ok('대기 중 세 번 두드려도 한 번만 이어진다(뒤늦게 줄줄이 나가지 않음)',c===1,{c});}
 {await cycle();run('player.attackCD=.6');key('keydown');key('keyup');const c=await comboAfter(40);ok('너무 일찍(0.6초 전) 누른 것은 기억하지 않는다',c===0,{c});}
 {const W=M()?M().window:0;await cycle();run(`player.attackCD=${W}-.001`);key('keydown');key('keyup');const a=await comboAfter(20);await cycle();run(`player.attackCD=${W}+.02`);key('keydown');key('keyup');const b=await comboAfter(20);ok('경계: 창 안은 나가고 창 밖은 안 나간다',W>=.2&&W<=.35&&a===1&&b===0,{W,a,b});}
 {await cycle();key('keydown');key('keyup');key('keydown','s');key('keyup','s');const c=await comboAfter(25);ok('곧이어 회피를 누르면 기억한 평타는 버린다',c===0,{c,blink:run('player.blinkCD')});run('player.blinkCD=0');}
 {await cycle();key('keydown');key('keyup');run('modal=true');const x=run('player.combo');await tick(20);run('modal=false');const c=await comboAfter(20);ok('창이 열리면 버린다',run('player.combo')===x&&c===0,{c});}
 {await cycle();key('keydown');key('keyup');run("player.hero='slayer'");const c=await comboAfter(25);run("player.hero='hwando'");ok('영웅이 바뀌면 버린다',c===0,{c});}
 {await cycle();run('basicAttack(true)');const c=await comboAfter(25);ok('사람이 누르지 않은 부름(반자동 등)은 기억하지 않는다',c===0,{c});}
 {if(M())M().set({buffer:false});await cycle();key('keydown');key('keyup');const c=await comboAfter(25);ok('끄면 예전 그대로',!!M()&&c===0,{c});if(M())M().set({buffer:true});}
 ok('오류 없음',!!M()&&!M().inspect().lastError,M()?.inspect());
 const bad=checks.filter(v=>!v).length;console.log('R2461 play '+(checks.length-bad)+'/'+checks.length);process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
