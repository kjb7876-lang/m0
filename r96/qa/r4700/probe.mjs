// R4700 공격 동작과 소리의 때 재기(헤드리스).
//  node probe.mjs hero <영웅,영웅,…> <out.json>     영웅마다: 이어 베기 4초, 헛치기, 빨라진 공격, 기술 Q·W·E·R
//  node probe.mjs mob <지역,지역,…> <out.json>      지역마다 서로 다른 적 하나씩: 저절로 하는 공격(맞는 거리·피한 거리)
//  소리 장치는 OfflineAudioContext, 시계·타이머도 1/60초씩 같이 민다(rec-exact.mjs 와 같은 방식) → 몇 번을 돌려도 같은 때가 나온다.
//  동작은 그릴 때마다 뼈 자리를 읽어 몸 기준으로 가장 빠른 끝(손·무기·입·꼬리)의 빠르기를 적는다. 귀로 듣는 검증이 아니다.
import {createRequire} from 'node:module';import fs from 'node:fs';import zlib from 'node:zlib';
const {chromium}=createRequire(import.meta.url)('playwright');
const [,,MODE,LIST,OUT]=process.argv,URL0=process.env.SW_URL||'http://127.0.0.1:4410/m0/',t0=Date.now(),lg=(...m)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...m);
const LEN=+(process.env.LEN||260);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
async function open(){const cx=await b.newContext({viewport:{width:+(process.env.VW||400),height:+(process.env.VH||225)}});
await cx.addInitScript(({ls,len})=>{for(const [k,v] of Object.entries(ls))localStorage.setItem(k,v);
 const R={st:setTimeout.bind(window),ct:clearTimeout.bind(window),pn:performance.now.bind(performance),dn:Date.now};const q=new Map();let id=1e6,V=null;
 const X=window.__EX={R,on(){const p=R.pn();V={p,d:R.dn(),t:0};for(const j of q.values())j.at=j.every?p+j.every:Math.max(p,j.at);},now:()=>V?V.p+V.t:R.pn(),to(t){const end=V.p+t;for(let i=0;i<5000;i++){let n=null;for(const j of q.values())if(j.at<=end&&(!n||j.at<n.at))n=j;if(!n)break;V.t=Math.max(V.t,n.at-V.p);if(n.every)n.at+=n.every;else q.delete(n.id);try{n.f(...n.a);}catch(_){}}V.t=t;},busy:0};
 performance.now=X.now;Date.now=()=>V?Math.floor(V.d+V.t):R.dn();
 const add=(f,ms,a,every)=>{if(typeof f!=='function')return R.st(f,ms);ms=Math.max(every?4:0,+ms||0);const j={id:++id,f,a,every:every?ms:0,at:X.now()+ms};q.set(j.id,j);const arm=()=>{j.r=R.st(()=>{if(V||!q.has(j.id))return;if(every)arm();else q.delete(j.id);f(...a);},ms);};if(!V)arm();return j.id;};
 window.setTimeout=(f,ms,...a)=>add(f,ms,a,false);window.setInterval=(f,ms,...a)=>add(f,ms,a,true);window.clearTimeout=window.clearInterval=i=>{const j=q.get(i);if(j){R.ct(j.r);q.delete(i);}else R.ct(i);};
 const O=OfflineAudioContext,SR=24000;window.AudioContext=window.webkitAudioContext=function(){const c=new O(2,Math.ceil(len*SR),SR);c.__resume=O.prototype.resume.bind(c);c.__suspend=O.prototype.suspend.bind(c);Object.defineProperty(c,'state',{get:()=>'running'});c.resume=c.suspend=c.close=()=>Promise.resolve();X.ctx=c;return c;};
 const wait=(o,k)=>{const f=o[k];o[k]=function(...a){X.busy++;const p=f.apply(this,a);const d=()=>{X.busy--;};p.then(d,d);return p;};};wait(window,'fetch');wait(O.prototype,'decodeAudioData');wait(Response.prototype,'arrayBuffer');
},{ls:{'storyworld.r183.scene3d':'{"on":false}','storyworld.r663.skillgrowth':'{"on":false}','storyworld.r1275.unlock':'0','storyworld.r1396.mob3d':'on','storyworld.r330.disaster':'0',...JSON.parse(process.env.INIT||'{}')},len:LEN});
const p=await cx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e?.stack||e).slice(0,300)));
await p.goto(URL0,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});await p.locator('#campaignNew54').click({force:true});await p.locator('#slotConfirmR73').click({force:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
await skip(p);await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip(p);return {cx,p};}
const skip=p=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
const go=async(p,z)=>{await p.evaluate(z=>{if(room?.id!==z)enterRegion(z,null,{layer:'STORY',restore:true});},z);await p.waitForFunction(z=>!loading&&room?.id===z,z,{timeout:150000});await skip(p);};
/* 페이지 안에 두는 도구 */
const TOOL=()=>{const X=window.__EX,rest=ms=>new Promise(r=>X.R.st(r,ms)),DT=1/60;const K=window.__K={log:[],frames:[],at:0,DT};
 const env=new WeakMap();/* 다듬어진 버퍼에서 들리기 시작하는 때(최대의 10%)와 가장 센 때, 5ms 창 */
 const shape=b=>{let r=env.get(b);if(r)return r;const fs=b.sampleRate,w=Math.max(8,Math.round(fs*.005)),n=Math.floor(b.length/w),e=new Float32Array(n);for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c);for(let i=0;i<n;i++){let s=0;for(let j=i*w;j<(i+1)*w;j++)s+=a[j]*a[j];e[i]+=s;}}let m=0,mi=0,tot=0;for(let i=0;i<n;i++){tot+=e[i];if(e[i]>m){m=e[i];mi=i;}}let on=0;while(on<n&&e[on]<m*.01)on++;let c=0,half=0;for(;half<n;half++){c+=e[half];if(c>=tot/2)break;}r={on:+(on*w/fs).toFixed(3),peak:+(mi*w/fs).toFixed(3),half:+(half*w/fs).toFixed(3),len:+b.duration.toFixed(3)};env.set(b,r);return r;};
 const T=()=>+K.at.toFixed(3),put=(k,o)=>K.log.push([T(),k,o]);K.put=put;
 K.install=()=>{const sb=sound;sound=function(k,...a){put('call',k);return sb.call(this,k,...a);};
  const P=AudioBufferSourceNode.prototype,s0=P.start;P.start=function(...a){const r=s0.apply(this,a),v=sfxLive[sfxLive.length-1],k=v&&v.source===this?v.kind:'?',s=this.buffer?shape(this.buffer):null,q=this.playbackRate?.value||1;if(s){const d=Math.max(0,(a[0]||0)-X.ctx.currentTime);put('play',{k,d:+d.toFixed(3),on:+(s.on/q).toFixed(3),peak:+(s.peak/q).toFixed(3),half:+(s.half/q).toFixed(3),len:s.len});}return r;};
  const h=hitEnemy;hitEnemy=function(e,...a){const v=e?.hp,r=h.call(this,e,...a);if(e&&e.hp<v)put('hit',{n:e.name,k:String(a[1]?.attackKind9||a[1]?.kind||''),e:e===K.e});return r;};
  const u=hurt;hurt=function(v,s,...a){const r=u.call(this,v,s,...a);put('hurt',{v:+(+v||0).toFixed(1),r:String(r),k:String(s?.kind||s?.type||''),own:s===K.e||s?.owner===K.e?.id||s?.source===K.e});return r;};
  const m=makeShot;makeShot=function(...a){const r=m.apply(this,a);put('shot',{f:r?.friendly===true,own:r?.owner===K.e?.id});return r;};};
 /* 뼈 */
 const scene=()=>window.__STORYWORLD_PHASE1__.controller.state.three.scene,shown=o=>{for(;o;o=o.parent)if(o.visible===false)return false;return true;};
 K.root=null;K.find=(re)=>{let g=null;scene().traverse(o=>{if(!g&&re.test(o.name||'')&&shown(o))g=o;});return g;};
 K.names=()=>{const s=[];scene().traverse(o=>{if(/3d|model/i.test(o.name||'')&&shown(o))s.push(o.name);});return s.slice(0,20);};
 const nodes=new WeakMap();
 const tipsOf=g=>{let l=nodes.get(g);if(l)return l;l=[];g.traverse(o=>{if(o.isBone||/tip|blade|weapon|socket/i.test(o.name||'')&&!o.isMesh)l.push(o);});nodes.set(g,l);return l;};
 let prev=null;K.pose=g=>{if(!g)return null;const l=tipsOf(g);if(!l.length)return null;const m=g.matrixWorld.elements,d=m[0]*(m[5]*m[10]-m[9]*m[6])-m[4]*(m[1]*m[10]-m[9]*m[2])+m[8]*(m[1]*m[6]-m[5]*m[2]);if(!d)return null;
  const inv=g.matrixWorld.clone().invert().elements,now=l.map(o=>{const q=o.matrixWorld.elements,x=q[12],y=q[13],z=q[14];return [inv[0]*x+inv[4]*y+inv[8]*z+inv[12],inv[1]*x+inv[5]*y+inv[9]*z+inv[13],inv[2]*x+inv[6]*y+inv[10]*z+inv[14]];});
  let h=0,lo=1e9,hi=-1e9;for(const v of now){lo=Math.min(lo,v[1]);hi=Math.max(hi,v[1]);}h=Math.max(1e-6,hi-lo);let top=0,who='';if(prev&&prev.g===g)for(let i=0;i<l.length;i++){const a=now[i],b=prev.p[i],s=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/h;if(s>top){top=s;who=l[i].name;}}prev={g,p:now};return [+(top*60).toFixed(2),who];};
 K.noGL=()=>{const c=window.__STORYWORLD_PHASE1__.controller.state.three,R=c.renderer;if(K.R)return;K.R=R.render;R.render=function(s,cam){s.updateMatrixWorld();if(s===c.scene){try{s.onBeforeRender(R,s,cam,null);}catch(_){}s.updateMatrixWorld();}};};
 K.reset=()=>{K.log=[];K.frames=[];prev=null;};
 /* 한 걸음: act(i,t) → tick → draw → 기록 */
 K.run=async(sec,act,cap)=>{const ac=X.ctx,N=Math.round(sec*60);if(!K.base){X.on();K.n=0;K.base=true;await new Promise(r=>{ac.__suspend(DT).then(()=>{K.n=1;r();});K.render=ac.startRendering();});}
  let fail=null;for(let i=0;i<N;i++){K.at=K.n*DT;try{X.to(K.at*1000);if(modal)closePanel(true);if(storyScene)for(let j=0;j<160&&storyScene;j++)advanceScene();act(i,i*DT);tick(DT);draw();K.frames.push([T(),...(cap()||[])]);if(K.film&&K.n%2===0){const g=window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement,c=K.cv||=Object.assign(document.createElement('canvas'),{width:480,height:272});const w=g.width*.34,h=w*272/480;/* 영웅 둘레만 크게 */c.getContext('2d').drawImage(g,g.width*.5-w/2,g.height*.57-h/2,w,h,0,0,480,272);K.film.push([T(),c.toDataURL('image/jpeg',.82)]);}}catch(e){fail=String(e.stack).slice(0,300);break;}
   let z=0;for(let k=0;k<400;k++){await rest(0);if(X.busy>0){z=0;continue;}if(++z>=2)break;}
   await new Promise(r=>{ac.__suspend((K.n+1)*DT).then(()=>{K.n++;r();});ac.__resume();});}
  return fail;};
 /* 남은 소리까지 다 그려 받는다 */K.finish=async()=>{X.ctx.__resume();const b=await K.render,o=[];for(let c=0;c<2;c++){const u=new Uint8Array(b.getChannelData(c).buffer.slice(0));let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode.apply(null,u.subarray(i,i+32768));o.push(btoa(t));}return o;};
 /* 섞인 결과의 꼭대기(1 을 넘으면 깨진다)와 크기(dB) */K.level=async()=>{X.ctx.__resume();const b=await K.render;let m=0,over=0,s=0,n=0;const T=Math.floor(K.at*b.sampleRate);for(let c=0;c<2;c++){const u=b.getChannelData(c);for(let i=0;i<T;i++){const v=Math.abs(u[i]);if(v>m)m=v;if(v>=.999)over++;s+=v*v;n++;}}return {peak:+m.toFixed(3),over,rms:+(10*Math.log10(s/n+1e-12)).toFixed(1)};};
 K.take=x=>{const r={...x,log:K.log,frames:K.frames};K.reset();return r;};};
const out=[];const save=()=>fs.writeFileSync(OUT,JSON.stringify(out));
/* 결과물 저장소에 못 닿는 곳에서도 읽게 기록에 눌러 적는다: R4700DATA <번호> <조각> */let part=0;const tolog=o=>{if(process.env.LOG_DATA!=='1')return;const z=zlib.gzipSync(JSON.stringify(o),{level:9}).toString('base64');part++;for(let i=0;i<z.length;i+=12000)console.log('R4700DATA',part,z.slice(i,i+12000));};
if(MODE==='hero')for(const hero of LIST.split(',')){const {cx,p}=await open();try{await go(p,process.env.ZONE||'last302');
 await p.evaluate(async h=>{player.hero=h;refreshIcons?.();player.hp=player.maxHp=99999;window.__STORYWORLD_HWANDO3D_R1302__.set(true);window.__STORYWORLD_CHEAT777__?.deactivate?.();try{await unlockAudio();}catch(_){}},hero);
 await p.waitForFunction(h=>{if(modal)closePanel(true);const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.shown&&i.hero===h;},hero,{timeout:360000,polling:200}).catch(()=>lg(hero,'3D 안 보임'));await p.waitForTimeout(6000);
 await p.evaluate(TOOL);await p.evaluate(v=>{window.__FILM=v;},process.env.FILM==='1');const r=await p.evaluate(async h=>{const K=window.__K,X=window.__EX;window.requestAnimationFrame=()=>0;await new Promise(r=>X.R.st(r,300));let sd=7;Math.random=()=>{sd=(sd+0x6D2B79F5)>>>0;let t=sd;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
  const foe=x=>x.hp>0&&!x.boss&&!x.midboss,e=room.enemies.find(x=>foe(x)&&x.r1231?.lean==='melee')??room.enemies.find(foe);K.e=e;room.enemies=[e];const far=/hunter|gunner|michaela|seoha|lauren/.test(h)?3.4:1.5;let away=0;
  const hold=()=>{e.hp=e.maxHp=1e8;e.damage=0;e.speed=0;e.attack=null;e.rangedWindup=0;e.cd=9;player.hp=player.maxHp;player.mp=player.maxMp;player.moving=false;route.length=0;auto=false;guide=false;
   if(away){e.x=player.x+40;e.y=player.y;return;}if(hold.at&&clearLine(player,{x:player.x+hold.at[0],y:player.y+hold.at[1]})){e.x=player.x+hold.at[0];e.y=player.y+hold.at[1];return;}for(const d of [[far,0],[0,far],[-far,0],[0,-far]])if(!blocked(player.x+d[0],player.y+d[1],.3)){hold.at=d;e.x=player.x+d[0];e.y=player.y+d[1];if(clearLine(player,e))break;}};
  const cap=()=>{K.g=K.g&&K.g.parent?K.g:K.find(new RegExp('^r1305-.*-3d-model$'));const q=K.pose(K.g),s=window.__STORYWORLD_HIT_SYNC_R1552__.swing();try{const L=window.__STORYWORLD_HUNTER_CYCLE_R1364__.inspect().lead;if(L&&L.rel!==K.rel){K.rel=L.rel;K.put('rel',+(L.rel-time+K.at).toFixed(3));}}catch(_){}return [q?.[0]??-1,q?.[1]??'',s?+s.at.toFixed(3):0,+time.toFixed(3)];};
  K.install();const res=[];const go=async(tag,sec,act)=>{const f=await K.run(sec,(i,t)=>{hold();act(i,t);},cap);res.push(K.take({tag,f}));};
  await go('warm',1,()=>{player.attackCD=9;});player.attackCD=0;
  if(window.__FILM)K.film=[];await go('chain',4.5,()=>{if(player.attackCD<=0){target=e.id;const t=time;const was=[player.skillAnim,player.ultimateAnim,player.dashAnim,+!!player.guard].map(v=>+(+v||0).toFixed(3)),seen=window.__STORYWORLD_HWANDO3D_R1302__.inspect();basicAttack(true);K.put('press',+(t).toFixed(3));if(!window.__STORYWORLD_HIT_SYNC_R1552__.pending())K.put('direct',[...was,String(seen.shown),seen.hero]);}});
  if(K.film)return {hero:h,film:[K.film,await K.finish()],names:K.names(),runs:res};
  away=1;await go('miss',2.5,()=>{if(player.attackCD<=0){basicAttack(true);K.put('press',+time.toFixed(3));}});away=0;
  await go('rest',1,()=>{player.attackCD=9;});player.attackCD=0;
  {const b0=basicAttack;let cut=0;await go('fast',3,()=>{if(player.attackCD>.02&&cut!==player.combo&&!window.__STORYWORLD_HIT_SYNC_R1552__.pending()){cut=player.combo;player.attackCD*=.55;}if(player.attackCD<=0){target=e.id;b0(true);K.put('press',+time.toFixed(3));}});}
  for(const s of ['q','w','e','r'])await go('skill-'+s,2.6,i=>{player.attackCD=9;if(i===6){player.specialCD=0;if(player.storyWER?.ready)for(const k in player.storyWER.ready)player.storyWER.ready[k]=0;K.put('cast',s);try{s==='q'?special():window.__STORYWORLD_WER__.cast(s);}catch(x){K.put('err',String(x).slice(0,120));}}});
  const au=await K.level();
  return {hero:h,names:K.names(),runs:res,level:au,sync:window.__STORYWORLD_HIT_SYNC_R1552__.inspect()};},hero);
 if(r.film){const d=`${OUT}.${hero}`;fs.mkdirSync(d,{recursive:true});r.film[0].forEach(([t,u],i)=>fs.writeFileSync(`${d}/${String(i).padStart(4,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64')));['L','R'].forEach((c,i)=>fs.writeFileSync(`${d}/${c}.f32`,Buffer.from(r.film[1][i],'base64')));fs.writeFileSync(`${d}/at.txt`,String(r.film[0][0][0]));delete r.film;}
 r.errs=p.errs;out.push(r);save();tolog(r);lg(hero,r.names.slice(0,4).join(' '),r.runs.map(x=>x.tag+':'+x.frames.length+(x.f?' '+x.f:'')).join(' | '),p.errs.slice(0,2));}catch(x){lg('실패',hero,String(x).slice(0,400));out.push({hero,fail:String(x).slice(0,400)});save();}await cx.close();}
else for(const zone of LIST.split(',')){const {cx,p}=await open();try{await go(p,zone);await p.evaluate(async h=>{player.hero=h;refreshIcons?.();window.__STORYWORLD_CHEAT777__?.deactivate?.();try{await unlockAudio();}catch(_){}},'hwando');await p.waitForTimeout(3000);await p.evaluate(TOOL);
 const L=await p.evaluate(async max=>{window.requestAnimationFrame=()=>0;const K=window.__K,X=window.__EX;await new Promise(r=>X.R.st(r,300));let sd=7;Math.random=()=>{sd=(sd+0x6D2B79F5)>>>0;let t=sd;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
  K.all=[...room.enemies];K.home=[player.x,player.y];const N={},L=[];for(const e of room.enemies){const n=String(e.name).replace(/\s+우두머리$/,'').replace(/\s*\d+$/,'').replace(/( 추격대| 후속 증원| 증원)+$/,'').replace(/^중간보스 · /,'');if(N[n]||!(e.hp>0))continue;N[n]=1;L.push([n,e.id,!!e.boss,!!e.midboss]);}K.install();K.noGL();return L.slice(0,max);},+(process.env.MAX||14));
 const rows=[];for(const [name,id,boss,mid] of L){const r=await p.evaluate(async({id,boss,sec})=>{const K=window.__K,X=window.__EX,e=K.all.find(q=>q.id===id);K.e=e;for(const o of K.all){if(o.away4700){o.x-=5000;o.away4700=false;}}for(const o of K.all)if(o!==e&&o.hp>0){o.x+=5000;o.away4700=true;o.attack=null;o.rangedWindup=0;}projectiles.length=0;hazards.length=0;delayed.length=0;const H0=[e.x,e.y];if(!boss)room.engaged=room.engaged||false;else room.engaged=true;
   /* 재는 동안만: 차례로 덤비는 대열을 끄고 이 적이 영웅을 알아보게 한다 */try{window.__STORYWORLD_PRESS_R1672__?.set(false);window.__STORYWORLD_DUEL_R1685__?.set({on:false});window.__STORYWORLD_MOB_RULES_R2680__?.rouse?.(e);}catch(_){}
   e.spawnState='active';e.visible=true;let spot=[-1.3,0];for(const d of [[1.3,0],[0,1.3],[-1.3,0],[0,-1.3]])if(!blocked(H0[0]+d[0],H0[1]+d[1],.3)&&clearLine(e,{x:H0[0]+d[0],y:H0[1]+d[1]})){spot=d.map(v=>-v);break;}const gap=boss?2:1;player.x=H0[0]-spot[0]*gap;player.y=H0[1]-spot[1]*gap;const me=[player.x,player.y];e.cd=.4;
   let n=0,last=null,dodge=false,home=me;const cap=()=>{K.g=K.find(new RegExp('mob3d:'+String(e.id).replace(/[^\w가-힣-]/g,'.')+'$'))||K.find(/^r1590-boss3d:/);const q=K.pose(K.g),a=e.attack,s=a?(a.castWindup150??(a.shape154||e.combatProfile?.attackShape)?.windup):null;return [q?.[0]??-1,q?.[1]??'',a?+(+a.elapsed||0).toFixed(3):-1,s!=null?+(+s).toFixed(3):-1,a?.committed||a?.struckQuality?1:0,+(+e.rangedWindup||0).toFixed(3),+time.toFixed(3)];};
   const f=await K.run(sec,()=>{for(const o of room.enemies)if(o.away4700){o.attack=null;o.rangedWindup=0;o.cd=99;}/* 보낸 적이 공격 차례를 쥐지 않게 */if(!dodge&&Math.hypot(e.x-player.x,e.y-player.y)>(boss?6:3.2)){e.x=H0[0];e.y=H0[1];}if(K.n%30===0)try{window.__STORYWORLD_MOB_RULES_R2680__?.rouse?.(e);}catch(_){}e.hp=e.maxHp;player.hp=player.maxHp=99999;player.invincible=0;player.guard=false;player.attackCD=9;auto=false;guide=false;route.length=0;
     const aid=e.attack?(e.attack.id??'a'):e.rangedWindup>0?'r':null;if(aid!==null&&aid!==last){n++;K.put('atk',{id:aid,n});K.put('state',{hp:player.hp,modal:String(modal),loading:!!loading,shown:document.visibilityState});}last=aid;
     /* 셋째 공격부터 번갈아: 때리기 직전에 비켜선다(헛친 소리) */const a=e.attack,w=a?(a.castWindup150??(a.shape154||e.combatProfile?.attackShape)?.windup):0;if(a&&n>=3&&n%2===1&&w&&a.elapsed>w-.12&&a.elapsed<w){player.x=home[0]-spot[0]*4;player.y=home[1]-spot[1]*4;if(!dodge)K.put('dodge',n);dodge=true;}else if(!a&&dodge){[player.x,player.y]=home;dodge=false;}
    },cap);return K.take({f,model:K.g?.name||'',ai:e.ai||e.type||''});},{id,boss,sec:boss?+(process.env.BSEC||22):+(process.env.MSEC||10)});
  rows.push({name,boss,mid,...r});tolog({zone,name,boss,mid,...r});lg(zone,name,boss?'보스':mid?'중간보스':'',r.model,r.ai,'공격',r.log.filter(l=>l[1]==='atk').length,'소리',r.log.filter(l=>l[1]==='play').length,r.f||'');}
 out.push({zone,rows,errs:p.errs});save();}catch(x){lg('실패',zone,String(x).slice(0,400));out.push({zone,fail:String(x).slice(0,400)});save();}await cx.close();}
await b.close();lg('끝');
