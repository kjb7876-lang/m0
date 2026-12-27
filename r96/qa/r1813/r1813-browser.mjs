// R1813 브라우저 검사: 실제 게임 페이지의 무한의 탑 완전 3D 에서 키보드로 R·W·공격을 누르고, 게임 시계를 1/60초씩 돌리며 잰다.
//  정적 서버에 올린 빌드 결과가 필요하다(SW_URL, 기본 http://127.0.0.1:4410/m0/). 헤드리스 소프트웨어 렌더링 — 실제 GPU·휴대폰·자연 플레이 아님.
//  R1813_OFF=1 이면 끈 상태(개선 전)로 돈다: ①③ 은 실패하고 ⑥⑦ 은 통과해야 검사가 의미 있다.
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const E=process.env,BASE=E.SW_URL||'http://127.0.0.1:4410/m0/',OUT=E.OUT||'',FLOOR=+(E.FLOOR||9);let fail=0,n=0;
const ok=(m,c,x)=>{n++;if(!c)fail++;console.log(c?'PASS':'FAIL',m,x===undefined?'':JSON.stringify(x).slice(0,500));},near=(a,b,e)=>Math.abs(a-b)<=e;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']}),cx=await b.newContext({viewport:{width:960,height:540}});
await cx.addInitScript(off=>{for(const [k,v] of Object.entries({'storyworld.r183.scene3d':'{"on":false}','storyworld.r1275.unlock':'0','storyworld.r790.npc':'{"on":false}','storyworld.r3280.towerBeast':'off'/* R3280: 확률로 나오는 영물의 피해가 여기서 세는 R·W 횟수에 섞이지 않게 */,...(off?{'storyworld.r1813.towerSlayer':'{"on":false}'}:{})}))localStorage.setItem(k,v);},!!E.R1813_OFF);
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e?.stack||e).slice(0,300)));
await p.goto(BASE+'?tower3d87=1',{timeout:240000});await p.locator('#campaignNew54').click({timeout:240000,force:true});await p.locator('#slotConfirmR73').click({timeout:30000,force:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();
// 들어간 뒤에는 시계를 손에 쥔다: 게임 시간은 step 이 준 만큼만 흐른다(그리기는 찍을 때만)
await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_FULL3D_R1487__,raf=window.requestAnimationFrame,pn=performance.now.bind(performance),dn=Date.now,held=new Set();let clk=0,off=0,hand=false,mute=false;
 /* 손에 쥔 동안 게임이 부탁한 다음 그리기는 모아 두었다가 놓을 때 돌려준다. 시계는 앞으로만 간다 */
 window.requestAnimationFrame=f=>hand?(held.add(f),0):raf(f);performance.now=()=>hand?clk:pn()+off;const d0=dn()-pn();Date.now=()=>d0+performance.now();
 const gl=window.__STORYWORLD_PHASE1__.controller.state.three.renderer,rr=gl.render.bind(gl);gl.render=function(...a){if(!mute)return rr(...a);};
 const peek=()=>{const s=T.state(),i=T.inspect(),S=window.__STORYWORLD_TOWER_SLAYER_R1813__,m=S?S.inspect():null;return{t:s.t,hp:s.boss?.hp,hx:s.hero?.x,hz:s.hero?.z,clip:window.__STORYWORLD_HERO_TOWER_R1600__?.inspect?.().actor?.clip,cross:(i.stats.fx||{})['x:slCross']||0,err:i.stats.errors,last:i.lastError,sim:m?.sim||null,quads:m?.quads||0,left:m?.left||0,serr:m?.errors||0,slast:m?.lastError||null};};
 window.__TB={T,peek,hold(v){if(v===hand)return;if(v)clk=pn()+off;else off=clk-pn();hand=v;if(!v){const l=[...held];held.clear();for(const f of l)raf(f);}},step(k,each){const L=[];for(let i=0;i<k;i++){clk+=1000/60;mute=true;draw();mute=false;if(each)L.push(peek());}return L;},shot(){draw();return gl.domElement.toDataURL('image/jpeg',.88);}};});
const st=()=>p.evaluate(()=>__TB.T.state()),step=(sec,each)=>p.evaluate(([k,e])=>__TB.step(k,e),[Math.round(sec*60),!!each]);
async function enter(hero){await p.evaluate(()=>__TB.hold(false));if((await st()).active){await p.evaluate(()=>__TB.T.leave3d());await p.waitForTimeout(1500);}await p.evaluate(h=>{player.hero=h;},hero);
 for(let i=0;i<30;i++){try{await p.evaluate(f=>window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),FLOOR);break;}catch(_){await p.waitForTimeout(1000);}}
 await p.waitForFunction(()=>{const s=__TB.T.state();return s.active&&s.phase==='fight';},null,{timeout:240000});await p.evaluate(()=>{__TB.hold(true);__TB.T.qa.heroInvuln(true);__TB.T.qa.freezeBoss(true);});}
// 쉬었다가(재사용 대기·남은 W 가 끝나게) 자리를 잡는다. yaw 0 = 보스(-z)를 봄
const place=async(h,boss,yaw=0,rest=13)=>{await step(rest);await p.evaluate(([h,b,y])=>{const q=__TB.T.qa;q.bossHp(1);q.heroAt(h[0],h[1]);q.bossAt(b[0],b[1]);q.look(y,-.28);},[h,boss,yaw]);await step(.7);await p.evaluate(()=>__TB.T.qa.bossHp(1));return p.evaluate(()=>__TB.peek());};
const drops=(L,h0)=>{const o=[];let h=h0;for(const s of L){if(s.hp<h-1e-6)o.push([+(s.t-L[0].t).toFixed(2),+(h-s.hp).toFixed(4)]);h=s.hp;}return o;};
const pic=async name=>{if(OUT){fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(`${OUT}/${name}.jpg`,Buffer.from((await p.evaluate(()=>__TB.shot())).split(',')[1],'base64'));}};

await enter('slayer');
{const z=await place([0,2.6],[0,-2.2]);await p.keyboard.press('r');const L=[...await step(.5,1)];await pic('r-550');L.push(...await step(.55,1));await pic('r-1050');L.push(...await step(1.2,1));const e=L[L.length-1],d=drops(L,z.hp),clips=[...new Set(L.slice(6,60).map(s=>s.clip))];
 ok('① R: 파동이 세 번 나가 보스가 세 번 맞는다(약 2%씩, 합 6%)',(e.sim?.volleys||0)-(z.sim?.volleys||0)===3&&d.length===3&&d.every(x=>near(x[1],.02,.0021)),{d,sim:e.sim});
 ok('① R: 옛 피 십자가 한 장은 나오지 않고 검기·회오리 판이 스무 장 넘게 뜬다',e.cross===z.cross&&Math.max(...L.map(s=>s.quads))>=20,{cross:e.cross-z.cross,quads:Math.max(...L.map(s=>s.quads))});
 ok('① R: 몸은 세 바퀴 도는 R 동작이고 제자리다',clips.length===1&&clips[0]==='R'&&Math.max(...L.map(s=>Math.hypot(s.hx-z.hx,s.hz-z.hz)))<.05,{clips});
 ok('① R: 끝나면 남은 판이 없다',e.quads===0,{quads:e.quads});}
{const z=await place([0,-2.2],[0,2.2],0);await p.keyboard.press('r');const L=await step(2.2,1),d=drops(L,z.hp);ok('② R 모든 방향: 등 뒤에 선 보스도 세 번 맞는다',d.length===3,{d});}
{const z=await place([0,5.4],[0,-3.2]);await p.keyboard.press('r');const L=await step(2.2,1),d=drops(L,z.hp);ok('② R 경계: 사거리(6m + 보스 몸) 밖 8.6m 는 맞지 않는다',d.length===0&&z.hp>0,{d});}
{const far=[[0,3],[0,-3.1]],z=await place(...far);await p.keyboard.down('a');const base=drops(await step(3,1),z.hp);await p.keyboard.up('a');
 const y=await place(...far);await p.keyboard.press('w');await step(.6);await p.evaluate(f=>{__TB.T.qa.heroAt(...f[0]);__TB.T.qa.bossAt(...f[1]);__TB.T.qa.bossHp(1);},far);const s0=await p.evaluate(()=>__TB.peek());await p.keyboard.down('a');const L=[...await step(1.2,1)];await pic('w-1200');L.push(...await step(1.8,1));const d=drops(L,s0.hp),mid=L[L.length-1];
 ok('③ W 뒤 7초: 벨 때마다 검기가 나가 칼이 안 닿는 6.1m 의 보스를 맞힌다(W 를 쓰기 전에는 0번)',base.length===0&&(mid.sim?.blades||0)-(y.sim?.blades||0)>=3&&d.length>=3,{base,blades:(mid.sim?.blades||0)-(y.sim?.blades||0),d});
 const M=await step(4.2,1),end=M[M.length-1],bl=end.sim?.blades||0;const N=await step(2.5,1),last=N[N.length-1];await p.keyboard.up('a');
 ok('③ W 는 7초가 지나면 꺼지고 검기가 더 나가지 않는다',mid.left>0&&end.left===0&&(last.sim?.blades||0)===bl&&last.quads===0,{left:[mid.left,end.left],blades:[bl,last.sim?.blades]});}
const s1=await p.evaluate(()=>__TB.peek());
{await place([0,2.6],[0,-2.2]);await p.keyboard.press('r');await step(.5);await enter('slayer');const z=await p.evaluate(()=>{__TB.T.qa.heroAt(0,2.6);__TB.T.qa.bossAt(0,-2.2);__TB.step(1);return __TB.peek();}),L=await step(1.6,1),d=drops(L,z.hp);
 ok('④ R 도중에 탑을 나갔다 다시 들어오면 남은 파동도 피해도 없다',z.quads===0&&!d.length&&L.every(s=>s.quads===0)&&L[L.length-1].sim?.volleys===z.sim?.volleys,{quads:z.quads,d});}
if(!E.R1813_OFF){const set=v=>p.evaluate(v=>window.__STORYWORLD_TOWER_SLAYER_R1813__.set(v),v),z=await place([0,2.2],[0,-1.4]);await p.keyboard.press('w');await step(.5);await set(false);await p.keyboard.down('a');const A=await step(1.2,1);await p.keyboard.up('a');await step(1);await p.keyboard.press('r');const L=await step(1.6,1),e=L[L.length-1],a=(await st()).active;
 ok('⑤ 경계: W 가 켜진 채 싸우는 도중에 끄면 오류 없이 옛 R(한 번, 피 십자가)로 돌아간다',a&&!e.err&&!e.serr&&A.every(s=>s.quads===0)&&e.cross===z.cross+1&&(e.sim?.volleys||0)===(z.sim?.volleys||0),{active:a,err:e.err,last:e.last,cross:e.cross-z.cross});
 await set(true);const y=await place([0,2.6],[0,-2.2]);await p.keyboard.press('r');const M=await step(2,1),d=drops(M,y.hp);ok('⑤ 경계: 다시 켜면 바로 다음 R 부터 세 번 연속이다',d.length===3,{d});}
for(const hero of ['hwando','neon']){await enter(hero);const z=await place([0,2.6],[0,-2.2]),m0=await p.evaluate(()=>window.__STORYWORLD_TOWER_SLAYER_R1813__?.inspect?.().mounts);await p.keyboard.press('r');const L=await step(2.4,1),d=drops(L,z.hp),e=L[L.length-1];
 ok(`⑥ 회귀: ${hero} 의 R 은 그대로 보스를 맞히고 슬레이어 파일은 끼어들지 않는다`,d.length>=1&&!e.sim&&e.quads===(z.quads)&&m0===(await p.evaluate(()=>window.__STORYWORLD_TOWER_SLAYER_R1813__?.inspect?.().mounts)),{d,sim:e.sim});}
const s2=await p.evaluate(()=>__TB.peek());ok('⑦ 오류 0(탑·슬레이어 파일·페이지)',!s1.err&&!s2.err&&!s1.serr&&!s2.serr&&!errs.length,{tower:[s1.err,s2.err,s2.last],slayer:[s1.serr,s2.serr,s2.slast],page:errs.slice(0,3)});
console.log(fail?`R1813 브라우저 실패 ${fail}/${n}`:`R1813 브라우저 통과 ${n}`);await b.close();process.exit(fail?1:0);
