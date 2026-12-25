// R561 기억사수 총기 스킬 4종 — 사용자 2026-11-10 "기억사수 스킬 1. 레이저총(굵은 레이저) 2. 저격총 3. 라이플 소총 4. (지정 지점) 대형 폭격 느낌으로 스킬 변경".
//  다른 게임은 '느낌' 참고만 — 이름·그림·소리·대사는 StoryWorld 세계관(기억·망각·잔향)으로 새로 짓는다.
//  Q '회상 광선포'  : 0.18초 충전 뒤 총구 방향으로 가는 광선이 곧게 뻗는다(길이 9칸, 벽에서 멈춤). 닿는 적에 최대 6회 피해.
//                     재사용·피해는 엔진 Q(기억 재현)와 같은 틀 — 재사용 10초×(1-.05×Q강화), 대상당 총 2.16×고유기 위력(엔진 2.2×).
//  W '망각 저격'    : 0.35초 조준선(겨눈 적 발밑 조준 고리) 뒤 한 발. 사거리 16칸, 첫 적 2.2×공격력·뒤 한 명 관통 절반, 첫 적 살짝 밀림. 재사용 8초.
//                     보스·정예가 사거리 안에 보이면 그쪽을 먼저 겨눈다.
//  E '잔향 연사'    : 0.1초마다 8발(가장 가까운 적을 다시 겨눔). 한 발 0.15×공격력, 첫 적에서 멈춤. 재사용 6초. 쏘는 동안 움직일 수 있다.
//  R '기억 소거 폭격': 가장 많이 모인 적 무리(11칸 안) 바닥에 조준 고리를 1.6초 보여 준 뒤 하늘에서 큰 폭격.
//                     반지름 3.8칸, 중심 1.2칸 안 3.6×공격력, 가장자리 55%까지 줄어듦. 화면 흔들림. 재사용 16초.
//  W·E·R 은 R103 스킬강화 단계(0~7) 마다 피해 +10%. 재사용은 전투 박자(R26) 곱.
//  바꾼 칸: 엔진 Q(기억 재현)·W(상태 정화=공명방어 D 와 중복)·E(팬텀 블링크=블링크 S 와 중복)·R(시간 지연포).
//   원래 W·E 는 R209 가, R 은 이 파일이 먼 재사용 대기로 막아 두고(같은 키에 두 기술이 나가지 않게) 키·단추·창구 입구만 이 파일이 받는다.
//  영웅 식별자(gunner)·저장 형식은 그대로(막아 둔 먼 대기는 저장하지 않는다). 영화 모드 화자 매핑과 무관.
//  그림: 임시 코드 이펙트 — R106 칠한 스프라이트(slashline·bolt·flare·ring·line·spark·pixel·glow·pillar·smoke·flame·crack)를
//   기억사수 고유색(코발트 [70,124,255])·보조색(실버)으로 물들여 그린다. 최종본은 Dots 24프레임 시트로 바꿀 예정(CX-0058 요청서).
//  연계(사용자 2026-11-10 03:23Z "스킬키를 늘리지 말고 기존 키에서 여러 스킬이 자동으로 연속으로 더 나가게 — 자연스럽고 렉 신경"):
//   키를 한 번 누르면 그 스킬이 끝나는 박자에 맞춰 준비된 다른 총기 스킬이 이어서 나간다(최대 2개 더). 새 키·새 칸 없음.
//   Q→저격→연사 · W→연사→광선 · E→저격→광선 · R(조준 고리 동안)→연사→저격. 이어지는 스킬도 자기 재사용 대기를 쓰므로 분당 화력은 그대로.
//   재사용 중이거나 사거리 안 적이 없으면 그 고리는 건너뛴다. 연계 중 다른 키를 누르면 앞 연계를 끊고 새로 시작(조작 우선).
//   한 번에 한 고리만(겹침 없음), 살아 있는 이펙트 묶음 8개 상한(넘으면 새 시전을 미룸). 반자동·길잡이 자동 시전은 연계하지 않는다.
// 끄기(엔진 원래 스킬로 되돌림): localStorage['storyworld.r561.gunner']='{"on":false}' · 연계만 끄기 '{"chain":false}'
(()=>{'use strict';
if(window.__STORYWORLD_GUNNER_ARMS_R561__)return;
const REV='R561-gunner-arms-2+R1220-muzzle+SW-0016+R1350-beam-muzzle3d+R1350c-dots-beam',KEY='storyworld.r561.gunner',HERO='gunner';
let on=true,chainOn=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.on===false)on=false;if(s&&s.chain===false)chainOn=false;}catch(_){}
const stats={q:0,w:0,e:0,r:0,hits:0,drawn:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const T=()=>typeof time==='number'?time:0,SPR=()=>window.__STORYWORLD_FX_SPRITES_R106__;
const COB={a:[70,124,255],b:[214,226,246]},CORE={a:[150,196,255],b:[255,255,255]},SIL={a:[150,164,190],b:[245,248,255]},EMBER={a:[210,120,60],b:[255,232,190]},SMOKE={a:[34,38,52],b:[150,156,176]};
const CD={w:8,e:6,r:16},NAME={q:'회상 광선포',w:'망각 저격',e:'잔향 연사',r:'기억 소거 폭격'},SHORT={w:'저격',e:'연사',r:'폭격'},RANGE={w:16,e:10,r:11};
const BEAM={len:9,charge:.18,open:.06,every:.12,ticks:6,per:.36},
 BW=.17,SNIPE={aim:.35,dmg:2.2,pierce:.5,half:.35,push:.45},RIFLE={n:8,every:.1,dmg:.15,half:.3},STRIKE={delay:1.6,R:3.8,inner:1.2,edge:.55,dmg:3.6};
const FAR=1e6,SLOTS=['w','e','r'],CAP=8;
// R561-2: R 폭격 낙하 시트 — 드라이브 core24 'meteor' 시트(미사용분)를 코발트로 물들인 것(hero-fx-recolor, 192칸 6×4, 24장 12.5fps, 착탄 10번째 장).
const METEOR={path:'assets/r561/gunner-bombard-meteor.webp',cell:192,cols:6,frames:24,fps:12.5,impact:10,piv:[.52,.78],span:120};
// R953 은신(기억사수 확률 패시브): 은신 중에는 R 폭격의 재사용 대기와 시전 지연이 77% 줄어든다(배수 0.23). 지연은 시전마다 f.delay 에 적어 둔다.
function ultR953(){try{const u=window.__STORYWORLD_GUNNER_VEIL_R953__?.ult?.(player);if(u&&u.cd>0&&u.cd<=1&&u.delay>0&&u.delay<=1)return u;}catch(_){}return {cd:1,delay:1};}
const DL=f=>f&&f.delay>0?f.delay:STRIKE.delay;
const asked={};
function sheet(p){try{const got=typeof readyImage==='function'?readyImage(p):null;if(got?.image)return got.image;const t=Date.now();if(t-(asked[p]||0)>1500){asked[p]=t;if(typeof ensureImages==='function')Promise.resolve(ensureImages([p])).catch(()=>{});}}catch(e){fail(e);}return null;}
// R: Dots r2 폭발 시트가 있으면 그것(타격 4번째 칸을 1.6초 폭발에), 없으면 R411 재색 낙하 시트
function drawR(f,c,Wd,el){if(gsOn('blast')){const fr=Math.floor((el-(STRIKE.delay-GS.blast.hit/12.5)-(DL(f)-STRIKE.delay))*12.5);if(fr>=0&&fr<GS.blast.frames)gsDraw('blast',fr,c.x,c.y,Wd*.95/GS.blast.vis,0,1,.4,f.t0.toFixed(3));return true;}return drawMeteor(f,c,Wd,el);}
function drawMeteor(f,c,Wd,el){const im=sheet(METEOR.path);if(!im||typeof ctx==='undefined'||!ctx)return false;const fr=Math.floor((el-(STRIKE.delay-METEOR.impact/METEOR.fps)-(DL(f)-STRIKE.delay))*METEOR.fps);if(fr<0)return true;if(fr>=METEOR.frames)return true;
 const C=METEOR.cell,sc=Wd*.95/METEOR.span,w=C*sc,sx=(fr%METEOR.cols)*C,sy=Math.floor(fr/METEOR.cols)*C;ctx.save();try{const run=()=>{ctx.globalCompositeOperation='source-over';ctx.drawImage(im,sx,sy,C,C,c.x-METEOR.piv[0]*w,c.y-METEOR.piv[1]*w,w,w);
   /* 어두운 화면 보정에 코발트 빛이 묻혀 회색 안개처럼 보여(헤드리스 실측) 같은 장을 한 번 더 덧셈으로 — 연기(회색)는 그대로, 빛만 산다 */ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=.9;ctx.drawImage(im,sx,sy,C,C,c.x-METEOR.piv[0]*w,c.y-METEOR.piv[1]*w,w,w);};
  /* R411 과 같이 기록기 묶음(scope)으로 넘긴다 — 효과층 깊이·투명도를 기록기가 바로 알게 */const meta={id:'r561:meteor:'+f.t0.toFixed(3),kind:'effect',x:f.c.x,y:f.c.y,r561:true};if(typeof ctx.scope==='function')ctx.scope(meta,run);else run();}catch(e){fail(e);}finally{ctx.restore();}stats.sheet=(stats.sheet||0)+1;return true;}
// R561b: Dots CX-0059G r1 시트(이펙트 스레드 손질본) — Q 몸통(가로 반복)·총구·끝점, R 조준 고리는 헤드리스 전후에서 코드 고리보다 흐려(위험 표시가 약함) 쓰지 않음. 시트가 없거나 덜 읽혔으면 코드 그림 그대로.
const GS={beam:{path:'assets/r561/gunner-q-beam.webp',cw:512,ch:128,cols:6,frames:24,piv:[0,64],vis:106},
 muzzle:{path:'assets/r561/gunner-q-muzzle.webp',cw:256,ch:256,cols:6,frames:24,piv:[41,131],fire:6,vis:170},
 impact:{path:'assets/r561/gunner-q-impact.webp',cw:224,ch:224,cols:6,frames:20,piv:[158,139],vis:180},
 blast:{path:'assets/r561/gunner-r-blast.webp',cw:256,ch:256,cols:6,frames:24,piv:[128,247],hit:4,vis:200},
 tracer:{path:'assets/r561/gunner-w-tracer.webp',cw:512,ch:128,cols:6,frames:24,piv:[0,64],vis:14},
 wimpact:{path:'assets/r561/gunner-w-impact.webp',cw:256,ch:256,cols:6,frames:24,piv:[146,136],vis:200},
 rifle:{path:'assets/r561/gunner-e-rifle.webp',cw:256,ch:256,cols:6,frames:24,piv:[35,154]/* 쓰는 0~3칸의 총열 줄 높이(칸마다 잰 알파 중심 153.9). 예전 139 는 네 줄의 평균이라 섬광이 총열 아래에 떴다 */,vis:165},
 wmuzzle:{path:'assets/r561/gunner-w-muzzle.webp',cw:256,ch:256,cols:6,frames:24,piv:[65,136],hit:1,vis:130},
 casing:{path:'assets/r561/gunner-e-casings.webp',cw:256,ch:256,cols:6,frames:16,piv:[128,200],vis:24},
 /* R1350c: Dots SW-R1352-D06 회상광선포(256 칸, +X) — 색만 기억사수 파랑(색상 .62, 밝기·채도·알파 그대로)으로. 몸통 12칸 반복(양끝 이음), 섬광 8·끝 12 은 마지막 칸 투명. vis = 몸통 보이는 굵기(64px) */
 qbody:{path:'assets/r561/gunner-q-beam-dots.webp',cw:424,ch:424,cols:12,frames:12,piv:[0,212],vis:106}/* 몸통은 R561 몸통과 같은 굵기 비(보이는 굵기 106px)로 칸을 1.656배 키움 */,
 qflash:{path:'assets/r561/gunner-q-dots-flash.webp',cw:256,ch:256,cols:8,frames:8,piv:[128,128],vis:64},
 qtip:{path:'assets/r561/gunner-q-dots-tip.webp',cw:256,ch:256,cols:12,frames:12,piv:[128,128],vis:64}};
function gsOn(k){return !!sheet(GS[k].path);}
// 한 칸 그리기(오른쪽을 보고 그린 그림 → 겨눈 각으로 돌리고, 왼쪽을 볼 땐 위아래를 뒤집어 거꾸로 서지 않게). glow>0 이면 같은 칸을 덧셈으로 한 번 더(어두운 화면 보정에 코발트가 묻히지 않게, R 낙하 시트와 같은 방식).
function gsDraw(k,fr,x,y,sc,ang,alpha,glow,id,len,stretch){const g=GS[k],im=sheet(g.path);if(!im||typeof ctx==='undefined'||!ctx||!(alpha>0)||!(sc>0))return false;fr=((fr%g.frames)+g.frames)%g.frames;
 const sx=(fr%g.cols)*g.cw,sy=Math.floor(fr/g.cols)*g.ch;ctx.save();try{const run=()=>{ctx.translate(x,y);if(ang)ctx.rotate(ang);ctx.scale(sc,Math.cos(ang||0)<0?-sc:sc);
   const one=()=>{if(stretch&&len!=null){ctx.drawImage(im,sx,sy,g.cw,g.ch,-g.piv[0],-g.piv[1],len/sc,g.ch);return;}if(len==null){ctx.drawImage(im,sx,sy,g.cw,g.ch,-g.piv[0],-g.piv[1],g.cw,g.ch);return;}const L=len/sc;for(let o=0;o<L;o+=g.cw){const w=Math.min(g.cw,L-o);ctx.drawImage(im,sx,sy,w,g.ch,o-g.piv[0],-g.piv[1],w,g.ch);}};
   ctx.globalAlpha*=alpha;ctx.globalCompositeOperation='source-over';one();if(glow>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=glow;one();}};
  const meta={id:'r561:'+k+':'+id,kind:'effect',r561:true};if(typeof ctx.scope==='function')ctx.scope(meta,run);else run();}catch(e){fail(e);}finally{ctx.restore();}stats.sheet=(stats.sheet||0)+1;return true;}
const CHAIN={q:['w','e'],w:['e','q'],e:['w','q'],r:['e','w']};
const solo=()=>{let m=null;try{m=window.__STORYWORLD_COOP_SIM_R62__?.mode?.();}catch(_){}return !m||m==='off';};
const mine=()=>on&&typeof player==='object'&&!!player&&player.hero===HERO&&solo();
function level(slot){try{const st=window.__STORYWORLD_GROWTH_R103__?.state?.();return Math.max(0,Math.min(7,Number(st?.procs?.[HERO+':'+slot])||0));}catch(_){return 0;}}
const grow=slot=>1+.1*level(slot);
// R571 사몽 발현 사거리·범위 +77%(공용 API range(), 환도 R590 과 같이 최대 2배로 막음)
function rg(v){try{const r=Number(window.__STORYWORLD_SAMONG_SURGE_R571__?.range?.(v));return Number.isFinite(r)&&r>0?Math.min(r,v*2):v;}catch(_){return v;}}
// 산 성장 '시간의 결'(R62 factors().cooldown) + R169 세모 보정 — 엔진 special·WER 경로를 안 타므로 여기서 같은 배율을 곱한다
function auraCd(){let f=1;try{const c=Number(window.__STORYWORLD_PROGRESSION_R62__?.factors?.()?.cooldown);if(Number.isFinite(c)&&c>0)f=c;const U=window.__STORYWORLD_UPGRADES_R169__,pf=U?.inspect?.()?.prefs;if(pf?.square&&pf.boost!==false&&solo()){const k=Number(U.ratios?.()?.cool);if(Number.isFinite(k)&&k>0)f*=k;}}catch(_){}return Math.min(1.5,Math.max(.1,f));}
// R571 사몽 발현: 다른 영웅처럼 재사용 대기 -77%(공용 API cd(), 없으면 그대로)
function surgeCd(s){try{const v=window.__STORYWORLD_SAMONG_SURGE_R571__?.cd?.(s);return Number.isFinite(v)&&v>=0?v:s;}catch(_){return s;}}
const GR663=sl=>{try{return window.__STORYWORLD_SKILL_GROWTH_R663__?.scale?.(sl)||{locked:false,range:1,power:1,cool:1};}catch(_){return {locked:false,range:1,power:1,cool:1};}};
function rgs(sl,v){return rg(v)*GR663(sl).range;}
function rhythm(){return typeof COMBAT_RHYTHM_R26==='number'?COMBAT_RHYTHM_R26:1;}
function power(){try{return typeof attackPower==='function'?attackPower():20;}catch(_){return 20;}}
function live(){let rows=[];try{rows=typeof liveEnemies==='function'?liveEnemies():(room?.enemies||[]);}catch(_){rows=room?.enemies||[];}
 return rows.filter(e=>e&&e.hp>0&&!e.deadRecorded&&(!e.spawnState||e.spawnState==='active')&&e.visible!==false&&(typeof damageable3!=='function'||damageable3(e)));}
function los(a,b){try{return typeof clearLine!=='function'||clearLine(a,b);}catch(_){return true;}}
function wall(x,y){try{return typeof blocked==='function'&&!!blocked(x,y,.1,room);}catch(_){return false;}}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function nearest(r,from=player){let b=null,bd=r;for(const e of live()){const d=dist(e,from);if(d<bd&&los(from,e)){bd=d;b=e;}}return b;}
function forward(){const v={front:[1,1],back:[-1,-1],left:[-1,1],right:[1,-1]}[player.direction]||[1,1];return Math.atan2(v[1],v[0]);}
/* R561d: 총구가 향한 방향 = 영웅 그림 8방향 칸. 적은 '어느 칸을 겨눌지'만 정하고, 쏘는 각은 그 칸 한가운데 고정이라 적에게 꺾이지 않는다(줄에 걸린 적만 맞음). 화면각 S → 월드 방향: dx=(cosS+2sinS)/2, dy=(2sinS-cosS)/2 */
function weaponAngle(a){const k=sectorOf(Math.cos(a),Math.sin(a)),S=SEC[k];return Math.atan2(2*Math.sin(S)-Math.cos(S),Math.cos(S)+2*Math.sin(S));}
function aimAt(e){if(e)return weaponAngle(Math.atan2(e.y-player.y,e.x-player.x));try{if(typeof storyAim22==='function'){const a=storyAim22();if(Number.isFinite(a))return weaponAngle(a);}}catch(_){}return weaponAngle(forward());}
// 벽까지 길이(0.2칸 걸음)
function reach(o,a,max){const c=Math.cos(a),s=Math.sin(a);for(let d=.2;d<=max;d+=.2)if(wall(o.x+c*d,o.y+s*d))return Math.max(.3,d-.2);return max;}
// 줄 위 적(가까운 순)
function onLine(o,a,L,half){const c=Math.cos(a),s=Math.sin(a),out=[];for(const e of live()){const dx=e.x-o.x,dy=e.y-o.y,t=dx*c+dy*s;if(t<0||t>L+(e.radius||.3))continue;if(Math.abs(-dx*s+dy*c)>half+(e.radius||.3))continue;if(!los(o,e))continue;out.push([t,e]);}return out.sort((p,q)=>p[0]-q[0]).map(p=>p[1]);}
function hit(e,amount,tag,cast){try{if(typeof hitEnemy==='function'&&amount>0){
 const source={kind:'hero-skill-r561',attackKind9:'skill',ability:tag,hero:HERO,sourceHero:HERO,friendly:true,owner:'hero'};
 if(cast){source.attackId9='gunner:'+cast.k+':'+cast.t0;if(cast.owner?.r720Ally)source.r962Ally=true;}
 const r=hitEnemy(e,amount,source);if(r)stats.hits++;return r;}}catch(err){fail(err);}return false;}
function face(a){try{player.attackAngle=a;if(typeof facing==='function')player.direction=facing(Math.cos(a),Math.sin(a));}catch(_){}}
function quake(v){try{if(typeof shake!=='undefined')shake=Math.max(shake,v);}catch(_){}}
function snd(k){try{if(typeof sound==='function')sound(k);}catch(_){}}
const fx=[];let peakFx=0;const SENT={type:'r561-fx',x:0,y:0,age:0,life:Infinity};
function armSent(){peakFx=Math.max(peakFx,fx.length);try{if(typeof effects!=='undefined'&&Array.isArray(effects)&&!effects.includes(SENT)){SENT.age=0;effects.push(SENT);}}catch(_){}}
// ---- R561c 총구 · 시전 자세 ----
// 엔진 phase1 어댑터 sector(dx,dy) 와 같은 8방향 고르기
const SEC={e:0,se:Math.PI/4,s:Math.PI/2,sw:Math.PI*.75,w:Math.PI,nw:-Math.PI*.75,n:-Math.PI/2,ne:-Math.PI/4};
function sectorOf(dx,dy){const a=Math.atan2((dx+dy)*.5,dx-dy);let sel='s',best=Infinity;for(const k in SEC){const d=Math.abs(Math.atan2(Math.sin(a-SEC[k]),Math.cos(a-SEC[k])));if(d<best){best=d;sel=k;}}return sel;}
// R128 교체 그림 g-*.webp(512칸) 8방향의 총구 끝 픽셀 — 그림을 열어 보며 잰 값(qa/r561/g128-muzzle.jpg)
const G128={e:[362,190],se:[355,316],s:[352,336],sw:[154,314],w:[170,189],nw:[169,118],n:[330,165],ne:[353,124]};
// 영웅이 지금 실제로 그리는 그림(PHASE1_ART.hero().frame)의 총구 칸을 화면 좌표로 — drawNativeHeroFrame5 와 같은 식(R83 보정·들림 포함)
const bodyPoses=new WeakMap();let bpFn=null;
function muzzleScreen(angle){try{const visible=window.__STORYWORLD_GUNNER_AIM_R991__?.skillMuzzle?.(angle);if(visible)return visible;const A=window.__STORYWORLD_PHASE1_ART__;let fr=A?.hero?.()?.frame,hs=1;if(!fr||typeof project!=='function'||typeof actorHeight!=='function')return null;
  const P=window.StoryHeroPresentationR83?.present?.(fr);if(P&&P.frame){fr=P.frame;hs=Number(P.heightScale)||1;}
  const a=fr.assetFrame,n=fr.nativeHero5;if(!a?.muzzle||!a.sourceRect||!a.pivot||!(a.visibleHeight>0))return null;
  /* 실제로 그려지는 그림이 R128(Gemini) 교체본(r128 폴더 gunner/g-*.webp)이면 엔진 표(옛 그림 기준)는 안 맞는다 — 그 그림의 총구 끝으로 */let mzp=a.muzzle;
  try{const sec=/gunner\/([a-z]+)\.webp$/.exec(String(fr.path||''))?.[1],im=typeof readyImage==='function'?readyImage(fr.path)?.image:null;if(sec&&G128[sec]&&/\/r128\/gunner\/g-/.test(String(im?.src||'')))mzp=G128[sec];}catch(_){}
  const q=project(player.x,player.y),h=actorHeight()*hs,k=h/a.visibleHeight,lift=Math.max(0,Math.min(h*.65,Number(player.visualLiftPx)||0));
  const lx=(mzp[0]-a.sourceRect[0]-a.pivot[0])*k*(n?.flip?-1:1),ly=(mzp[1]-a.sourceRect[1]-a.pivot[1])*k,bp=bodyPoses.get(player),M=bp&&T()-bp.at<.5?bp.matrix:null,
   x=q.x+(M?M[0]*lx+M[2]*ly+M[4]:lx),y=q.y-lift+(M?M[1]*lx+M[3]*ly+M[5]:ly);return Number.isFinite(x)&&Number.isFinite(y)?{x,y}:null;}catch(e){fail(e);return null;}}
// R1220(사용자 11-19 "총탄도 총구에서 나오게 총구크기에 맞추고"): W 저격·E 연사 탄은 몸 가운데 높이(영웅 키 .45, 총구와 무관)에서 나갔다 →
//  쏘는 순간 그려진 총구 끝(muzzleScreen, Q 광선과 같은 점)을 영웅 발 기준 화면 오프셋으로 적어 두고 거기서 그린다. 못 구하면 예전 높이. 끄기 storyworld.r561.gunner {"muzzle":false}
let mzOn=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.muzzle===false)mzOn=false;}catch(_){}
function mzOff(angle,drawnOnly=false){if(!mzOn||typeof project!=='function')return null;try{const m=drawnOnly?window.__STORYWORLD_GUNNER_AIM_R991__?.skillMuzzle?.(angle,true):muzzleScreen(angle);if(!m)return null;const q=project(player.x,player.y);const r={x:m.x-q.x,y:m.y-q.y};return Number.isFinite(r.x)&&Number.isFinite(r.y)&&Math.hypot(r.x,r.y)<(typeof actorHeight==='function'?actorHeight():66)*1.5?r:null;}catch(e){fail(e);return null;}}
const MX=(o,mo)=>mo?o.x+mo.x:o.x,MY=(o,mo,M)=>mo?o.y+mo.y:o.y-M;
// 시전 순간 굳힌 자세 방향: R561 이 엔진 special 을 건너뛰어 엔진이 방향을 새로 굳히지 않으므로(옛 값에 머묾) 여기서 겨눈 방향의 칸을 직접 고른다
let poseLock=null;
function commitPose(a,life,sector){try{const t=T();poseLock={owner:player,start:t,sector:sector||sectorOf(Math.cos(a),Math.sin(a)),until:t+life};(player.poseStarted5??=Object.create(null)).skill=t;(player.poseDuration5??=Object.create(null)).skill=life;player.skillAnim=Math.max(player.skillAnim||0,life);}catch(e){fail(e);}}
/* combat-r118(전투 중 foe 쪽 방향, 0.3초 늦춤)가 나중에 이 함수를 또 감싸 안쪽 값을 무시하므로 — 맨 바깥이 내 것이 아니면 다시 감싼다(arm 재시도가 15초간 확인) */
let poseDir=null;function installPose(){const C=window.__STORYWORLD_CURRENT_HERO__;if(!C)return false;if(poseDir&&C.direction===poseDir)return true;try{const base=C.direction;poseDir=function(p,state,fb){if(state==='skill'&&poseLock&&poseLock.owner===p&&p===player&&p?.hero===HERO&&p.poseStarted5?.skill===poseLock.start&&T()<=poseLock.until&&mine())return poseLock.sector;return base.call(this,p,state,fb);};window.__STORYWORLD_CURRENT_HERO__=Object.freeze({...C,direction:poseDir});}catch(e){fail(e);}return true;}
// 영웅 몸 기울임(엔진 applyBodyPose: 발 기준 shear·scaleY, 피격 밀림)은 그릴 때 걸리므로 — 진짜 영웅 그리기가 거는 변형을 그대로 받아 적어 총구 점에도 같이 건다
function installBodyPose(){const R=window.__STORYWORLD_COMBAT_SYNC_R48__;if(!R||typeof R.applyBodyPose!=='function')return false;if(bpFn&&R.applyBodyPose===bpFn)return true;
 try{const base=R.applyBodyPose;bpFn=function(c,hero=false){if(!hero||!c)return base.apply(this,arguments);const m=[1,0,0,1,0,0],mul=(a,b,cc,d,e,f)=>{const A=m[0],B=m[1],C=m[2],D=m[3],E=m[4],F=m[5];m[0]=A*a+C*b;m[1]=B*a+D*b;m[2]=A*cc+C*d;m[3]=B*cc+D*d;m[4]=A*e+C*f+E;m[5]=B*e+D*f+F;};
  const hooks={transform:mul,translate:(x,y)=>mul(1,0,0,1,x,y),scale:(x,y)=>mul(x,0,0,y,0,0),rotate:a=>mul(Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0)},saved={};
  for(const k in hooks){const orig=c[k];if(typeof orig!=='function')continue;saved[k]=[Object.prototype.hasOwnProperty.call(c,k),orig];try{c[k]=function(...a){try{hooks[k](...a);}catch(_){}return orig.apply(this,a);};}catch(_){delete saved[k];}}
  let r;try{r=base.apply(this,arguments);}finally{for(const k in saved){const [had,orig]=saved[k];try{if(had)c[k]=orig;else delete c[k];}catch(_){}}}
  if(player&&typeof player==='object')bodyPoses.set(player,{matrix:m,at:T()});return r;};
  window.__STORYWORLD_COMBAT_SYNC_R48__=Object.freeze({...R,applyBodyPose:bpFn});}catch(e){fail(e);}return true;}
// ---- Q 회상 광선포 ----
// On the north-facing attack sprite the rifle recedes diagonally on screen.
// Measured from barrel to muzzle: roughly (16, -10) sprite pixels.
const NORTH_BARREL=Math.atan2(-10,16),NORTH_LIMIT=Math.PI/6;
function beamAim(){
 const manual=(typeof keys!=='undefined'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].some(k=>keys.has(k)))||
  (typeof joystickVector!=='undefined'&&Math.hypot(joystickVector.x,joystickVector.y)>.08);
 const enemy=manual?null:nearest(rg(12));
 const raw=enemy?Math.atan2(enemy.y-player.y,enemy.x-player.x):typeof storyAim22==='function'?storyAim22():forward();
 const screen=Math.atan2((Math.cos(raw)+Math.sin(raw))*.5,Math.cos(raw)-Math.sin(raw));
 if(!Number.isFinite(screen)||Math.abs(screen+Math.PI/2)>NORTH_LIMIT+1e-9)return {a:weaponAngle(Number.isFinite(raw)?raw:forward()),pose:null,raw};
 const mirror=screen<-Math.PI/2-1e-9,angle=mirror?-Math.PI-NORTH_BARREL:NORTH_BARREL;
 const a=Math.atan2(2*Math.sin(angle)-Math.cos(angle),Math.cos(angle)+2*Math.sin(angle));
 return {a,pose:{sheet:'n',mirror},raw};
}
function beamOrigin(offset){return {x:player.x+offset,y:player.y-offset};}
function beamLength(f,elapsed){return f.L*Math.max(0,Math.min(1,(elapsed-BEAM.charge)/BEAM.open));}
function beamHalfWidth(a){
 const z=typeof zoom==='number'&&zoom>0?zoom:1,tile=typeof TILE==='number'?TILE:64;
 const height=typeof actorHeight==='function'?actorHeight():66*z;
 const c=Math.cos(a),s=Math.sin(a);
 // Convert the painted half-width through the isometric projection along this ray.
 return height*BW*Math.hypot(c-s,(c+s)*.5)/(2*tile*z);
}
function beamContacts(o,a,length,half){
 const dx=Math.cos(a)*length,dy=Math.sin(a)*length,span=dx*dx+dy*dy;
 if(!(span>0))return [];
 return live().filter(e=>{
  const x=e.x-o.x,y=e.y-o.y,k=Math.max(0,Math.min(1,(x*dx+y*dy)/span));
  const r=half+(e.radius||.3);
  return (x-k*dx)**2+(y-k*dy)**2<=r*r&&los(o,e);
 });
}
// ---- R1350 Q 광선은 언제나 지금 그려진 총구에서, 총구가 돌면 따라서 ----
// 사용자 11-27 "기억사수 회상광선포 언제나 정확히 총구에서 나가게" · "총구방향바뀌면 총구계속따라가게".
//  헤드리스 실측(3D 영웅 기본, R1327): 광선 시작점이 2D 그림 총구표에서 나와 화면의 3D 소총 끝과 9~31px 어긋났고, 3D 몸은 4방향으로만 돌아
//  소총과 광선 방향이 최대 90° 달랐으며, 발사 중 걸으면 소총은 돌고 광선은 그대로였다. 3D 는 쉬는 자세(총구를 내림)로 쏘았다.
//  고침(3D 소총이 보일 때만): ① 광선 동안 3D 몸 방향을 광선 각으로 직접 돌리고(R1302 4방향 대신 연속 각, 빠르게 돌려 맞춤), R1320 견착 자세로 든다.
//   ② 소총 끝(EmissionFX)을 렌더 순간(자세가 걸린 뒤) 몸 기준(방향 뺀) 좌표로 적어 두고, 그리는 순간 지금 몸 방향·자리로 되돌려 투영 → 시작점.
//   ③ 걷는 동안은 몸(소총)이 걷는 쪽으로 돌고, 판정선·광선 각은 매 틱 그 소총 방향을 따른다(멈추면 그 방향 유지).
//  2D 는 예전 그대로(그려진 겨눔 칸 총구 R561c/R991) — 발사 중 3D↔2D 를 바꾸면 그 순간부터 그쪽 총구로.
//  끄기 storyworld.r561.gunner {"muzzle3d":false}.
let m3On=true,dotsOn=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.muzzle3d===false)m3On=false;if(s&&s.beamDots===false)dotsOn=false;}catch(_){}
const TURN3=16,RELEASE3=12,HOLD3=.08;
const g3={group:null,scene:null,local:null,at:-1,corr:0,yaw:null,yawAt:null,want:false,release:false,hooked:new WeakSet(),meshes:new WeakSet(),grabs:0,applied:0};
const three=()=>{try{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;return r?.scene&&r?.T&&r?.projection?r:null;}catch(_){return null;}};
const yawOf=a=>Math.atan2(Math.cos(a),Math.sin(a)),groundOfYaw=y=>Math.atan2(Math.cos(y),Math.sin(y)),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
function gunGroup(r){if(g3.group&&g3.group.parent===r.scene&&g3.group.name==='r1305-gunner-3d-shared')return g3.group;g3.group=null;for(const c of r.scene.children)if(c.name==='r1305-gunner-3d-shared'){g3.group=c;break;}if(g3.group)lockRotation(g3.group);return g3.group;}
// 몸 방향 쓰기는 R1302(consume)·R1314(장면 onBeforeRender) 가 매 프레임 한다 — 광선 동안(과 돌려줄 때)만 그 묶음의 rotation.y 쓰기를 내 값으로 바꾼다.
//  스크립트·고리 순서와 무관(R1320 견착 자세는 언제나 이 방향으로 걸린다). 다른 쓰기 값은 ext 로 적어 두었다가 광선 뒤 그쪽으로 부드럽게 돌려준다.
function lockRotation(g){const E=g.rotation;if(!E||E.__r1350)return;try{let d=null;for(let o=E;o&&!d;o=Object.getPrototypeOf(o))d=Object.getOwnPropertyDescriptor(o,'y');let raw=d&&!d.get?d.value:undefined;
  const get=d&&d.get?function(){return d.get.call(this);}:function(){return raw;},put=d&&d.set?function(v){d.set.call(this,v);}:function(v){raw=v;};
  g3.ext=get.call(E);Object.defineProperty(E,'y',{configurable:true,enumerable:true,get,set(v){g3.ext=v;if(g3.group===g&&g3.yaw!=null&&(g3.want||g3.release)&&Number.isFinite(g3.yaw))v=g3.yaw;put.call(this,v);}});
  Object.defineProperty(E,'__r1350',{value:{put}});}catch(e){fail(e);}}
// 3D 기억사수 몸이 지금 보이는가(혼자·조종 영웅·R1302 이 이 프레임 몸을 그림)
function show3(){if(!m3On||!mine())return false;const r=three();if(!r)return false;const g=gunGroup(r);return !!(g&&g.visible);}
// 렌더 순간: 소총 메시가 그려지기 직전(장면 onBeforeRender 의 R1320 자세가 모두 걸린 뒤) — 스크립트 순서와 무관
function grab(r,g){try{let tip=null,sup=null;/* 총열 축 뒤 점 = 소총 메시 원점(총구 EmissionFX 와 같은 총열 줄 위, GLB 실측 x −.122·−.118) — 받침(SupportSocket)은 총열 아래라 6° 들려 보여 쓰지 않음 */let sock=null;g.traverse(o=>{const n=o.name||'';if(!tip&&/^EmissionFX/.test(n))tip=o;else if(!sup&&/^SW_MEMORY_ARC_RIFLE_MESH$/.test(n))sup=o;else if(!sock&&/^SupportSocket/.test(n))sock=o;});sup=sup||sock;if(!tip)return;const T3=r.T,v=tip.getWorldPosition(new T3.Vector3()),y=g.rotation.y,c=Math.cos(y),s=Math.sin(y),dx=v.x-g.position.x,dz=v.z-g.position.z;
  g3.local={x:dx*c-dz*s,y:v.y-g.position.y,z:dx*s+dz*c};g3.at=T();g3.grabs++;
  if(sup){const w=sup.getWorldPosition(new T3.Vector3()),gx=v.x-w.x,gz=v.z-w.z;if(Math.hypot(gx,gz)>1e-6&&g3.yaw!=null&&Math.abs(wrapA(y-g3.yaw))<1e-3)g3.corr=wrapA(Math.atan2(gz,gx)-groundOfYaw(y));}}catch(e){fail(e);}}
function hook3(){const r=three();if(!r)return;const g=gunGroup(r);
 if(!g3.hooked.has(r.scene)){g3.hooked.add(r.scene);const prev=r.scene.onBeforeRender;/* 내 몸 방향은 R1320 자세보다 먼저(R1320 은 앞 함수를 부른 뒤 자세를 건다) */
  r.scene.onBeforeRender=function(...a){try{applyYaw(r);}catch(e){fail(e);}return prev?prev.apply(this,a):undefined;};}
 if(g){const mount=g.getObjectByName('r1313-gunner-weapon');if(mount)mount.traverse(o=>{if(!o.isMesh||g3.meshes.has(o))return;g3.meshes.add(o);const prev=o.onBeforeRender;o.onBeforeRender=function(...a){try{if(g3.want||g3.release)grab(r,g);}catch(e){fail(e);}return prev?prev.apply(this,a):undefined;};});}}
function applyYaw(r){const g=gunGroup(r);if(!g||!g.visible||g3.yaw==null)return;
 if(g3.release&&!g3.want){/* 광선이 끝나면 R1302·R1314 가 쓰려던 방향(ext)으로 부드럽게 돌려준다 */const ext=Number.isFinite(g3.goal)?g3.goal/* 새 3D 몸놀림이 보려는 쪽(R1609) */:Number.isFinite(g3.ext)?g3.ext:g3.yaw,now=performance.now()/1000,dt=g3.relAt==null?0:Math.min(.1,now-g3.relAt);g3.relAt=now;const d=wrapA(ext-g3.yaw);
  if(Math.abs(d)<.02){g3.release=false;g3.yaw=null;g.rotation.y=ext;g.updateMatrixWorld(true);return;}g3.yaw=wrapA(g3.yaw+d*Math.min(1,dt*RELEASE3));}
 const keep=g3.ext;g.rotation.y=g3.yaw;g3.ext=keep;g.updateMatrixWorld(true);g3.applied++;}
// 그리는 순간: 이번 프레임 몸 방향(g3.yaw)으로 소총 끝 화면 자리
//  새 3D 몸(R1600 틀)이 서 있으면 그 몸이 이번 장면에 그릴 총구를 바로 알려 준다: 시전 첫 장면부터 맞고, 한 장면 늦지 않다. 아니면 지난 장면에 잰 값
function body3(){try{return window.__STORYWORLD_HERO_R1600__?.muzzleNow?.()||null;}catch(_){return null;}}
function muzzle3(){const r=three(),L=body3()||(T()-g3.at>1?null:g3.local);if(!r||!L||g3.yaw==null||typeof project!=='function')return null;const P=r.projection;if(typeof P.worldToScreen!=='function')return null;
 const y=g3.yaw,c=Math.cos(y),s=Math.sin(y),h=Number(player.renderHeight)||0,at=l=>P.worldToScreen(player.x+l.x*c+l.z*s,player.y-l.x*s+l.z*c,h+l.y),a=at(L),b=L.back&&at(L.back),o=P.worldToScreen(player.x,player.y,h),q=project(player.x,player.y);
 const x=q.x+(a?.x-o?.x),yy=q.y+(a?.y-o?.y);return Number.isFinite(x)&&Number.isFinite(yy)?{x,y:yy,a:b?Math.atan2(a.y-b.y,a.x-b.x):NaN/* 총열이 화면에서 향한 각(새 몸만) */}:null;}
// 틱마다: 3D 몸 방향을 광선 겨눔 쪽으로(걷는 중이면 걷는 쪽으로) 돌리고, 판정선 각 = 그 소총 방향
function steer3(f,dt){const r=three(),g=r&&gunGroup(r);if(!g)return;if(g3.yaw==null||!g3.want)g3.yaw=g.rotation.y;g3.want=true;g3.release=false;g3.goal=NaN;
 /* 연계로 시전이 겹치면 가장 늦게 시작한 시전만 몸을 돌리고, 나머지는 그 소총 방향을 따른다(서로 당기며 떨지 않게) */
 let lead=f;for(const o of fx)if(o!==f&&o.t0>lead.t0&&live3(o))lead=o;if(lead!==f){f.a=wrapA(groundOfYaw(g3.yaw)+g3.corr);return;}
 const vx=+player.moveVX150||0,vy=+player.moveVY150||0,moving=player.moving!==false&&Math.hypot(vx,vy)>.05;
 if(moving&&Number.isFinite(vx+vy))f.aim3=Math.atan2(vy,vx);/* 걸으면 총이 걷는 쪽을 겨눔(몸은 자세 차 corr 만큼 덜) */const want=yawOf(wrapA(f.aim3-g3.corr)),d=wrapA(want-g3.yaw);g3.yaw=Math.abs(d)<=TURN3*dt?want:wrapA(g3.yaw+Math.sign(d)*TURN3*dt);
 f.a=wrapA(groundOfYaw(g3.yaw)+g3.corr);}
// R1350b(사용자 11-27 01:10Z "응" — W 저격·E 연사도 3D 총구에서, 방향 따라가게): 같은 방식을 W(겨눔 .35초 + 쏜 뒤 .35초)·E(연사 동안)에도.
//  3D 일 때 탄 방향 = 표적 실제 각(칸으로 끊지 않음, 2D 는 예전 8방향 칸), 걸으면 소총·다음 탄이 걷는 쪽으로. 탄 출발점 = 그 순간 3D 총구.
const raw3=(e,a)=>{try{return e&&Number.isFinite(e.x+e.y)?Math.atan2(e.y-player.y,e.x-player.x):a;}catch(_){return a;}};
// 이 시전이 지금 3D 몸 방향을 쥐고 있나
function live3(f){if(!f?.m3||!validCast(f))return false;const t=T();if(f.k==='q')return t-f.t0<f.life;if(f.k==='w')return !f.fired||t<(f.tf??t)+.35;if(f.k==='e')return f.done<RIFLE.n||t<(f.rounds[f.rounds.length-1]?.t??t)+.2;return false;}
function end3(f){return f.k==='q'?f.t0+f.life:f.k==='w'?f.t0+SNIPE.aim+.35:f.t0+RIFLE.every*(RIFLE.n-1)+.2;}
function start3(f,snap){if(!show3())return;f.m3=true;const e=end3(f);hold3={t0:hold3&&hold3.end>=T()?hold3.t0:f.t0,end:Math.max(e,hold3&&hold3.end>=T()?hold3.end:0)};steer3(f,0);if(snap){g3.yaw=yawOf(wrapA(f.aim3-g3.corr));f.a=f.g3a=wrapA(groundOfYaw(g3.yaw)+g3.corr);}else f.g3a=f.a;}
// W·E 틱: 3D 면 몸 방향을 겨눔(걸으면 걷는 쪽)으로, 판정 각 = 그 소총 방향. 3D 가 꺼지면 2D 칸 각으로.
function tick3(f,t){const dt=Math.max(0,Math.min(.1,t-(f.tl??t)));f.tl=t;if(mine()&&show3()&&m3On){if(!f.m3)start3(f,false);else{if(!hold3||hold3.end<t)hold3={t0:f.t0,end:end3(f)};steer3(f,dt);}f.g3a=f.a;}else{f.m3=false;f.a=f.a2??f.a;}}
// 3D 총구 = 발 기준 화면 오프셋(mzOff 와 같은 꼴)
function mo3(){if(!show3())return null;const m=muzzle3();if(!m||typeof project!=='function')return null;const q=project(player.x,player.y),r={x:m.x-q.x,y:m.y-q.y,a:m.a};return Number.isFinite(r.x+r.y)?r:null;}
// R1320 견착(공격) 자세로 광선 내내 — R1320 이 매 프레임 읽는 R1302 inspect().weights 를 광선 동안만 공격 쪽으로
let hold3=null,api3=null;
function installHold(){const R=window.__STORYWORLD_HWANDO3D_R1302__;if(!R||typeof R.inspect!=='function')return false;if(api3&&R===api3)return true;
 try{const base=R.inspect;api3=Object.freeze({...R,inspect:function(...a){const i=base.apply(this,a);try{if(hold3&&i&&i.hero===HERO&&i.weights&&mine()){const t=T(),k=t<hold3.t0?0:t<=hold3.end?Math.min(1,(t-hold3.t0)/HOLD3+.25):Math.max(0,1-(t-hold3.end)/.12);
    if(k>0){const w=i.weights,rest=Math.max(0,(w.idle||0)+(w.walk||0)),atk=w.attack||0;i.weights={idle:(w.idle||0)*(1-k),walk:(w.walk||0)*(1-k),attack:atk+(rest+atk>0?rest:1)*k};}else if(t>hold3.end+.12)hold3=null;}}catch(e){fail(e);}return i;}});
  window.__STORYWORLD_HWANDO3D_R1302__=api3;}catch(e){fail(e);}return true;}
function castQ(){own();
 if(fx.some(f=>f.k==='q'&&validCast(f)&&T()<f.t0+f.life))return false;
 let rk=0;try{rk=typeof rank==='function'?Number(rank('special'))||0:0;}catch(_){}
 player.specialCD=10*(1-.05*rk)*rhythm()*auraCd();player.skillAnim=.6;
 const SP=power()*(2.4+.36*rk),{a,pose,raw}=beamAim(),range=rg(BEAM.len);
 /* R1350c: 무한생존 배치 기억사수(r720Ally)는 판정선 원점 = 배치 몸 자리(북쪽 칸 총구 보정은 조종 영웅만 — 그리는 시작점은 그대로 그려진 총구) */const offset=player?.r720Ally?0:window.__STORYWORLD_GUNNER_AIM_R991__?.northBeamOffset?.(pose)||0,o=beamOrigin(offset);
 face(a);snd('special');
 const life=BEAM.charge+BEAM.open+BEAM.every*BEAM.ticks;
 /* R1350: a2·pose·offset = 2D 그림 칸 겨눔(예전 그대로), aim3 = 3D 소총이 겨눌 실제 각(칸으로 끊지 않음) */
 const f={owner:player,room:typeof room!=='undefined'?room:null,k:'q',t0:T(),life,o,a,a2:a,pose,offset,aim3:Number.isFinite(raw)?raw:a,range,half:beamHalfWidth(a),L:reach(o,a,range),dmg:SP*BEAM.per,done:0,seed:Math.random()*6,tl:T()};
 fx.push(f);start3(f,false);
 commitPose(a,life,pose?'n':null);armSent();stats.q++;return true;
}
// ---- W 망각 저격 ----
function snipeTarget(){const rows=live().filter(e=>dist(e,player)<=rgs('w',RANGE.w)&&los(player,e));const big=rows.filter(e=>e.boss||e.elite).sort((a,b)=>dist(a,player)-dist(b,player))[0];return big||rows.sort((a,b)=>dist(a,player)-dist(b,player))[0]||null;}
function castW(){const tg=snipeTarget(),a=aimAt(tg);face(a);const f={owner:player,room:typeof room!=='undefined'?room:null,k:'w',t0:T(),life:SNIPE.aim+1.3,tg,a,a2:a,aim3:raw3(tg,a),o:{x:player.x,y:player.y},fired:false,end:null,dmg:power()*SNIPE.dmg*grow('w')*GR663('w').power,seed:Math.random()*6,tl:T()};fx.push(f);start3(f,false);armSent();stats.w++;return true;}
function fireW(f){f.fired=true;f.tf=f.tf??T();const o={x:player.x,y:player.y};f.o=o;f.mo=mzOff(f.a);if(f.m3){const m3=mo3();if(m3)f.mo=m3;}/* R1350b: 3D 면 3D 총구 *//* 총구 방향 고정 — 목표로 꺾지 않음 */const L=reach(o,f.a,rgs('w',RANGE.w)),rows=onLine(o,f.a,L,SNIPE.half);
 let endL=L;if(rows[0]){hit(rows[0],f.dmg,'gunnerSnipeR561',f);try{if(typeof moveActor==='function')moveActor(rows[0],Math.cos(f.a)*SNIPE.push,Math.sin(f.a)*SNIPE.push,rows[0].radius||.3);}catch(_){}endL=dist(rows[0],o);}
 if(rows[1]){hit(rows[1],f.dmg*SNIPE.pierce,'gunnerSnipeR561',f);endL=dist(rows[1],o);}
 f.L=Math.max(L*.999,endL);f.hitL=endL;f.tf=T();quake(.45);snd('special');face(f.a);player.skillAnim=Math.max(player.skillAnim||0,.35);}
// R1609: 쏜 뒤에도 줄과 섬광은 지금 그려진 3D 총구에서 시작한다(총이 어깨로 밀리는 동안 불꽃만 허공에 남지 않게). 자리를 뜨거나 다음 시전이 총을 가져가면 마지막 자리에 남는다. 맞은 자리는 움직이지 않는다.
function recoilW(f,t){if(f.m3&&f.mo&&!f.free&&t-f.tf<.35&&!fx.some(v=>v!==f&&v.t0>f.t0&&live3(v))&&Math.hypot(player.x-f.o.x,player.y-f.o.y)<.03){const m=mo3();if(m)f.mv=m;}else f.free=true;return f.mv||f.mo;}
// ---- E 잔향 연사 ----
function castE(){const e=nearest(rgs('e',RANGE.e)),a=aimAt(e);face(a);const f={owner:player,room:typeof room!=='undefined'?room:null,k:'e',t0:T(),life:RIFLE.every*(RIFLE.n-1)+(gsOn('casing')?1.1:.5),a,a2:a,aim3:raw3(e,a),done:0,rounds:[],dmg:power()*RIFLE.dmg*grow('e')*GR663('e').power,tl:T()};fx.push(f);/* 첫 발이 시전 순간이라 몸을 바로 겨눔 쪽으로 */start3(f,true);armSent();stats.e++;return true;}
function shotE(f,i){const o={x:player.x,y:player.y};if(f.a0==null||f.m3)f.a0=f.m3?f.g3a:f.a;/* R1350: 3D 면 매 발 지금 소총 방향 */const a=f.a0+(i%2?1:-1)*.035*((i%3)/2);f.a=a;const L=reach(o,a,rgs('e',RANGE.e)),first=onLine(o,a,L,RIFLE.half)[0];let endL=L;
 if(first){hit(first,f.dmg,'gunnerRifleR561',f);endL=dist(first,o);}f.rounds.push({t:T(),o,a,L:endL,hit:!!first,mo:mzOff(a)});if(f.m3){const rr=f.rounds[f.rounds.length-1],m3=mo3();rr.m3=true;if(m3)rr.mo=m3;}else face(a);player.skillAnim=Math.max(player.skillAnim||0,.2);if(i%3===0)snd('attack');}
// ---- R 기억 소거 폭격 ----
function strikePoint(minCount=1){const rows=live().filter(e=>dist(e,player)<=rgs('r',RANGE.r));let best=null,bn=0;for(const e of rows){const n=rows.filter(v=>dist(v,e)<=rgs('r',STRIKE.R)*.75).length+(e.boss?2:0);if(n>bn||(n===bn&&best&&dist(e,player)<dist(best,player))){bn=n;best=e;}}
 if(!best||bn<minCount)return null;const grp=rows.filter(v=>dist(v,best)<=rgs('r',STRIKE.R)*.75);return {x:grp.reduce((s,v)=>s+v.x,0)/grp.length,y:grp.reduce((s,v)=>s+v.y,0)/grp.length,n:bn};}
function castR(pt){const c=pt||strikePoint()||(()=>{const a=aimAt(null);return {x:player.x+Math.cos(a)*4,y:player.y+Math.sin(a)*4};})();const a=Math.atan2(c.y-player.y,c.x-player.x);face(a);snd('special');
 const dl=STRIKE.delay*ultR953().delay;fx.push({owner:player,room:typeof room!=='undefined'?room:null,k:'r',t0:T(),delay:dl,life:dl+2.3,a,c:{x:c.x,y:c.y},boom:false,dmg:power()*STRIKE.dmg*grow('r')*GR663('r').power,seed:Math.random()*6});armSent();stats.r++;return true;}
function boomR(f){f.boom=true;try{if(!f.owner||f.owner===player)window.__STORYWORLD_SKILL_SIG_R2401__?.strike?.(f.c.x,f.c.y);/* R2401: 떨어지는 순간의 그림 */}catch(_){}for(const e of live()){const d=dist(e,f.c);if(d>rgs('r',STRIKE.R)+(e.radius||.3))continue;if(!los(f.c,e))continue;const k=d<=rgs('r',STRIKE.inner)?1:1-(1-STRIKE.edge)*Math.min(1,(d-rgs('r',STRIKE.inner))/(rgs('r',STRIKE.R)-rgs('r',STRIKE.inner)));hit(e,f.dmg*k,'gunnerStrikeR561',f);}quake(1.4);snd('special');}
// ---- 연계 ----
const LINK=sl=>sl==='q'?BEAM.charge+BEAM.every*(BEAM.ticks-1)+.25:sl==='w'?SNIPE.aim+.25:sl==='e'?RIFLE.every*(RIFLE.n-1)+.3:.35;
const chain={queue:[],at:0,lastAt:0,prev:null,links:0,minGap:Infinity,overlap:0,cancelled:0};
function startChain(sl){if(!chainOn)return;if(chain.queue.length)chain.cancelled++;chain.queue=(CHAIN[sl]||[]).slice();chain.prev=sl;chain.lastAt=T();chain.at=T()+LINK(sl);}
function tryLink(sl){if(fx.length>=CAP)return false;if(sl==='q'){if(player.specialCD>0||!nearest(rg(12)))return false;return castQ();}return fire(sl,true);}
function stepChain(){if(!chain.queue.length)return;if(!mine()||busy()){chain.queue.length=0;return;}const t=T();if(t<chain.at)return;
 while(chain.queue.length){const sl=chain.queue.shift();if(tryLink(sl)){const gap=t-chain.lastAt;if(gap<LINK(chain.prev)-1e-6)chain.overlap++;chain.minGap=Math.min(chain.minGap,gap);chain.links++;chain.prev=sl;chain.lastAt=t;chain.at=t+LINK(sl);break;}}}
// ---- 시간 진행 ----
function step(){const t=T();for(const f of fx){if(!validCast(f))continue;const el=t-f.t0;
  if(f.k==='q'&&el<f.life){
   /* R1350: 3D 소총이 보이면 판정선 각·원점 = 소총(몸 자리), 아니면 2D 그림 칸 겨눔 그대로 */
   const dt=Math.max(0,Math.min(.1,t-(f.tl??t)));f.tl=t;const was=f.a;let origin;
   if(mine()&&show3()){f.m3=true;if(!hold3||hold3.end<t)hold3={t0:f.t0,end:f.t0+f.life};steer3(f,dt);origin={x:player.x,y:player.y};}
   else{f.a=f.a2;origin=beamOrigin(f.offset);f.m3=false;}
   if(origin.x!==f.o.x||origin.y!==f.o.y||f.a!==was){f.o=origin;f.L=reach(origin,f.a,f.range);f.half=beamHalfWidth(f.a);}
   if(mine()&&poseLock)player.skillAnim=Math.max(player.skillAnim||0,f.life-el);
   const ticks=Math.min(BEAM.ticks,Math.floor((el-BEAM.charge-BEAM.open+1e-9)/BEAM.every)+1);
   if(ticks>f.done){
    f.done=ticks;
    // A late frame samples current contact once. It cannot charge old ticks to a newly arrived enemy.
    for(const e of beamContacts(f.o,f.a,beamLength(f,el),f.half))hit(e,f.dmg,'gunnerBeamR561',f);
   }
  }
  else if(f.k==='w'){if(!f.fired){tick3(f,t);if(el>=SNIPE.aim-1e-9)fireW(f);}}
  else if(f.k==='e'){if(f.done<RIFLE.n)tick3(f,t);/* 3D: 견착 자세가 한 번 그려져 총구 자리를 잰 뒤(보통 다음 프레임, 최대 .1초)부터 쏜다 */const wait3=f.m3&&!(g3.at>=f.t0)&&el<.1;if(wait3)f.waited=(f.waited||0)+1;
   while(!wait3&&f.done<RIFLE.n&&el-(f.lag3??(f.lag3=f.m3?Math.max(0,el):0))>=f.done*RIFLE.every-1e-9){shotE(f,f.done);f.done++;}}
  else if(f.k==='r'){if(!f.boom&&el>=DL(f)-1e-9)boomR(f);}}
 for(let i=fx.length-1;i>=0;i--)if(!validCast(fx[i])||t-fx[i].t0>fx[i].life||t<fx[i].t0-1)fx.splice(i,1);
 if(g3.want&&!fx.some(live3)){g3.want=false;g3.release=g3.yaw!=null;g3.relAt=null;}}
// ---- 그림(임시 코드 이펙트) ----
function ellW(c,R){try{const k=R/Math.SQRT2,p1=project(c.x+k,c.y-k),p2=project(c.x-k,c.y+k),w=Math.abs(p1.x-p2.x);if(w>4)return w;const p3=project(c.x+R,c.y),p0=project(c.x,c.y);return Math.max(8,Math.abs(p3.x-p0.x)*2);}catch(_){return 80;}}
const HALO=()=>{try{return window.__STORYWORLD_HERO_HALO_R2406__||null;}catch(_){return null;}};
const X1153=()=>{try{return window.__STORYWORLD_DOTS_STATUS_R1153__||null;}catch(_){return null;}};
function draw(){const S0=SPR();if(!S0||typeof project!=='function')return;const S={draw:(n,F,x,y,w,h,o={})=>S0.draw(n,F,x,y,w,h,{overHero:true,...o}),along:(n,F,x0,y0,x1,y1,w,o={})=>S0.along?.(n,F,x0,y0,x1,y1,w,{overHero:true,...o})};
 const H=typeof actorHeight==='function'?actorHeight():60,t=T(),M=H*.45;
 for(const f of fx){if(!validCast(f))continue;const el=t-f.t0;if(el<0||el>f.life)continue;stats.drawn++;
  if(f.k==='q'){const q=project(f.o.x,f.o.y),len=beamLength(f,el),e=project(f.o.x+Math.cos(f.a)*len,f.o.y+Math.sin(f.a)*len),mz=(f.m3&&show3()?muzzle3():null)||muzzleScreen(f.a),
    /* R561c: 시작점은 영웅이 실제로 그린 총구(없으면 몸 가운데) — 끝은 같은 화면 벡터만큼 */x0=mz?mz.x:q.x,y0=mz?mz.y:q.y-M,x1=x0+(e.x-q.x),y1=y0+(e.y-q.y),ang=Math.atan2((Math.cos(f.a)+Math.sin(f.a))*.5,Math.cos(f.a)-Math.sin(f.a));
   if(gsOn('beam')&&gsOn('muzzle')&&gsOn('impact')){const id=f.t0.toFixed(3),mS=H*.5/GS.muzzle.vis;
    // 0~7칸은 충전, 8번째 칸부터는 광선이 열리는 동안과 발사 중에 12.5fps로 표시.
    if(el<BEAM.charge){gsDraw('muzzle',Math.min(GS.muzzle.fire-1,Math.floor(el/BEAM.charge*GS.muzzle.fire)),x0,y0,mS,ang,1,.6,id);continue;}
    const b=el-BEAM.charge,dur=f.life-BEAM.charge,fade=b>dur-.18?Math.max(0,(dur-b)/.18):1,xe=x1,ye=y1,pixels=Math.hypot(xe-x0,ye-y0);
    /* R1350c: Dots 몸통·섬광·끝(세 시트 다 읽혔을 때만, 아니면 예전 R561 몸통) */const dots=dotsOn&&gsOn('qbody')&&gsOn('qflash')&&gsOn('qtip'),dS=H*BW/GS.qbody.vis,fS=H*BW/GS.qflash.vis;
    if(dots)gsDraw('qbody',Math.floor(t*12.5),x0,y0,dS,ang,fade,.8,id,pixels);else gsDraw('beam',Math.floor(t*12.5),x0,y0,H*BW/GS.beam.vis,ang,fade,.8,id,pixels);
    /* 시트 몸통만으론 어두운 화면 보정에 회색 안개처럼 묽어 보여(헤드리스 전후) 가는 흰 심 한 줄을 겹친다 */S.along('line',CORE,x0,y0,xe,ye,H*.06*fade,{alpha:.9,blend:'screen'});
    gsDraw('impact',Math.floor(b*12.5),xe,ye,H*.7/GS.impact.vis,ang,fade,.5,id);
    gsDraw('muzzle',Math.min(GS.muzzle.frames-1,GS.muzzle.fire+Math.floor(b*12.5)),x0,y0,mS,ang,fade,.6,id);
    if(dots){const ff=Math.floor(b*20);if(ff<GS.qflash.frames-1)gsDraw('qflash',ff,x0,y0,fS,ang,1,.6,id);
     /* 끝: 쏘는 동안 0~2칸 왕복, 꺼질 때(.18초) 3~11칸으로 흩어짐 */const tf=fade<1?Math.min(GS.qtip.frames-2,3+Math.floor((1-fade)*8)):[0,1,2,1][Math.floor(b*12.5)%4];gsDraw('qtip',tf,xe,ye,fS,ang,1,.6,id);}
    continue;}
   if(el<BEAM.charge){const k=el/BEAM.charge;S.draw('flare',COB,x0,y0,H*(.25+k*.35),H*(.25+k*.35),{alpha:.6+.4*k,angle:t*9});S.draw('ring',CORE,x0,y0,H*(.7-.3*k),H*(.7-.3*k),{alpha:.7*k});continue;}
   const b=el-BEAM.charge,dur=f.life-BEAM.charge,fade=b>dur-.18?Math.max(0,(dur-b)/.18):1,fl=.86+.14*Math.sin(t*61+f.seed),xe=x1,ye=y1;
   // 총구 굵기의 가는 광선 = R106 'line'(둥근 끝 빛 막대) 굵기 셋 + 흐르는 빛 알갱이 몇 개(기록기는 그라데이션을 못 써서 그림을 겹친다).
   S.along('line',COB,x0,y0,xe,ye,H*BW*fl*fade,{alpha:.8,blend:'screen'});S.along('line',COB,x0,y0,xe,ye,H*.1*fl*fade,{alpha:.9,blend:'screen'});S.along('line',CORE,x0,y0,xe,ye,H*.045*fl*fade,{alpha:1,blend:'screen'});
   {const n=5;for(let i=0;i<n;i++){const k=((t*2.2+i/n+f.seed)%1),x=x0+(xe-x0)*k,y=y0+(ye-y0)*k;S.draw('glow',CORE,x,y,H*.3*fade,H*.3*fade,{alpha:.45*Math.sin(Math.PI*k),blend:'screen'});}}
   S.along('bolt',SIL,x0,y0,xe,ye,H*.3*fade,{alpha:.4*fade,frame:Math.floor(t*24)});
   S.draw('flare',CORE,x0,y0,H*.45*fl,H*.45*fl,{alpha:.9*fade,angle:ang});S.draw('glow',COB,xe,ye,H*.6*fl,H*.6*fl,{alpha:.85*fade});S.draw('flare',CORE,xe,ye,H*.4,H*.4,{alpha:.8*fade,angle:t*7});
   for(let i=0;i<4;i++){const s=(t*3+i*.21+f.seed)%1,ra=ang+Math.PI+(i-1.5)*.5;S.draw('spark',SIL,xe+Math.cos(ra)*H*.3*s,ye+Math.sin(ra)*H*.3*s,H*.3,H*.08,{alpha:.8*fade*(1-s),angle:ra});}}
  else if(f.k==='w'){const q=project(player.x,player.y);
   if(!f.fired){const k=Math.min(1,el/SNIPE.aim),tg=f.tg&&f.tg.hp>0?f.tg:null,tp=tg?project(tg.x,tg.y):project(player.x+Math.cos(f.a)*8,player.y+Math.sin(f.a)*8),m0=f.m3?mo3():null/* 3D 면 모으는 빛과 겨눔 줄도 그 총구에서(R1609). 예전엔 몸 가운데 높이라 총구 위에 떠 있었다 */,gx=m0?q.x+m0.x:q.x,gy=m0?q.y+m0.y:q.y-M;
    S.along('line',COB,gx,gy,tp.x,tp.y-M,H*.035,{alpha:.55+.4*k});S.draw('ring',COB,tp.x,tp.y,H*(1.7-1.0*k),H*(1.7-1.0*k),{alpha:.5+.5*k,squash:.5,angle:t*2,blend:'screen'});S.draw('ring',CORE,tp.x,tp.y-M,H*(.9-.5*k),H*(.9-.5*k),{alpha:.35+.5*k});
    S.draw('glow',COB,m0?gx:q.x+Math.cos(f.a)*H*.3,gy,H*.5*k,H*.5*k,{alpha:.7});continue;}
   const v=Math.min(1,(t-f.tf)/.45),u=1-v,o=project(f.o.x,f.o.y),e=project(f.o.x+Math.cos(f.a)*f.hitL,f.o.y+Math.sin(f.a)*f.hitL);
   /* R1220: 총구에서(f.mo), 탄 굵기 = 총구(심 6px/시트 vis 14 → 영웅 키 .2 를 .09 로, 흰 심 .08 → .04), 끝점은 같은 화면 벡터만큼(높이 같게) */const ox=MX(o,f.mo),oy=MY(o,f.mo,M),ex=ox+(e.x-o.x),ey=oy+(e.y-o.y)/* 맞은 자리는 쏜 순간의 총구에서 정해진 그대로 */,mv=recoilW(f,t),sx=MX(o,mv),sy=MY(o,mv,M)/* 줄과 섬광의 시작은 지금 총구 */,ang=Math.atan2(ey-sy,ex-sx),TW=f.mo?.09:.2,mz=f.mo?0:H*.3;
   if(gsOn('tracer')&&gsOn('wimpact')){const d=t-f.tf,fr=Math.floor(d*12.5),id=f.t0.toFixed(3);if(fr>=GS.tracer.frames)continue;
    gsDraw('tracer',fr,sx,sy,H*TW/GS.tracer.vis,ang,1,.6,id,Math.hypot(ex-sx,ey-sy),true);if(d<.12)S.along('line',CORE,sx,sy,ex,ey,H*(f.mo?.04:.08),{alpha:1-d/.12,blend:'screen'});
    gsDraw('wimpact',fr,ex,ey,H*1.6/GS.wimpact.vis,ang,1,.5,id);if(gsOn('wmuzzle'))gsDraw('wmuzzle',GS.wmuzzle.hit+fr,sx+Math.cos(ang)*mz,sy+Math.sin(ang)*mz,H*2.2/GS.wmuzzle.vis,ang,1,.9,id);continue;}
   S.along('slashline',SIL,sx,sy,ex,ey,H*(f.mo?.09:.36)*u,{alpha:.8*u,blend:'screen'});S.along('line',CORE,sx,sy,ex,ey,H*(f.mo?.04:.12)*(.4+u),{alpha:.95*u});
   S.draw('flare',CORE,o.x+Math.cos(ang)*H*.25,o.y-M+Math.sin(ang)*H*.25,H*1.2*u+H*.2,H*.7*u+H*.1,{alpha:u,angle:ang});S.draw('ring',SIL,o.x,o.y-M,H*(.4+1.4*v),H*(.4+1.4*v),{alpha:.6*u,squash:.6});
   S.draw('flare',COB,e.x,e.y-M,H*1.3*u+H*.2,H*1.3*u+H*.2,{alpha:.9*u,angle:t*5});for(let i=0;i<6;i++){const ra=ang+Math.PI+(i-2.5)*.4;S.draw('spark',CORE,e.x+Math.cos(ra)*H*.6*v,e.y-M+Math.sin(ra)*H*.6*v,H*.55,H*.12,{alpha:u,angle:ra});}}
  else if(f.k==='e'){const cOn=gsOn('casing');for(const r of f.rounds){const d=t-r.t;if(d<0||d>(cOn?.8:.32))continue;
    // E fires before the new pose is drawn. The first effect draw can use that exact muzzle.
    if(!r.m3&&!r.muzzleDrawn&&d<=.06&&dist(player,r.o)<.15){const drawn=mzOff(r.a,true);if(drawn){r.mo=drawn;r.muzzleDrawn=true;}}
    /* R1350b: 3D 총구 불꽃 첫 칸(.08초) 동안은 지금 소총 끝·방향을 따라감(걸으며 돌 때 불꽃이 허공에 남지 않게) */const lv=r.m3&&d<.08&&f.m3&&show3()?mo3():null,ro=lv?{x:player.x,y:player.y}:r.o,ra=lv&&Number.isFinite(f.g3a)?f.g3a:r.a;if(lv)r.mo=lv;
    if(lv&&Number.isFinite(lv.a))r.scr=lv.a;/* R1609: 섬광은 지금 그려진 총열과 나란히(연사로 총이 튀어 올라도 총구에서 꺾이지 않게), 그 뒤 연기는 마지막 각 그대로 */const o0=project(ro.x,ro.y),e0=project(ro.x+Math.cos(ra)*r.L,ro.y+Math.sin(ra)*r.L),ang=r.scr??Math.atan2(e0.y-o0.y,e0.x-o0.x);
    /* R1220: 총구에서 — 그리기 식이 o.y-M 을 쓰므로 o 를 총구 높이만큼 옮겨 M 을 되돌려 둔다(끝점 e 도 같은 화면 벡터) */const o=r.mo?{x:o0.x+r.mo.x,y:o0.y+r.mo.y+M}:o0,e=r.mo?{x:e0.x+r.mo.x,y:e0.y+r.mo.y+M}:e0,fw=r.mo?0:1;
    // 탄피(Dots GN-08 r3, 16칸): 총 반대쪽으로 튀어 떨어짐. 금속이라 덧셈 빛 없이. 왼쪽을 볼 땐 좌우만 뒤집음(π 회전 + gsDraw 위아래 뒤집기).
    if(cOn){gsDraw('casing',Math.min(GS.casing.frames-1,Math.floor(d*20)),o.x,o.y-M,H*.3/GS.casing.vis,Math.cos(ang)>=0?Math.PI:0,d>.65?(.8-d)/.15:1,0,f.t0.toFixed(3)+':c'+r.t.toFixed(3));if(d>.32)continue;}
    const rOn=gsOn('rifle');if(rOn)gsDraw('rifle',Math.min(3,Math.floor(d*12.5)),o.x,o.y-M,H*1.5/GS.rifle.vis/* 심 4px/vis 165 → 영웅 키 .036 ≈ 총구(.039) 그대로 */,ang,1,.5,f.t0.toFixed(3)+':'+r.t.toFixed(3));
    if(!rOn&&d<.09){const k=d/.09,hx=o.x+(e.x-o.x)*k,hy=o.y-M+(e.y-o.y)*k,tx=o.x+(e.x-o.x)*Math.max(0,k-.35),ty=o.y-M+(e.y-o.y)*Math.max(0,k-.35);S.along('spark',CORE,tx,ty,hx,hy,H*.16,{alpha:.95});}
    if(!rOn&&d<.06)S.draw('flare',COB,o.x+Math.cos(ang)*H*.28*fw,o.y-M+Math.sin(ang)*H*.28*fw,H*.55,H*.35,{alpha:1-d/.06,angle:ang});
    if(r.hit&&d>=.06&&d<.22){const k=(d-.06)/.16;S.draw('flare',CORE,e.x,e.y-M,H*.5*(1-k)+H*.1,H*.5*(1-k)+H*.1,{alpha:1-k,angle:ang});for(let i=0;i<3;i++)S.draw('pixel',SIL,e.x+Math.cos(ang+Math.PI+(i-1)*.7)*H*.4*k,e.y-M+Math.sin(ang+Math.PI+(i-1)*.7)*H*.4*k,H*.1,H*.1,{alpha:1-k});}
    if(!cOn){const k=d/.32,side=Math.cos(ang)>=0?-1:1;S.draw('pixel',SIL,o.x+side*H*(.15+.35*k),o.y-M-H*.25*Math.sin(Math.PI*k)+H*.35*k*k,H*.07,H*.04,{alpha:.9*(1-k),angle:t*20,blend:'source-over'});}}}
  else if(f.k==='r'){const c=project(f.c.x,f.c.y),Wd=ellW(f.c,rgs('r',STRIKE.R)),sheetOn=gsOn('blast')||!!sheet(METEOR.path);
   if(!f.boom){const k=el/DL(f);if(HALO()?.aim?.(c.x,c.y,Wd,k)){/* R2410: 흰 조준 고리·눈금선 대신 모여드는 균열 한 장 */if(sheetOn)drawR(f,c,Wd,el);continue;}const blink=.55+.45*Math.max(0,Math.sin(t*(8+22*k)));
    S.draw('ring',COB,c.x,c.y,Wd,Wd,{alpha:.95*blink,squash:.5,angle:t*.8,blend:'screen'});S.draw('ring',CORE,c.x,c.y,Wd*1.02,Wd*1.02,{alpha:.5*blink,squash:.5,blend:'screen'});S.draw('ring',CORE,c.x,c.y,Wd*(1-k)*.9+H*.3,Wd*(1-k)*.9+H*.3,{alpha:.8*blink,squash:.5,blend:'screen'});
    for(let i=0;i<4;i++){const ra=i*Math.PI/2+t*.8,rx=Math.cos(ra)*Wd*.5,ry=Math.sin(ra)*Wd*.25;S.along('line',CORE,c.x+rx*.82,c.y+ry*.82,c.x+rx*1.08,c.y+ry*1.08,H*.06,{alpha:.9*blink});}
    S.draw('glow',COB,c.x,c.y,H*(.6+.6*k),H*(.3+.3*k),{alpha:.8*blink});
    /* R1153: Dots CX-0150MX C 조준 고리(1.6초 동안 8칸 좁혀짐) 한 겹 — 코드 고리(위험 표시)는 그대로 */X1153()?.reticle?.(c.x,c.y,Wd,k,blink,f.c.x,f.c.y);
    if(sheetOn)drawR(f,c,Wd,el);else if(k>.55){const s=(k-.55)/.45;S.draw('pillar',CORE,c.x,c.y,H*(.9-.7*s),H*9,{alpha:.7*s,blend:'screen'});}continue;}
   const b=el-DL(f),v=Math.min(1,b/2.2),u=1-v;
   if(sheetOn){S.draw('crack',SIL,c.x,c.y,Wd*.9,Wd*.9,{alpha:.7*u,squash:.5,blend:'source-over'});drawR(f,c,Wd,el);
    S.draw('ring',CORE,c.x,c.y,Wd*(.3+1.1*Math.min(1,b/.5)),Wd*(.3+1.1*Math.min(1,b/.5)),{alpha:Math.max(0,1-b/.5),squash:.5,blend:'screen'});if(b<.3)S.draw('glow',CORE,c.x,c.y-H*.4,Wd*1.1,Wd*.8,{alpha:.7*(1-b/.3),blend:'screen'});continue;}
   if(b<.4){const k=b/.4;S.draw('glow',CORE,c.x,c.y-H*.6,Wd*(1.2+k),Wd*(1.2+k),{alpha:1-k*.5,blend:'screen'});S.draw('pillar',CORE,c.x,c.y,H*2.2,H*10,{alpha:1-k,blend:'screen'});}
   S.draw('crack',SIL,c.x,c.y,Wd*.9,Wd*.9,{alpha:.7*u,squash:.5,blend:'source-over'});
   S.draw('ring',CORE,c.x,c.y,Wd*(.3+1.1*Math.min(1,b/.5)),Wd*(.3+1.1*Math.min(1,b/.5)),{alpha:Math.max(0,1-b/.5),squash:.5,blend:'screen'});
   S.draw('ring',COB,c.x,c.y,Wd*(.2+1.4*Math.min(1,b/.8)),Wd*(.2+1.4*Math.min(1,b/.8)),{alpha:.9*Math.max(0,1-b/.8),squash:.5,blend:'screen'});
   S.draw('flame',EMBER,c.x,c.y,Wd*.7,H*(1.2+1.2*Math.min(1,b*3))*u,{alpha:.95*u,frame:Math.floor(b*12),blend:'screen'});
   const rise=Math.min(1,b/.9),sa=Math.min(1,u*1.6);for(let i=0;i<4;i++){const y=c.y-H*(.4+i*.75)*rise;S.draw('smoke',SMOKE,c.x+Math.sin(f.seed+i)*H*.12,y,H*(1.0+.25*i)*(.6+.4*rise),H*(1.0+.25*i)*(.6+.4*rise),{alpha:.8*sa,blend:'source-over',angle:f.seed+i+b*.4});}
   for(let i=-1;i<=1;i++)S.draw('smoke',SMOKE,c.x+i*H*.9*rise,c.y-H*3.4*rise,H*1.6*(.5+.5*rise),H*1.1*(.5+.5*rise),{alpha:.75*sa,blend:'source-over',angle:f.seed-i+b*.3});
   if(b<1.2)S.draw('glow',EMBER,c.x,c.y-H*3.2*rise,H*2.2,H*1.2,{alpha:.45*(1-b/1.2),blend:'screen'});
   S.draw('glow',EMBER,c.x,c.y-H*.3,Wd*.8,Wd*.4,{alpha:.8*u});}}}
// ---- R1609 기본 사격 총구 섬광 ----
// 새 3D 몸(hero-motion-r1600.js)이 서 있을 때만: 기본 탄이 나가는 장면에 E 연사와 같은 Dots 시트(gunner-e-rifle 0~3칸)를 조금 작게. 첫 .08초는 반동으로 움직이는 총구를 따라가고, 그 뒤 연기는 그 자리에 남는다.
const FLASH={life:.32,ride:.08,size:.95,cap:4},flashes=[];
function flash(){try{if(!mine()||!gsOn('rifle'))return false;flashes.push({t0:T(),owner:player,room:typeof room!=='undefined'?room:null,x:player.x,y:player.y,mo:null,a:0});while(flashes.length>FLASH.cap)flashes.shift();stats.flash=(stats.flash||0)+1;armSent();return true;}catch(e){fail(e);return false;}}
function drawFlashes(){if(!flashes.length)return;const t=T(),H=typeof actorHeight==='function'?actorHeight():60;
 for(let i=flashes.length-1;i>=0;i--){const f=flashes[i],d=t-f.t0;if(d<0||d>FLASH.life||f.owner!==player||!mine()||f.room!==(typeof room!=='undefined'?room:null)){flashes.splice(i,1);continue;}
  if(d<FLASH.ride||!f.mo){const g=window.__STORYWORLD_HERO_R1600__?.gunTip?.();if(g){f.mo={x:g.x,y:g.y};f.a=g.a;f.x=player.x;f.y=player.y;}}if(!f.mo)continue;
  const q=project(f.x,f.y);gsDraw('rifle',Math.min(3,Math.floor(d*12.5)),q.x+f.mo.x,q.y+f.mo.y,H*FLASH.size/GS.rifle.vis,f.a,1,.5,'n'+f.t0.toFixed(3));}}
// 물들인 그림 미리 만들기(R106 은 준비 안 된 그림을 그리지 않는다 — 첫 시전이 비어 보이던 것)
let warmed=false,warmRoom,warmOwner;const WARM=[[COB,['slashline','flare','ring','glow','line','spark','pixel']],[CORE,['slashline','flare','ring','line','spark','pillar','glow']],[SIL,['bolt','spark','pixel','slashline','ring','crack']],[EMBER,['flame','glow']],[SMOKE,['smoke']]];
function warm(){
 if(!mine())return;
 const scene=typeof room!=='undefined'?room:null;
 if(scene!==warmRoom||player!==warmOwner){
  warmRoom=scene;warmOwner=player;
  sheet(METEOR.path);for(const art of Object.values(GS))sheet(art.path);
 }
 HALO()?.want?.('gunner');
 const S=SPR();if(warmed||!S?.warm)return;
 warmed=true;for(const [F,n] of WARM)S.warm(F,n);
}
// ---- 입구 ----
const readyAt={w:0,e:0,r:0};
function remain(sl){return Math.max(0,(readyAt[sl]||0)-T());}
function egoOn(){try{return !!window.__STORYWORLD_EGO151__?.inspect?.().state?.active;}catch(_){return false;}}
// 방·영웅이 바뀌거나 쓰러지면 기다리던 사격·연계를 버린다(엔진 WER valid/cancel 과 같은 뜻) — 옛 좌표로 새 방 적을 때리지 않게
const validCast=f=>!!f&&f.owner===player&&player?.hero===HERO&&player.hp>0&&!player.disabled&&f.room===(typeof room!=='undefined'?room:null);
let ownRoom=null,ownPlayer=null,ownHero=null,ownSeen=false;function own(){let rm=null;try{rm=typeof room!=='undefined'?room:null;}catch(_){}const p=typeof player==='object'?player:null;if(!ownSeen){ownSeen=true;ownRoom=rm;ownPlayer=p;ownHero=p?.hero;}if(p!==ownPlayer||p?.hero!==ownHero){for(const sl of SLOTS)readyAt[sl]=0;nextAuto=0;}
 const t=T();for(const sl of SLOTS)readyAt[sl]=Math.min(readyAt[sl],t+CD[sl]*rhythm()*GR663(sl).cool);nextAuto=Math.min(nextAuto,t+.35);
 if(rm!==ownRoom||p!==ownPlayer||p?.hero!==ownHero||!(p?.hp>0)||p?.disabled){if(fx.length||chain.queue.length){fx.length=0;if(chain.queue.length){chain.queue.length=0;chain.cancelled++;}}ownRoom=rm;ownPlayer=p;ownHero=p?.hero;poseLock=null;}}
// Body art reads the last actual cast, even when animations from two casts overlap.
function castAim(){const now=T();let latest=null;for(let i=fx.length-1;i>=0;i--){const f=fx[i];
 if(!validCast(f)||now<f.t0||!Number.isFinite(f.a))continue;
 let until=f.t0+.5; // initial skill animation
 if(f.k==='q')until=f.t0+f.life;
 if(f.k==='w'&&f.fired)until=Math.max(until,f.tf+.35);
 if(f.k==='e'&&f.rounds.length)until=Math.max(until,f.rounds[f.rounds.length-1].t+.2);
 if(now>until+.04)continue;
 const aim={slot:f.k,start:f.t0,angle:f.a0??f.a2??f.a,pose:f.pose};
 // Keep the pictured north barrel visible for the duration of its live beam.
 if(f.k==='q'&&f.pose&&now<until)return aim;
 latest??=aim;
 }return latest;}
function busy(){try{return (typeof started!=='undefined'&&!started)||(typeof modal!=='undefined'&&!!modal)||(typeof loading!=='undefined'&&loading)||(typeof storyScene!=='undefined'&&!!storyScene)||!(player?.hp>0)||!!window.__STORYWORLD_EGO151__?.inspect?.().state?.active;}catch(_){return true;}}
function fire(sl,automatic){if(!mine()||!SLOTS.includes(sl)||busy())return false;own();if(readyAt[sl]>T())return false;if(GR663(sl).locked)return false;if(fx.length>=CAP)return false;
 let pt=null;if(automatic){if(sl==='r'){pt=strikePoint(2);if(!pt)return false;}else if(!(sl==='w'?snipeTarget():nearest(rgs(sl,RANGE[sl]))))return false;}
 const ok=sl==='w'?castW():sl==='e'?castE():castR(pt);if(ok){readyAt[sl]=T()+surgeCd(CD[sl]*rhythm()*auraCd()*GR663(sl).cool)*(sl==='r'?ultR953().cd:1);player.skillAnim=Math.max(player.skillAnim||0,.5);try{if(typeof updateHUD==='function')updateHUD();}catch(_){}}return ok;}
// 엔진 원래 R(시간 지연포) 막기 — W·E 는 R209 owned 가 막는다(여기서도 함께, R209 가 없을 때 대비)
function gate(){try{if(typeof player!=='object'||!player||player.hero!==HERO)return;const s=player.storyWER||(player.storyWER={ready:{},buffs:{}});if(!s.ready)s.ready={};const t=T();
  if(mine()){for(const sl of SLOTS){const k=HERO+':'+sl;if(!(s.ready[k]>t+FAR/2)){const v=Number(s.ready[k]);if(v>t)readyAt[sl]=Math.max(readyAt[sl],Math.min(v,t+CD[sl]*rhythm()*GR663(sl).cool));s.ready[k]=t+FAR;}}}else{const k=HERO+':r';if(s.ready[k]>t+FAR/2)s.ready[k]=0;}}catch(e){fail(e);}}
let ORIG_Q=null;function names(){try{if(typeof HEROES==='object'&&HEROES?.[HERO]){if(ORIG_Q==null)ORIG_Q=HEROES[HERO].special;HEROES[HERO].special=on?NAME.q:ORIG_Q;}}catch(e){fail(e);}}
names();
if(typeof special==='function'){const base=special;special=function(...a){if(mine()&&!egoOn()){try{if(busy()||player.specialCD>0||fx.length>=CAP||!castQ())return;if(!autoOn())startChain('q');try{if(typeof updateHUD==='function')updateHUD();}catch(_){}}catch(e){fail(e);}return;}return base.apply(this,a);};}
let wrapped=false;
function install(){const W=window.__STORYWORLD_WER__;if(!W||wrapped||W.__r561)return !!W;wrapped=true;const base=W.cast;
 window.__STORYWORLD_WER__=Object.freeze({...W,__r561:true,cast(slot,automatic,...a){const sl=String(slot).toLowerCase();if(mine()&&SLOTS.includes(sl)){try{return fire(sl,!!automatic);}catch(e){fail(e);return false;}}return base.call(this,slot,automatic,...a);}});return true;}
let nextAuto=0;
function autoOn(){try{const mob=window.__STORYWORLD_MOBILE_R63__?.isMobile?.();return (mob?settings.autoSkill===true:(typeof auto!=='undefined'&&auto))||(typeof guide!=='undefined'&&guide);}catch(_){return false;}}
function tickAuto(){if(!mine()||busy()||!autoOn())return;const t=T();if(t<nextAuto)return;nextAuto=t+.35;fire('r',true)||fire('w',true)||fire('e',true);}
const asHeroR720=(id,fn)=>{const D=window.__STORYWORLD_HERO_DEFENSE_R720__;return D&&typeof D.asHero==='function'?D.asHero(id,fn):fn();};/* R720-4: 다음 틱에 이어지는 기술을 그 영웅 몸(생존 배치 영웅이면 그 몸)으로 돌린다 */
if(typeof tick==='function'){const b=tick;tick=function(...a){try{asHeroR720(HERO,()=>{own();gate();});}catch(e){fail(e);}const r=b.apply(this,a);try{asHeroR720(HERO,()=>{warm();if(fx.length)step();stepChain();});tickAuto();}catch(e){fail(e);}return r;};}
if(typeof drawEffect==='function'){const b=drawEffect;drawEffect=function(e,...a){if(e&&e.type==='r561-fx'){try{asHeroR720(HERO,draw);drawFlashes();}catch(err){fail(err);}return;}return b.apply(this,[e,...a]);};}
if(typeof serializeSave==='function'){const b=serializeSave;serializeSave=function(...a){const d=b.apply(this,a);try{const r=d?.storyWER?.remaining;if(r&&mine())for(const sl of SLOTS){const m=remain(sl);if(m>0)r[HERO+':'+sl]=+m.toFixed(2);else delete r[HERO+':'+sl];}}catch(e){fail(e);}return d;};}
// 불러오기: 엔진 restoreSave 는 남은 대기를 옛 기억사수 스킬 한도(6/3.8/13×박자)로 자른다 → 저장 원본에서 새 스킬 한도로 되살린다(저장 형식은 그대로)
if(typeof restoreSave==='function'){const b=restoreSave;restoreSave=function(raw,...a){let keep=null;try{const r=(typeof raw==='string'?JSON.parse(raw):raw)?.storyWER?.remaining;if(r)keep=Object.fromEntries(SLOTS.map(sl=>[sl,Number(r[HERO+':'+sl])||0]));}catch(_){}
 const out=b.apply(this,[raw,...a]);const after=()=>{try{if(!keep||!mine())return;ownSeen=true;ownPlayer=player;ownHero=player?.hero;try{ownRoom=typeof room!=='undefined'?room:null;}catch(_){}const t=T();for(const sl of SLOTS)readyAt[sl]=keep[sl]>0?t+Math.min(keep[sl],CD[sl]*rhythm()*GR663(sl).cool):0;}catch(e){fail(e);}};
 /* R1249: 실패한 복원(false)은 지금 대기를 바꾸지 않는다 */if(out&&typeof out.then==='function')return out.then(v=>{if(v!==false)after();return v;});if(out!==false)after();return out;};}
if(typeof updateHUD==='function'){const b=updateHUD;updateHUD=function(...a){const r=b.apply(this,a);try{if(mine()&&typeof document!=='undefined')for(const sl of SLOTS){const el=document.getElementById('story-wer-'+sl);if(!el)continue;const cd=el.querySelector('.cd'),m=remain(sl);if(cd)cd.textContent=m>0?String(Math.ceil(m)):'';el.title=NAME[sl];el.setAttribute('aria-label',NAME[sl]+' · '+(typeof KR291!=='undefined'&&KR291?KR291[sl]:sl.toUpperCase()));const lb=el.querySelector('.label');if(lb&&lb.textContent!==SHORT[sl])lb.textContent=SHORT[sl];}}catch(e){fail(e);}return r;};}
const KEYS={z:'w',x:'e',c:'r'};
if(typeof addEventListener==='function'){addEventListener('keydown',ev=>{try{if(!mine()||ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey)return;try{window.__STORYWORLD_KEYS_R291__?.translate?.(ev);}catch(_){}const sl=KEYS[String(ev.key).toLowerCase()];if(!sl)return;const tg=ev.target;if(tg&&(/INPUT|TEXTAREA|SELECT/.test(tg.tagName||'')||tg.isContentEditable))return;if(busy())return;gate();if(fire(sl,false))startChain(sl);}catch(e){fail(e);}},true);
 const btn=ev=>{try{if(!mine())return;const b=ev.target?.closest?.('#story-wer-w,#story-wer-e,#story-wer-r');if(!b)return;if(ev.type==='click'&&ev.detail!==0)return;ev.preventDefault();ev.stopPropagation();if(!busy()){gate();const sl=b.id.slice(-1);if(fire(sl,false))startChain(sl);}}catch(e){fail(e);}};
 addEventListener('pointerdown',btn,true);addEventListener('click',btn,true);}
let tries=0;(function arm(){try{install();installPose();installBodyPose();}catch(e){fail(e);}if(++tries<60&&typeof setTimeout==='function')setTimeout(arm,250);})();
/* R1350: 3D 장면·소총 메시 고리와 견착 무게는 장면·영웅이 바뀌어도 다시 건다(한 장면·메시에 한 번만) */
if(typeof setInterval==='function')setInterval(()=>{try{hook3();installHold();}catch(e){fail(e);}},300);
window.__STORYWORLD_GUNNER_ARMS_R561__=Object.freeze({revision:REV,on:()=>on&&solo(),names:NAME,cooldowns:CD,fire,remain,level,
 /* R953: 남은 재사용 대기를 k 배로(0<k<=1) — 은신 순간 궁극기 대기 77% 감소에 쓴다 */scaleRemain:(sl,k)=>{if(!SLOTS.includes(sl)||!(k>0&&k<=1))return false;const m=remain(sl);if(m>0)readyAt[sl]=T()+m*k;return m>0;},
 inspect:()=>({revision:REV,on,chainOn,stats:{...stats},fx:fx.length,peakFx,cap:CAP,effects:fx.map(f=>({kind:f.k,hero:f.owner?.hero,ally:!!f.owner?.r720Ally,x:f.owner?.x,y:f.owner?.y,origin:f.o?{...f.o}:null,a:Number.isFinite(f.a)?f.a:null,m3:!!f.m3,...(f.k==='w'?{fired:!!f.fired,tf:f.tf??null,mo:f.mo?{...f.mo}:null}:{}),...(f.k==='e'?{rounds:f.rounds.map(r=>({t:r.t,a:r.a,mo:r.mo?{...r.mo}:null,m3:!!r.m3}))}:{})})),muzzle3d:{on:m3On,grabs:g3.grabs,applied:g3.applied,yaw:g3.yaw,corr:+g3.corr.toFixed(4),local:g3.local?{...g3.local}:null},chain:{queue:chain.queue.slice(),links:chain.links,minGap:chain.minGap,overlap:chain.overlap,cancelled:chain.cancelled},remain:{w:remain('w'),e:remain('e'),r:remain('r')},lastError}),
 muzzle:()=>muzzleScreen(),sector:sectorOf,castAim,
 /* R1609: 새 3D 몸놀림이 읽는다. steering = 총구 조준(R1350)이 몸 방향을 쥐고 있는 동안의 값(hold: 광선·저격·연사 동안 참, 돌려주는 동안 거짓. next: 다른 덧댐이 쓰려던 방향). handover = 돌려줄 때 갈 방향을 새 몸놀림이 정해 준다 */steering:()=>g3.yaw!=null&&(g3.want||g3.release)?{yaw:g3.yaw,next:g3.ext,hold:g3.want}:null,handover:y=>{g3.goal=y;},flash,
 set:v=>{if(v&&typeof v==='object'){if('on' in v)on=v.on!==false;if('chain' in v)chainOn=v.chain!==false;if('muzzle3d' in v)m3On=v.muzzle3d!==false;if('beamDots' in v)dotsOn=v.beamDots!==false;}else on=v!==false;if(!chainOn)chain.queue.length=0;try{localStorage.setItem(KEY,JSON.stringify({on,chain:chainOn,...(m3On?{}:{muzzle3d:false}),...(dotsOn?{}:{beamDots:false})}));}catch(_){}names();gate();return on;}});
})();
