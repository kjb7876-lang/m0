// R1785 브라우저 검사: 무한생존에서 로스터 10명의 분신·기술 그림 전수
//  SW_URL=http://127.0.0.1:4396/ node r1785-browser.mjs [영웅,영웅…]   (빌드 결과를 정적 서버로 띄운 뒤. OUT=폴더 를 주면 장면 그림을 남긴다)
//  프레임을 한 걸음씩 직접 돌려 그 순간 Three.js 로 넘어간 최종 그리기 명령을 읽는다(헤드리스 소프트웨어 렌더링, 실제 GPU 아님).
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const URL0=process.env.SW_URL||'http://127.0.0.1:4396/',OUT=process.env.OUT||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
const HEROES=(process.argv[2]||'slayer,hwando,seoha,neon,michaela,lauren,hunter,gunner,ego,persona').split(',');
const baseOf=h=>({ego:'hwando',persona:'lauren'}[h]||h);let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,500)));};
const b=await chromium.launch({args:['--disable-dev-shm-usage']}),cx=await b.newContext({viewport:{width:960,height:540}});
await cx.addInitScript(()=>{for(const [k,v] of [['storyworld.r790.npc','{"on":false}'],['storyworld.r183.scene3d','{"on":false}'],['storyworld.r663.skillgrowth','{"on":false}']])localStorage.setItem(k,v);
 const real=requestAnimationFrame.bind(window),Q=window.__Q={cb:new Map(),id:1,man:false,at:0};window.requestAnimationFrame=f=>{const i=Q.id++;Q.cb.set(i,f);return i;};window.cancelAnimationFrame=i=>{Q.cb.delete(i);};
 Q.run=s=>{Q.at=s;const L=[...Q.cb.values()];Q.cb.clear();for(const f of L)try{f(s);}catch(e){console.error(e);}};const pump=()=>{if(!Q.man)Q.run(Math.max(Q.at+1,performance.now()));real(pump);};real(pump);Q.step=ms=>Q.run(Q.at+ms);});
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,240)));
await p.goto(URL0,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
await p.evaluate(h=>window.__STORYWORLD_SURVIVAL_R600__.start(h,'normal'),baseOf(HEROES[0]));await p.waitForFunction(()=>!loading&&player&&room,null,{timeout:150000});
const calm=()=>p.evaluate(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}try{const c=document.getElementById('r600Pick0');if(c&&modal)c.click();}catch(_){}try{if(modal)closePanel(true);}catch(_){}player.hp=maxHP();player.invincible=0;try{Z.qaCoreHp?.(1e9);}catch(_){}});
await calm();await p.evaluate(()=>window.__STORYWORLD_CHEAT777__?.activate?.('777'));await p.waitForFunction(()=>!loading,null,{timeout:100000});await calm();
await p.waitForFunction(()=>window.__STORYWORLD_HWANDO3D_R1302__.inspect().shown===true,null,{timeout:90000});
await p.evaluate(()=>{auto=false;const T=window.__STORYWORLD_PHASE1__.controller.state.three,sc=T.commands,cur=sc.render,K=window.__K={rows:[]};
 const w=function(cmds){const r=cur.apply(this,arguments);try{K.rows=[];K.kinds=[...new Set(cmds.map(c=>c?.kind))];K.rings=cmds.filter(c=>c?.kind==='stroke'&&c.style?.strokeStyle==='#c4e3db').length;const h=actorHeight(),t0=project(player.x,player.y),t1=project(player.x+1,player.y),tile=Math.hypot(t1.x-t0.x,t1.y-t0.y);
  for(const c of cmds){const o=c?.owner||{};if(c?.kind!=='image'||!Array.isArray(c.points)||!(o.kind==='hero'||/^r(350|448):(ghost|over):hero/.test(String(o.id))))continue;const xs=c.points.slice(0,4).map(q=>q[0]),ys=c.points.slice(0,4).map(q=>q[1]),H=Math.max(...ys)-Math.min(...ys),s=String(c.sourcePath||''),q=project(o.x,o.y),mx=(Math.min(...xs)+Math.max(...xs))/2;
   const sigil=/barrier/.test(s),body=!sigil&&!/sigil|aura|glow|shield|effect|\/fx|thread|r100\/sig-|r1139\/ego\//.test(s)&&H>h*.55&&H<h*3.2;K.rows.push({sigil,body,ghost:o.kind!=='hero',ink:!!o.r945Clone,out:c.r409Outlined||null,s:s.slice(-90),x:o.x,y:o.y,off:(mx-q.x)/tile,offP:(mx-t0.x)/tile,a:c.style?.globalAlpha??1});}}catch(e){K.err=String(e);}return r;};
 for(const k of Object.keys(cur))w[k]=cur[k];w.__r1304=true;sc.render=w;
 const base=tick;tick=function(){const r=base.apply(this,arguments);for(const e of room.enemies){if(K.pin&&e===K.pin.e){e.x=K.pin.x;e.y=K.pin.y;e.hp=e.maxHp=1e8;e.speed=0;e.attack=null;e.rangedWindup=0;e.visible=true;}else if(e.hp>0){e.x=player.x+300;e.y=player.y+300;e.visible=false;e.speed=0;}}return r;};
 K.place=(dx,dy)=>{const e=room.enemies.find(v=>v.hp>0&&!v.boss&&!/둥지/.test(v.name))||room.enemies.find(v=>v.hp>0);K.pin={e,x:player.x+dx,y:player.y+dy};};
 K.ready=()=>{player.attackCD=player.specialCD=player.ultimateCD=player.blinkCD=0;try{window.__STORYWORLD_SKILLS_R181__?.resetCooldowns?.();}catch(_){}};
 K.look=()=>{const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return {shown:i.shown,op:i.opacity,P:[player.x,player.y],clones:window.__STORYWORLD_CLONE_R767__.list().map(c=>[c.x,c.y,c.alpha]),rows:K.rows,kinds:K.kinds,rings:K.rings,err:K.err};};window.__Q.man=true;});
// 그림은 그 걸음과 같은 순간에 떠야 한다(WebGL 버퍼는 다음 순간 비워진다)
const step=async(ms=66,name='')=>{const [v,img]=await p.evaluate(([ms,pic])=>{player.hp=maxHP();window.__Q.step(ms);const v=window.__K.look();return [v,pic?window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement.toDataURL('image/jpeg',.92):null];},[ms,!!(OUT&&name)]);if(img)fs.writeFileSync(path.join(OUT,name+'.jpg'),Buffer.from(img.split(',')[1],'base64'));return v;};
// 한 장면의 흠: 분신 자리 밖 몸 · 영웅 자리에 겹친 2D 몸 · 몸 없는 분신 · 불투명한 분신 · 분신의 흰 테두리·유령 · 결계 원 찌꺼기 · 분신 발밑의 '내 위치' 타원 · 남은 자리표
function flaws(v){const f=[],B=v.rows.filter(r=>r.body);
 for(const r of B){const d=Math.hypot(r.x-v.P[0],r.y-v.P[1]);if(Math.abs(r.off)>1.1)f.push('자리 밖 '+r.off.toFixed(1)+'칸 '+r.s);else if(v.shown&&d<.3&&!r.ink&&!v.clones.some(c=>Math.hypot(c[0]-r.x,c[1]-r.y)<.06))f.push((r.ghost?'영웅 위 2D 유령 ':'영웅 위 2D 몸 ')+r.s);if(d>.3&&!r.ink&&r.ghost)f.push('분신 유령 '+r.s);}
 for(const c of v.clones){const own=B.filter(r=>!r.ghost&&!r.ink&&Math.hypot(r.x-c[0],r.y-c[1])<.06&&Math.abs(r.off)<=1.1);if(c[2]>0&&own.length!==1&&!v.clones.some(q=>q!==c&&Math.hypot(q[0]-c[0],q[1]-c[1])<.06))f.push('분신 몸 '+own.length+'장');if(own.some(r=>r.a>c[2]+.01))f.push('분신이 불투명 '+own[0].a);if(own.some(r=>r.out))f.push('분신 흰 테두리');if(own.some(r=>/-(front|back)\.|directions-[a-z-]*(front|back)/.test(r.s)))f.push('분신이 앞·뒤 그림 '+own[0].s);}
 if(v.shown&&v.rows.some(r=>r.sigil&&(r.ghost||Math.hypot(r.x-v.P[0],r.y-v.P[1])>.3)&&!r.ink))f.push('결계 원 찌꺼기');
 if(v.rings>1)f.push('내 위치 타원 '+v.rings+'개');
 if(v.kinds?.includes('r1785'))f.push('자리표 남음');if(v.err)f.push(v.err);return f;}
for(const h of HEROES){await calm();
 await p.evaluate(async([h,base])=>{try{await ensureImages(heroPaths(base));}catch(_){}player.personaHeroR1113=h==='persona';player.egoSovereignR1046=h==='ego';player.hero=base;player.moving=false;player.attackAnim=0;for(let i=0;i<8;i++){window.__Q.step(66);await new Promise(r=>setTimeout(r,60));}},[h,baseOf(h)]);
 let v=null;for(let i=0;i<60;i++){v=await step();if(v.shown)break;await p.waitForTimeout(250);}ok(h+': 3D 영웅이 보인다',v?.shown,v&&{shown:v.shown});
 // ① 분신 셋(잔상 둘 + 본체 하나, 슬레이어 R 과 같은 모양)
 await p.evaluate(()=>{window.__K.place(3,-3);const C=window.__STORYWORLD_CLONE_R767__;C.spawn(player.x+1.2,player.y-1.2,{life:.6,alpha:.3,dir:'right'});C.spawn(player.x+2.1,player.y-2.1,{life:.6,alpha:.3,dir:'right'});C.spawn(player.x+3,player.y-3,{life:.6,alpha:.65,dir:'right'});});
 let F=[];for(let i=0;i<4;i++){v=await step(66,i===1?h+'-clones':'');F.push(...flaws(v));}ok(h+': 분신 셋이 저마다 제자리에 몸 한 장, 영웅은 3D 하나',v.clones.length===3&&!F.length,{n:v.clones.length,F:[...new Set(F)]});
 for(let i=0;i<8;i++)await step();
 // ② 공격과 기술 Q·W·E·R (먼 적)
 for(const act of ['A','q','w','e','r']){await calm();await p.evaluate(()=>{for(let i=0;i<16;i++)tick(.066);window.__Q.step(66);window.__K.place(3,-3);window.__K.ready();});
  await p.evaluate(a=>{if(a==='A')basicAttack(true);else if(a==='q')special();else window.__STORYWORLD_WER__.cast(a,false);},act);F=[];let hid=0,live=0;const N=act==='r'?(h==='slayer'?26:12):9;
  for(let i=0;i<N;i++){v=await step(80,i%2===0?`${h}-${act}-${i}`:'');F.push(...flaws(v));if(!v.shown)hid++;live+=v.clones.length;}
  ok(`${h}: ${act} — 이상한 2D 영웅 그림 없음 (분신 ${live}번 확인)`,!F.length&&hid===0,{hid,F:[...new Set(F)]});}
 if(h==='hwando'){await calm();await p.evaluate(()=>{for(let i=0;i<16;i++)tick(.066);window.__K.place(1.05,-1.05);window.__K.ready();window.__STORYWORLD_HWANDO_INK_R945__.force('clones');basicAttack(true);});F=[];let most=0;for(let i=0;i<8;i++){v=await step(80,i===6?'hwando-ink':'');F.push(...flaws(v));most=Math.max(most,new Set(v.rows.filter(r=>r.ink&&r.body).map(r=>r.x.toFixed(1)+','+r.y.toFixed(1))).size);}
  ok('hwando: 수묵 분신 7체가 저마다 제자리(R945)',most>=7&&!F.length,{most,F:[...new Set(F)]});}}
ok('페이지 오류 0',errs.length===0,errs.slice(0,3));await b.close();console.log(`R1785 browser: ${n-bad}/${n}`);process.exit(bad?1:0);
