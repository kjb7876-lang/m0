// R2920 브라우저 확인: 고른 적 없는 새 사람이 켰을 때 정말 3D 로 나오는지, 2D 를 고른 사람은 2D 인지, 그림 메모리는 얼마나 다른지.
//  사용: SW_URL=http://127.0.0.1:4410/m0/ node r2920-browser.mjs <사진 폴더> pc|phone <지역|survival:번호> none|off|on
import {chromium,go,skip} from '../r444/lib.mjs';import fs from 'node:fs';
const [,,OUT,KIND='pc',WHERE='dist06',PICK='none']=process.argv;fs.mkdirSync(OUT,{recursive:true});
const phone=KIND==='phone',URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',KEY='storyworld.r1396.mob3d',tag=[KIND,WHERE.replace(':','-'),PICK].join('-');
const b=await chromium.launch();let bad=0;const ck=(c,m)=>{console.log((c?'ok  ':'BAD ')+tag+' '+m);if(!c)bad++;};
try{const c=await b.newContext({viewport:phone?{width:844,height:390}:{width:960,height:540},...(phone?{hasTouch:true,isMobile:true}:{})});
 await c.addInitScript(([k,v])=>{Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});for(const n of ['r619.videopause','r1036.entryvideo','r309.opening','r372.rootgate'])localStorage.setItem('storyworld.'+n,'{"on":false}');if(v!=='none')localStorage.setItem(k,v);},[KEY,PICK]);
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));await p.goto(URL,{timeout:120000});await p.locator('#campaignNew54').waitFor({timeout:180000});
 if(WHERE.startsWith('survival')){await p.evaluate(async i=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');if(i>0)await window.__STORYWORLD_SURVIVAL_R600__.qaGo(i);},+WHERE.split(':')[1]||0);await p.waitForFunction(()=>!loading,null,{timeout:150000});}
 else{await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip(p);await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip(p);await go(p,WHERE);}
 // 진짜 몹·보스를 영웅 둘레에 세운다(자리만 정하고 그림은 게임이 고른다)
 await p.evaluate(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;setInterval(()=>{try{Z.skipNarration?.();if(room.survivalR600)Z.qaCoreHp?.(1e9);}catch(_){}for(const q of document.querySelectorAll('button'))if(/건너뛰기/.test(q.textContent)&&q.offsetParent!==null)q.click();for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);
   const L=room.enemies.filter(e=>e.hp>0),boss=L.find(e=>e.boss),seen=new Set(),R=window.__R=boss?[boss]:[];for(const e of L)if(!e.boss&&!seen.has(e.name)&&R.length<7){seen.add(e.name);R.push(e);}
   R.forEach((e,i)=>{const a=i/R.length*6.283+.4;e.spawnState='active';e.hidden=false;e.hp=e.maxHp=1e8;e.speed=0;e.attackCooldown=e.cooldown=99;e.attack=null;e.x=player.x+Math.cos(a)*3;e.y=player.y+Math.sin(a)*3;});player.hp=player.maxHp=1e9;player.invincible=1e9;},250);});
 const look=()=>p.evaluate(()=>{const t=window.__STORYWORLD_PHASE1__.controller.state.three,L=t.scene.children.filter(g=>g.visible!==false&&/^r\d+[a-z]?-(mob|boss)3d:/.test(g.name||'')).map(g=>g.name),A=window.__STORYWORLD_BOSS3D_R1590__?.inspect?.(),T=window.__STORYWORLD_MOBILE_TIER_R1023__,seen=new Set();let tex=0;
  t.scene.traverse(o=>{for(const m of [].concat(o.material||[]))for(const k of ['map','normalMap','emissiveMap','roughnessMap','metalnessMap']){const i=m[k]?.image;if(i&&!seen.has(i)&&/^r\d/.test(o.parent?.name||o.name||'')){seen.add(i);tex+=(i.width||0)*(i.height||0)*4*1.33;}}});
  return {room:room.id,foes:window.__R.map(e=>(e.boss?'★':'')+e.name),n3d:L.length,boss3d:A?.shown,weak:A?.weak,tier:T?.active?.()?T.tier():'PC',mem:t.gl?.info?.memory||t.renderer?.info?.memory,mobTexMB:Math.round(tex/1e6),btn:document.getElementById('mob3dSwitchR1780')?.getAttribute('aria-pressed'),saved:localStorage.getItem('storyworld.r1396.mob3d')};});
 let s,last=-1,still=0;const t0=Date.now();while(Date.now()-t0<60000&&still<6){await p.waitForTimeout(1500);s=await look();const n=s.n3d+(s.boss3d?.length??(Number(s.boss3d)||0));if(n===last&&(n||PICK==='off'))still++;else still=0;last=n;}
 console.log(tag,JSON.stringify(s));const want=PICK!=='off';ck((s.n3d>0||last>0)===want,(want?'3D 몸이 보인다 ':'3D 몸이 없다 ')+last);ck(s.btn===String(want),'버튼 표시 '+s.btn);ck(s.saved===(PICK==='none'?null:PICK),'저장값 그대로 '+s.saved);
 await p.screenshot({path:`${OUT}/${tag}.jpg`,type:'jpeg',quality:88});ck(!errs.length,'오류 0 '+errs.slice(0,2));
}catch(e){bad++;console.log('ERR',tag,String(e).slice(0,300));}finally{await b.close();}
console.log(bad?'R2920 BROWSER FAIL '+tag:'R2920 BROWSER OK '+tag);process.exit(bad?1:0);
