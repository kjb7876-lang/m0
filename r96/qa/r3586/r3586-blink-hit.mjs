// R3586 점멸 직후 벤 칼: 실제 게임의 blink()·basicAttack() 으로 '피해가 들어간 때'를 잰다. top(쉬는 자세에서 손이 가장 멀리 나간 때)은 점멸 자세가 섞여 참고만(헤드리스 소프트웨어 렌더링 — GPU·실기기·자연 플레이는 미검증)
//  SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r3586/r3586-blink-hit.mjs [영웅…]   OLD=<옛 hit-sync 파일> 이면 그 파일로 바꿔 끼워 잰다
import fs from 'node:fs';import {chromium,boot,go,skip} from '../r444/lib.mjs';
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log(p?'ok  ':'FAIL',n,d===undefined?'':JSON.stringify(d));};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
if(process.env.OLD){const nc=b.newContext.bind(b);b.newContext=async o=>{const c=await nc(o);await c.route('**/hit-sync-r1552.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(process.env.OLD,'utf8')}));return c;};}
const errs=[];const {p}=await boot(b,{vp:{width:480,height:270}});p.on('pageerror',e=>errs.push(String(e).slice(0,160)));await go(p,'last302');
const WANT={hwando:.25,slayer:.25,seoha:.16},only=process.argv.slice(2);
for(const [h,want] of Object.entries(WANT)){if(only.length&&!only.includes(h))continue;
 // 영웅만 바꾸면 그 영웅의 그림이 안 실려 몸이 이따금 안 그려진다(그때는 게임이 일부러 누른 순간에 때린다) → 바꾼 영웅으로 지역에 다시 들어가 그림을 싣는다
 await p.evaluate(h=>{if(window.__raf)window.requestAnimationFrame=window.__raf;window.__e=window.__home=undefined;player.hero=h;player.hp=player.maxHp=99999;enterRegion('last302',null,{layer:'STORY',restore:true});},h);
 await p.waitForFunction(()=>!loading&&room?.id==='last302',null,{timeout:90000});await skip(p);
 await p.evaluate(h=>{window.__raf??=requestAnimationFrame;window.requestAnimationFrame=window.__raf;player.hero=h;player.hp=player.maxHp=99999;window.__STORYWORLD_HWANDO3D_R1302__.set(true);},h);
 await p.waitForFunction(h=>{if(modal)closePanel(true);const f=()=>{const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.shown&&i.hero===h;};if(!f())try{draw();tick(1/60);}catch(_){}return f();},h,{timeout:60000,polling:150});
 for(const [name,wait,again] of [['점멸 바로 뒤',1,0],['점멸 3장면 뒤',3,0],['점멸 12장면 뒤',12,0],['점멸 없이',-1,0],['누른 뒤 새 점멸',-1,5]]){
  const r=await p.evaluate(([h,wait,again])=>{window.requestAnimationFrame=()=>0;const S=window.__STORYWORLD_PHASE1__.controller.state.three.scene;
   const foe=x=>x.hp>0&&!x.boss&&!x.midboss,e=window.__e??=room.enemies.find(x=>foe(x)&&x.r1231?.lean==='melee')??room.enemies.find(foe);for(const o of room.enemies)if(o!==e){if(o.x<5000)o.x+=9999;o.speed=0;}
   e.hp=e.maxHp=1e7;e.damage=0;const place=()=>{for(const d of [[1.8,0],[0,1.8],[-1.8,0],[0,-1.8]]){e.x=player.x+d[0];e.y=player.y+d[1];if(!blocked(e.x,e.y,.3)&&clearLine(player,e))break;}};
   const calm=()=>{if(modal)closePanel(true);player.moving=false;route.length=0;auto=false;guide=false;e.speed=0;e.attack=null;};
   const frame=()=>{calm();draw();tick(1/60);};
   for(let i=0;i<40;i++){player.attackCD=9;player.dashAnim=player.skillAnim=player.ultimateAnim=0;player.guard=false;frame();}
   const home=window.__home??={x:player.x,y:player.y};player.x=home.x;player.y=home.y;for(let i=0;i<6;i++){player.attackCD=9;frame();}const x0=player.x,y0=player.y;let jumped=0;if(wait>=0){player.blinkCD=0;blink();for(let i=0;i<wait;i++){player.attackCD=9;frame();}jumped=Math.hypot(player.x-x0,player.y-y0);}
   calm();place();const I=window.__STORYWORLD_HWANDO3D_R1302__.inspect(),gate=[I.shown,I.hero,player.hero,player.skillAnim.toFixed(3),player.guard,window.__STORYWORLD_DANCES_R74__.moving(player),player.samong||0,distance(e,player).toFixed(2)].join();player.attackCD=0;target=e.id;projectiles.length=0;const left=player.dashAnim,log=[],seen=new Set(),h0=hitEnemy,tp=time;
   hitEnemy=function(x,v,...a){const q=x.hp,o=h0.call(this,x,v,...a);if(x===e&&x.hp<q)log.push(+(time-tp).toFixed(3));return o;};
   const scan=()=>{for(const s of projectiles)if(!seen.has(s)&&s.friendly!==false){seen.add(s);log.push(+(time-tp).toFixed(3));}};
   basicAttack();scan();const cd0=player.attackCD;let bones=null,root=null,blinkAt=null,cdEnd=null;const ext=[];
   for(let i=0;i<45;i++){if(again&&i===again){player.blinkCD=0;blinkAt=+(time-tp).toFixed(3);blink();}calm();draw();
    if(!bones){bones=[];(S.getObjectByName('r1305-'+h+'-3d-model')||S).traverse(o=>{if(o.isBone&&/^Weapon_Socket_[LR]/.test(o.name)){delete o.__r0;bones.push(o);}});root=bones[0];while(root?.parent&&root.parent!==S)root=root.parent;}
    ext.push([+(time-tp).toFixed(3),Math.max(...bones.map(o=>{const m=o.matrixWorld.elements,q=root.matrixWorld.elements,v=[m[12]-q[12],m[13]-q[13],m[14]-q[14]],r0=(o.__r0??=v);return Math.hypot(v[0]-r0[0],v[1]-r0[1],v[2]-r0[2]);}))]);
    tick(1/60);scan();if(cdEnd===null&&!(player.attackCD>0)&&log.length)cdEnd=+(time-tp).toFixed(3);}
   hitEnemy=h0;const top=ext.slice(0,26).reduce((a,q)=>q[1]>a[1]?q:a),s=window.__STORYWORLD_HIT_SYNC_R1552__.inspect();
   return {gate,left:+left.toFixed(3),jumped:+jumped.toFixed(2),first:log[0],top:top[0],cd0:+cd0.toFixed(3),cdEnd,blinkAt,pending:!!s.pending,err:s.lastError};},[h,wait,again]);
  if(again)ok(`${h} ${name}: 점멸한 바로 그때 먼저 때린다`,r.first!==undefined&&Math.abs(r.first-r.blinkAt)<.02,r);
  else{ok(`${h} ${name}: 피해·발사가 닿는 ${want}초에 들어간다`,Math.abs(r.first-want)<.02,r);if(wait>=0)ok(`${h} ${name}: 정말 점멸 자세가 남은 채 눌렀다`,r.left>.02&&r.jumped>.5,[r.left,r.jumped]);}
  if(r.err||r.pending)ok(h+' 오류·남은 공격 없음',false,r);}}
ok('페이지 오류 없음',errs.length===0,errs.slice(0,3));
await b.close();const bad=checks.filter(x=>!x).length;console.log(`R3586 ${process.env.OLD?'(옛 파일) ':''}${checks.length-bad}/${checks.length}`);process.exit(bad?1:0);
