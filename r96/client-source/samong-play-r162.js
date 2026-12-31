// R162 — 사몽 전투 위주 개편의 화면 쪽(사용자 2026-10-31 "버티기는 재미없으니 처치 위주 … 보스 6마리 분신 패턴, 운석 소환 패턴, 아래에서 수많은 촉수 생성 패턴 등
//  이토 준지 및 디아블로·다크에덴 스킬 느낌 … 단서는 주로 몬스터 처치 시 단서조각이라는 아이템으로, 주우면 쪽지 형태로 확인").
//  구역 재구성(탐색 1번, B·D 구역, 처치 66·666)은 samong-zones-r115.js, 출현·코어·패턴 판정은 samong-r103.js 에 있다. 이 파일은:
//  · 단서조각: 단서가 있는 전투 구역에서 처치 수가 목표의 1/(단서 수+1)씩 찰 때마다 마지막에 쓰러진 적 자리에 단서조각이 떨어진다(순서대로).
//    가까이 가면 저절로 주워지고, 그 단서의 원문 문단이 화면 오른쪽에 쪽지로 뜬다(전투는 멈추지 않음). 쪽지를 누르면 닫힌다.
//    E 로 줍는 것도 된다(원래 읽기 창). 모든 단서를 읽어야 끝의 문이 열리는 규칙은 그대로다. 원문 문단은 빠짐없이 모두 나온다.
//  · 보스 패턴 그림: 분신 6(보스의 검은 그림자 여섯이 둘레에 섰다가 영웅을 가로질러 돌진), 운석(하늘에서 붉은 운석 여섯이 떨어져 터짐),
//    촉수(발밑부터 세 겹 고리로 검붉은 촉수가 솟아 꿈틀거림). 판정·피해는 samong-r103 의 예고 표시(바닥 원) 그대로이고 여기서는 그리기만 한다.
//  · 정화의 코어(D 구역): 코어 빛과 체력 표시, 적이 닿으면 번쩍임.
//  설정 키 storyworld.r162.play {fragments,patterns}. 협동 모드에서는 쉰다.
(()=>{'use strict';
if(window.__STORYWORLD_SAMONG_PLAY_R162__)return;
const REV='R162-samong-play-1',KEY='storyworld.r162.play',TAU=Math.PI*2;
let prefs={fragments:true,patterns:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const stats={drops:0,picks:0,notes:0,patterns:0,drawn:0,coreHits:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const rnd=(s,i)=>{const x=Math.sin(s*12.9898+i*78.233)*43758.5453;return x-Math.floor(x);};
const T=()=>typeof time==='number'?time:0;
const solo=()=>{const m=window.__STORYWORLD_COOP_SIM_R62__?.mode?.();return !m||m==='off';};
const SM=()=>window.__STORYWORLD_SAMONG_R103__,ZN=()=>window.__STORYWORLD_SAMONG_ZONES_R115__;
const SPR=()=>{const s=window.__STORYWORLD_FX_SPRITES_R106__;return s&&s.on&&s.on()?s:null;};
const H=()=>typeof actorHeight==='function'?actorHeight():60;
const here=()=>{try{return !!SM()?.here?.()&&typeof room==='object'&&!!room?.samongR103;}catch(_){return false;}};
const zoneNow=()=>{try{return ZN()?.zone?.(room.samongR103.zone)||null;}catch(_){return null;}};
const P=(x,y,z=0)=>{const q=project(x,y);return{x:q.x,y:q.y-z};};
const scope=(o,f)=>{if(typeof ctx.scope==='function')ctx.scope(o,f);else f();};
const PFX=()=>{const x=window.__STORYWORLD_PIXELFX_R163__;return x&&x.ready()?x:null;};// R163 pixelfx 시트(있으면 그 그림, 없으면 아래 직접 그림)
const BLOOD={a:[150,22,34],b:[255,120,96]},EMBER={a:[255,96,40],b:[255,214,140]},HOLY={a:[120,220,210],b:[240,255,250]};

// ---- 단서조각 ---------------------------------------------------------------------------------
const st=()=>{try{return SM()?.state?.()||null;}catch(_){return null;}};
function readIds(){return st()?.zoneRead||[];}
function isRead(id){return readIds().includes(id);}
function markRead(id){const S=st();if(S&&!S.zoneRead.includes(id)){S.zoneRead.push(id);if(S.zoneRead.length>512)S.zoneRead.shift();}}
let lastKill=null;
function fragTick(){if(!prefs.fragments||!solo()||!here())return;const z=zoneNow();if(!z||!z.r162Frag||z.kind!=='combat')return;const S=st();if(!S)return;
 const clues=z.clues||[],N=clues.length,G=z.goal?.kills||66,id=i=>ZN().clueId(z,i),props=room.props||(room.props=[]);
 for(let i=0;i<N;i++){if(isRead(id(i)))continue;const thr=Math.ceil(G*(i+1)/(N+1));if((S.kills||0)<thr)break;if(props.some(p=>p.r162Frag&&p.r115Clue===id(i)))continue;
  const at=lastKill&&Math.hypot(lastKill.x-player.x,lastKill.y-player.y)<14?lastKill:{x:player.x+1.2,y:player.y+.6};
  props.push({id:'r162:frag:'+id(i),x:at.x,y:at.y,solid:false,autoTargetEligible6:false,visible:true,samongR103:'record',r115Clue:id(i),r162Frag:true,label:'단서조각 · '+(clues[i].label||''),t0:T()});stats.drops++;
  try{if(typeof toast==='function')toast('단서조각이 떨어졌습니다 · 가까이 가면 주워집니다.',2.4);}catch(_){}}
 for(const p of props.slice()){if(!p.r162Frag)continue;if(isRead(p.r115Clue)){room.props=room.props.filter(q=>q!==p);continue;}
  if(Math.hypot(p.x-player.x,p.y-player.y)<1.1){const i=clues.findIndex((c,n)=>id(n)===p.r115Clue);room.props=room.props.filter(q=>q!==p);markRead(p.r115Clue);stats.picks++;try{PFX()?.play('collect-burst',p.x,p.y,{k:.55,z:H()*.25});}catch(_){}note(z,clues[i],i,N);
   try{if(typeof sound==='function')sound('pickup');}catch(_){}try{if(typeof saveGame==='function')saveGame(false);}catch(_){}
   if(clues.every((c,n)=>isRead(id(n))))try{toast('단서조각을 모두 모았습니다.',2.6);}catch(_){}}}}
// 쪽지: 오른쪽에 원문 문단을 띄운다(전투는 계속). 여러 장이면 차례로.
let noteEl=null;const queue=[];let showing=null,hideAt=0;
function css(){if(document.getElementById('r162Css'))return;const s=document.createElement('style');s.id='r162Css';
 s.textContent='#r162Note{position:fixed;right:max(14px,env(safe-area-inset-right,0px));top:120px;z-index:40;width:min(340px,82vw);max-height:46vh;overflow:auto;padding:14px 16px 12px;background:linear-gradient(170deg,#efe4cf,#dccab0);color:#2a1d16;border:1px solid #8a6a4a;border-radius:3px;box-shadow:0 10px 30px #000a,inset 0 0 26px #8a5a3a33;font:14px/1.75 "Gowun Batang","Noto Serif KR",serif;cursor:pointer;transform:rotate(-.6deg)}'
 +'#r162Note[hidden]{display:none}#r162Note b{display:block;font:700 12px/1.4 "Malgun Gothic",sans-serif;letter-spacing:.06em;color:#7a2a24;margin-bottom:6px}#r162Note small{display:block;color:#6a5440;font-size:12px;margin-bottom:6px}#r162Note p{margin:0 0 8px;white-space:pre-wrap}#r162Note i{display:block;text-align:right;font:11px "Malgun Gothic",sans-serif;color:#7a6650;font-style:normal}'
 +'@media (max-width:780px){#r162Note{top:auto;bottom:calc(var(--bottom,144px) + 12px);max-height:34vh}}';document.head.appendChild(s);}
function note(z,c,i,N){if(!c)return;let text='',narr='';try{const sc=ZN().scenesFor([c],z,'r162frag');text=sc.map(v=>v.text).join('\n\n');narr=sc[0]?.narrator||'';}catch(e){fail(e);}
 if(!text)text=c.label||'';const V=window.__STORYWORLD_STORY_COLLECT_R177__;/* R182: 쪽지 창 하나(R177 한 장씩 넘기기)로 */if(V?.show)V.show({form:'shard',title:'단서조각 '+(i+1)+' / '+N+' · '+z.title,narr:String(narr).replace(/[〈〉]/g,''),text,place:z.title});else{queue.push({title:'단서조각 '+(i+1)+' / '+N+' · '+z.title,narr,text});showNext();}stats.notes++;
 try{window.__STORYWORLD_PLAY_R169__?.collect({key:'r162:'+z.id+':'+i,title:'단서조각 '+(i+1)+' / '+N+' · '+z.title,narr,text,place:z.title});}catch(e){fail(e);}}// R169 쪽지 모음
function showNext(){if(showing||!queue.length)return;css();if(!noteEl){noteEl=document.createElement('div');noteEl.id='r162Note';noteEl.setAttribute('role','dialog');noteEl.setAttribute('aria-label','단서조각 쪽지');noteEl.onclick=()=>{showing=null;noteEl.hidden=true;showNext();};document.body.appendChild(noteEl);}
 showing=queue.shift();noteEl.innerHTML='';const b=document.createElement('b');b.textContent=showing.title;noteEl.appendChild(b);if(showing.narr){const s=document.createElement('small');s.textContent=showing.narr;noteEl.appendChild(s);}
 for(const para of showing.text.split(/\n{2,}/)){const p=document.createElement('p');p.textContent=para;noteEl.appendChild(p);}const i=document.createElement('i');i.textContent='누르면 닫힘';noteEl.appendChild(i);
 noteEl.hidden=false;noteEl.scrollTop=0;hideAt=performance.now()+(window.__STORYWORLD_STORY_COLLECT_R177__?.pageMs?.(Math.max(9000,Math.min(30000,showing.text.length*90)))??Math.max(9000,Math.min(30000,showing.text.length*90)));/* R253: 설정한 초(1~60) */}
setInterval(()=>{try{if(showing&&performance.now()>hideAt){showing=null;if(noteEl)noteEl.hidden=true;showNext();}if(showing&&noteEl&&!here()){showing=null;queue.length=0;noteEl.hidden=true;}}catch(e){fail(e);}},300);
function drawFrag(p){if(window.__STORYWORLD_NOTE_ART_R4365__?.draw('clue',p))return;/* R4365 */const q=P(p.x,p.y),h=H(),bob=Math.sin(T()*3+p.x)*h*.05,S=SPR();
 ctx.save();try{if(S){S.draw('glow',{a:[255,210,140],b:[255,245,220]},q.x,q.y-h*.28+bob,h*.9,h*.9,{alpha:.65});S.draw('ring',{a:[255,200,120],b:[255,240,210]},q.x,q.y,h*(.5+.12*Math.sin(T()*4)),h*.25,{alpha:.6});}
  ctx.translate(q.x,q.y-h*.3+bob);ctx.rotate(Math.sin(T()*1.7+p.y)*.18);ctx.fillStyle='#e9dcc2';ctx.fillRect(-h*.14,-h*.18,h*.28,h*.36);ctx.fillStyle='#7a2a24';for(let k=0;k<4;k++)ctx.fillRect(-h*.1,-h*.12+k*h*.07,h*(.2-.04*(k%2)),Math.max(1,h*.012));}finally{ctx.restore();}}

// ---- 보스 패턴 그림 ------------------------------------------------------------------------------
const fxList=[];const SENT={type:'r162-samong',x:0,y:0,age:0,life:Infinity,r162Sentinel:true};
function pattern(kind,data){if(!prefs.patterns)return;const e={kind,t0:T(),...data,seed:Math.random()*100};if(kind==='clones')for(const k of ['idle','atk'])cloneLook(e,k);
 const X=PFX();if(X){e.pfx=true;try{if(kind==='tentacles')data.pts.forEach((p,k)=>{X.play('tendrils-blood',p.x,p.y,{delay:p.warn-.12,rate:2.2,k:p.ring===0?1.35:1.05-.1*p.ring,flip:k%3===0});});/* R250: 영웅 쪽에 모인 16개 모두 크게 */
  else if(kind==='meteor')data.pts.forEach(p=>X.play('meteor',p.x,p.y,{delay:Math.max(0,p.warn-.67),k:1.15}));
  else if(kind==='clones')data.pts.forEach(p=>X.play('dark-explosion-blood',p.ex,p.ey,{delay:(data.warn||1)+.3,rate:1.6,k:.7}));}catch(err){fail(err);}}e.life=kind==='clones'?1.6:kind==='meteor'?Math.max(...data.pts.map(p=>p.warn))+.9:Math.max(...data.pts.map(p=>p.warn))+1.3;fxList.push(e);if(fxList.length>8)fxList.shift();stats.patterns++;arm();}
function arm(){try{if(typeof effects!=='undefined'&&Array.isArray(effects)&&!effects.includes(SENT)){SENT.age=0;effects.push(SENT);}}catch(_){}}
function bossPath(b){try{const f=b.profile?.frames?.idle||b.profile?.frames?.move||null;return f?.path||b.path||b.profile?.path||null;}catch(_){return b?.path||null;}}
// R2175(사용자 12-25 "예전 보스그림자로 이펙트"): 분신은 지금 그 보스 몸을 그리는 그림으로. 패턴이 시작될 때 한 번 정해 끝까지 같은 모습. 둘러쌀 때는 선 자세, 덮칠 때는 공격 자세
// R2176: 두 자세를 기술이 시작될 때 함께 받는다(전에는 '한 번 달라고 했음' 표시 하나를 같이 써서 공격 자세를 달라고 하지 않아, 처음 만난 보스는 덮칠 때 연기 덩어리였다). 공격 자세가 늦으면 실릴 때까지 선 자세로 덮친다
function cloneLook(e,kind){const L=e.look||(e.look={});if(L[kind])return L[kind];try{const p=e.boss?window.__STORYWORLD_MOB_DIR_ART_R1377__?.portrait?.(e.boss,kind)||null:null;if(!p)return null;if(readyImage(p.path)?.image)return L[kind]=p;
 const A=L.asked||(L.asked=new Set());if(typeof ensureImages==='function'&&!A.has(p.path)){A.add(p.path);Promise.resolve(ensureImages([p.path])).catch(()=>{});}return kind==='atk'&&L.idle||p;}catch(err){fail(err);return null;}}
// 눈빛 자리(그림마다 얼굴이 다르다): [둘러쌀 때 앞뒤, 높이, 덮칠 때 앞뒤, 높이, 두 눈 사이의 반, 크기 배율]. 기준 키의 배수, 앞뒤는 그림 원본의 오른쪽이 +. 표에 없으면 그림 높이로 어림한다
const FACES=[['r2185/patroller/',.03,.91,.085,.89,.016],['r2185/black-root/',-.05,.36,-.05,.44,.035],['samong-hostess-boss',.02,.84,.02,.84,.045,.88],['b4-black-loop',.08,.5,.1,.57,.04],['samong-s04-kang',.03,.93,.03,.93,.013],
 ['04-cult-seal',.03,.9,-.14,.9,.03],['s06-commander',.01,.78,.01,.78,.03],['b1-rival-superhuman',.1,.88,.065,.84,.012],['s06-command-wire',0,.4,0,.4,.035],['persona-hwando-w',-.04,.47,-.04,.47,.011],['reverse-m086',.02,.74,.02,.74,.018],
 ['reverse-m089',.02,.64,.02,.64,.018],['r1522/a1-judge/',.11,.77,.12,.8,.014]/* R1522 A1 Dots 재판관 몸 */,['09-paper-king',.14,.87,.155,.87,.014],['reverse-m093',.03,.75,.03,.75,.012],['r1522/a2-white-shooter/',.11,.92,.06,.84,.012],['r1522/a3-white-guest/',.02,.92,-.05,.86,.014]/* R1522 A2·A3 Dots 몸 */,['r1522/a4-storyteller/',.1,.84,.1,.84,.03]/* R1522 A4 Dots 스토리텔러 몸 */,['samong-rf-storyteller',.09,.86,.09,.86,.03],['persona-michaela-w',-.04,.49,-.04,.49,.011]];
function cloneFace(look,rush){if(!look)return{x:0,y:.82,gap:.06,w:.12,h:.07,k:1};const f=FACES.find(f=>String(look.path).includes(f[0]));if(!f){const y=(look.tall<.7?.85:.9)*Math.min(1.1,look.tall||1);return{x:0,y,gap:.02,w:.05,h:.035,k:1};}
 return{x:f[rush?3:1],y:f[rush?4:2],gap:f[5],w:.062+f[5]*.3,h:.044+f[5]*.2,k:f[6]||1};}
// R3607: 가로지르는 순간 여섯 몸이 한자리에 겹쳐 영웅과 보스를 새까맣게 덮었다 → 영웅·보스 몸을 가린 만큼 옅게, 여럿이 겹치면 합쳐도 VEIL 까지만. 둘러선 모습·피해 자리·시간은 그대로. 붉은 궤적은 영웅 스킬용 옅게 빼기를 타지 않게 덮어 그린다
const VEIL=.36,CLAW={a:[176,20,36],b:[255,96,84]};
// 붉은 궤적·눈빛이 잿빛으로 죽던 까닭: 주인 표시가 없어 환도·EGO 의 먹빛 색(R1095)이 보스 기술까지 물들였다 → drawAll 의 scope 에 enemy:true
function cloneCover(q,size,bodies){let m=0;for(const o of bodies){const w=o.h*.3,ox=Math.min(q.x+size*.42,o.x+w)-Math.max(q.x-size*.42,o.x-w),oy=Math.min(q.y,o.y)-Math.max(q.y-size,o.y-o.h);if(ox>0&&oy>0)m=Math.max(m,smooth(ox*oy/(2*w*o.h)*1.6-.04));}return m;}
function drawClones(e,t,h){const S=SPR(),b=e.boss,w=e.warn,look=cloneLook(e,t<w?'idle':'atk'),path=look?look.path:b?bossPath(b):null,row=path&&typeof readyImage==='function'?readyImage(path):null,face=cloneFace(look,t>=w&&look!==e.look.idle),size=h*(b?.boss?2.05:1.2)*(b?.defScale||1)*face.k;
 // 보스 몸 그림을 검은 그림자로 여섯 번 그린다(게임의 적 그리기를 거치지 않아 패턴이 끝나면 남지 않는다). 그림이 없으면 연기 덩어리.
 const bodies=[[player,h],[b,h*(b?.boss?2.05:1.2)*(b?.defScale||1)]].filter(([o])=>Number.isFinite(o?.x)&&Number.isFinite(o?.y)).map(([o,tall])=>({...P(o.x,o.y),h:tall})),v=t<w?0:smooth((t-w)/.32);
 const at=e.pts.map(p=>{const x=p.sx+(p.ex-p.sx)*v,y=p.sy+(p.ey-p.sy)*v,q=P(x,y);return{x,y,q,m:Math.max(cloneCover(q,size,bodies),.68*Math.sqrt(Math.sin(Math.PI*v)))};}),thin=1-Math.pow(1-VEIL,1/Math.max(1,at.reduce((n,c)=>n+c.m,0)));
 e.pts.forEach((p,k)=>{const {x,y,q,m}=at[k],a=t<w?smooth(t/.25):1-smooth((t-w-.3)/.3);if(a<=0)return;const veil=n=>a*(n+(Math.min(n,thin)-n)*m);
  if(S)S.draw('smoke',{a:[20,6,12],b:[60,10,20]},q.x,q.y-size*.35,size*.9,size*.7,{blend:'source-over',alpha:.5*a*(1-m),angle:e.seed+k});
  const flip=(look?P(p.ex,p.ey).x<P(p.sx,p.sy).x:p.ex<p.sx)!==!!look?.left,fx=q.x+size*face.x*(flip?-1:1);
  if(row&&typeof sprite==='function'){const o={alpha:veil(.78),flip,filter:look?'brightness(.26) saturate(0) contrast(1.25)':'brightness(.12) saturate(0) contrast(1.8)'};if(look?.frame)drawAssetFrame3(path,look.frame,q.x,q.y,size,o);else sprite(path,q.x,q.y,size,o);}
  else if(S)S.draw('smoke',{a:[10,4,8],b:[40,8,14]},q.x,q.y-size*.5,size*.6,size,{blend:'source-over',alpha:veil(.8)});
  if(S)for(const s of [-1,1])S.draw('glow',BLOOD,fx+s*size*face.gap,q.y-size*face.y,size*face.w,size*face.h,{alpha:.95*a*(1-.5*m)});
  if(t>=w&&S){const q0=P(p.sx,p.sy,h*.45),q1=P(x,y,h*.45);S.along('slashline',CLAW,q0.x,q0.y,q1.x,q1.y,h*.75,{blend:'source-over',alpha:.8*a,noTame:true,overHero:true});}});}
function drawMeteors(e,t,h){const S=SPR();if(!S)return;e.pts.forEach((p,k)=>{const q=P(p.x,p.y),w=p.warn,fr=Math.floor(T()*12)+k;
 if(e.pfx){if(t<w)S.draw('rune',BLOOD,q.x,q.y,h*2.4,h*2.4,{squash:.5,angle:t,alpha:.55*smooth(t/.3)})/* R341: 적은 십자 대신 육망성 */;return;}
 if(t<w){const v=smooth(t/w)**2,sx=q.x+h*4.5,sy=q.y-h*9,mx=sx+(q.x-sx)*v,my=sy+(q.y-sy)*v;S.draw('rune',BLOOD,q.x,q.y,h*2.4,h*2.4,{squash:.5,angle:t,alpha:.55*smooth(t/.3)})/* R341: 적은 십자 대신 육망성 */;
  if(v>.05){S.along('slashline',EMBER,sx+(mx-sx)*.6,sy+(my-sy)*.6,mx,my,h*.8,{alpha:.85});S.draw('flame',EMBER,mx,my,h*1.2,h*2,{frame:fr,angle:Math.atan2(my-sy,mx-sx)+Math.PI/2,alpha:.9,pivot:[.5,.25]});S.draw('orb',BLOOD,mx,my,h*.8,h*.8,{alpha:1});}}
 else{const v=clamp((t-w)/.75,0,1);S.draw('flare',EMBER,q.x,q.y-h*.3,h*4*(.4+v),h*4*(.4+v),{angle:v,alpha:1-v});S.draw('ring',BLOOD,q.x,q.y,h*(1.4+4*v),h*(.7+2*v),{alpha:1-v});S.draw('crack',BLOOD,q.x,q.y,h*3,h*3,{squash:.5,angle:e.seed+k,alpha:.9*(1-v)});
  S.draw('smoke',{a:[40,12,14],b:[90,40,40]},q.x,q.y-h*.6*v,h*2.6*(.5+v),h*1.8*(.5+v),{blend:'source-over',alpha:.5*(1-v)});}});}
function tentacle(x,y,len,sway,seed,grow){const segs=11,pts=[];for(let i=0;i<=segs;i++){const u=i/segs*grow,ang=-Math.PI/2+Math.sin(T()*2.4+seed+u*4.2)*sway*u+ (rnd(seed,1)-.5)*.5*u;
  const prev=pts[i-1]||{x,y};pts.push(i?{x:prev.x+Math.cos(ang)*len/segs*grow,y:prev.y+Math.sin(ang)*len/segs*grow}:{x,y});}
 ctx.lineCap='round';for(let i=1;i<pts.length;i++){const k=1-i/pts.length,wdt=Math.max(1,len*(.13*k+.015));ctx.strokeStyle='rgb(42,12,18)';ctx.lineWidth=wdt;ctx.beginPath();ctx.moveTo(pts[i-1].x,pts[i-1].y);ctx.lineTo(pts[i].x,pts[i].y);ctx.stroke();
  ctx.strokeStyle='rgba(150,48,60,.8)';ctx.lineWidth=Math.max(.6,wdt*.32);ctx.beginPath();ctx.moveTo(pts[i-1].x-wdt*.22,pts[i-1].y);ctx.lineTo(pts[i].x-wdt*.22,pts[i].y);ctx.stroke();
  if(i%2===0&&i<pts.length-2){ctx.fillStyle='rgba(214,180,172,.85)';ctx.beginPath();ctx.arc(pts[i].x+wdt*.38,pts[i].y,Math.max(.8,wdt*.2),0,TAU);ctx.fill();}}}
function drawTentacles(e,t,h){const S=SPR();e.pts.forEach((p,k)=>{const q=P(p.x,p.y),w=p.warn;
 if(e.pfx&&t>=w)return;
 if(t<w){if(S)S.draw('crack',BLOOD,q.x,q.y,h*1.4,h*1.4,{squash:.5,angle:e.seed+k,alpha:.8*smooth(t/w)});return;}
 const v=t-w,grow=v<.22?smooth(v/.22):v>1.0?1-smooth((v-1.0)/.3):1;if(grow<=0)return;ctx.save();try{tentacle(q.x,q.y,h*(1.0+.6*rnd(e.seed,k)),.55+.3*p.ring,e.seed+k*1.7,grow);}finally{ctx.restore();}
 if(S&&v<.3)S.draw('ring',BLOOD,q.x,q.y,h*(.5+v*3),h*(.25+v*1.5),{alpha:1-v/.3});});}
// ---- 정화의 코어 --------------------------------------------------------------------------------
let coreFlash=0;
function coreHit(core,c){coreFlash=T();stats.coreHits++;arm();try{PFX()?.play('dark-explosion-blood',core.x,core.y,{k:.7,z:H()*.7})/* R188: hit-flash 시트는 인형 그림 */;}catch(_){}}
function drawCore(){const z=zoneNow();if(!z||z.mode!=='D')return;const L=room.exploration?.samongR103,core=L?.core;if(!core)return;const c=room.samongR103.r162Core,h=H(),q=P(core.x,core.y),S=SPR(),hit=T()-coreFlash<.35,pulse=.85+.15*Math.sin(T()*3);
 const X=PFX();if(X)X.play('core-orb-teal',core.x,core.y,{loop:true,key:'r162-core',k:1.0,z:h*.35,until:T()+.5});
 ctx.save();try{if(S){S.draw('ring',HOLY,q.x,q.y,h*2.2*pulse,h*1.1*pulse,{alpha:.75});S.draw('glow',hit?BLOOD:HOLY,q.x,q.y-h*.7,h*2.2,h*2.2,{alpha:.75});if(!X){S.draw('orb',HOLY,q.x,q.y-h*.7,h*.9*pulse,h*.9*pulse,{alpha:1});S.draw('flare',HOLY,q.x,q.y-h*.7,h*1.6,h*1.6,{angle:T()*.6,alpha:.7});}}
  else{ctx.fillStyle=hit?'rgba(255,90,90,.8)':'rgba(140,240,230,.8)';ctx.beginPath();ctx.arc(q.x,q.y-h*.7,h*.4,0,TAU);ctx.fill();}
  if(c){const W=h*1.6,y=q.y+Math.max(8,h*.14),r=clamp(c.hp/c.max,0,1);ctx.fillStyle='rgba(4,6,8,.85)';ctx.fillRect(q.x-W/2-1,y-1,W+2,7);ctx.fillStyle=r<.3?'#d0605a':'#7fd8cc';ctx.fillRect(q.x-W/2,y,W*r,5);}}finally{ctx.restore();}}
function drawAll(){if(typeof ctx==='undefined'||!ctx)return;const h=H(),t0=T();
 for(const e of fxList){const t=t0-e.t0;if(t<0||t>e.life)continue;ctx.save();try{scope({id:'r162:'+e.kind+':'+e.t0,kind:'effect',enemy:true,x:player.x,y:player.y,r162:true},()=>{if(e.kind==='clones')drawClones(e,t,h);else if(e.kind==='meteor')drawMeteors(e,t,h);else drawTentacles(e,t,h);});stats.drawn++;}catch(err){fail(err);}finally{ctx.restore();}}
 try{if(here())scope({id:'r162:core',kind:'effect',x:player.x,y:player.y},drawCore);}catch(err){fail(err);}}

// ---- 설치 ------------------------------------------------------------------------------------
try{
 if(typeof killEnemy==='function'){const base=killEnemy;killEnemy=function(e,...a){try{if(e&&here())lastKill={x:e.x,y:e.y};}catch(_){}return base.apply(this,[e,...a]);};}
 if(typeof drawProp==='function'){const base=drawProp;drawProp=function(p,...a){if(p?.r162Frag){try{drawFrag(p);}catch(err){fail(err);}return;}return base.apply(this,[p,...a]);};}
 // R163: 분신·운석·촉수의 바닥 예고는 본편의 금빛 문양(밝은 섞기) 대신 어두운 핏빛 원 — 촉수·운석 그림이 예고 문양에 묻혀 보이지 않았다.
 if(typeof drawHazard==='function'){const base=drawHazard;const MINE=new Set(['clones','meteor','tentacles']);drawHazard=function(h,...a){if(!h||!(MINE.has(h.samongPattern)||/^puppet-/.test(h.samongPattern||''))||!prefs.patterns||typeof project!=='function')return base.apply(this,[h,...a]);
   try{const q=project(h.x,h.y),w=h.radius*(typeof TILE==='number'?TILE:64)*(typeof zoom==='number'?zoom:1),warn=h.age<h.warning,u=warn?h.age/Math.max(.01,h.warning):1;
    ctx.save();try{ctx.translate(q.x,q.y-2);ctx.scale(1,.55);ctx.globalAlpha*=warn?.35+.25*u:.55*Math.min(1,(h.life-h.age)*4);
     ctx.fillStyle=warn?'rgba(40,4,10,.85)':'rgba(90,10,22,.9)';ctx.beginPath();ctx.arc(0,0,w*(warn?.55+.45*u:1),0,Math.PI*2);ctx.fill();
     ctx.strokeStyle=warn?'rgba(220,60,70,.9)':'rgba(255,120,110,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,w,0,Math.PI*2);ctx.stroke();}finally{ctx.restore();}stats.hazards=(stats.hazards||0)+1;return;}catch(err){fail(err);}
   return base.apply(this,[h,...a]);};}
 if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(e,...a){if(e&&e.type==='r162-samong'){try{drawAll();}catch(err){fail(err);}return;}return base.apply(this,[e,...a]);};}
 if(typeof tick==='function'){const base=tick;tick=function(...a){const r=base.apply(this,a);try{fragTick();const t=T();for(let i=fxList.length-1;i>=0;i--)if(t-fxList[i].t0>fxList[i].life)fxList.splice(i,1);
   const z=here()?zoneNow():null;if(fxList.length||z?.mode==='D')arm();else if(typeof effects!=='undefined'){const i=effects.indexOf(SENT);if(i>=0)effects.splice(i,1);}}catch(e){fail(e);}return r;};}
 if(typeof enterRegion==='function'){const base=enterRegion;enterRegion=async function(...a){const r=await base.apply(this,a);fxList.length=0;lastKill=null;return r;};}
}catch(e){fail(e);}
function set(p){prefs={...prefs,...p};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}}
window.__STORYWORLD_SAMONG_PLAY_R162__=Object.freeze({revision:REV,set,pattern,coreHit,
 inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},lastError,fx:fxList.map(e=>e.kind),note:showing?showing.title:null,frags:here()?(room.props||[]).filter(p=>p.r162Frag).length:0})});
})();
