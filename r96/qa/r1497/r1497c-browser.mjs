// R1497c 헌터 E(회피 도약) Dots 프레임 시트 적용 검사 — 사용자 12-19 "원거리영웅은 분신 없이 이펙트만, 이펙트가 없으면 Dots 협업 프레임 애니메이션".
//  ① 오버레이(__STORYWORLD_HUNTER_E_R1497C__)가 있고 시트 2장(burst·trail) 경로·sha 가 Dots 원본과 같으며, 받은 파일 바이트도 그 sha 다.
//  ② 실제 게임에서 헌터로 E 를 누르면 한 번 재생되고 두 시트가 실제 그리기 명령에 들어간다(sourcePath). 같은 시전의 원천 정지 그림(warning·flight)은 빠진다.
//     궤적은 가장 가까운 적의 반대쪽(회피 방향)을 본다.
//  ③ 분신(R767)은 0 (R1497b 회귀).
//  ④ 다른 원거리 영웅(서하 E)은 R292 seoha:e 그대로, 헌터 시트가 서하에 새지 않는다.
//  ⑥ 몸 가림: 궤적이 R350 가림 비율 25% 아래, 발밑 깃털은 바닥(몸 뒤) 그림.
//  ⑦ 심사(12-29 8.04 보류) 반영: 실제 렌더러가 받은 알파(R1369·R350 등 모두 지난 뒤) — 깃털 가장 진한 칸 .55~.666, 궤적 시작점은 영웅 발밑 .45칸 안.
//  ⑧ 자동 순간이동 켬(storyworld.r1194.autoMove=1): 궤적은 출발 자리에서 도착 자리 쪽을 보고, 깃털은 출발 자리 .6칸 안.
//  ⑨ 2차 심사(12-29 8.33) 반영: 궤적 방향 = 실제 회피 방향(엔진 dash: 누른 방향 → 7칸 안 적 반대 → 겨눈 쪽). 순간이동 켬에서
//     방향키(←)를 누른 채 E, 적이 없는 곳(모두 30칸 밖)에서 E — 둘 다 궤적 방향과 실제 이동 방향 차 .35 rad 안.
//  ⑤ 끄기(storyworld.r292.fx off)면 헌터 시트도 안 그리고 원천 그림을 빼지 않는다. 페이지 오류 0.
// 사용: URL=http://127.0.0.1:4410/m0/ node r96/qa/r1497/r1497c-browser.mjs
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const URL=process.env.URL||'http://127.0.0.1:4410/m0/';
const SHA={e:'a674082770e34968e69106037840d569fe021c5d8c86811c2142f9b67d3c7c56',eBurst:'c02e2692cafa58e5eca4a1ec068f2b96395152918861d2d29f4ae0190c891c18'};
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
async function run(hero,fxOff,auto,opt={}){
 const ctx=await b.newContext({viewport:{width:960,height:540}});
 await ctx.addInitScript(o=>{try{localStorage.setItem('storyworld.r1487.towerView','quarter');localStorage.setItem('storyworld.r663.skillgrowth','{"on":false}');if(o.f)localStorage.setItem('storyworld.r292.fx','{"on":false}');localStorage.setItem('storyworld.r1194.autoMove',o.a?'1':'0');}catch(_){}},{f:fxOff,a:!!auto});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
 await p.goto(URL+'?tower=2');await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
 const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 await p.evaluate(async h=>{await ensureImages(heroPaths(h));player.hero=h;window.__STORYWORLD_PERSONA_HERO_R1113__?.setForm?.(false);},hero);
 await p.waitForTimeout(2500);await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();
 await p.evaluate(()=>{player.invincible=1e9;window.__src={};window.__clones=0;const C=window.__STORYWORLD_CLONE_R767__;let last=0;
  setInterval(()=>{const l=C?C.list():[];for(const c of l)if(c.t0>last){window.__clones++;}if(l.length)last=Math.max(last,...l.map(c=>c.t0));},16);
  const DC=window.StoryPhase1.DrawCommands.prototype,fb=DC.finish;DC.finish=function(...a){try{for(const c of this.commands){const s=String(c.sourcePath||'');const m=s.match(/(r292\/fx\/|r1497c\/)(.*)$/);if(m)window.__src[m[2]]=(window.__src[m[2]]||0)+1;}}catch(_){}return fb.apply(this,a);};});
 const en=await p.evaluate(()=>{const b=room.enemies.find(e=>e.hp>0);return b?[b.x,b.y]:null;});
 if(en)await p.evaluate(([x,y])=>{player.x=x+2.5;player.y=y+2.5;},en);
 if(opt.noEnemy)await p.evaluate(()=>{for(const e of room.enemies){e.x+=40;e.y+=40;e.speed=0;}});
 await p.waitForTimeout(1200);
 await p.evaluate(()=>{const Hx=window.__STORYWORLD_HUNTER_E_R1497C__;if(!Hx)return;const iv=setInterval(()=>{const l=Hx.inspect().list;if(l.length&&!window.__h1497cPlay){const en=room.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-l[0].x,a.y-l[0].y)-Math.hypot(b.x-l[0].x,b.y-l[0].y))[0];window.__h1497cPlay={x:l[0].x,y:l[0].y,a:l[0].worldAngle,ex:en?.x,ey:en?.y};}},10);});
 await p.evaluate(()=>{window.__veil=[];window.__vhero=0;setInterval(()=>{const v=window.__STORYWORLD_HERO_VISIBILITY_R350__?.inspect?.();const A=window.__STORYWORLD_HUNTER_E_R1497C__;if(!v||!A||!A.inspect().list.length)return;window.__vhero++;for(const x of v.lastVeiled||[])if(/r1497c/.test(x[0]))window.__veil.push([x[0].split(':')[1].replace('plume','burst'),x[2]]);},20);});

 await p.evaluate(()=>{window.__fa={burst:0,trail:0,bfr:{},tstart:[],bpos:[]};const unit=()=>(typeof TILE==='number'?TILE:32)*(typeof zoom==='number'?zoom:1);
  const look=cmds=>{try{const A=window.__STORYWORLD_HUNTER_E_R1497C__;const L=A?A.inspect().list:[];if(!L.length)return;const fr=L[0].frame;const S=window.__STORYWORLD_PHASE1__.controller.state.three,pw=S.commands.projection?.width,sc=pw&&typeof W==='number'&&W>0?pw/W:1;
   let tmin=Infinity;for(const c of cmds){const id=String(c?.owner?.id||'');if(!/^r1497c:/.test(id)||c.kind!=='image')continue;const k0=id.split(':')[1],k=k0==='plume'?'burst':k0,a=c.style?.globalAlpha??1;
    if(a>window.__fa[k])window.__fa[k]=a;if(k==='burst'&&fr!=null)window.__fa.bfr[fr]=Math.max(window.__fa.bfr[fr]||0,a);
    const P=c.points;if(!Array.isArray(P)||P.length<4)continue;const L0=L[0],f=project(L0.x,L0.y),fx=f.x*sc,fy=f.y*sc,u=unit()*sc;
    if(k==='trail'){const m1=[(P[0][0]+P[3][0])/2,(P[0][1]+P[3][1])/2],m2=[(P[1][0]+P[2][0])/2,(P[1][1]+P[2][1])/2];const d=Math.min(Math.hypot(m1[0]-fx,m1[1]-fy),Math.hypot(m2[0]-fx,m2[1]-fy))/u;tmin=Math.min(tmin,d);}
    else{let cx=0,cy=0;for(const q of P){cx+=q[0];cy+=q[1];}cx/=P.length;cy/=P.length;window.__fa.bpos.push(+(Math.hypot(cx-fx,(cy-fy))/u).toFixed(3));}}if(tmin<Infinity)window.__fa.tstart.push(+tmin.toFixed(3));/* 궤적은 조각 여럿 — 발밑에 가장 가까운 조각 끝 */}catch(e){window.__faErr=String(e);}};
  const S=window.__STORYWORLD_PHASE1__.controller.state.three.commands;const wrap=fn=>{const w=function(cmds,...a){const r=fn.apply(this,[cmds,...a]);look(cmds);return r;};w.r1497probe=true;return w;};
  if(Object.prototype.hasOwnProperty.call(S,'render'))S.render=wrap(S.render);else{const P=Object.getPrototypeOf(S);S.render=wrap(P.render);}});
 const dep=await p.evaluate(()=>[player.x,player.y]);
 if(opt.arrow)await p.keyboard.down(opt.arrow);
 await p.keyboard.down('e');await p.waitForTimeout(400);await p.keyboard.up('e');
 if(opt.arrow){await p.waitForTimeout(300);await p.keyboard.up(opt.arrow);}
 await p.waitForFunction(()=>{const s=window.__STORYWORLD_SKILL_FX_R292__?.inspect?.().stats;return s&&Object.keys(s.plays).some(k=>/:e$/.test(k));},null,{timeout:20000}).catch(()=>{});
 await p.waitForTimeout(2500);
 const r=await p.evaluate(async()=>{const F=window.__STORYWORLD_SKILL_FX_R292__,Hx=window.__STORYWORLD_HUNTER_E_R1497C__;const dig=async u=>{const b=await (await fetch(u)).arrayBuffer();return [...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');};
  const sheets=Hx?Hx.sheets:null,files=sheets?{burst:await dig(sheets.burst.path),trail:await dig(sheets.trail.path)}:null;
  const ins=Hx?Hx.inspect():null;const veil=window.__veil||[],vhero=window.__vhero|0;const en=room.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];
  return {fa:window.__fa,faErr:window.__faErr||null,pos:[player.x,player.y],veil,vhero,sheets,files,ins,stats:F.inspect().stats,src:window.__src,clones:window.__clones,enemy:en?[en.x,en.y]:null,lastPlay:window.__h1497cPlay||null};});
 r.dep=dep;await ctx.close();return {r,errs};
}
const H=await run('hunter',false);
const R=H.r,SH=R.sheets;
ok(!!SH&&SH.burst.sha256===SHA.eBurst&&SH.trail.sha256===SHA.e&&/r1497c\/hunter-e-plume\.webp$/.test(SH.burst.path)&&/r1497c\/hunter-e-trail\.webp$/.test(SH.trail.path),'① 오버레이 시트 2장 경로·sha = Dots 원본 '+JSON.stringify(SH&&{b:SH.burst.path,t:SH.trail.path}));
ok(!!R.files&&R.files.burst===SHA.eBurst&&R.files.trail===SHA.e,'① 받은 파일 바이트 sha 일치 '+JSON.stringify(R.files&&{b:R.files.burst.slice(0,8),t:R.files.trail.slice(0,8)}));
ok(!!R.ins&&R.ins.stats.plays===1,'② 헌터 E 한 번 → 한 번 재생 '+JSON.stringify(R.ins&&R.ins.stats));
ok((R.src['hunter-e-plume.webp']|0)>0&&(R.src['hunter-e-trail.webp']|0)>0,'② 두 시트가 실제 그리기 명령에 들어감 '+JSON.stringify(R.src));
ok(!!R.ins&&R.ins.stats.hidden>=2,'② 같은 시전의 원천 정지 그림(warning·flight) 뺌 hidden='+(R.ins&&R.ins.stats.hidden));
{const L=R.lastPlay;const esc=L&&Number.isFinite(L.ex)?Math.atan2(L.y-L.ey,L.x-L.ex):null;const d=esc==null?9:Math.abs(Math.atan2(Math.sin(L.a-esc),Math.cos(L.a-esc)));
 ok(d<.05,'② 궤적 = 가장 가까운 적의 반대쪽(회피 방향) 차 '+d.toFixed(3)+' rad');}
{const tr=R.veil.filter(v=>v[0]==='trail').map(v=>v[1]),bu=R.veil.filter(v=>v[0]==='burst');
 ok(R.vhero>0&&tr.every(f=>f<=.25),'⑥ 궤적이 영웅 몸 상자를 25% 넘게 덮지 않음(R350 가림 비율, 재생 중 표본 '+R.vhero+') 최대 '+(tr.length?Math.max(...tr):0));
 ok(bu.length===0,'⑥ 발밑 깃털은 바닥 그림이라 R350 가림 대상 아님 '+JSON.stringify(bu.slice(-2)));}

{const F=R.fa||{},bm=Math.max(0,...Object.values(F.bfr||{}));
 ok(bm>=.55&&bm<=.6665,'⑦ 깃털 가장 진한 칸의 실제 그려진 알파 .55~.666 = '+bm.toFixed(3)+' 칸별 '+JSON.stringify(F.bfr)+(R.faErr?' err '+R.faErr:''));
 const ts=F.tstart||[];ok(ts.length>0&&Math.max(...ts)<=.45,'⑦ 궤적 시작점이 영웅 발밑 .45칸 안 최대 '+(ts.length?Math.max(...ts):'없음'));}
ok(R.clones===0,'③ 헌터 E 분신 0 (R1497b 회귀) clones='+R.clones);
ok(H.errs.length===0&&!(R.ins&&R.ins.stats.errors),'헌터 페이지·오버레이 오류 0 '+JSON.stringify(H.errs.slice(0,2)));

const A=await run('hunter',false,true);
{const R2=A.r,L=R2.lastPlay,dx=R2.pos[0]-R2.dep[0],dy=R2.pos[1]-R2.dep[1],mv=Math.hypot(dx,dy);const d=L&&mv>.3?Math.abs(Math.atan2(Math.sin(L.a-Math.atan2(dy,dx)),Math.cos(L.a-Math.atan2(dy,dx)))):9;
 ok(mv>.3&&d<.35,'⑧ 순간이동 켬: 영웅 이동 '+mv.toFixed(2)+'칸, 궤적 방향과 도착 방향 차 '+d.toFixed(2)+' rad');
 const bp=R2.fa?.bpos||[];ok(!!L&&Math.hypot(L.x-R2.dep[0],L.y-R2.dep[1])<.6&&bp.length>0,'⑧ 순간이동 켬: 깃털·궤적은 출발 자리에서 '+(L?Math.hypot(L.x-R2.dep[0],L.y-R2.dep[1]).toFixed(2):'없음')+'칸');
 ok(A.errs.length===0,'⑧ 순간이동 켬 페이지 오류 0 '+JSON.stringify(A.errs.slice(0,2)));}

const ang=(R2)=>{const L=R2.lastPlay,dx=R2.pos[0]-R2.dep[0],dy=R2.pos[1]-R2.dep[1],mv=Math.hypot(dx,dy);const d=L&&mv>.3?Math.abs(Math.atan2(Math.sin(L.a-Math.atan2(dy,dx)),Math.cos(L.a-Math.atan2(dy,dx)))):9;return {mv,d};};
for(const [name,opt] of [['방향키 ← 누른 채',{arrow:'ArrowLeft'}],['적 없는 곳',{noEnemy:true}]]){const X=await run('hunter',false,true,opt);const q=ang(X.r);
 ok(q.mv>.3&&q.d<.35,'⑨ 순간이동 켬·'+name+' E: 영웅 이동 '+q.mv.toFixed(2)+'칸, 궤적 방향과 실제 이동 방향 차 '+q.d.toFixed(2)+' rad');
 ok(X.errs.length===0,'⑨ '+name+' 페이지 오류 0 '+JSON.stringify(X.errs.slice(0,2)));}
const S=await run('seoha',false);
ok((S.r.stats.plays['seoha:e']|0)>=1,'④ 서하 E 는 seoha/e 그대로 '+JSON.stringify(S.r.stats.plays));
ok(!(S.r.src['hunter-e-plume.webp']|0)&&!(S.r.src['hunter-e-trail.webp']|0)&&!(S.r.ins&&S.r.ins.stats.plays),'④ 헌터 시트가 서하에 안 샘 '+JSON.stringify(S.r.src));
ok(S.r.clones===0,'④ 서하 E 분신 0 clones='+S.r.clones);
const O=await run('hunter',true);
ok(!(O.r.src['hunter-e-plume.webp']|0)&&!(O.r.src['hunter-e-trail.webp']|0)&&!(O.r.ins&&O.r.ins.stats.hidden),'⑤ 끄기면 헌터 시트 안 그리고 원천 그림 안 뺌 '+JSON.stringify(O.r.src));
ok(S.errs.length===0&&O.errs.length===0,'서하·끄기 페이지 오류 0');
await b.close();console.log(fails?`R1497c FAIL ${fails}`:'R1497c PASS');process.exit(fails?1:0);
