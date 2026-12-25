// R1552~R1555 브라우저 검사(헤드리스 소프트웨어 렌더링 — GPU·실기기·자연 플레이는 미검증)
//  SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1552/r1552-browser.mjs
import {chromium,boot,go} from '../r444/lib.mjs';
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log(p?'ok  ':'FAIL',n,d===undefined?'':JSON.stringify(d));};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errs=[];const {p}=await boot(b,{vp:{width:480,height:270}});p.on('pageerror',e=>errs.push(String(e).slice(0,160)));await go(p,'last302');
const WANT={hwando:.25,slayer:.25,neon:.16,lauren:.16,seoha:.16,michaela:.16,hunter:null,gunner:0};
const only=process.argv.slice(2);
for(const [h,want] of Object.entries(WANT)){if(only.length&&!only.includes(h))continue;
 await p.evaluate(h=>{window.__raf??=requestAnimationFrame;window.requestAnimationFrame=window.__raf;player.hero=h;player.hp=player.maxHp=99999;window.__STORYWORLD_HWANDO3D_R1302__.set(true);},h);
 try{await p.waitForFunction(h=>{if(modal)closePanel(true);const f=()=>{const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.shown&&i.hero===h;};if(!f())try{draw();tick(1/60);}catch(_){}return f();},h,{timeout:50000,polling:150});}catch(_){ok(h+' 3D 가 보인다',false,await p.evaluate(()=>JSON.stringify([started,modal,loading,window.__STORYWORLD_HWANDO3D_R1302__.inspect()]).slice(0,500)));continue;}
 const r=await p.evaluate(h=>{window.requestAnimationFrame=()=>0;const S=window.__STORYWORLD_PHASE1__.controller.state.three.scene;
  // 준비 자리만(R2168, 사용자 2026-12-25 승인): 원거리 몹(R1210·R1231)은 1.8칸 앞에 세워도 물러서거나 겨누던 자리로 돌아가 '벗어나기 직전 먼저 때리기'가
  //  걸렸다(첫 피해 .05초). 제자리를 지키는 근접 몹을 고른다. 통과 기준은 그대로다.
  const foe=x=>x.hp>0&&!x.boss&&!x.midboss,e=window.__e??=room.enemies.find(x=>foe(x)&&x.r1231?.lean==='melee')??room.enemies.find(foe);for(const o of room.enemies)if(o!==e){if(o.x<5000)o.x+=9999;o.speed=0;}
  e.hp=e.maxHp=1e7;e.damage=0;e.speed=0;e.attack=null;modal=false;const place=()=>{for(const d of [[1.8,0],[0,1.8],[-1.8,0],[0,-1.8]]){e.x=player.x+d[0];e.y=player.y+d[1];if(!blocked(e.x,e.y,.3)&&clearLine(player,e))break;}};place();
  const calm=()=>{if(modal)closePanel(true);player.moving=false;route.length=0;auto=false;guide=false;player.guard=false;player.skillAnim=player.ultimateAnim=player.dashAnim=0;e.speed=0;e.attack=null;};
  for(let i=0;i<30;i++){player.attackCD=9;calm();draw();tick(1/60);}
  calm();modal=false;place();e.attack=null;player.attackCD=0;target=e.id;projectiles.length=0;const log=[],seen=new Set(),h0=hitEnemy,tp=time,ex=e.x,ey=e.y;hitEnemy=function(x,v,...a){const q=x.hp,o=h0.call(this,x,v,...a);if(x===e&&x.hp<q)log.push(['hit',+(time-tp).toFixed(3)]);return o;};
  const scan=()=>{for(const s of projectiles)if(!seen.has(s)&&s.friendly!==false){seen.add(s);log.push(['shot',+(time-tp).toFixed(3)]);}};
  basicAttack();scan();let bones=null,root=null,push=0;const ext=[];
  for(let i=0;i<30;i++){calm();draw();if(!bones){bones=[];(S.getObjectByName('r1305-'+h+'-3d-model')||S).traverse(o=>{if(o.isBone&&/^Weapon_Socket_[LR]/.test(o.name)){delete o.__r0;bones.push(o);}});root=bones[0];while(root?.parent&&root.parent!==S)root=root.parent;}
   ext.push([+(time-tp).toFixed(3),Math.max(...bones.map(o=>{const m=o.matrixWorld.elements,q=root.matrixWorld.elements;const v=[m[12]-q[12],m[13]-q[13],m[14]-q[14]],r0=(o.__r0??=v);return Math.hypot(v[0]-r0[0],v[1]-r0[1],v[2]-r0[2]);}))]);player.attackCD=Math.max(player.attackCD,.2);tick(1/60);scan();if(log[0]?.[0]==='hit'&&time-tp<log[0][1]+.17)push=Math.hypot(e.x-ex,e.y-ey);}
  hitEnemy=h0;const top=ext.slice(0,26).reduce((a,q)=>q[1]>a[1]?q:a),s=window.__STORYWORLD_HIT_SYNC_R1552__?.inspect(),i=window.__STORYWORLD_HIT_IMPACT_R1553__?.inspect();
  return {first:log[0]?.[1],kind:log[0]?.[0],n:log.length,top:top[0],push,dbg:[modal,e.hp,distance(e,player),clearLine(player,e)],err:[s?.lastError,i?.lastError],stats:i?.stats};},h);
 if(want===null)ok(h+' 는 R1364 발사 순간 그대로(.1~.17초)',r.first>=.1&&r.first<=.17,r);else ok(`${h}: 첫 피해·발사가 ${want}초`,Math.abs(r.first-want)<.02,r);
 if(want===.16)ok(h+': 쉬는 자세에서 손이 가장 멀리 나간 때와 피해 차이 .06초 안',Math.abs(r.top-r.first)<=.06,[r.top,r.first]);
 if(h==='hwando')ok('맞고 .17초 안에 .25칸 넘게 밀린다(예전 .15)',r.push>.25,r.push);
 if(r.err.some(Boolean))ok(h+' 오류 없음',false,r.err);}
// 흰 번쩍임이 실제 몸 재질까지 닿고, 그린 뒤 원래 값으로 돌아오는가 / 영화 모드 줌
const w=await p.evaluate(()=>{const I=window.__STORYWORLD_HIT_IMPACT_R1553__;if(!I)return null;const e=window.__e;for(let i=0;i<60;i++){player.attackCD=9;draw();tick(1/60);}
 const w0=I.inspect().stats.whites;hitEnemy(e,10,{x:player.x,y:player.y,friendly:true});const fl=e.flash;draw();const w1=I.inspect().stats.whites;for(let i=0;i<8;i++)tick(1/60);draw();draw();const w2=I.inspect().stats.whites;draw();const w3=I.inspect().stats.whites;
 const z0=zoom,ds=[];const d0=drawEnemy;drawEnemy=function(...a){ds.push(zoom);return d0.apply(this,a);};const M=window.__STORYWORLD_CINEMA_MODE_R370__,set=true;/* R461 은 일반 기록에서 켜기를 거절하므로 '켜짐' 상태만 흉내 */window.__STORYWORLD_CINEMA_MODE_R370__={...M,prefs:()=>({...M.prefs(),on:true})};
 for(let i=0;i<40;i++){const t=performance.now();while(performance.now()-t<30);draw();}const zc=ds.at(-1);window.__STORYWORLD_CINEMA_MODE_R370__=M;drawEnemy=d0;return {rims:I.inspect().stats.rims,fl,white:w1-w0,after:w3-w2,z0,zc,set,z1:zoom,err:I.inspect().lastError};});
ok('맞은 순간 몹 몸 재질이 하얗게 된다',w&&w.white>0,w);ok('.08초 뒤엔 흰색을 섞지 않는다',w&&w.after===0);
ok('땅 몹 발밑에 옅은 접지 테가 그려진다',w&&w.rims>0,w?.rims);ok('영화 모드에서 1.1배로 그리고 끝나면 원래 줌',w&&w.set&&Math.abs(w.zc/w.z0-1.1)<.02&&w.z1===w.z0);
ok('페이지 오류 없음',errs.length===0,errs.slice(0,3));
await b.close();const bad=checks.filter(x=>!x).length;console.log(`R1552 browser ${checks.length-bad}/${checks.length}`);process.exit(bad?1:0);
