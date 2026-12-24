// R1806 근위의 기억 · R1807 침식 근위: 게임 화면에서 2D 와 새 3D 를 같은 자리·같은 순간에 찍는다(헤드리스 Chromium + SwiftShader — GPU·실기기 그래픽 검증 아님).
//  실행: 정적 서버 뒤 `SW_URL=… OUT=폴더 node r96/qa/r1806/r1806-shots.mjs`
import fs from 'node:fs';
import {chromium,URL as BASE} from '../r444/lib.mjs';
const OUT=process.env.OUT||'.',API='__STORYWORLD_MOB3D_R1410__',WHO=process.env.WHO||'retainer',PAIR=[['뿌리에 묶인 근위의 기억','rootRetainer'],['악마화 나무의 침식 근위','erosionSentry']],[[NAME,KIND],[GUARD,KIND2]]=WHO==='spider'?[['진흙등 거미','mudSpider'],['(곁에 세울 몹 없음)','']]:WHO==='mage'?[['수렁 주문사','bogMage'],['(곁에 세울 몹 없음)','']]:WHO==='herald'?[['피로 꿰맨 전령','stitchedHerald'],['(곁에 세울 몹 없음)','']]:WHO==='sentry'?[PAIR[1],PAIR[0]]:PAIR,MAP=WHO==='spider'?'dist01':WHO==='mage'?'dist02':WHO==='herald'?'dist04':'dist00',OLD=WHO==='spider'?'__STORYWORLD_MOB3D_R1316__':WHO==='mage'?'__STORYWORLD_MOB3D_R1329__':WHO==='herald'?'__STORYWORLD_MOB3D_R1317__':'__STORYWORLD_MOB3D_R1312__'; // WHO=sentry 면 침식 근위를, WHO=spider 면 거미동굴에서 진흙등 거미(R1808)를 셋 세운다
fs.mkdirSync(OUT,{recursive:true});
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++;};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
// 러너가 느리면 1280x720 은 화면 한 장에 30초를 넘겨 멈춘다 → 960x540, 다시 할 때는 640x360. 기다리는 한도는 120초
const MODES=process.env.MODE?[process.env.MODE]:['2d','3d'],SIZES=[{width:960,height:540},{width:640,height:360}];
const once=async(mode,size)=>{
 const errs=[],ctx=await b.newContext({viewport:size,deviceScaleFactor:1});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));});
 const p=await ctx.newPage();p.setDefaultTimeout(120000);p.setDefaultNavigationTimeout(180000);p.on('pageerror',e=>errs.push(String(e)));
 await p.goto(BASE+'?mob3d96='+(mode==='3d'?1:0),{waitUntil:'domcontentloaded'});await p.locator('#campaignNew54').click({timeout:180000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
 const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 await p.evaluate(m=>{if(room?.id!==m)enterRegion(m,null,{layer:'STORY',restore:true});},MAP);await p.waitForFunction(m=>!loading&&room?.id===m,MAP,{timeout:150000});await skip();
 // 근위의 기억 셋(세 방향)과 침식 근위 하나를 플레이어 곁에 세운다. 첫 물결에 없으면(둘째 물결 몹) 같은 지역 일반 몹의 이름을 바꿔 대역으로 쓰고 stand=true 로 적는다(2D·3D 모두 이름으로 그림을 고른다).
 const ids=await p.evaluate(([NAME,GUARD])=>{player.hp=player.maxHp=1e6;const pool=room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss),g=pool.filter(e=>String(e.name).startsWith(GUARD));let m=pool.filter(e=>String(e.name).startsWith(NAME)),stand=false;if(!m.length){stand=true;m=pool.filter(e=>e!==g[0]).slice(0,3);for(const e of m)e.name=NAME;}const pick=[...m.slice(0,3),...g.slice(0,1)],at=[[-1.6,-.6],[1.3,-1.4],[-.4,1.7],[2.2,1.0]];
  for(const o of room.enemies)if(!pick.includes(o)){o.damage=0;if(Math.hypot(o.x-player.x,o.y-player.y)<9){o.x+=30;o.homeX=o.x;}}
  pick.forEach((s,i)=>{const [dx,dy]=at[m.includes(s)?i:3];s.hp=s.maxHp=1e7;s.damage=0;s.speed0=s.speed;s.speed=0;if('spawnState'in s)s.spawnState='active';s.visible=true;s.x=player.x+dx;s.y=player.y+dy;s.homeX=s.x;s.homeY=s.y;s.nav=[];});return {stand,names:room.enemies.map(e=>e.name).filter((v,i,a)=>a.indexOf(v)===i),m:pick.filter(s=>m.includes(s)).map(s=>String(s.id)),g:pick.filter(s=>g.includes(s)).map(s=>String(s.id))};},[NAME,GUARD]);
 console.log(mode,JSON.stringify(ids));ok(ids.m.length>0,mode+' '+NAME+' 지역에 있음');if(!ids.m.length){await p.screenshot({path:OUT+'/'+mode+'-none.png'});await ctx.close();return;}
 if(mode==='3d')for(const id of [...ids.m,...ids.g])await p.waitForFunction(([api,id])=>window[api]?.inspect().instances.some(x=>x.id===id&&x.visible),[API,id],{timeout:id===ids.m[0]?240000:90000}).catch(()=>console.log('늦음 '+id));else await p.waitForTimeout(6000);
 const see=()=>p.evaluate(([api,old])=>({a:window[api]?.inspect(),o:window[old]?.inspect()}),[API,OLD]);
 for(let k=0;k<4;k++){await p.waitForTimeout(700);await p.screenshot({path:`${OUT}/${mode}-near-${k}.png`});}
 // 어느 몹이 새 모델로 안 보이면 까닭을 가른다: 종류를 못 정했는지, 상한에 걸렸는지, 자리를 못 잡아 화면에 없는지
 if(mode==='3d')console.log('진단',JSON.stringify(await p.evaluate(([api,ids])=>{const q=window[api].inspect();return {capped:q.stats.capped,max:q.maxLive??null,m:ids.map(id=>{const e=room.enemies.find(e=>String(e.id)===id),i=q.instances.find(x=>x.id===id);return e?{n:e.name,k:window[api].kindOf(id),dx:+(e.x-player.x).toFixed(1),dy:+(e.y-player.y).toFixed(1),st:e.state,sp:e.spawnState??null,vis:i?i.visible:'없음'}:{gone:id};})};},[API,ids.m])));
 const s=await see();if(mode==='3d'){for(const id of ids.m)ok(s.a.instances.some(x=>x.id===id&&x.visible&&x.kind===KIND),'3D 새 모델 '+id);ok(!s.o.instances.some(x=>[...ids.m,...ids.g].includes(x.id)&&x.visible),'옛 모델이 겹치지 않음');for(const id of ids.g)ok(s.a.instances.some(x=>x.id===id&&x.visible&&x.kind===KIND2),'곁에 선 다른 근위도 제 모델 '+id);}
 else ok(!s.a.instances.some(x=>x.visible),'2D 그대로');
 // 한 마리만: 찍기 직전에 곁의 몹을 목록에서 빼고, 플레이어 둘레 네 자리에 세워 네 장(어느 옆이든 카메라를 보는 장면이 하나는 나온다). 뒤 장면(걷기·공격·쓰러짐)도 겹침 없이 찍힌다
 const alone=()=>p.evaluate(id=>{for(let i=room.enemies.length-1;i>=0;i--)if(String(room.enemies[i].id)!==id)room.enemies.splice(i,1);return room.enemies.length;},ids.m[0]);
 for(const [k,dx,dy] of [[0,-1.9,-.5],[1,1.6,1.5],[2,1.7,-1.4],[3,-1.3,1.8]]){await p.evaluate(([id,dx,dy])=>{const e=room.enemies.find(e=>String(e.id)===id);e.x=player.x+dx;e.y=player.y+dy;e.homeX=e.x;e.homeY=e.y;},[ids.m[0],dx,dy]);await p.waitForTimeout(800);const left=await alone();await p.waitForTimeout(250);await p.screenshot({path:`${OUT}/${mode}-solo-${k}.png`});if(k===0)ok(left===1,mode+' 한 마리만 남음 '+left);}
 // 걷기: 멀리 두고 다가오게
 await p.evaluate(id=>{const e=room.enemies.find(e=>String(e.id)===id);e.x=player.x-5;e.y=player.y-1;e.homeX=e.x;e.homeY=e.y;e.speed=e.speed0||1;},ids.m[0]);
 for(let k=0;k<5;k++){await p.waitForTimeout(450);await p.screenshot({path:`${OUT}/${mode}-walk-${k}.png`});}
 // 공격: 닿을 거리에서 게임이 스스로 휘두르게 두고 이어 찍는다
 await p.evaluate(id=>{const e=room.enemies.find(e=>String(e.id)===id);e.x=player.x-1;e.y=player.y-.2;e.speed=0;},ids.m[0]);
 const poses=new Set();for(let k=0;k<14;k++){await p.waitForTimeout(160);await p.screenshot({path:`${OUT}/${mode}-atk-${String(k).padStart(2,'0')}.png`});if(mode==='3d'){const q=(await see()).a.instances.find(x=>x.id===ids.m[0]);if(q)poses.add(q.pose);}}
 if(mode==='3d'){console.log('자세',[...poses].join());ok(poses.has('attack'),'공격 동작이 게임에서 나옴');}
 // 쓰러짐
 await p.evaluate(id=>{const e=room.enemies.find(e=>String(e.id)===id);e.hp=0;try{if(typeof killEnemy==='function')killEnemy(e);}catch(_){}},ids.m[0]);
 for(let k=0;k<6;k++){await p.waitForTimeout(280);await p.screenshot({path:`${OUT}/${mode}-death-${k}.png`});}
 const z=await see();ok(!z.a?.lastError&&!z.o?.lastError,mode+' 오버레이 오류 없음 '+(z.a?.lastError||z.o?.lastError||''));ok(errs.length===0,mode+' 페이지 오류 0 '+errs.slice(0,2).join(' | '));await ctx.close();
};
// 도중에 멈추면(불러오기 시간 초과 등) 까닭을 남기고 한 번만 다시 한다. 두 번 다 멈추면 실패로 센다
for(const mode of MODES)for(let t=1;t<=2;t++){try{await once(mode,SIZES[t-1]);console.log('크기 '+mode+' '+SIZES[t-1].width+'x'+SIZES[t-1].height);break;}catch(e){const m=String(e?.message||e).replace(/\s+/g,' ').slice(0,300);console.log('STOP '+mode+' '+t+'번째 '+m);if(t===2)ok(false,mode+' 끝까지 찍지 못함');}}
await b.close();const shots=fs.readdirSync(OUT).filter(f=>f.endsWith('.png')).length;ok(shots>=20,'그림 '+shots+'장');console.log(fail?'R1806 shots FAIL '+fail:'R1806 shots PASS');process.exit(fail?1:0);
