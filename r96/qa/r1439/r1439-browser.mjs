// R1439 브라우저 검사(헤드리스 — 그래픽·실기기 검증 아님): 보스·몹이 움직일 때 걷기 그림을 쓰는지.
//  사용자 12-07 "보스-순찰자 이동할 때 모션을 안 해". 순찰자 = 사몽 S-02·RA 보스. 사몽 결전 구역에서는 R380 사몽 전용 8칸 시트(걷기 4)가 붙지만,
//  무한생존 사몽 단계(sm1006)는 층이 STORY 라 사몽 전용(DREAM) 그림이 안 붙고 기증 배우(집도의)의 정지 자세 한 장으로 미끄러졌다.
//  보스는 영웅을 4.5칸 옆에 두고 자연스럽게 쫓게 하며(R1408: 세워 두면 버그가 안 보임) 게임 시간으로 표본을 뜬다.
//  SW_URL(기본 http://127.0.0.1:4410/m0/) · ONLY(쉼표로 고른 사례 이름)
import {createRequire} from 'node:module';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',ONLY=E.ONLY?E.ONLY.split(','):null,N=+(E.N||40);
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,700):'');if(!c)fail++;};
const want=k=>!ONLY||ONLY.includes(k);
const INIT={'storyworld.r183.scene3d':JSON.stringify({on:false}),'storyworld.r790.npc':'{"on":false}','storyworld.r619.videopause':'off','storyworld.r1036.entryvideo':'off','storyworld.r309.opening':'off','storyworld.r372.rootgate':'off'};
const HOOK=()=>{const FX=/r251\/atlas|pixelfx|\/fx[\/-]|effect|vfx|\bring\b|circle|sigil|shadow|aura|blood|flame|r572|r571|dissol|burn|smoke|ink-bleed|r106fx/i;
 const de=drawEnemy;drawEnemy=function(e,...a){const c=ctx,st0=Array.isArray(c?.commands)?c.commands.length:-1;const r=de.call(this,e,...a);if(st0>=0)e.__cmds=c.commands.slice(st0).filter(k=>k?.kind==='image'&&Array.isArray(k.points)&&k.points.length>=4);return r;};
 window.__body=e=>{const R=e.__cmds;if(!R)return null;let best=null,ba=0;for(const k of R){const s=String(k.sourcePath||k.image?.src||'').replace(/^.*\/m0\//,'');if(FX.test(s))continue;const P=k.points,ar=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1]));if(ar>ba){ba=ar;best={src:s.replace(/:\d+:enemy.*$/,''),sr:(k.sourceRect||[]).map(Math.round).join(','),h:Math.abs(P[3][1]-P[0][1])};}}return best;};};
const skip=p=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
// 대상 몹을 자연 추격시키며 표본: {mv, keys(움직이는 동안 몸 그림 열쇠), srcs, hs}
async function chase(p,pick){
 const ok0=await p.evaluate(pick=>{const e=room.enemies.find(x=>x.hp>0&&new RegExp(pick).test(x.name||''));if(!e)return null;room.engaged=true;e.spawnState='active';e.hidden=false;player.invincible=1e9;player.maxHp=9e8;player.hp=9e8;
  for(const o of room.enemies)if(o!==e&&o.hp>0){o.x=-999;o.y=-999;o.speed=0;}player.x=e.x+4.5;player.y=e.y;window.__T=e;e.__L=null;window.__k=0;return e.nativeId+'|'+e.name;},pick);
 if(!ok0)return null;const s={who:ok0,mv:0,keys:{},srcs:{},hs:[]};
 for(let k=0;k<N;k++){
  const t0=await p.evaluate(()=>{try{if(modal)closePanel(true);if(storyScene)advanceScene();}catch(_){}player.hp=player.maxHp;const e=window.__T;
   if(e&&(++window.__k%9===0||Math.hypot(e.x-player.x,e.y-player.y)<1.3)){player.x=e.x+(window.__k%2?-4.5:4.5);player.y=e.y+((window.__k%3)-1)*1.2;}return time;});
  await p.waitForFunction(t=>time>t+.12,t0,{timeout:20000}).catch(()=>{});
  const o=await p.evaluate(()=>{const e=window.__T;if(!e||!(e.hp>0))return null;const b=__body(e);const L=e.__L||{x:e.x,y:e.y};const d=Math.hypot(e.x-L.x,e.y-L.y);e.__L={x:e.x,y:e.y};e.__cmds=null;return {d,atk:!!e.attack||['attack','cast','windup'].includes(e.state),b};});
  if(!o)break;if(!o.b||o.d<=0.02||o.atk)continue;s.mv++;const key=o.b.src+'#'+o.b.sr;s.keys[key]=(s.keys[key]||0)+1;s.srcs[o.b.src]=(s.srcs[o.b.src]||0)+1;s.hs.push(Math.round(o.b.h));}
 s.nkeys=Object.keys(s.keys).length;return s;}
const b=await chromium.launch();
async function page(){const ctx=await b.newContext({viewport:{width:640,height:360}});await ctx.addInitScript(I=>{for(const [k,v] of Object.entries(I))localStorage.setItem(k,v);},INIT);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,300)));await p.goto(URL,{timeout:180000});await p.locator('#campaignNew54').waitFor({timeout:180000});return {p,errs};}
const walkOK=(s,re)=>!!s&&s.mv>=6&&s.nkeys>=3&&Object.keys(s.srcs).every(x=>re.test(x));
// ① 무한생존 사몽 단계 보스 — 순찰자(S-02·RA)·봉합부인(S-01)
{const {p,errs}=await page();
 await p.locator('#survivalStartR600').click();await p.locator('[data-r600diff="easy"]').click();await p.locator('[data-r600hero="hwando"]').click();await p.locator('#r600Go').click();
 const ready=()=>p.waitForFunction(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;return Z.here()&&!loading&&Z.state().ready;},null,{timeout:240000,polling:200});await ready();await p.evaluate(HOOK);
 for(const [name,i,re,pick] of [['survival-S02-patroller',58,/samong-patroller-boss-v1/,'^순찰자$'],['survival-RA-patroller',64,/samong-patroller-boss-v1/,'^순찰자$'],['survival-S01-hostess',57,/samong-hostess-boss-v1/,'^봉합부인$']]){
  if(!want(name))continue;
  await p.evaluate(i=>window.__STORYWORLD_SURVIVAL_R600__.qaGo(i),i);await p.waitForTimeout(300);await ready();
  const st=await p.evaluate(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}const f=Z.qaBossIn?Z.qaBossIn():undefined;return {id:Z.state().id,hook:typeof Z.qaBossIn,boss:f?f.name:null,dream:f?f.r1439Dream||null:null};});
  const s=st.boss?await chase(p,pick):null;
  ok(name+': 무한생존 '+st.id+' 보스가 움직이는 동안 사몽 전용 걷기 시트(열쇠 3개 이상)로 그려진다',walkOK(s,re),{st,mv:s?.mv,nkeys:s?.nkeys,srcs:s?.srcs});
 }
 ok('무한생존 페이지 오류 없음',errs.length===0,errs.slice(0,3));await p.context().close();}
// ② 회귀 — 사몽 결전 구역 순찰자(원래 정상), 스토리 집도의(원래 그림 그대로)
{const {p,errs}=await page();
 await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip(p);
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip(p);await p.evaluate(HOOK);
 if(want('samong-S02-8')){await p.evaluate(async()=>{const SM=__STORYWORLD_SAMONG_R103__;await SM.go(SM.episodes.findIndex(e=>e.key==='S-02'),null,{zone:'sz115-S02-8'});});await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);await p.waitForTimeout(800);await skip(p);
  const s=await chase(p,'^순찰자$');ok('samong-S02-8: 사몽 결전 구역 순찰자는 그대로 사몽 전용 걷기 시트',walkOK(s,/samong-patroller-boss-v1/),{mv:s?.mv,nkeys:s?.nkeys,srcs:s?.srcs});}
 if(want('story-ep1a08')){await p.evaluate(()=>enterRegion('ep1a08',null,{layer:'STORY',restore:true}));await p.waitForFunction(()=>!loading&&room?.id==='ep1a08',null,{timeout:150000});await skip(p);
  const who=await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='mb-ep1a08');return e?e.name:null;});
  const s=who?await chase(p,'^'+who.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$'):null;
  ok('story-ep1a08: 스토리 층 집도의(mb-ep1a08)는 사몽 순찰자 그림으로 바뀌지 않는다',!!s&&s.mv>=3&&!Object.keys(s.srcs).some(x=>/samong-patroller/.test(x)),{who,mv:s?.mv,srcs:s?.srcs});}
 ok('스토리·사몽 페이지 오류 없음',errs.length===0,errs.slice(0,3));}
await b.close();console.log(fail?`R1439 browser: ${fail} FAIL`:'R1439 browser: all PASS');process.exit(fail?1:0);
