// R1788 전수조사(CI 밖): 무한생존에서 영웅 10명이 배치 영웅 넷과 함께 싸우는 동안 2D 영웅 그림이 어떻게 그려지는지 칸마다 잰다.
//  동작: 이어 때리기 · 걸으며 때리기 · Q·W·E·R(걸으며) · 회피(S) · 막기(D) · 맞기 · 영웅마다의 확률 패시브.
//  SW_URL=http://127.0.0.1:4396/ OUT=/tmp/shots node r96/qa/r1788/r1788-census.mjs slayer   → 흠 목록 + 동작마다 그림 줄(OUT)
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const BASE=process.env.SW_URL||'http://127.0.0.1:4396/',OUT=process.env.OUT||'',H=process.argv[2]||'slayer',ONLY=(process.argv[3]||'').split(',').filter(Boolean),DPR=Number(process.env.DPR||2);if(OUT)fs.mkdirSync(OUT,{recursive:true});
const ALL=['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner','ego','persona'],baseOf=h=>({ego:'hwando',persona:'lauren'}[h]||h);
// 조종 영웅과 다른 넷(형상 영웅은 밑몸이 같은 영웅을 부를 수 없다)
const k0=ALL.indexOf(H),FRIENDS=[];for(let i=1;FRIENDS.length<4;i++){const h=ALL[(k0+i*(process.env.STRIDE?Number(process.env.STRIDE):1))%10];if(baseOf(h)!==baseOf(H)&&!FRIENDS.some(f=>baseOf(f)===baseOf(h)))FRIENDS.push(h);}
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,900)));};
const b=await chromium.launch({args:['--disable-dev-shm-usage']}),cx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:DPR});
await cx.addInitScript(()=>{for(const [k,v] of [['storyworld.r790.npc','{"on":false}'],['storyworld.r183.scene3d','{"on":false}'],['storyworld.r663.skillgrowth','{"on":false}']])localStorage.setItem(k,v);
 let s=11;Math.random=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};
 const real=requestAnimationFrame.bind(window),Q=window.__Q={cb:new Map(),id:1,man:false,at:0};window.requestAnimationFrame=f=>{const i=Q.id++;Q.cb.set(i,f);return i;};window.cancelAnimationFrame=i=>{Q.cb.delete(i);};
 Q.run=s=>{Q.at=s;const L=[...Q.cb.values()];Q.cb.clear();for(const f of L)try{f(s);}catch(e){console.error(e);}};const pump=()=>{if(!Q.man)Q.run(Math.max(Q.at+1,performance.now()));real(pump);};real(pump);Q.step=ms=>Q.run(Q.at+ms);});
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,240)));
await p.goto(BASE,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
await p.evaluate(h=>window.__STORYWORLD_SURVIVAL_R600__.start(h,'normal'),baseOf(H));await p.waitForFunction(()=>!loading&&player&&room,null,{timeout:150000});
const calm=()=>p.evaluate(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}for(let i=0;i<4&&modal;i++){try{const c=document.getElementById('r600Pick0');if(c)c.click();}catch(_){}try{if(modal)closePanel(true);}catch(_){}}player.hp=maxHP();try{Z.qaCoreHp?.(1e9);}catch(_){}});
await calm();await p.evaluate(()=>window.__STORYWORLD_CHEAT777__?.activate?.('777'));await p.waitForFunction(()=>!loading,null,{timeout:100000});await calm();
await p.waitForFunction(()=>window.__STORYWORLD_HWANDO3D_R1302__.inspect().shown===true,null,{timeout:120000});
await p.evaluate(([H,FRIENDS])=>{auto=false;player.personaHeroR1113=H==='persona';player.egoSovereignR1046=H==='ego';const D=window.__STORYWORLD_HERO_DEFENSE_R720__;
 for(let i=0;i<14;i++)window.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__.eastClear(window.__STORYWORLD_SURVIVAL_R600__.wings.S(),i);D.qaGive(1e8);window.__STORYWORLD_PASSIVE_UNLOCK_R1025__.set(false);
 const c=room.survivalR600.centre,P=[[-2.1,.3],[.2,-2.2],[2.2,.4],[.1,2.3]];let spots=null;for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){const t=(x,y)=>[x*a-y*b,x*b+y*a],h=t(-3.2,.6),L=P.map(q=>t(...q)).map(q=>[c.x+h[0]+q[0],c.y+h[1]+q[1]]);if(!blocked(c.x+h[0],c.y+h[1],.5)&&L.every(q=>!blocked(q[0],q[1],.4))){player.x=c.x+h[0];player.y=c.y+h[1];spots=L;break;}}
 const T=window.__STORYWORLD_PHASE1__.controller.state.three,sc=T.commands,cur=sc.render,K=window.__K={rows:[],home:[player.x,player.y],pins:[],spots:spots||P.map(q=>[player.x+q[0],player.y+q[1]])};
 const NB=/barrier|sigil|\/sig-|aura|glow|shield|trail|effect|\/fx|thread/;
 const w=function(cmds){const r=cur.apply(this,arguments);try{const h=actorHeight(),t0=project(player.x,player.y),t1=project(player.x+1,player.y),tile=Math.hypot(t1.x-t0.x,t1.y-t0.y);K.frame=(K.frame||0)+1;K.clones=window.__STORYWORLD_CLONE_R767__.list().map(c=>[c.x,c.y,c.alpha]);K.rows=[];
  for(const c of cmds){const o=c?.owner||{};if(c?.kind!=='image'||!Array.isArray(c.points)||!(o.kind==='hero'||/^r(350|448):(ghost|over):hero/.test(String(o.id))))continue;
   const xs=c.points.slice(0,4).map(q=>q[0]),ys=c.points.slice(0,4).map(q=>q[1]),hh=Math.max(...ys)-Math.min(...ys),s=String(c.sourcePath||''),q=project(o.x,o.y),mx=(Math.min(...xs)+Math.max(...xs))/2;
   if(NB.test(s)||hh<h*.5||hh>h*3.4)continue;const art=String(c.immutableTint?.path||c.image?.__storyworldStaticSource?.path||c.image?.src||s);K.rows.push({s:s.replace(/^https?:\/\/[^/]+\//,'').slice(-100),art:art.replace(/^https?:\/\/[^/]+\//,'').replace(/:hero:[^:]*(:[ab])?$/,'').slice(-90),x:o.x,y:o.y,h:hh/h,off:(mx-q.x)/tile,foot:(Math.max(...ys)-q.y)/tile,a:c.style?.globalAlpha??1,ghost:o.kind!=='hero',ally:!!o.r720Ally,clone:!!o.r945Clone&&!o.r720Ally,role:c.spatialRole||'',flip:c.points[1][0]<c.points[0][0],f:String(c.style?.filter||'none').slice(0,60)});}}catch(e){K.err=String(e);}return r;};
 for(const k of Object.keys(cur))w[k]=cur[k];w.__r1304=true;sc.render=w;
 const base=tick;tick=function(){const r=base.apply(this,arguments);for(const e of room.enemies){const i=K.pins.findIndex(v=>v.e===e);if(i>=0){const v=K.pins[i];e.x=v.x;e.y=v.y;e.hp=e.maxHp=1e8;e.speed=0;e.attack=null;e.rangedWindup=0;e.visible=true;}else if(e.hp>0){e.x=K.home[0]+300;e.y=K.home[1]+300;e.visible=false;e.speed=0;}}player.hp=maxHP();return r;};
 K.pin=()=>{const L=room.enemies.filter(v=>v.hp>0&&!v.boss&&!/둥지/.test(v.name)).slice(0,3),P=[[4.2,-1.2],[3.4,2.2],[-1.6,-4.2]];K.pins=L.map((e,i)=>({e,x:K.home[0]+P[i][0],y:K.home[1]+P[i][1]}));return L.length;};
 K.ready=()=>{player.attackCD=player.specialCD=player.ultimateCD=player.blinkCD=0;try{player.guardCD=0;window.__STORYWORLD_SKILLS_R181__?.resetCooldowns?.();}catch(_){}};},[H,FRIENDS]);
// 배치 넷: 영웅 둘레 네 자리
const placed=await p.evaluate(async F=>{const D=window.__STORYWORLD_HERO_DEFENSE_R720__,K=window.__K,out=[];for(let i=0;i<F.length;i++){const h=F[i];try{await ensureImages(heroPaths(({ego:'hwando',persona:'lauren'})[h]||h));}catch(_){}player.x=K.spots[i][0];player.y=K.spots[i][1];const n0=D.allies().length;let r=D.buy(h);if(D.allies().length===n0)r=D.placeHere(h,{x:player.x,y:player.y});out.push([h,r.ok,r.why||r.placeWhy||null]);}K.friends=F;player.x=K.home[0];player.y=K.home[1];player.moving=false;return out;},FRIENDS);
ok(`${H}: 배치 넷이 섰다(검사 준비)`,placed.every(v=>v[1])&&await p.evaluate(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.allies().length)===4,placed);
await p.evaluate(()=>{window.__Q.man=true;});
const step=(ms=66,pic=true)=>p.evaluate(([ms,pic])=>{window.__Q.step(ms);const K=window.__K,i=window.__STORYWORLD_HWANDO3D_R1302__.inspect(),D=window.__STORYWORLD_HERO_DEFENSE_R720__,R=window.__STORYWORLD_HERO2D_RULES_R1374__;let img=null;
 if(pic){const cv=window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement,k=cv.width/W,q=project(K.home[0],K.home[1]),cw=330,ch=250,c=K.cv||(K.cv=document.createElement('canvas'));c.width=cw*1.2;c.height=ch*1.2;c.getContext('2d').drawImage(cv,(q.x-cw/2)*k,(q.y-ch*.66)*k,cw*k,ch*k,0,0,c.width,c.height);img=c.toDataURL('image/jpeg',.85);}
 return {v:{modal:!!modal,shown:i.shown,op:i.opacity,P:(()=>{const o=window.__STORYWORLD_HIT_IMPACT_R1553__?.lunged?.()||[0,0];return [player.x+o[0],player.y+o[1]];})(),hit:player.invincible>0&&player.invReason==='피격 보호',hero:player.hero,rows:K.rows,err:K.err||null,frame:K.frame,blink:player.dash||player.invReason||null,A:D.allies().map((a,j)=>{const b=(D.bodies()[j]||a.body||a);const s=b&&R.stand?R.stand(b):null;return {h:K.friends?.[j]||a.hero||b?.hero,x:b?.x??a.x,y:b?.y??a.y,sx:s?.x,sy:s?.y};}),clones:(K.clones||[]).concat(window.__STORYWORLD_CLONE_R767__.list().map(c=>[c.x,c.y,c.alpha]))},img};},[ms,pic]);
// 한 칸의 흠
const heroIn=s=>{for(const h of ['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner','persona','ego'])if(new RegExp('(^|[/:_-])'+h+'([/:._-]|$)').test(s))return h;return null;};
function flaws(v){const f=[],B=v.rows,near=(r,x,y,d)=>Math.hypot(r.x-x,r.y-y)<d;if(v.err)f.push('오류 '+v.err);
 if(!v.shown)f.push('조종 영웅 3D 안 보임');else if(v.op<(v.hit?.8:.9))f.push('조종 영웅 3D 옅음 '+v.op.toFixed(2));
 for(const r of B)if(v.shown&&!r.ally&&!r.clone&&near(r,v.P[0],v.P[1],.3)&&!v.clones.some(c=>Math.hypot(c[0]-r.x,c[1]-r.y)<.06))f.push((r.ghost?'영웅 위 2D 유령 ':'영웅 위 2D 몸 ')+r.s);
 for(const r of B)if(Math.abs(r.off)>1.3)f.push('그림이 자리에서 '+r.off.toFixed(1)+'칸 벗어남 '+r.s);
 for(const a of v.A){const own=B.filter(r=>!r.ghost&&r.ally&&near(r,a.x,a.y,.35));if(!own.length){f.push('배치 '+a.h+' 몸 안 그려짐');continue;}
  const body=own.reduce((m,r)=>r.h*r.a>m.h*m.a?r:m);if(body.a<.55)f.push('배치 '+a.h+' 몸 옅음 '+body.a.toFixed(2));if(body.h<.72||body.h>2.2)f.push('배치 '+a.h+' 몸 크기 '+body.h.toFixed(2)+' '+body.art);
  if(body.foot<-.45||body.foot>1.1)f.push('배치 '+a.h+' 발이 자리에서 '+body.foot.toFixed(2)+'칸 '+body.s);if(/-(front|back)\.|directions-[a-z-]*(front|back)/.test(body.s))f.push('배치 '+a.h+' 앞·뒤 그림 '+body.s);
  const w=heroIn(body.art),want=a.h;if(w&&w!==want)f.push('배치 '+want+' 자리에 '+w+' 그림 '+body.art);if(v.shown&&a.x+a.y<v.P[0]+v.P[1]-.05){const over=B.filter(r=>!r.ghost&&r.ally&&r.a>.05&&near(r,a.x,a.y,.35)&&r.role!=='body');if(over.length)f.push('뒤에 선 배치 '+a.h+' 그림이 내 3D 위에 '+over[0].s);}if(own.filter(r=>r.a>.3&&r.h>.8).length>2)f.push('배치 '+a.h+' 몸 '+own.length+'겹');}
 return f;}
const PASSIVE={hwando:['R945',['double','triple','clones']],slayer:['R947',['needle','swords','lattice']],lauren:['R946',null],michaela:['R948',null],seoha:['R949',['heroes']],neon:['R951',null],hunter:['R952',['call','squad']],gunner:['R953',['cloak','barrage','summon']]};
const ACTS=[['A','이어 때리기',26],['walkA','걸으며 때리기',26],['q','Q',14],['w','W',14],['e','E',16],['r','R',26],['wq','걸으며 Q',12],['we','걸으며 E',12],['s','회피',10],['d','막기',12],['hurt','맞기',8],...(H==='ego'||H==='persona'?[]:['p0','p1','p2'].map(k=>[k,'패시브 '+k,22]))];
const sum={};
for(const [act,label,N] of ACTS){if(ONLY.length&&!ONLY.includes(act))continue;await calm();
 const info=await p.evaluate(([act,H])=>{const K=window.__K;player.x=K.home[0];player.y=K.home[1];player.moving=false;keys.clear();try{guardEnd();}catch(_){}for(let i=0;i<20;i++)tick(.066);K.pin();K.ready();window.__Q.step(66);
  const F={hwando:'__STORYWORLD_HWANDO_INK_R945__',slayer:'__STORYWORLD_SLAYER_BLOOD_PASSIVE_R947__',lauren:'__STORYWORLD_LAUREN_CELESTIAL_R946__',michaela:'__STORYWORLD_MICHAELA_HEART_R948__',seoha:'__STORYWORLD_SEOHA_EPOCH_R949__',neon:'__STORYWORLD_NEON_STORM_R951__',hunter:'__STORYWORLD_HUNTER_SQUAD_R952__',gunner:'__STORYWORLD_GUNNER_VEIL_R953__'}[H],X=F&&window[F];
  if(/^p\d/.test(act)){if(!X)return null;const i=+act[1],L=X.qaKinds||Object.keys(X.names||{}).concat(X.KINDS||[]);const C={hwando:['double','triple','clones','wave','echo'],slayer:['needle','swords','lattice'],gunner:['cloak','barrage','summon'],hunter:['call','squad','rally'],seoha:['heroes','collapse','stop']}[H]||X.kinds||L;const ks=(Array.isArray(C)&&C.length?C:L);const got=[];for(const k of ks){const r=X.force?X.force(k):X.qaForce?.(k);if(r)got.push(k);if(got.length>i)break;}X.force?.(got[i]);X.qaForce?.(got[i]);return got[i]||null;}return act;},[act,H]);
 if(info===null)continue;const F=[],strip=[];
 for(let i=0;i<N;i++){await p.evaluate(([act,i,H])=>{const K=window.__K,go=(dx,dy)=>{const x=player.x+dx,y=player.y+dy;player.moving=true;if(!blocked(x,y,.3)){player.x=x;player.y=y;}};
   if(modal){try{const c=document.getElementById('r600Pick0');if(c)c.click();}catch(_){}try{if(modal)closePanel(true);}catch(_){}}
   if(act==='A'||/^p\d/.test(act)&&i<6){player.attackCD=i%4?player.attackCD:0;basicAttack(true);}
   if(act==='walkA'){if(i%5===0){player.attackCD=0;basicAttack(true);}const q=[['ArrowRight'],['ArrowDown'],['ArrowLeft'],['ArrowUp']][Math.floor(i/7)%4];keys.clear();q.forEach(k=>keys.add(k));}
   if(/^w[qe]$/.test(act)){keys.clear();keys.add(i%12<6?'ArrowRight':'ArrowLeft');}
   if(i===1){if(act==='q'||act==='wq')special();if(act==='w'||act==='e'||act==='r')window.__STORYWORLD_WER__.cast(act,false);if(act==='we')window.__STORYWORLD_WER__.cast('e',false);if(act==='s')blink();if(act==='d')guardStart();if(act==='hurt'){player.invincible=0;hurt(5,K.pins[0]?.e||'qa');}}
   if(act==='d'&&i===9)guardEnd();},[act,i,H]);
  const {v,img}=await step(80,!!OUT);const fl=flaws(v);if(fl.length&&process.env.RAW)console.log('RAW',act,i,JSON.stringify(fl),'P',v.P,'A',JSON.stringify(v.A),'\n  '+v.rows.map(r=>JSON.stringify(r)).join('\n  '));for(const s of fl)F.push(i+':'+s);if(img)strip.push(img);
  if(v.modal){i--;await calm();continue;}}
 await p.evaluate(()=>{keys.clear();try{guardEnd();}catch(_){}});
 const kinds={};for(const s of F){const k=s.replace(/^\d+:/,'').replace(/[-\d.]+(?=칸|$| )/g,'#');(kinds[k]??=[]).push(+s.split(':')[0]);}sum[act]=kinds;
 ok(`${H} · ${label}${/^p\d/.test(act)?'('+info+')':''}: 2D 영웅 그림이 멀쩡하다`,!F.length,Object.entries(kinds).map(([k,v])=>k+' ×'+v.length+' @'+v.slice(0,6).join()));
 if(OUT&&strip.length){const pick=strip.length>12?strip.filter((_,i)=>i%Math.ceil(strip.length/12)===0).slice(0,12):strip;fs.writeFileSync(path.join(OUT,`${H}-${act}.json`),JSON.stringify(pick));}}
ok(`${H}: 페이지 오류 없음`,!errs.length,errs.slice(0,3));await b.close();console.log(`R1788 census ${H}: ${n-bad}/${n}`);process.exit(bad?1:0);
