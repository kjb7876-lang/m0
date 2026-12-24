// R1591 실제 빌드에서 새 3D 보스 확인(헤드리스 Chromium): SW_URL=http://127.0.0.1:4411/m0/ node r1591-browser.mjs [그림 폴더]
//  한 지역씩 나눠 돌리기: ONLY=dist02 (쉼표로 여럿). 비우면 모두
//  ① 3D 를 고른 사람: 추락(dist06)과 결전의 날(ep1a09b) 발록, 천사의 가면(ep1a11) 루시퍼, 악마화 나무의 정원(dist00) 뿌리의 문지기, 늪지대의 뿔악마(dist02) 늪의 뿔악마 군주, 거미동굴(dist01) 보라검천사, 무너진 성(dist03) 핏빛 수호로 추격자 모두 새 3D  ② 정한 적이 없는 사람: 타락천사 기사·발록·루시퍼·뿌리의 문지기·늪의 뿔악마 군주·보라검천사·핏빛 수호로 추격자도 새 3D(사용자 2026-12-23·24 결정: 심사 8.3 을 넘은 3D 보스는 기본으로 켠다)  ③ 걷기·공격까지 오류 없이
import {chromium,boot,skip,go} from '../r444/lib.mjs';
import {createRequire} from 'node:module';import fs from 'node:fs';import {fileURLToPath} from 'node:url';
// 부별 표(R1821)의 보스도 같은 길로 본다. 사몽처럼 이야기 방이 아닌 곳의 보스(줄에 room 이 있음)는 뺀다
const req9=createRequire(import.meta.url),dir9=fileURLToPath(new URL('./kinds/',import.meta.url)),MORE=fs.readdirSync(dir9).filter(f=>f.endsWith('.cjs')).sort().flatMap(f=>Object.entries(req9(dir9+f))).filter(([,k])=>!k.room).flatMap(([kid,k])=>k.zones.map(z=>[z,k.name,kid]));
const out=process.argv[2]||'',KEY='storyworld.r1396.mob3d';let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
/** 보스 옆에 서서 싸움을 연다. 게임 시계를 우리가 한 걸음씩 돌리고, 영웅은 그 자리에 둔다(밀려나면 화면 밖에서 보임 판정이 나므로) */
const meet=(p,name)=>p.evaluate(async name=>{window.requestAnimationFrame=()=>0;/* 한 지역에 보스가 둘이면 앞 보스를 볼 때 걸러 낸 적들을 되돌리고 찾는다 */if(room.all9)room.enemies=[...room.all9];else room.all9=[...room.enemies];const N=q=>String(q.name).replace(/^중간보스 · /,''),e=room.enemies.find(q=>N(q)===name)||room.enemies.find(q=>q.boss&&String(q.name).includes(name));/* 중간보스는 boss 표시가 없다 */if(!e)return null;window.B9=e;room.r75Falling=true;room.engaged=true;room.encounterStage='active';e.spawnState='active';e.visible=true;player.hp=player.maxHp=99999;
 let k=null;for(let r=2.2;r<5&&!k;r+=.5)for(let a=0;a<16&&!k;a++){const x=e.x+Math.cos(a*Math.PI/8)*r,y=e.y+Math.sin(a*Math.PI/8)*r;if(!blocked(x,y,.5))k=[x,y];}window.H9=k||[player.x,player.y];player.x=H9[0];player.y=H9[1];
 window.step9=(m,draws=true)=>{for(let i=0;i<m;i++){if(modal)closePanel(true);room.enemies=room.enemies.filter(q=>q===e);player.hp=player.maxHp=99999;if(!window.kill9)e.hp=e.maxHp;player.x=H9[0];player.y=H9[1];route.length=0;auto=guide=false;tick(1/60);cameraTick(1/60);}if(draws)draw();};
 for(let i=0;i<90;i++){step9(2);await new Promise(r=>setTimeout(r,i<40?60:0));}return {id:e.id,name:e.name};},name);
/** 자동 브라우저가 아닌 척하면 오프닝 영상이 튼다. 사람처럼 '건너뛰기'로 닫는다(영상이 덮는 동안 게임은 그리기를 쉰다) */
const scenes=p=>p.evaluate(async()=>{for(let i=0,calm=0;i<100&&calm<14;i++){const s=[...document.querySelectorAll('button.skip')].filter(b=>b.getClientRects().length);if(s.length){s.forEach(b=>b.click());calm=0;}else calm++;await new Promise(r=>setTimeout(r,120));}});
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),pick=L=>L.filter(q=>!ONLY.length||ONLY.includes(q[0]));
const look=(p,kid)=>p.evaluate(kid=>{const I=window.__STORYWORLD_BOSS3D_R1590__.inspect(),l=I.live[kid];return {state:l?.state||null,visible:!!l?.visible,near:+Math.hypot(player.x-B9.x,player.y-B9.y).toFixed(1),pose:l?.pose,errors:I.stats?.errors||0,last:I.lastError||null};},kid);
const shot=async(p,f)=>{if(out)await p.screenshot({path:`${out}/${f}.png`});};
{const {ctx,p}=await boot(b,{init:{[KEY]:'on'}});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 for(const [z,name,kid] of pick([['dist06','발록','balrog'],['ep1a09b','발록','balrog'],['ep1a11','루시퍼','lucifer'],['dist00','뿌리의 문지기','rootkeeper'],['dist02','늪의 뿔악마 군주','swamplord'],['dist01','보라검천사','violetangel'],['dist03','핏빛 수호로 추격자','bloodhunter'],...MORE])){await go(p,z);await scenes(p);/* 지역에 들어설 때 트는 이야기 영상(「환자와 중독의 도시」 ep1a10)이 덮는 동안 게임은 그리기를 쉰다. 둘째 판과 같게 사람처럼 건너뛴다 */const e=await meet(p,name);ok(!!e,`${z}: ${name} 있음`,e);if(!e)continue;const s=await look(p,kid);ok(s.visible&&s.errors===0&&s.near<5,`${z}: 3D 를 고르면 새 3D ${name} 영웅 곁에 보임`,s);await shot(p,z+'-3d');
  const poses=await p.evaluate(async kid=>{const S=new Set();for(let i=0;i<420;i++){step9(2,i%4===0);S.add(window.__STORYWORLD_BOSS3D_R1590__.inspect().live[kid]?.pose);}return [...S];},kid);ok(poses.some(q=>/atk/.test(q))||poses.includes('cast'),z+': 실제 AI 로 싸우며 공격 동작이 나옴',poses);
  await p.evaluate(()=>{window.__STORYWORLD_MOB3D_MASTER_R1396__.set(false);step9(1);});const t=await look(p,kid);ok(!t.visible,z+': 설정을 끄면 바로 2D',t);await shot(p,z+'-2d');await p.evaluate(()=>{window.__STORYWORLD_MOB3D_MASTER_R1396__.set(true);step9(2);});}
 ok(!errs.length,'오류 없음(3D 를 고른 사람)',errs);await ctx.close();}
{const c0=b.newContext.bind(b);b.newContext=async o=>{const c=await c0(o);await c.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));return c;};
 // 최후의 날의 강림·추락 영상(R617)은 끄고 본다: 게임 시계를 우리가 돌리므로 영상 시계가 흐르지 않는다
 const {ctx,p}=await boot(b,{init:{'storyworld.r617.hwandofall':'{"on":false}'}});await scenes(p);const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 let s;for(const [z,name,kid] of pick([['dist06','발록','balrog'],['ep1a09b','발록','balrog'],['ep1a11','루시퍼','lucifer'],['dist00','뿌리의 문지기','rootkeeper'],['dist02','늪의 뿔악마 군주','swamplord'],['dist01','보라검천사','violetangel'],['dist03','핏빛 수호로 추격자','bloodhunter'],...MORE])){await go(p,z);await scenes(p);/* 첫 지역에 들어설 때 트는 영상이 화면을 덮는 동안 게임은 그리기를 쉰다 */await meet(p,name);s=await look(p,kid);ok(s.visible&&s.errors===0,`${z}: 정한 적이 없어도 ${name}은(는) 새 3D(사용자 결정)`,s);}
 if(!ONLY.length||ONLY.includes('last301')){await go(p,'last301');const e=await meet(p,'타락천사 기사');s=await look(p,'fallenKnight');ok(!!e&&s.visible,'정한 적이 없어도 타락천사 기사는 새 3D(사용자 결정)',s);await shot(p,'last301-default');}ok(!errs.length,'오류 없음(정한 적이 없는 사람)',errs);await ctx.close();}
await b.close();console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);
