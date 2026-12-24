// R1476 테마 재해(오물·전염병·혼란·환각·심신불안 + 시간 역류·과전류 격자·추적 낙인) 검사 — 가짜 전역 CPU(GPU·실기기 아님, 그래픽 검증 아님).
// 사용자 12-11 06:18Z "오물, 전염병(옆으로 퍼지는 감염), 혼란(조작 뒤집힘). 환각과 심신불안도 … 재해로 구현 그리고 재해 더 다양하게 테마 만들어서 구현해봐"
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'../..');let n=0,bad=0;
const ok=(c,m,x)=>{if(c){n++;console.log('PASS',m);}else{bad++;console.log('FAIL',m,x===undefined?'':JSON.stringify(x));}};
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const src=read('client-source/disaster-r330.js');
ok(src===read('runtime-text/disaster-r330.js'),'client-source 와 runtime-text 사본 같음');
ok(!/ctx\.filter\s*=\s*['"][^'"]*(blur|drop-shadow)/.test(src),'게임 ctx 에 blur/drop-shadow 없음');
ok(!/runecross/.test(src.slice(src.indexOf('function brandMark'),src.indexOf('function draw2'))),'R1476e: 낙인 문양은 육망성(작은 화면에서 십자가로 읽히던 십자 마법진 뺌)');
ok(/default:VB=HB;try\{draw2\(/.test(src)&&/function veilBox\(/.test(src),'R1476e: 테마 재해 그림은 내 영웅 몸통을 덮는 만큼 옅게(머리 위 표식은 그대로)');
const NEW=['filth','plague','confuse','mirage','dread','timeslip','overload','brand'],ASKED=['filth','plague','confuse','mirage','dread'];
for(const k of NEW)ok(new RegExp('\\b'+k+'\\(e,t,D\\)').test(src),'새 재해 구현: '+k);
const META106=JSON.parse(read('client-source/fx-sprites-r106.js').match(/const META=Object\.freeze\((\{.*?\})\);/)[1]),SPRN=new Set(Object.keys(META106));
const SPEED=4.75,DT=.05;
// 엔진 흉내: 입력(방향키·조이스틱·찍어 가기)을 읽어 걷고, 위험지대 나이를 먹이고, 닿으면 hurt(무적 .3초·공명 방어 ×.4) — index.html tick/tickHazards/hurt 의 뼈대만.
function boot(o={}){
 let seed=o.seed||777;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const hazards=[],effects=[],toasts=[],draws=[],els=[],texts=[];
 const player={x:5,y:5,hp:1e6,invincible:0,name:'p1'},p2={x:5.8,y:5,hp:1e6,invincible:0,name:'p2'};
 const store=Object.assign({},o.store||{});
 const warmed=new Map(),bakes=[];
 const mk=tag=>{const el={tag,style:{},children:[],textContent:'',className:'',appendChild(c){this.children.push(c);c.parentNode=this;return c;},remove(){},setAttribute(k,v){this[k]=v;}};
  /* R1476c: 칠한 시트 굽기 흉내(o.images 이고 o.noBake 가 아닐 때만 캔버스가 2D 문맥을 준다). 가짜 픽셀 16개로 색 사다리 계산만 지나가게 한다 */
  if(tag==='canvas'&&o.images&&!o.noBake)el.getContext=()=>({drawImage(src){el.from=src&&src.path;},getImageData:()=>({data:new Uint8ClampedArray(64).fill(120)}),putImageData(id){el.px=Array.from(id.data.slice(0,8));bakes.push(el);}});
  els.push(el);return el;};
 const document={body:mk('body'),createElement:mk,getElementById:()=>null,querySelector:()=>null};
 const env={};
 const coop=o.coop?{mode:()=>o.coop,livingPlayers:()=>[player,p2].filter(a=>a.hp>0),currentPlayer:()=>env.cur||player,localPlayer:()=>o.coop==='guest'?p2:player,hostPlayer:()=>player,withPlayer:(p,fn)=>{const was=env.cur;env.cur=p;try{return fn();}finally{env.cur=was;}}}:undefined;
 const window={matchMedia:q=>({matches:!!(o.reduce&&/reduce/.test(q))}),__STORYWORLD_COOP_SIM_R62__:coop,fx:(type,x,y,op)=>{if(type==='text')texts.push(op&&op.text);},
  __STORYWORLD_FX_SPRITES_R106__:{meta:META106,base:'assets/r106/fx/',on:()=>true,warm:(F,names)=>{let st=warmed.get(F);if(!st)warmed.set(F,st=new Set());for(const n of names)st.add(n);},draw:(nm,F,x,y,w,h,op={})=>{const m=String(env.__sc||'').match(/^r330:hazard:([^:]+):(.*)$/);draws.push({nm,pn:F&&F.n,x,y,w,h,alpha:op.alpha,blend:op.blend,squash:op.squash,pw:!!(warmed.get(F)&&warmed.get(F).has(nm)),sc:m?m[1]:String(env.__sc||''),t0:m?+m[2]:null,t:env.__t?.(),frame:env.__frame});}}};
 if(o.noGround)window.__STORYWORLD_BOSS_IDENTITY_R1346__={groundSigil:()=>false};
 const room={id:o.zone||'z',enemies:[],difficultyR63:'normal'};
 const ctxObj={scope:(a,f)=>{const was=env.__sc;env.__sc=a.id;try{f();}finally{env.__sc=was;}},globalAlpha:1,filter:'none',globalCompositeOperation:'source-over',
  /* R1476d: 칠한 판·물들인 조각은 save/translate/rotate/scale 로 그린다 — 변환을 따라가 화면 자리(왼쪽 위)와 크기를 적는다 */
  M:[1,0,0,1,0,0],stk:[],save(){this.stk.push({M:this.M.slice(),a:this.globalAlpha,b:this.globalCompositeOperation});},restore(){const s=this.stk.pop();if(s){this.M=s.M;this.globalAlpha=s.a;this.globalCompositeOperation=s.b;}},
  transform(a,b,c,d,e,f){const m=this.M;this.M=[m[0]*a+m[2]*b,m[1]*a+m[3]*b,m[0]*c+m[2]*d,m[1]*c+m[3]*d,m[0]*e+m[2]*f+m[4],m[1]*e+m[3]*f+m[5]];},translate(x,y){this.transform(1,0,0,1,x,y);},scale(x,y){this.transform(x,0,0,y,0,0);},rotate(r){const c=Math.cos(r),s=Math.sin(r);this.transform(c,s,-s,c,0,0);},
  drawImage(im,...r0){const m=this.M,r=r0.slice();if(r.length===8){const x=r[4],y=r[5];r[4]=m[0]*x+m[2]*y+m[4];r[5]=m[1]*x+m[3]*y+m[5];r[6]*=Math.hypot(m[0],m[1]);r[7]*=Math.hypot(m[2],m[3]);}
   if(im&&im.r1476&&im.r1476.tint){const mm=String(env.__sc||'').match(/^r330:hazard:([^:]+):(.*)$/);draws.push({nm:im.r1476.tint,tinted:true,pw:true,pn:im.r1476.pal,path:im.__storyworldStaticSource&&im.__storyworldStaticSource.path,x:r[4],y:r[5],w:r[6],h:r[7],blend:this.globalCompositeOperation,alpha:this.globalAlpha,rot:Math.atan2(m[1],m[0]),sc:mm?mm[1]:String(env.__sc||''),t0:mm?+mm[2]:null,t:env.__t?.(),frame:env.__frame});return;}
   /* o.images: 정식 시트 그리기도 순서대로 적는다(nm '@sheet', 칸 = r[0]/256) */if(o.images){const m=String(env.__sc||'').match(/^r330:hazard:([^:]+):(.*)$/);draws.push({nm:'@sheet',path:im&&(im.path||im.__storyworldStaticSource&&im.__storyworldStaticSource.path),paint:im&&im.r1476?{key:im.r1476.key,tone:im.r1476.tone,k:im.r1476.k,lum:im.r1476.lum,stops:im.r1476.stops}:undefined,cell:Math.round(r[0]/256),sx:r[0],sy:r[1],sw:r[2],sh:r[3],blend:this.globalCompositeOperation,x:r[4],y:r[5],w:r[6],h:r[7],alpha:this.globalAlpha,sc:m?m[1]:String(env.__sc||''),t0:m?+m[2]:null,t:env.__t?.(),frame:env.__frame});}}};
 Object.assign(env,{readyImage:o.images?(p=>{const m=/\/r106\/fx\/([^/.]+)\.webp$/.exec(p),M=m&&META106[m[1]];return{image:{path:p,width:M?(m[1]==='bolt'?M[0]:M[0]*M[3]):6144,height:M?(m[1]==='bolt'?M[1]*M[3]:M[1]):256}};}):undefined,window,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},hazards,effects,player,room,started:true,ctx:ctxObj,
  project:(x,y)=>({x:x*32,y:y*16}),actorHeight:()=>60,toast:t=>toasts.push(t),blocked:(x,y)=>!!(o.wall&&o.wall(x,y)),uid:0,
  moveActor:(a,dx,dy)=>{const who=a===player&&env.cur?env.cur:a;who.x+=dx;who.y+=dy;(env.__moves=env.__moves||[]).push({who,dx,dy});},
  hurt:(d,s)=>{const p=env.cur||player;if(p.invincible>0)return'invulnerable';const dmg=p.guard?d*.4:d;p.hp-=dmg;(env.__hurts=env.__hurts||[]).push({s,dmg,who:p});p.invincible=.3;return'hit';}});
 const prelude='let time=0,shake=0,keys=new Set(),joystickVector={x:0,y:0},route=[],__walk=true,__reset=false;let drawEffect=function(){},drawHazard=function(){};'+
  'let tick=function(){const sx=(keys.has("ArrowRight")?1:0)-(keys.has("ArrowLeft")?1:0)+joystickVector.x,sy=(keys.has("ArrowDown")?1:0)-(keys.has("ArrowUp")?1:0)+joystickVector.y;let vx=0,vy=0;'+
  'if(Math.hypot(sx,sy)>.08){vx=sx;vy=sy;route=[];}else if(route[0]){const dx=route[0].x-player.x,dy=route[0].y-player.y,L=Math.hypot(dx,dy);if(L<.1)route.shift();else{vx=dx/L;vy=dy/L;}}'+
  'const L=Math.hypot(vx,vy);if(L>.01&&__walk)moveActor(player,vx/L*'+SPEED+'*'+DT+',vy/L*'+SPEED+'*'+DT+');'+
  'if(__reset){__reset=false;keys=new Set();joystickVector={x:0,y:0};route=[];}'+
  'for(const a of __actors())a.invincible=Math.max(0,(a.invincible||0)-'+DT+');'+
  'for(const h of hazards){h.age+='+DT+';if(h.age>=h.life||h.damage<=0||h.age<h.warning||time-h.lastHit<.35)continue;if(Math.hypot(player.x-h.x,player.y-h.y)<h.radius){h.lastHit=time;hurt(h.damage,h);}}'+
  'for(let i=hazards.length-1;i>=0;i--)if(hazards[i].age>=hazards[i].life)hazards.splice(i,1);};Math.random=arguments[arguments.length-1];';
 env.__actors=()=>o.coop?[player,p2]:[player];
 const g=new Function(...Object.keys(env),prelude+src+';return {setT:v=>{time=v;},T:()=>time,tick:()=>tick(),drawFx:()=>drawEffect({type:"r330-fx"}),drawHaz:h=>drawHazard(h),shake:()=>shake,keys:()=>keys,setKeys:v=>{keys=v;},joy:()=>joystickVector,setJoy:v=>{joystickVector=v;},route:()=>route,setRoute:v=>{route=v;},walk:v=>{__walk=v;},reset:()=>{__reset=true;},move:(a,dx,dy)=>moveActor(a,dx,dy),hurt:(d,s)=>hurt(d,s)};')(...Object.values(env),rnd);
 env.__t=()=>g.T();return {g,D:window.__STORYWORLD_DISASTER_R330__,W:window,hazards,effects,toasts,draws,els,texts,player,p2,room,env,store,warmed,bakes};
}
const BOSS=(id,name,extra)=>({id,name,boss:true,hp:100,maxHp:100,x:9,y:5,damage:20,spawnState:'active',r330Next:1e9,...(extra||{})});
// 한 번 시전하고 secs 초 돌린다. hold=true 면 영웅을 (5,5)에 세워 둔다(맞는 쪽), step(b,t) 로 영웅을 움직일 수 있다.
function castRun(kind,secs=9,opt={}){const b=boot(opt.boot||{noGround:true});const e=BOSS('b-'+kind,opt.name||'시험 보스',opt.boss);b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,kind);const seen=new Set(),all=[];let maxDim=0,maxShake=0,maxFrame=0,frame=0;
 for(let t=10;t<=10+secs+1e-9;t+=DT){if(opt.hold!==false){b.player.x=5;b.player.y=5;}if(opt.step)opt.step(b,t,e);b.g.setT(t);b.g.tick();for(const h of b.hazards)if(!seen.has(h)){seen.add(h);all.push({h,type:h.type,x:h.x,y:h.y,radius:h.radius,warning:h.warning,life:h.life,damage:h.damage,zone:!!h.r330Zone,afflict:h.afflict,born:+t.toFixed(2),px:b.player.x,py:b.player.y});}
  b.env.__frame=++frame;const d0=b.draws.length;b.g.drawFx();maxFrame=Math.max(maxFrame,b.draws.length-d0);const om=b.D.omen?.();if(om)maxDim=Math.max(maxDim,om.edge||0);maxShake=Math.max(maxShake,b.g.shake());}
 return {b,e,all,dmg:all.filter(h=>!h.zone),zones:all.filter(h=>h.zone),maxDim,maxShake,maxFrame,banner:b.els.filter(x=>/재해/.test(x.textContent||'')).map(x=>x.textContent),ins:b.D.inspect()};}
// ① 종류 22가지(R1476b: 유성우 추가) + 한국어 이름 + 테마 표
{const {D}=boot();ok(D.KINDS.length===22&&NEW.every(k=>D.KINDS.includes(k))&&D.KINDS.includes('meteor'),'재해 종류 13→22(테마 8종 + 유성우)',D.KINDS);ok(NEW.every(k=>/[가-힣]/.test(D.NAME[k]||'')),'새 재해 한국어 이름',NEW.map(k=>D.NAME[k]));
 ok(D.revision==='R330-disaster-15','개정 번호 올림',D.revision);
/* R1476g 3차 재심사 반영(정적) */ok(/t0:t2\+dl/.test(src)&&/dl=w\+i\*\.15/.test(src),'낙인: 사슬 낙인 네 개는 0.15초씩 차례로');ok(/stFx\(SX,k,q,h\*1\.4,t,a\)/.test(src),'상태 표식 1.4배');ok(/case'meteor':\{VB=HB;/.test(src)&&/VB=null;break;\}/.test(src),'유성우: 칠한 불덩이는 영웅 몸 가리개 적용');ok(!/hot\?P\.gore/.test(src.slice(src.indexOf('function brandMark('),src.indexOf('function draw2('))),'낙인: 달군 낙인에 주황(gore) 없음');
/* R1476k 6차 재심사 반영(정적) */{const J=src.slice(src.indexOf("case'jolt':"),src.indexOf("case'hex':disc"));ok(/S\.draw\('bolt',P\.arc,q\.x,HY-h\*\.28,h\*\.56,h\*\.24,\{[^}]*angle:Math\.PI\/2/.test(J),'과전류 표식: 받침 안 번개가 세로로 길게(납작해 안 보이던 것 고침)');}
ok(/pus:C\(\[40,30,46\],\[84,64,94\],\[129,144,131\]\)/.test(src)&&/pus:\[\[18,12,22\],\[56,42,64\],\[84,64,94\],\[129,144,131\]\]/.test(src),'전염병: 멍보라·회녹으로 오물(황록)과 색이 갈림');
{const V=src.slice(src.indexOf("case'vertigo':"),src.indexOf("case'phantom':"));const B=V.slice(V.indexOf('const v=el-f.warn'));ok(!/S\.draw\('spark'/.test(B),'혼란 터짐: 눈송이처럼 보이던 여섯 갈래 흰 줄 없음');}
ok(/\(real\?\.98:\.38\)\*fl/.test(src),'환각: 가짜 눈은 옅게(진짜와 구별)');
{const E=src.slice(src.indexOf("case'echo':"),src.indexOf("case'arcline':"));const B=E.slice(E.indexOf('const v=el-f.warn'));ok(!/'nova','brassy'/.test(B)&&/'shard',i%2\?P\.dzy:P\.clot/.test(B),'시간 역류 터짐: 금·청록 부채꼴 없이 회보라·검붉은 조각');}
{const Pu=src.slice(src.indexOf("case'pulse':"),src.indexOf("case'stasis':"));ok(!/P\.gore/.test(Pu),'심신불안 터짐: 주황 바닥 번짐 없음');}
{const M=src.slice(src.indexOf("case'meteor':"),src.indexOf("case'tornado':"));ok(/S\.draw\('ring',P\.vein,q\.x,q\.y,w\*1\.9/.test(M)&&/부딪는 충격 고리/.test(M),'유성우: 떨어질 자리 테두리와 부딪는 충격 고리');}
/* R1476h 4차 재심사 반영(정적) */ok(/fe=key==='gush'\?1:Math\.min\(1,Math\.min\(ex,ey\)\/6\)/.test(src)&&/\*fe;\}/.test(src),'칠한 시트: 칸 가장자리 6화소를 부드럽게 지워 네모 상자·격자 무늬가 안 남음(모래 기둥 제외)');ok(/case'dread':\{[^\n]*disc\(h\*\.46\);heartShape\(S,q\.x,HY/.test(src),'심신불안 상태 표식 = 받침 원 안의 뛰는 심장');ok(/case'confuse':\{[^\n]*ar\(1,HY-h\*\.09\);ar\(-1,HY\+h\*\.09\)/.test(src),'혼란 상태 표식 = 받침 원 안의 반대 방향 두 화살(밝은 보라)');ok(/blend:'source-over'\}\)\},HY=q\.y-h\*1\.02/.test(src),'R1476i: 상태 표식은 덧칠(source-over)로, 머리 바로 위 받침 원 안에');ok(/'timeslip',\[2\.3,3\.2,4\.2\],\{side:2\.0\}/.test(read('qa/r1476/r1476-shots.mjs')),'촬영: 시간 역류는 2초에 옆으로 비켜서서 지난 자리 잔상이 보이게');ok(/onMe=me2&&Math\.hypot\(me2\.x-f\.x,me2\.y-f\.y\)<\.75;if\(!onMe\)S\.draw\('pillar'/.test(src),'시간 역류: 잔상이 지금 내 영웅 위면 그리지 않음');ok(/S2=h\*1\.0;/.test(src),'낙인: 사슬 낙인 크기 h*1.0');ok(/vein,q\.x,q\.y,h\*\(\.08\+\.08\*u\)/.test(src)&&/vein,q\.x,q\.y,h\*\(\.09\+\.09\*u\)/.test(src),'유성우·용암탄: 떨어질 자리 한가운데 선혈 점');ok(/fade\*\(1-\.6\*f\.occ\),sh\*\.62/.test(src),'화산: 앞 테두리 바위도 영웅 가림만큼 옅게');
 const T=D.THEMES;ok(T&&['ward','mind','time','machine','cult'].every(k=>T[k]&&T[k].kinds.length>=1&&/[가-힣]/.test(T[k].name))&&T.nature.kinds.length===14,'테마 6개(천재지변 14종 + 병동·정신·시간·기계·저주)',T&&Object.fromEntries(Object.entries(T).map(([k,v])=>[k,v.kinds.length])));
 ok(ASKED.every(k=>['ward','mind'].some(th=>T[th].kinds.includes(k))),'사용자가 말한 다섯(오물·전염병·혼란·환각·심신불안)이 모두 재해로 들어감');
 ok(new Set(Object.values(T).flatMap(v=>v.kinds)).size===22&&Object.values(T).flatMap(v=>v.kinds).length===22,'모든 재해가 테마 하나에만 속함');
 const r431=['감염 번짐','전기 방전','저주 낙인','시간 균열'];ok(NEW.every(k=>!r431.includes(D.NAME[k])),'R431 구역 테마 스킬과 이름이 겹치지 않음');}
// ② 새 종류마다: 시전 → 예고 있는 피해 위험지대, 오류 0, R106 칠한 그림만, 예고 동안 바닥 장판(육망성·고리) 없이 피어오르는 그림
const FXK={filth:['geyser'],plague:['pustule'],confuse:['vertigo'],mirage:['phantom'],dread:['pulse'],timeslip:['stasis','echo'],overload:['arcline'],brand:['brand','brandlet']};
const MINWARN={geyser:.9,pustule:.6,vertigo:1,phantom:1.15,pulse:.6,echo:1.05,arcline:.95,brand:2.7,brandlet:.75};
const frameMax={};
for(const k of NEW){const r=castRun(k);const dmg=r.dmg;
 ok(dmg.length>0&&dmg.every(h=>h.h.r330&&h.warning>=.55&&h.damage>0),k+': 피해 위험지대 모두 예고 0.55초 이상·피해>0',dmg.map(h=>[h.type,h.warning,h.damage]));
 ok(r.ins.stats.errors===0,k+': 시전·그리기 오류 0',r.ins.lastError);
 for(const fk of FXK[k]){const ds=r.b.draws.filter(d=>d.sc===fk);ok(ds.length>=20&&new Set(ds.map(d=>d.nm)).size>=3,k+': 그림 '+fk+' 이 실제로 그려짐(조각 3종 이상)',{n:ds.length,kinds:[...new Set(ds.map(d=>d.nm))]});
  if(MINWARN[fk]){const wd=ds.filter(d=>d.t-d.t0<MINWARN[fk]-.02);ok(wd.length>=10&&new Set(wd.map(d=>d.nm)).size>=2,k+': '+fk+' 예고 동안 그림이 보임(바닥 육망성에 기대지 않음)',{n:wd.length,kinds:[...new Set(wd.map(d=>d.nm))]});
   ok(wd.every(d=>!(d.nm==='rune'&&d.squash)&&d.nm!=='circuit'&&!((d.nm==='ring'||d.nm==='clock')&&d.squash)),k+': '+fk+' 예고에 바닥 장판(눕힌 육망성·눕힌 고리·판) 없음(머리 위에 선 낙인·눈금판은 바닥이 아님)',[...new Set(wd.filter(d=>d.squash).map(d=>d.nm))]);}}
 const nm=r.b.draws.map(d=>d.nm);ok(nm.length>20&&nm.every(x=>SPRN.has(x)),k+': R106 칠한 그림만 씀(코드 도형 아님)',[...new Set(nm)].filter(x=>!SPRN.has(x)));
 ok(r.b.draws.every(d=>[d.x,d.y,d.w,d.h].every(Number.isFinite)&&(d.alpha===undefined||Number.isFinite(d.alpha))),k+': 그리기 좌표·크기·투명도에 NaN 없음');
 ok(r.maxDim>=.2&&r.maxDim<=.35,k+': 하늘 어둠 0.2~0.35(배경 규칙)',r.maxDim);ok(r.banner.length>=1&&r.banner.every(x=>/재해/.test(x)),k+': 큰 재해 글자 뜸',r.banner);frameMax[k]=r.maxFrame;}
{const base={};for(const k of['bloodrain','storm','rockfall','quake','meteor'])base[k]=castRun(k).maxFrame;/* meteor = 예전 '화산 폭발' 그대로(R1476b 에서 이름만 유성우로) */const cap=Math.max(...Object.values(base));globalThis.__cap=cap;console.log('한 화면 최대 조각 수 — 기존:',JSON.stringify(base),'새:',JSON.stringify(frameMax));
 ok(Object.values(frameMax).every(v=>v<=Math.max(cap*1.25,200)),'새 재해의 한 화면 조각 수가 기존 가장 무거운 재해의 1.25배 이내',{cap,frameMax});}
{const r=castRun('confuse',5,{boot:{noGround:true,reduce:true}});ok(r.maxShake===0,'움직임 줄이기 설정이면 흔들림 없음',r.maxShake);}
// ③ 상태이상은 실제로 맞았을 때만 — 피하거나, 공명 방어·무적이면 안 붙는다
const AFF={filth:'filth',plague:'plague',confuse:'confuse',mirage:'mirage',dread:'dread',timeslip:'slip',overload:'jolt',brand:'hex'};
for(const k of NEW){const st=AFF[k];const hit=castRun(k,5.5);ok(hit.ins.stats.afflicted>=1||k==='timeslip'&&hit.b.D.statusOf(hit.b.player).includes('slip')||hit.b.texts.some(x=>x),k+': 서 있다가 맞으면 상태이상 '+st,hit.ins.stats);
 ok(hit.b.texts.length>=1&&hit.b.texts.every(x=>/[가-힣]/.test(x)),k+': 상태이상 이름이 영웅 머리 위에 뜸',hit.b.texts);
 /* 자리를 노리는 재해는 시전 직후 멀리 서면 되고, 영웅을 따라오는 재해(심신불안·시간 역류·추적 낙인)는 방향키로 계속 걸어야(엔진 걸음 그대로) 벗어난다 */
 const chase=['dread','timeslip','brand'].includes(k);
 const away=castRun(k,7,{hold:false,step:(b,t)=>{if(chase)b.g.keys().add('ArrowRight');else if(t<10.06){b.player.x=40;b.player.y=40;}}});
 ok((away.b.env.__hurts||[]).length===0&&away.b.D.statusOf(away.b.player).length===0&&away.b.texts.length===0,k+(chase?': 계속 걸으면':': 멀리 피하면')+' 피해도 상태이상도 없음',{hurts:(away.b.env.__hurts||[]).length,st:away.b.D.statusOf(away.b.player)});
 if(chase)ok(away.b.player.x>5+SPEED*5,k+': (걸음이 실제로 엔진 속도로 이어짐)',away.b.player.x);}
for(const k of['confuse','mirage','dread','overload','brand']){const st=AFF[k];
 const inv=castRun(k,6,{step:b=>{b.player.invincible=9;}});ok(!inv.b.D.statusOf(inv.b.player).includes(st)&&(inv.b.env.__hurts||[]).length===0,k+': 무적이면 상태이상 안 붙음',inv.b.D.statusOf(inv.b.player));
 const grd=castRun(k,6,{step:b=>{b.player.guard=true;}});ok(!grd.b.D.statusOf(grd.b.player).includes(st)&&(grd.b.env.__hurts||[]).some(x=>x.s.afflict===st),k+': 공명 방어 중에는 맞아도(피해 ×.4) 상태이상 안 붙음',grd.b.D.statusOf(grd.b.player));}
{const b=boot();for(const st of Object.values(AFF))b.D.give(st,10);ok(b.D.statusOf(b.player).length===8,'여덟 상태 모두 붙음',b.D.statusOf(b.player));const c=b.D.clearStatus(b.player);ok(c===8&&b.D.statusOf(b.player).length===0,'공명 방어 정화(R137)로 새 상태이상도 지워짐',c);}
// ④ 혼란 = 조작 뒤집힘: 엔진 틱 동안만 방향키·조이스틱·찍어 가기를 뒤집고 끝나면 그대로 되돌린다
{const b=boot();b.g.setT(1);b.g.tick();const K=b.g.keys();K.add('ArrowRight');b.g.setT(1.05);b.g.tick();const x1=b.player.x;ok(x1>5,'혼란 없음: 오른쪽 키 → 오른쪽으로',x1);
 b.D.give('confuse');b.player.x=5;b.g.setT(1.1);b.g.tick();ok(b.player.x<5,'혼란: 오른쪽 키 → 왼쪽으로',b.player.x);ok(K===b.g.keys()&&K.has('ArrowRight')&&!K.has('ArrowLeft')&&K.size===1,'혼란: 틱이 끝나면 눌린 키 상태는 원래대로',[...K]);
 K.clear();K.add('ArrowUp');b.player.y=5;b.g.setT(1.15);b.g.tick();ok(b.player.y>5,'혼란: 위 키 → 아래로',b.player.y);
 K.add('ArrowDown');b.player.y=5;b.player.x=5;b.g.setT(1.2);b.g.tick();ok(b.player.y===5&&b.player.x===5&&K.has('ArrowUp')&&K.has('ArrowDown'),'혼란: 위·아래를 같이 누르면 그대로 멈춤',[b.player.x,b.player.y]);K.clear();
 const J={x:0,y:1};b.g.setJoy(J);b.player.y=5;b.g.setT(1.25);b.g.tick();ok(b.player.y<5,'혼란: 조이스틱 아래 → 위로',b.player.y);ok(b.g.joy()===J&&J.x===0&&J.y===1,'혼란: 틱이 끝나면 조이스틱 값은 원래대로(같은 객체)',b.g.joy());b.g.setJoy({x:0,y:0});
 const R=[{x:8,y:5},{x:8,y:8}];b.g.setRoute(R);b.player.x=5;b.player.y=5;b.g.setT(1.3);b.g.tick();ok(b.player.x<5,'혼란: 찍어 가기(오른쪽 지점) → 반대쪽으로 걷는다',b.player.x);ok(b.g.route()===R&&R.length===2&&R[0].x===8,'혼란: 틱이 끝나면 가던 길은 원래대로',b.g.route());
 K.add('ArrowLeft');b.g.setT(1.35);b.g.tick();ok(b.g.route().length===0,'혼란: 직접 조작하면 엔진이 가던 길을 지운 것이 그대로 남음',b.g.route());K.clear();
 K.add('ArrowRight');b.g.reset();b.g.setT(1.4);b.g.tick();ok(b.g.keys()!==K&&b.g.keys().size===0,'혼란: 틱 도중 조작이 통째로 초기화되면 그 상태를 건드리지 않음',[...b.g.keys()]);
 const K2=b.g.keys();K2.add('ArrowRight');b.player.x=5;for(let t=1.45;t<4.5;t+=DT){b.g.setT(t);b.g.tick();}/* 3.2초 뒤 풀림 */const xa=b.player.x;b.g.setT(4.55);b.g.tick();ok(b.player.x>xa&&!b.D.statusOf(b.player).includes('confuse'),'혼란 3.2초 뒤 풀리면 다시 제 방향',[xa,b.player.x]);
 ok(b.D.inspect().stats.flips>=40&&b.D.inspect().stats.errors===0,'혼란 동안 틱마다 뒤집고 오류 0',b.D.inspect().stats);}
{const b=boot();b.D.give('confuse');b.D.set(false);b.g.keys().add('ArrowRight');b.g.setT(1);b.g.tick();ok(b.player.x>5,'재해 끄기(r330.disaster=0)면 조작도 안 뒤집음',b.player.x);}
{const b=boot({coop:'guest'});b.D.give('confuse',10,b.p2);b.g.keys().add('ArrowRight');b.g.setT(1);b.g.tick();ok(b.player.x>5&&!b.D.inspect().stats.flips,'협동 손님 쪽은 입력을 뒤집지 않음(판정은 호스트)',b.player.x);}
{const b=boot({coop:'host'});b.D.give('confuse',10,b.p2);const x0=b.p2.x;b.W.__STORYWORLD_COOP_SIM_R62__.withPlayer(b.p2,()=>b.g.move(b.player,1,0));ok(Math.abs(b.p2.x-(x0-1))<1e-9,'협동 호스트: 혼란 걸린 동료의 걸음은 뒤집힌다',[x0,b.p2.x]);
 const px0=b.player.x;b.g.move(b.player,1,0);ok(Math.abs(b.player.x-(px0+1))<1e-9,'협동 호스트: 혼란 안 걸린 내 걸음은 그대로',[px0,b.player.x]);
 b.D.give('confuse',10,b.player);b.g.keys().add('ArrowRight');const hx=b.player.x;b.g.setT(1);b.g.tick();ok(b.player.x<hx,'협동 호스트: 내가 혼란이면 내 입력이 뒤집힌다(걸음을 한 번 더 뒤집지 않음)',[hx,b.player.x]);}
// ⑤ 심신불안: 걸음이 좌우로 흔들린다(크기는 ×.9 그대로, 방향만 ±0.55rad 안에서 출렁)
{const b=boot();b.D.give('dread');const angs=[];let magOk=true;for(let t=1;t<2.2;t+=DT){b.g.setT(t);const x0=b.player.x,y0=b.player.y;b.g.move(b.player,1,0);const dx=b.player.x-x0,dy=b.player.y-y0;angs.push(Math.atan2(dy,dx));if(Math.abs(Math.hypot(dx,dy)-.9)>1e-9)magOk=false;}
 ok(magOk,'심신불안: 걸음 크기는 ×.9(감속)만');ok(Math.min(...angs)<-.4&&Math.max(...angs)>.4&&angs.every(a=>Math.abs(a)<=.5501),'심신불안: 방향이 좌우 ±0.55rad 안에서 출렁임',[Math.min(...angs),Math.max(...angs)]);
 b.D.clearStatus(b.player);b.g.setT(3);const x0=b.player.x,y0=b.player.y;b.g.move(b.player,1,0);ok(Math.abs(b.player.x-x0-1)<1e-9&&b.player.y===y0,'심신불안이 없으면 걸음 그대로');}
// ⑥ 오물 역류: 5군데서 솟고, 웅덩이가 5초 남아 감속(×.72)+지속 피해
{const r=castRun('filth',2.2);ok(r.ins.fxBy&&r.ins.fxBy.geyser>=1&&Object.values(r.ins.fxBy).reduce((a,b)=>a+b,0)===r.ins.fx,'점검용 inspect().fxBy 가 그림 종류별 개수를 준다',r.ins.fxBy);}
{const r=castRun('filth',9);const g=r.dmg.filter(h=>h.type==='r330-filth');ok(g.length===5&&g.some(h=>Math.hypot(h.x-5,h.y-5)<.01),'오물 역류: 다섯 군데, 첫째는 영웅 자리',g.map(h=>[h.x,h.y]));
 const z=r.zones.filter(h=>h.type==='r330-zone-filth');ok(z.length===5&&z.every(h=>h.life>=4.5&&h.damage===0),'오물 역류: 웅덩이 5개가 4.5초 넘게 남음',z.map(h=>h.life));
 ok((r.b.env.__hurts||[]).some(x=>x.s.status==='filth'),'오물 상태: 지속 피해',r.ins.stats);const b=boot();b.D.give('filth');const x0=b.player.x;b.g.move(b.player,1,0);ok(Math.abs(b.player.x-x0-.72)<1e-9,'오물 상태: 이동 ×.72',b.player.x-x0);}
// ⑦ 전염병: 영웅 자리에서 터진 뒤 '옆으로'(보스→영웅 방향의 좌우) 한 칸씩 번진다. 곁의 영웅에게 옮는다
{const r=castRun('plague',9);const c=r.dmg.filter(h=>h.type==='r330-plague');ok(c.length===9,'전염병: 9칸(가운데 1 + 좌우 4칸씩)',c.length);
 ok(Math.hypot(c[0].x-5,c[0].y-5)<.01,'전염병: 첫 칸은 영웅 자리');/* 보스(9,5)→영웅(5,5): 방향 (-1,0), 옆 = y축 */
 ok(c.every(h=>Math.abs(h.x-5)<.01),'전염병: 모두 옆줄(보스→영웅 방향과 직각) 위',c.map(h=>h.x));const up=c.filter(h=>h.y>5.01).sort((a,b2)=>a.y-b2.y),dn=c.filter(h=>h.y<4.99).sort((a,b2)=>b2.y-a.y);
 ok(up.length===4&&dn.length===4,'전염병: 좌우 양쪽으로 4칸씩',[up.length,dn.length]);ok([up,dn].every(L=>L.every((h,i)=>i===0||h.born+h.warning>L[i-1].born+L[i-1].warning+.3)),'전염병: 안쪽 칸부터 바깥으로 차례로(칸마다 0.3초 넘는 틈)',up.map(h=>+(h.born+h.warning).toFixed(2)));
 ok(up.every((h,i)=>Math.abs(h.y-(5+1.3*(i+1)))<.01),'전염병: 1.3칸 간격으로 번짐',up.map(h=>h.y));
 ok(r.zones.filter(h=>h.type==='r330-zone-plague').length===9,'전염병: 칸마다 병독이 남음(들어가면 감염)',r.zones.length);
 const w=castRun('plague',9,{boot:{noGround:true,wall:(x,y)=>y>6.5}});const cw=w.dmg.filter(h=>h.type==='r330-plague');ok(cw.every(h=>h.y<=6.5)&&cw.filter(h=>h.y>5.01).length===1&&cw.filter(h=>h.y<4.99).length===4,'전염병: 벽에 막힌 쪽은 거기서 멈춤',cw.map(h=>h.y));}
{const b=boot({coop:'host'});b.p2.x=5.8;b.p2.y=5;b.g.setT(1);b.g.tick();b.D.give('plague',10,b.player);b.g.setT(1.05);b.g.tick();ok(b.D.statusOf(b.p2).includes('plague')&&b.D.inspect().stats.spread===1,'감염: 곁(1.7칸 안)의 영웅에게 옮는다',b.D.inspect().stats);
 for(let t=1.1;t<16;t+=DT){b.g.setT(t);b.g.tick();}ok(b.D.inspect().stats.spread===1,'감염: 둘이 붙어 있어도 끝없이 되옮기지 않음(15초 동안 1번)',b.D.inspect().stats.spread);
 const c=boot({coop:'host'});c.p2.x=9;c.g.setT(1);c.g.tick();c.D.give('plague',10,c.player);for(let t=1.05;t<5;t+=DT){c.g.setT(t);c.g.tick();}ok(!c.D.statusOf(c.p2).includes('plague'),'감염: 떨어져 있으면(4칸) 안 옮음');
 const d=boot({coop:'host'});d.p2.guard=true;d.g.setT(1);d.g.tick();d.D.give('plague',10,d.player);for(let t=1.05;t<3;t+=DT){d.p2.guard=true;d.g.setT(t);d.g.tick();}ok(!d.D.statusOf(d.p2).includes('plague'),'감염: 공명 방어 중인 영웅에게는 안 옮음');
 ok((b.env.__hurts||[]).some(x=>x.s.status==='plague'&&x.who===b.p2)&&(b.env.__hurts||[]).some(x=>x.s.status==='plague'&&x.who===b.player),'감염: 옮은 영웅도 지속 피해를 받는다');}
// ⑧ 혼란 재해: 어지럼 소용돌이 5개, 맞으면 조작 반대
{const r=castRun('confuse',5);const c=r.dmg.filter(h=>h.type==='r330-confuse');ok(c.length===5&&c.every(h=>h.warning>=1),'혼란: 소용돌이 5개, 예고 1초',c.map(h=>h.warning));ok(r.b.D.statusOf(r.b.player).includes('confuse')||r.b.texts.some(x=>/혼란/.test(x)),'혼란: 맞으면 혼란 상태',r.b.texts);
 ok(r.b.texts.some(x=>/조작 반대/.test(x)),'혼란: 걸리면 "조작 반대"를 글자로 알려 줌',r.b.texts);}
// ⑨ 환각: 눈 아홉 가운데 셋만 진짜(피해), 가짜는 눈동자가 없다 — 환각에 걸리면 가짜도 눈동자가 보이고 헛것이 더 뜬다
{/* R1476d: 눈 = 눈꺼풀(petal·lid) 사이 홍채(orb). 진짜만 세로 동공(shard·pit), 가짜는 둥근 동공 */const pupils=r=>{const ds=r.b.draws.filter(d=>d.sc==='phantom'&&d.nm==='shard'&&d.pn==='pit'&&d.t-d.t0<1.1);return new Set(ds.map(d=>Math.round(d.x)));};
 const r=castRun('mirage',1.9,{hold:false,step:(b,t)=>{if(t<10.06){b.player.x=40;b.player.y=40;}}});/* 영웅은 피해서 환각에 안 걸린 채로 본다 */
 const real=r.dmg.filter(h=>h.type==='r330-mirage');ok(real.length===3&&real.some(h=>Math.hypot(h.x-5,h.y-5)<.01),'환각: 진짜는 셋, 하나는 영웅이 서 있던 자리',real.map(h=>[h.x,h.y]));
 const eyes=new Set(r.b.draws.filter(d=>d.sc==='phantom'&&d.nm==='orb'&&['clot','gore','dzy'].includes(d.pn)&&d.w>6&&d.t-d.t0<1.1).map(d=>Math.round(d.x/6)));ok(eyes.size>=8,'환각: 눈이 아홉 개쯤 떠짐(겹침 감안 8 이상)',eyes.size);
 const p=pupils(r);ok(p.size===3,'환각: 세로 동공(진짜 표시)은 진짜 셋에만 보인다',[...p]);ok(real.every(h=>p.has(Math.round(h.x*32))),'환각: 세로 동공 자리 = 진짜 위험지대 자리',[...p]);
 const r2=castRun('mirage',1.9,{hold:false,step:(b,t)=>{if(t<10.06){b.player.x=40;b.player.y=40;b.D.give('mirage');}}});const p2=pupils(r2);ok(p2.size>=8,'환각 상태: 가짜 눈에도 세로 동공이 보여 가릴 수 없다',p2.size);
 const g=boot({noGround:true});g.D.give('mirage');for(let t=1;t<6.2;t+=DT){g.g.setT(t);g.g.tick();g.g.drawFx();}ok(g.D.inspect().stats.ghosts>=5&&g.hazards.length===0,'환각 상태: 영웅 주변에 헛것 눈이 뜨지만 피해 판정은 없다',g.D.inspect().stats.ghosts);
 for(let t=6.2;t<9;t+=DT){g.g.setT(t);g.g.tick();}const gh=g.D.inspect().stats.ghosts;for(let t=9;t<12;t+=DT){g.g.setT(t);g.g.tick();}ok(g.D.inspect().stats.ghosts===gh&&g.D.inspect().fx===0,'환각이 풀리면 헛것도 그친다',[gh,g.D.inspect()]);
 const seeds=new Set();for(let s=1;s<40;s++){const q=castRun('mirage',1.3,{boot:{noGround:true,seed:s*7919}});seeds.add(q.dmg.filter(h=>h.type==='r330-mirage').length);}ok(seeds.size===1&&seeds.has(3),'환각: 난수 39가지 모두 진짜 정확히 셋',[...seeds]);}
// ⑩ 심신불안 재해: 박동 5번이 점점 빨라지고, 박동마다 그때 영웅이 선 자리, 마지막은 크다
{const r=castRun('dread',7,{hold:false,step:(b,t)=>{b.player.x=5+(t-10)*.5;b.player.y=5;}});const p=r.dmg.filter(h=>h.type==='r330-dread');ok(p.length===5,'심신불안: 박동 5번',p.length);
 ok(p.every(h=>Math.abs(h.x-h.px)<.06&&Math.abs(h.y-h.py)<.01),'심신불안: 박동마다 그때 영웅 자리를 노림',p.map(h=>[h.x,h.px]));const gaps=p.slice(1).map((h,i)=>+(h.born-p[i].born).toFixed(2));
 ok(gaps.every((g,i)=>i===0||g<gaps[i-1]+.011),'심신불안: 박동 간격이 점점 짧아짐',gaps);ok(p[4].radius>p[0].radius&&p[4].damage>p[0].damage,'심신불안: 마지막 박동이 가장 크다',[p[4].radius,p[0].radius]);
 const k=castRun('dread',7,{step:(b,t,e)=>{if(t>11.5)e.hp=0;}});ok(k.dmg.filter(h=>h.born>11.7).length===0,'심신불안: 보스가 쓰러지면 남은 박동은 오지 않음',k.dmg.map(h=>h.born));}
// ⑪ 시간 역류: 정체장(감속 ×.5) + 조금 전 자리가 차례로 터지는 잔상 6개
{const r=castRun('timeslip',7,{hold:false,step:(b,t)=>{b.player.x=5+(t-10)*.4;b.player.y=5;}});const ec=r.dmg.filter(h=>h.type==='r330-timeslip');ok(ec.length===6&&ec.every(h=>h.warning>=1),'시간 역류: 잔상 6개, 예고 1초 이상',ec.map(h=>h.warning));
 ok(ec.every(h=>Math.abs(h.x-h.px)<.05),'시간 역류: 잔상은 생길 때 영웅이 선 자리(=터질 때는 조금 전 자리)',ec.map(h=>[h.x,h.px]));const z=r.zones.filter(h=>h.type==='r330-zone-slip');ok(z.length===1&&z[0].radius>=2,'시간 역류: 정체장 1개(반지름 2칸 이상)',z);
 const s=castRun('timeslip',3);ok(s.b.D.statusOf(s.b.player).includes('slip'),'시간 역류: 정체장 안에서는 시간 정체',s.b.D.statusOf(s.b.player));const b=boot();b.D.give('slip');const x0=b.player.x;b.g.move(b.player,1,0);ok(Math.abs(b.player.x-x0-.5)<1e-9,'시간 정체: 이동 ×.5',b.player.x-x0);}
// ⑫ 과전류 격자: 세 줄 뒤 가로지르는 세 줄, 줄 사이에 안전한 틈이 있다
{const r=castRun('overload',6);const h=r.dmg.filter(x=>x.type==='r330-overload');const t0=Math.min(...h.map(x=>x.born)),A=h.filter(x=>x.born<t0+.5),B=h.filter(x=>x.born>=t0+.5);
 ok(A.length===21&&B.length===21,'과전류 격자: 세 줄(7점씩) 두 번',[A.length,B.length]);ok(Math.abs(Math.min(...B.map(x=>x.born))-t0-1.25)<.11,'과전류 격자: 둘째 격자는 1.25초 뒤',Math.min(...B.map(x=>x.born))-t0);
 ok(new Set(A.map(x=>x.y.toFixed(2))).size===3&&new Set(B.map(x=>x.x.toFixed(2))).size===3,'과전류 격자: 첫 줄은 보스→영웅 방향과 나란히, 둘째는 가로질러',[[...new Set(A.map(x=>x.y.toFixed(2)))],[...new Set(B.map(x=>x.x.toFixed(2)))]]);
 const safe=(x,y)=>h.every(q=>Math.hypot(q.x-x,q.y-y)>=q.radius+.15);let pockets=0;for(let x=3.4;x<=6.6;x+=.1)for(let y=3.4;y<=6.6;y+=.1)if(Math.hypot(x-5,y-5)<=1.6&&safe(x,y))pockets++;
 ok(pockets>=20,'과전류 격자: 영웅 자리에서 1.6칸 안에 안전한 틈이 있다(여유 0.15칸)',pockets);ok(!safe(5,5),'과전류 격자: 가운데 그대로 서 있으면 맞는다');
 ok(r.b.D.statusOf(r.b.player).includes('jolt')||r.b.texts.some(x=>/마비/.test(x)),'과전류 격자: 맞으면 마비(감속)',r.b.texts);
 const d=castRun('overload',6,{hold:false,step:(b,t)=>{if(t<10.06){b.player.x=6.1;b.player.y=6.1;}}});ok((d.b.env.__hurts||[]).length===0,'과전류 격자: 틈(6.1,6.1)에 서면 두 격자 모두 안 맞는다',(d.b.env.__hurts||[]).length);}
// ⑬ 추적 낙인: 1.9초 뒤쫓다 굳고 0.8초 뒤 찍힌다. 달리면 벗어나고 서 있으면 맞는다. 굳은 자리에서 네 갈래 사슬 낙인
{const still=castRun('brand',8);const m=still.dmg.filter(h=>h.type==='r330-brand'&&h.radius>1);ok(m.length===2,'추적 낙인: 큰 낙인 2번',m.length);ok(m.every(h=>Math.hypot(h.x-5,h.y-5)<.05)&&still.b.D.statusOf(still.b.player).includes('hex'),'추적 낙인: 서 있으면 그 자리에 찍혀 낙인 상태',still.b.D.statusOf(still.b.player));
 ok(Math.abs(m[0].born-(10+1+1.9))<.11&&m[0].warning>=.8,'추적 낙인: 1.9초 뒤쫓은 뒤 굳고 0.8초 예고',[m[0].born,m[0].warning]);
 const lets=still.dmg.filter(h=>h.type==='r330-brand'&&h.radius<1);ok(lets.length===8&&lets.every(h=>Math.abs(Math.hypot(h.x-5,h.y-5)-1.9)<.05),'추적 낙인: 굳은 자리 둘레 1.9칸에 사슬 낙인 4개씩',lets.map(h=>+Math.hypot(h.x-5,h.y-5).toFixed(2)));
 const run=castRun('brand',8,{hold:false,step:(b,t)=>{b.player.x=5+(t-10)*SPEED*.8;b.player.y=5;}});const mr=run.dmg.filter(h=>h.type==='r330-brand'&&h.radius>1);
 ok(mr.length===2&&mr.every(h=>{const hx=5+(h.born+h.warning-10)*SPEED*.8;return hx-h.x>h.radius+.5;}),'추적 낙인: 계속 달리면(걸음의 80%) 찍힐 때 0.5칸 넘게 벗어나 있다',mr.map(h=>[+h.x.toFixed(2),+(5+(h.born+h.warning-10)*SPEED*.8).toFixed(2)]));
 ok((run.b.env.__hurts||[]).length===0,'추적 낙인: 달려서 피하면 피해 없음',(run.b.env.__hurts||[]).length);
 ok(mr[0].x>5.5&&mr[0].x<mr[0].px,'추적 낙인: 낙인이 영웅을 뒤쫓아 움직였다(처음 자리보다 앞, 영웅보다는 뒤)',[mr[0].x,mr[0].px]);
 const b=boot({noGround:true});const e=BOSS('bk','x');b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,'brand');for(let t=10;t<11.3;t+=DT){b.g.setT(t);b.g.tick();}
 const moved=[];b.D.clockHook(e,(o,keys)=>{for(const k of keys)if(typeof o[k]==='number'){o[k]+=3;moved.push(k);}});ok(moved.includes('lock'),'추적 낙인: 사몽 감속이 밀 때 굳는 시각도 함께 밀린다',[...new Set(moved)]);}
// ⑭ 협동 손님 화면(재해 그림 없이 위험지대만 받음): 새 재해 예고는 피어오르는 기운으로 보인다
{const b=boot({coop:'guest',noGround:true});for(const k of NEW){const d0=b.draws.length;b.g.drawHaz({r330:true,type:'r330-'+k,kind:k,x:5,y:5,radius:1,age:.4,warning:1,life:1.4,damage:5});const ds=b.draws.slice(d0).map(d=>d.nm);ok(ds.length>=2&&ds.includes('smoke')&&!ds.includes('rune'),k+': 손님 화면 예고가 보임(연기·빛, 바닥 육망성 아님)',ds);}
 for(const st of['filth','plague','slip']){const d0=b.draws.length;b.g.drawHaz({r330:true,r330Zone:true,type:'r330-zone-'+st,kind:'zone-'+st,st,x:5,y:5,radius:1,age:1,warning:0,life:5,damage:0});ok(b.draws.length>d0,st+': 손님 화면에 남는 영역이 보임');}}
// ⑮ 영웅에게 붙은 상태이상 모습
/* R1476j: 재해 그림이 하나도 없어도 상태이상이 남아 있으면 표식이 그려진다 */{const b=boot({noGround:true});for(const st of Object.values(AFF)){b.g.setT(20);b.D.clearStatus(b.player);b.effects.length=0;b.D.give(st);b.g.setT(20.1);b.g.tick();const armed=b.effects.some(e=>e&&e.type==='r330-fx');const d0=b.draws.length;for(const e of b.effects)if(e&&e.type==='r330-fx')b.g.drawFx();const ds=b.draws.slice(d0).filter(d=>d.sc===''||d.sc==='undefined');ok(armed&&ds.length>=2,st+': 재해 그림 없이도 상태 표식이 그려짐 — 엔진 effects 에 그리기 표지가 걸림(R1476j)',[armed,ds.length]);}}
{const b=boot({noGround:true});for(const st of Object.values(AFF)){b.g.setT(10);b.D.clearStatus(b.player);b.D.give(st);/* 그림 표지를 걸려면 재해 그림이 하나는 있어야 한다 */const e=BOSS('s-'+st,'x');b.room.enemies=[e];b.g.setT(10);b.g.tick();b.D.cast(e,'confuse');b.g.setT(10.3);b.g.tick();const d0=b.draws.length;b.g.drawFx();const ds=b.draws.slice(d0).filter(d=>d.sc===''||d.sc==='undefined');ok(ds.length>=2&&ds.every(d=>SPRN.has(d.nm)),st+': 영웅 몸에 상태 표시가 그려짐',ds.map(d=>d.nm));}}
// ⑯ 실제 보스 명단으로 테마 배정 — 엔진 보스 표 + R1346·R1358·R1465(보스별 재해 종류)까지 실은 채로
{const html=read('runtime-text/index.html'),pd=JSON.parse(html.match(/<script type="application\/json" id="portable-data">([\s\S]*?)<\/script>/)[1]);
 const roster=[];for(const z of pd.assetMap.zones||[])for(const a of z.actors||[])if(a.boss||a.midboss)roster.push({id:a.id,name:a.name,boss:!!a.boss,zone:z.id});
 for(let i=49;i<=60;i++)roster.push({id:'kair-elite-'+i,name:'상위 수문장 '+i,boss:false,zone:'kair10'});
 const mkSb=store=>{const sb={window:{},localStorage:{getItem:k=>store&&k in store?store[k]:null,setItem(){}},time:0,player:{x:10,y:10,hp:1},room:{id:'z',enemies:[]},effects:[],hazards:[],Math,JSON,String,Object,Number,Array,Set,Map,WeakMap,WeakSet,Promise,RegExp,console};sb.window.window=sb.window;vm.createContext(sb);
  for(const f of['boss-identity-r1346.js','boss-unique-r1358.js','boss-skill-mix-r1465.js','disaster-r330.js'])vm.runInContext(read('client-source/'+f),sb);return sb;};
 const sb=mkSb(),D=sb.window.__STORYWORLD_DISASTER_R330__,ID=sb.window.__STORYWORLD_BOSS_IDENTITY_R1346__;ok(!!D&&D.inspect().stats.errors===0,'실제 모듈(R1346·R1358·R1465)과 함께 올려도 오류 0',D&&D.inspect().lastError);
 const E=r=>({id:r.id,nativeId:r.id,name:r.name,boss:r.boss,midboss:!r.boss,hp:1,maxHp:1,x:0,y:0});const rows=roster.map(r=>{sb.room={id:r.zone,enemies:[]};const e=E(r);return{...r,casts:ID.allow('disaster',e)!==false,own:D.kindOf(e),sec:D.secondOf(e),themes:D.themesOf(e),themed:D.themed(e)};});
 const by=id=>rows.find(r=>r.id===id),inZone=z=>rows.filter(r=>r.zone===z);
 ok(rows.length>=70,'보스·중간보스 명단 '+rows.length+'명');
 const mam=rows.filter(r=>/^ep1b06b?$/.test(r.zone));ok(mam.length>=4&&mam.every(r=>r.themes[0]==='mind'&&r.themed.length>0),'맘몬 지역(ep1b06·ep1b06b) 보스 '+mam.length+'명은 정신 테마(사용자 2026-12-24 12:32Z 맘몬 제한 해제, R2182)',mam.map(r=>[r.name,r.themes]));
 {sb.room={id:'samong',enemies:[]};const e={id:'sm-x',nativeId:'b06-boss',name:'빌려 온 맘몬',boss:true,hp:1,maxHp:1};ok(D.themesOf(e).length===0&&D.themesOf({...e,nativeId:'mb-ep1b06b'}).length===0,'맘몬 보스 id 를 빌린 다른 모드 보스도 테마 없음');}
 ok(inZone('ep1a08').concat(inZone('ep1a09')).every(r=>r.themes[0]==='ward'),'병원 구역(ep1a08·09) 보스는 병동 테마',inZone('ep1a08').concat(inZone('ep1a09')).map(r=>[r.name,r.themes]));
 ok(rows.filter(r=>/^kair\d\d$/.test(r.zone)).every(r=>r.themes[0]==='time'),'카이로스 구역 보스는 시간 테마');
 ok(rows.filter(r=>/^u20\d$/.test(r.zone)||r.zone==='ep1b09').every(r=>r.themes[0]==='machine'),'전기 구역(u201~206·ep1b09) 보스는 기계 테마');
 ok(['cult01','cult03','cult04'].flatMap(inZone).every(r=>r.themes[0]==='cult'),'교단 구역(cult01·03·04) 보스는 저주 테마');
 const nm=s=>rows.find(r=>r.name.includes(s));ok(nm('불면귀').themes.includes('mind')&&nm('악몽왕').themes.includes('mind')&&nm('나태에').themes.includes('mind'),'이름으로: 불면귀·악몽왕·나태 = 정신',[nm('불면귀').themes,nm('악몽왕').themes]);
 ok(nm('고블린 추장').themes.length===0&&nm('발록').themes.length===0,'근거 없는 보스(고블린 추장·발록)는 테마 없음',[nm('고블린 추장').themes,nm('발록').themes]);
 ok(rows.every(r=>r.themes.length<=2&&r.themed.every(k=>k!==r.own&&k!==r.sec&&NEW.includes(k))),'보스마다 테마 최대 2개, 테마 재해는 자기·짝 재해와 겹치지 않는 새 재해만');
 const cast=rows.filter(r=>r.casts),th=cast.filter(r=>r.themed.length>0);const per={};for(const r of th)for(const t of r.themes)per[t]=(per[t]||0)+1;const perK={};for(const r of th)for(const k of r.themed)perK[k]=(perK[k]||0)+1;
 console.log('테마 배정: 재해를 쓰는 보스 '+cast.length+'명 중 '+th.length+'명이 테마 재해를 씀 · 테마별 '+JSON.stringify(per)+' · 재해별 '+JSON.stringify(perK)+' · 재해를 안 쓰는 보스 '+(rows.length-cast.length)+'명');
 ok(th.length>=cast.length*.5,'재해를 쓰는 보스의 절반 이상이 테마 재해를 받음',[th.length,cast.length]);ok(NEW.every(k=>perK[k]>=3),'새 재해 8종 모두 보스 3명 이상이 씀',perK);ok(['ward','mind','time','machine','cult'].every(t=>per[t]>=3),'다섯 테마 모두 보스 3명 이상',per);
 if(process.argv.includes('--table'))for(const r of rows)console.log([r.zone,r.name,r.casts?'':'(재해 안 씀)',r.own,r.sec,r.themes.join('+')||'-',r.themed.join(',')||'-'].join(' | '));
 const off=mkSb({'storyworld.r1476.themes':'0'}),Do=off.window.__STORYWORLD_DISASTER_R330__;off.room={id:'ep1a08',enemies:[]};ok(roster.every(r=>{off.room={id:r.zone,enemies:[]};return Do.themesOf(E(r)).length===0&&Do.themed(E(r)).length===0;}),'끄기(r1476.themes=0): 모든 보스 테마 없음');}
// ⑰ 돌림: 테마 있는 보스는 자기 → 테마 → 짝 → 다음 테마 …, 테마 없는 보스·끈 설정은 예전 그대로 자기↔짝
function rotate(o,boss,secs=150){const b=boot(o);const e=BOSS(boss.id,boss.name,{r330Next:0,...boss});b.room.enemies.push(e);const kinds=[];let last=0;for(let t=0;t<=secs;t+=.1){b.player.x=5;b.player.y=5;b.player.hp=1e6;b.g.setT(t);b.g.tick();const bk=b.D.inspect().stats.byKind;const s=Object.values(bk).reduce((a,c)=>a+c,0);if(s>last){last=s;kinds.push(Object.keys(bk).find(x=>bk[x]>(kinds.filter(y=>y===x).length)));}}return{kinds,b,e};}
{const r=rotate({zone:'ep1a08'},{id:'mb-ep1a08s',name:'백의 안정화 감독',r330Kind:'poison'});const k=r.kinds;ok(k.length>=8,'병동 보스 150초: 8번 이상 시전',k);
 ok(k[0]==='poison'&&['filth','plague'].includes(k[1])&&k[2]==='bloodrain'&&['filth','plague'].includes(k[3])&&k[3]!==k[1]&&k[4]==='poison','병동 보스: 독안개 → 테마 → 피의 비 → 다른 테마 → 독안개',k);ok(k.every((x,i)=>i===0||x!==k[i-1]),'병동 보스: 같은 재해 연달아 없음',k);
 ok(k.includes('filth')&&k.includes('plague'),'병동 보스: 오물 역류·전염병 둘 다 쓴다',k);ok(r.b.toasts.some(t=>/병동 재해/.test(t)),'테마 재해는 알림에 테마 이름이 붙음',r.b.toasts);}
{const r=rotate({zone:'last303'},{id:'l303-boss',name:'불면귀',r330Kind:'wisp'});const k=r.kinds;ok(['confuse','mirage','dread'].every(x=>k.includes(x)),'정신 보스(불면귀): 혼란·환각·심신불안을 모두 쓴다',k);ok(k.every((x,i)=>i===0||x!==k[i-1]),'정신 보스: 같은 재해 연달아 없음',k);}
{const r=rotate({zone:'kair05'},{id:'kair-great-01',name:'대수문장 01',r330Kind:'tornado'});const k=r.kinds;ok(k[1]==='timeslip'&&k[3]==='timeslip'&&k[0]==='tornado'&&k[2]==='storm','시간 보스: 회오리 → 시간 역류 → 번개 폭풍 → 시간 역류',k);}
{const r=rotate({zone:'last305'},{id:'l305-boss',name:'고블린 추장',r330Kind:'bomb'});const k=r.kinds;ok(k.length>=8&&k.every((x,i)=>x===(i%2?'rockfall':'bomb')),'테마 없는 보스(고블린 추장): 예전 그대로 폭탄↔낙석',k);}
{const r=rotate({zone:'ep1b06'},{id:'b06-boss',name:'맘몬',r330Kind:'bomb'});const k=r.kinds;ok(k.length>=8&&k[0]==='bomb'&&['confuse','mirage','dread'].every(x=>k.includes(x))&&k.every((x,i)=>i===0||x!==k[i-1]),'맘몬(R2182): 자기 재해로 시작하고 혼란·환각·심신불안을 모두 쓴다, 연달아 없음',k);}
{const r=rotate({zone:'ep1a08',store:{'storyworld.r1476.themes':'0'}},{id:'mb-ep1a08s',name:'백의 안정화 감독',r330Kind:'poison'});const k=r.kinds;ok(k.length>=8&&k.every((x,i)=>x===(i%2?'bloodrain':'poison')),'끄기(r1476.themes=0): 예전 그대로 독안개↔피의 비',k);}
{const r=rotate({zone:'ep1a08',store:{'storyworld.r1468.surge':'0'}},{id:'mb-ep1a08s',name:'백의 안정화 감독',r330Kind:'poison'});ok(r.kinds.length>=8&&r.kinds.every(x=>x==='poison'),'R1468 끄기(surge=0): 자기 재해만',r.kinds);}
{const b=boot();ok(b.D.themes()===true&&b.D.themes(false)===false&&b.store['storyworld.r1476.themes']==='0'&&b.D.themes(true)===true&&b.D.inspect().themes===true,'themes(v) 로 켜고 끔');}
// ⑱ 오래 돌려도 새지 않는다: 정신 보스 5분, 그림·대기열 상한
{const b=boot({zone:'last303',noGround:true});const e=BOSS('l303-boss','불면귀',{r330Next:0,r330Kind:'wisp'});b.room.enemies.push(e);let mfx=0,mq=0,mh=0;for(let t=0;t<=300;t+=DT){b.player.x=5+Math.sin(t*.7)*2;b.player.y=5+Math.cos(t*.5)*2;b.player.hp=1e6;b.g.setT(t);b.g.tick();if((t*20|0)%3===0)b.g.drawFx();const i=b.D.inspect();mfx=Math.max(mfx,i.fx);mq=Math.max(mq,i.queued);mh=Math.max(mh,b.hazards.length);}
 const i=b.D.inspect();ok(i.stats.errors===0,'5분 모의: 오류 0',i.lastError);ok(mfx<=41&&mq<=80&&mh<=80,'5분 모의: 그림 ≤41 · 대기 ≤80 · 위험지대 ≤80',{mfx,mq,mh});ok(b.draws.every(d=>SPRN.has(d.nm)&&[d.x,d.y,d.w,d.h].every(Number.isFinite)),'5분 모의: 그림 모두 R106 조각·NaN 없음');
 e.hp=0;for(let t=300;t<=312;t+=DT){b.g.setT(t);b.g.tick();}const j=b.D.inspect();ok(j.queued===0&&b.hazards.filter(h=>h.damage>0).length===0,'보스가 쓰러지면 남은 대기·피해 위험지대가 정리됨',j);}
// ⑲ R1476b — 사용자 12-11 08:10Z "지금 화산폭발재해는 유성우재해로 명칭바꾸고 화산폭발재해를 새로 생성하는데 땅에서 마그마가 산처럼솟아오르며 마그마를 내뿜는 방식으로"
//   유성우(meteor) = 예전 화산 폭발 그대로(불덩이 6개가 하늘에서 떨어짐). 화산 폭발(volcano) = 새로: 영웅 자리 땅에서 마그마 산이 1.5초 솟고 → 분화구가 용암 덩이를 세 번(4+3+3) 내뿜고 → 둘레에 용암이 고인다.
{const b=boot();ok(b.D.NAME.volcano==='화산 폭발'&&b.D.NAME.meteor==='유성우','이름: volcano=화산 폭발, meteor=유성우',[b.D.NAME.volcano,b.D.NAME.meteor]);
 ok(b.D.THEMES.nature.kinds.includes('meteor')&&b.D.THEMES.nature.kinds.includes('volcano'),'유성우·화산 폭발 둘 다 천재지변 테마');
 ok(/\bmeteor\(e,t,D\)\{for\(let i=0;i<8;i\+\+\)/.test(src)&&/\bvolcano\(e,t,D\)\{const tg=TGT/.test(src),'코드: 예전 화산 몸통은 meteor 로, volcano 는 새 몸통');}
const BYT=(arr,t)=>arr.filter(h=>h.type===t);let magmaDmg=0;
{const r=castRun('meteor',9);const m=BYT(r.dmg,'r330-magma');ok(m.length===8&&m.every(h=>Math.abs(h.warning-.95)<1e-9&&Math.abs(h.radius-.95)<1e-9),'유성우: 불덩이 8개(R1476g 심사: 6개는 유성우로 안 읽힘), 예고 0.95초, 반경 0.95',m.map(h=>[h.warning,h.radius]));magmaDmg=m[0]?m[0].damage:0;
 ok(Math.hypot(m[0].x-5,m[0].y-5)<.01&&m.slice(1).every(h=>Math.hypot(h.x-5,h.y-5)<=3.2001),'유성우: 첫 불덩이는 영웅 자리, 나머지는 3.2칸 안',m.map(h=>[+h.x.toFixed(2),+h.y.toFixed(2)]));
 ok(BYT(r.zones,'r330-zone-burn').length===8,'유성우: 떨어진 자리 8곳에 불길(화상)이 남음',r.zones.length);ok(r.dmg.every(h=>h.type==='r330-magma'),'유성우: 새 화산의 위험지대(분화·용암 덩이)는 섞이지 않음',[...new Set(r.dmg.map(h=>h.type))]);
 const ds=r.b.draws.filter(d=>d.sc==='meteor');ok(ds.length>=100&&!r.b.draws.some(d=>d.sc==='volcano'||d.sc==='lavabomb'),'유성우: 예전 그림(떨어지는 불덩이) 그대로, 산 그림 없음',ds.length);
 ok(r.banner.some(x=>/유성우/.test(x))&&!r.banner.some(x=>/화산/.test(x)),'유성우: 큰 글자·알림에 "유성우"',r.banner);ok(r.b.toasts.some(x=>/유성우/.test(x)),'유성우: 알림 글자',r.b.toasts);ok(r.ins.stats.errors===0,'유성우: 오류 0',r.ins.lastError);}
{const r=castRun('volcano',10);const er=BYT(r.dmg,'r330-erupt'),lv=BYT(r.dmg,'r330-lava');
 ok(er.length===1&&Math.hypot(er[0].x-5,er[0].y-5)<.01&&Math.abs(er[0].radius-1.7)<1e-9,'화산 폭발: 영웅이 선 자리 땅에서 솟는다(분화 1곳, 반경 1.7)',er.map(h=>[h.x,h.y,h.radius]));
 ok(er[0].warning>=1.5-1e-9&&er[0].born>=10.95&&er[0].born<=11.1,'화산 폭발: 산이 솟는 1.5초가 그대로 예고(시전 1초 뒤 솟기 시작)',er.map(h=>[h.born,h.warning]));
 ok(Math.abs(er[0].damage/magmaDmg-.7/.55)<1e-6,'화산 폭발: 분화 피해 = 기준 ×0.7(유성우 한 발은 ×0.55)',[er[0].damage,magmaDmg]);
 ok(lv.length===10&&lv.every(h=>Math.abs(h.radius-.95)<1e-9&&h.warning>=.95-1e-9&&Math.abs(h.damage/magmaDmg-.42/.55)<1e-6),'화산 폭발: 용암 덩이 10개(반경 0.95, 예고 0.95초 이상, 피해 ×0.42)',lv.map(h=>[h.radius,+h.warning.toFixed(2)]));
 const vt=[...new Set(lv.map(h=>h.born))].sort((a,c)=>a-c);ok(vt.length===3&&vt.map(t=>lv.filter(h=>h.born===t).length).join()==='4,3,3','화산 폭발: 세 번에 나눠 내뿜음(4+3+3)',vt.map(t=>[t,lv.filter(h=>h.born===t).length]));
 ok(vt[0]>=er[0].born+1.5&&Math.abs(vt[1]-vt[0]-1.3)<.11&&Math.abs(vt[2]-vt[1]-1.3)<.11,'화산 폭발: 산이 다 솟은 뒤부터 1.3초 간격으로 내뿜음',vt);
 ok(lv.every(h=>{const d=Math.hypot(h.x-5,h.y-5);return d>=2.29&&d<=4.31;}),'화산 폭발: 용암 덩이는 산 둘레 2.3~4.3칸에 떨어짐(산 위에 겹쳐 떨어지지 않음)',lv.map(h=>+Math.hypot(h.x-5,h.y-5).toFixed(2)));
 const zb=BYT(r.zones,'r330-zone-burn');ok(zb.length===11&&zb.filter(h=>Math.abs(h.radius-2.7)<1e-9&&Math.hypot(h.x-5,h.y-5)<.01).length===1&&zb.filter(h=>Math.abs(h.radius-.95)<1e-9).length===10,'화산 폭발: 산 둘레 용암 웅덩이(반경 2.7) 1 + 덩이 자리 10곳에 화상 영역',zb.map(h=>h.radius));
 const hu=r.b.env.__hurts||[];ok(hu.some(x=>x.s.type==='r330-erupt')&&hu.some(x=>x.s.status==='burn'),'화산 폭발: 산이 솟는 자리에 그대로 서 있으면 분화 피해 + 화상',[...new Set(hu.map(x=>x.s.type+':'+(x.s.status||'')))]);
 ok(r.ins.stats.errors===0,'화산 폭발: 시전·그리기 오류 0',r.ins.lastError);ok(r.banner.some(x=>/화산 폭발/.test(x)),'화산 폭발: 큰 재해 글자',r.banner);ok(r.maxDim>=.2&&r.maxDim<=.35,'화산 폭발: 하늘 어둠 0.2~0.35',r.maxDim);ok(r.maxShake>0,'화산 폭발: 솟을 때·내뿜을 때 땅울림',r.maxShake);
 const dv=r.b.draws.filter(d=>d.sc==='volcano'),dl=r.b.draws.filter(d=>d.sc==='lavabomb'),all=dv.concat(dl),kinds=new Set(dv.map(d=>d.nm));
 ok(['spike','pillar','flame','crack','smoke','spark','orb','glow'].every(k=>kinds.has(k)),'화산 폭발: 산(바위 뿔)·용암 분수·불길·균열·재·불씨·용암 방울을 모두 그림',[...kinds]);
 ok(all.length>200&&all.every(d=>SPRN.has(d.nm)&&d.nm!=='flare'&&d.nm!=='rune'&&d.nm!=='ring'),'화산 폭발: R106 칠한 그림만, 흰 별빛(flare)·바닥 장판(육망성·고리) 없음',[...new Set(all.map(d=>d.nm))]);
 ok(r.b.draws.every(d=>[d.x,d.y,d.w,d.h].every(Number.isFinite)&&(d.alpha===undefined||Number.isFinite(d.alpha))),'화산 폭발: 그리기 좌표·크기·투명도에 NaN 없음');
 const el=d=>d.t-d.t0,sp=dv.filter(d=>d.nm==='spike'),mh=(a,c)=>Math.max(0,...sp.filter(d=>el(d)>=a&&el(d)<c).map(d=>d.h));
 ok(mh(0,.2)>0&&mh(0,.2)<mh(.4,.6)&&mh(.4,.6)<mh(.9,1.1)&&mh(.9,1.1)<mh(1.35,1.5),'화산 폭발: 산이 작게 시작해 점점 솟는다(예고가 곧 그 그림)',[mh(0,.2),mh(.4,.6),mh(.9,1.1),mh(1.35,1.5)].map(v=>+v.toFixed(1)));
 ok(mh(0,.2)<=60*.9&&mh(2,5)>=60*2.1,'화산 폭발: 다 솟으면 영웅 키의 2배 이상(처음엔 영웅보다 낮다)',[mh(0,.2),mh(2,5)]);
 const wd=dv.filter(d=>el(d)<1.48);ok(wd.length>=100&&new Set(wd.map(d=>d.nm)).size>=5&&!wd.some(d=>d.nm==='pillar'),'화산 폭발: 솟는 동안은 산·균열·돌·불씨·먼지만, 용암 분수는 다 솟은 뒤에',[...new Set(wd.map(d=>d.nm))]);
 ok(dv.some(d=>d.nm==='pillar'&&el(d)>=1.5&&el(d)<6.1)&&!dv.some(d=>d.nm==='pillar'&&el(d)>=6.15),'화산 폭발: 분화 4.6초 동안 용암 분수, 끝나면 멈춤');
 ok(Math.max(...dv.map(el))>=7.2&&Math.max(...dv.map(el))<=7.45&&mh(7,7.4)<mh(2,5)*.6,'화산 폭발: 분화가 끝나면 식으면서 가라앉아 7.4초에 사라짐',[Math.max(...dv.map(el)),mh(7,7.4)]);
 const bw=dl.filter(d=>el(d)<.93);ok(bw.length>=100&&new Set(bw.map(d=>d.nm)).size>=3&&bw.some(d=>d.nm==='orb')&&bw.some(d=>d.nm==='flame'),'화산 폭발: 용암 덩이가 날아오는 동안 덩이·불꼬리·떨어질 자리 열기가 보임',[...new Set(bw.map(d=>d.nm))]);
 ok(dl.some(d=>el(d)>1.2&&d.nm==='flame')&&dl.some(d=>el(d)>1.2&&d.nm==='crack'),'화산 폭발: 덩이가 떨어진 자리에 용암·불길이 남음');
 const cap=globalThis.__cap||0;console.log('한 화면 최대 조각 수 — 화산 폭발:',r.maxFrame,'(기존 가장 무거운 재해',cap+')');ok(r.maxFrame<=Math.max(cap*1.25,200),'화산 폭발: 한 화면 조각 수가 기존 가장 무거운 재해의 1.25배(또는 200) 이내',{cap,frame:r.maxFrame});
 const L=r.b.D.lights?.()||[];ok(true,'(lights 호출 가능)');}
{/* lights(): 솟는 산·날아가는 덩이가 그림자 조명원으로 잡힌다 */const b=boot({noGround:true});const e=BOSS('b-l','시험 보스');b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,'volcano');let seenCone=false,seenBomb=false;for(let t=10;t<=17;t+=DT){b.player.x=5;b.player.y=5;b.g.setT(t);b.g.tick();const L=b.D.lights();if(L.some(l=>Math.hypot(l.x-5,l.y-5)<.01))seenCone=true;if(L.some(l=>Math.hypot(l.x-5,l.y-5)>2))seenBomb=true;}ok(seenCone&&seenBomb,'화산 폭발: 산과 용암 덩이가 조명원(lights)에 잡힘',{seenCone,seenBomb});}
{/* 피하기: 산이 솟기 시작한 걸 보고 걸어 나가면(엔진 걸음) 분화·용암 덩이·화상 모두 안 맞는다 */
 const away=castRun('volcano',10,{hold:false,step:(b,t)=>{if(t>=11.25)b.g.keys().add('ArrowRight');}});ok((away.b.env.__hurts||[]).length===0&&away.b.D.statusOf(away.b.player).length===0,'화산 폭발: 솟는 걸 보고(0.25초 뒤) 계속 걸어 나가면 피해도 화상도 없음',{hurts:(away.b.env.__hurts||[]).map(x=>x.s.type),x:away.b.player.x});
 const lv=BYT(away.dmg,'r330-lava'),vt=[...new Set(lv.map(h=>h.born))].sort((a,c)=>a-c),aim=vt.map(t=>lv.filter(h=>h.born===t)[0]);
 ok(aim.length===3&&aim.every(h=>Math.abs(h.y-5)<.01&&Math.abs(h.x-10.5)<.01),'화산 폭발: 멀리(5.5칸 넘게) 달아나면 겨냥 덩이는 5.5칸까지만 따라옴',aim.map(h=>[h.x,h.y]));}
{/* 겨냥: 산 옆 4칸에 가만히 서 있으면 내뿜을 때마다 한 덩이가 그 자리로 날아온다(0.95초 예고) — 보고 비키면 안 맞는다 */
 const st=castRun('volcano',10,{hold:false,step:(b,t)=>{if(t>=11.2){b.player.x=5;b.player.y=9;}}});const lv=BYT(st.dmg,'r330-lava'),on=lv.filter(h=>Math.hypot(h.x-5,h.y-9)<.01);
 ok(lv.length===10&&on.length===3&&new Set(on.map(h=>h.born)).size===3,'화산 폭발: 산 옆에 서 있는 영웅에게 내뿜을 때마다 한 덩이씩 겨냥',on.map(h=>h.born));ok((st.b.env.__hurts||[]).filter(x=>x.s.type==='r330-lava').length>=1&&(st.b.env.__hurts||[]).some(x=>x.s.status==='burn'),'화산 폭발: 겨냥 덩이를 안 피하면 맞고, 떨어진 자리 용암에 화상까지(화상 직후 무적 0.3초 동안의 덩이는 엔진 규칙대로 빗나감)',[...new Set((st.b.env.__hurts||[]).map(x=>x.s.type))]);
 const SPOT=[[5,10.3],[8.75,8.75],[10.3,5],[8.75,1.25]];/* 모두 산에서 5.3칸(겨냥은 닿고, 둘레에 흩어지는 덩이·용암은 닿지 않는 바깥). 덩이가 뜨고 0.3초 뒤 다음 자리로 비킨다 */
 const dg=castRun('volcano',10,{hold:false,step:(b,t)=>{if(t<11.2)return;let k=0;for(let v=0;v<3;v++)if(t>=12.55+1.3*v+.3)k++;b.player.x=SPOT[k][0];b.player.y=SPOT[k][1];}});const lg=BYT(dg.dmg,'r330-lava');
 ok(SPOT.slice(0,3).every(p=>lg.some(h=>Math.hypot(h.x-p[0],h.y-p[1])<.01))&&(dg.b.env.__hurts||[]).length===0,'화산 폭발: 겨냥 덩이가 뜨는 걸 보고 비키면 안 맞는다(세 번 모두)',{aimed:SPOT.slice(0,3).map(p=>lg.filter(h=>Math.hypot(h.x-p[0],h.y-p[1])<.01).length),hurts:(dg.b.env.__hurts||[]).map(x=>x.s.type)});}
{/* 벽: 산 둘레가 막혀 있으면 덩이는 벽 속이 아니라 빈 자리에 떨어진다 */const w=castRun('volcano',10,{boot:{noGround:true,wall:(x,y)=>Math.hypot(x-5,y-5)>2.7}});const lv=BYT(w.dmg,'r330-lava');ok(lv.length===10&&lv.every(h=>Math.hypot(h.x-5,h.y-5)<=2.7),'화산 폭발: 벽으로 막힌 방에서는 용암 덩이가 벽 안쪽 빈 자리에만 떨어짐',lv.map(h=>+Math.hypot(h.x-5,h.y-5).toFixed(2)));ok(w.ins.stats.errors===0,'화산 폭발(좁은 방): 오류 0',w.ins.lastError);}
{/* R1476b: 정식 바위 시트(SW-R1468-01)가 준비돼 있으면 산 몸통은 그 그림 — 0~12칸 솟음 → 12칸 유지 → 13칸~ 무너짐. 날아오는 덩이는 낙석 시트(SW-R1468-05)의 바위. 위 점검들은 그림이 아직 없을 때의 임시 합성 쪽 */
 const r=castRun('volcano',9,{boot:{noGround:true,images:true}});const f_warn=.95,el=d=>d.t-d.t0,dv=r.b.draws.filter(d=>d.sc==='volcano'),dl=r.b.draws.filter(d=>d.sc==='lavabomb'),sh=dv.filter(d=>d.nm==='@sheet'),cellAt=(a,c)=>sh.filter(d=>!d.paint&&el(d)>=a&&el(d)<c).map(d=>d.cell);
 const shq=sh.filter(d=>!d.paint);ok(shq.length>100&&shq.every(d=>/SW-R1468-01_quake24/.test(d.path)),'화산 폭발(정식 그림): 산 몸통을 용암 갈라진 바위 시트로 그림',sh.length);
 ok(!dv.some(d=>d.nm==='spike'||d.nm==='line'),'화산 폭발(정식 그림): 임시 바위 뿔·줄기 조각은 안 씀');
 const c0=cellAt(0,.1),c1=cellAt(.7,.8),c2=cellAt(1.4,1.5);ok(c0.length>0&&Math.max(...c0)<=3&&Math.min(...c1)>=6&&Math.max(...c1)<=10&&Math.min(...c2)>=10&&Math.max(...c2)>=12,'화산 폭발(정식 그림): 땅이 갈라지며 바위가 솟는 칸 순서(0→12, 오른쪽 봉우리는 반 박자 늦음)',[c0[0],c1[0],c2[0]]);
 ok(cellAt(1.6,6).length>50&&cellAt(1.6,6).every(c=>c===12),'화산 폭발(정식 그림): 분화 동안 가장 높은 칸을 유지');
 const c3=cellAt(6.2,7.4);ok(c3.length>0&&c3.every(c=>c>=13)&&c3[c3.length-1]>c3[0],'화산 폭발(정식 그림): 끝나면 무너지는 칸(13~)으로',[c3[0],c3[c3.length-1]]);
 const big=sh.find(d=>!d.paint&&el(d)>2);ok(big&&big.h*.672>=60*2.1&&big.h>=big.w&&big.h<=big.w*1.5+1e-6,'화산 폭발(정식 그림): 다 솟은 봉우리가 영웅 키의 2배 이상, 그림을 세로로 1.5배 넘게 늘이지 않음',big&&[+big.w.toFixed(1),+big.h.toFixed(1)]);
 ok(dv.some(d=>d.nm==='pillar'&&el(d)>=1.5&&el(d)<6.1)&&!dv.some(d=>d.nm==='pillar'&&(el(d)<1.48||el(d)>=6.15)),'화산 폭발(정식 그림): 용암 분수는 다 솟은 뒤 분화 동안만');
 const rk=dl.filter(d=>d.nm==='@sheet'&&d.paint&&d.paint.key==='blast'&&el(d)<f_warn),fb=c=>c.sy/c.sh*4+c.sx/c.sw;ok(rk.length>50&&rk.every(d=>fb(d)<8&&d.paint.tone==='magma'),'화산 폭발(정식 그림): 날아오는 용암 덩이는 칠한 불덩이(불 시트 0~7칸, 용암 색)',rk.length);
 const ex=dl.filter(d=>d.nm==='@sheet'&&d.paint&&el(d)>=f_warn);ok(ex.some(d=>d.paint.key==='blast'&&fb(d)>=8)&&ex.some(d=>d.paint.key==='rift'),'화산 폭발(정식 그림): 떨어지면 불덩이가 터지고(불 시트 8~15칸) 땅이 갈라짐',[...new Set(ex.map(d=>d.paint.key))]);
 const rv=dv.filter(d=>d.nm==='@sheet'&&d.paint);ok(rv.some(d=>d.paint.key==='rift'&&el(d)>=1.5&&el(d)<2.1)&&rv.some(d=>d.paint.key==='blast'&&el(d)>=1.5),'화산 폭발(정식 그림): 솟자마자 땅이 갈라져 터지고, 내뿜을 때마다 분화구에서 불덩이가 터짐',[...new Set(rv.map(d=>d.paint.key))]);
 ok(r.b.draws.every(d=>[d.x,d.y,d.w,d.h].every(Number.isFinite)&&(d.alpha===undefined||Number.isFinite(d.alpha)))&&r.ins.stats.errors===0,'화산 폭발(정식 그림): NaN 없음, 오류 0',r.ins.stats);
 ok(dv.concat(dl).every(d=>d.nm!=='flare'&&d.nm!=='rune'&&d.nm!=='ring'),'화산 폭발(정식 그림): 흰 별빛·바닥 장판 없음');
 ok(BYT(r.dmg,'r330-erupt').length===1&&BYT(r.dmg,'r330-lava').length===10&&BYT(r.zones,'r330-zone-burn').length===11,'화산 폭발(정식 그림): 판정은 그림과 무관하게 같음(분화 1 + 덩이 10 + 화상 11)');
 console.log('한 화면 최대 조각 수 — 화산 폭발(정식 그림):',r.maxFrame);ok(r.maxFrame<=Math.max((globalThis.__cap||0)*1.25,200),'화산 폭발(정식 그림): 한 화면 조각 수 상한 안',r.maxFrame);
 /* 솟는 도중·분화 도중 시전자가 쓰러지면 그림도 바로 가라앉는다 */const kill=at=>castRun('volcano',10,{boot:{noGround:true,images:true},step:(b,t,e)=>{if(t>=at&&e.hp>0){e.hp=0;for(let i=b.hazards.length-1;i>=0;i--)if(b.hazards[i].owner===e.id)b.hazards.splice(i,1);}}});
 const a=kill(11.6),sa=a.b.draws.filter(d=>d.sc==='volcano'&&d.nm==='@sheet'&&!d.paint),la=sa.filter(d=>d.t>11.75);ok(sa.length>0&&Math.max(...sa.map(d=>d.t))<=11.6+1.3+.11&&la.length>0&&(la.every(d=>d.cell>=13)||la[la.length-1].cell<=la[0].cell),'화산 폭발(정식 그림): 솟다 만 산은 1.3초 안에 무너지거나 다시 닫힘',[la[0]&&la[0].cell,la.length&&la[la.length-1].cell]);
 const c=kill(13.2),sc=c.b.draws.filter(d=>d.sc==='volcano'&&d.nm==='@sheet'&&!d.paint),lc=sc.filter(d=>d.t>13.3);ok(lc.length>0&&lc.every(d=>d.cell>=13)&&Math.max(...sc.map(d=>d.t))<=13.2+1.3+.11&&a.ins.stats.errors===0&&c.ins.stats.errors===0,'화산 폭발(정식 그림): 분화 도중 쓰러지면 바로 무너지는 칸으로, 오류 0',[lc[0]&&lc[0].cell]);}
{/* 시전자가 쓰러지면: 엔진이 그 보스의 위험지대를 치우고(cleanupOwner3), 산은 더 내뿜지 않고 1.3초 안에 식어 가라앉는다 */
 const kill=at=>castRun('volcano',10,{step:(b,t,e)=>{if(t>=at&&e.hp>0){e.hp=0;for(let i=b.hazards.length-1;i>=0;i--)if(b.hazards[i].owner===e.id)b.hazards.splice(i,1);}}});
 const a=kill(11.6);ok(BYT(a.dmg,'r330-lava').length===0&&(a.b.env.__hurts||[]).length===0,'화산 폭발: 솟는 도중 보스가 쓰러지면 분화도 용암 덩이도 없음',{lava:BYT(a.dmg,'r330-lava').length,hurts:(a.b.env.__hurts||[]).length});
 const da=a.b.draws.filter(d=>d.sc==='volcano');ok(!da.some(d=>d.nm==='pillar')&&Math.max(...da.map(d=>d.t))<=11.6+1.3+.11&&a.ins.fxBy.volcano===undefined,'화산 폭발: 솟다 만 산은 분수 없이 1.3초 안에 가라앉아 사라짐',Math.max(...da.map(d=>d.t)));
 ok(BYT(a.zones,'r330-zone-burn').length===0,'화산 폭발: 솟다 만 산은 용암 웅덩이도 남기지 않음',a.zones.length);
 const c=kill(13.2);const lv=BYT(c.dmg,'r330-lava');ok(lv.length===4&&new Set(lv.map(h=>h.born)).size===1,'화산 폭발: 분화 도중 보스가 쓰러지면 다음 내뿜기는 없음(첫 4덩이까지만)',lv.map(h=>h.born));
 const dc=c.b.draws.filter(d=>d.sc==='volcano');ok(!dc.some(d=>d.nm==='pillar'&&d.t>13.3)&&Math.max(...dc.map(d=>d.t))<=13.2+1.3+.11,'화산 폭발: 분화 도중 쓰러지면 분수가 멎고 1.3초 안에 식음',Math.max(...dc.map(d=>d.t)));ok(a.ins.stats.errors===0&&c.ins.stats.errors===0,'화산 폭발(시전자 쓰러짐): 오류 0');}
{/* 광폭(체력 절반 아래 본보스): 1.8초 뒤 두 번째 산이 그때 영웅이 선 자리에 절반 피해로 솟는다 */
 const r=castRun('volcano',12,{boss:{hp:40},hold:false,step:(b,t)=>{if(t>=11.3){b.player.x=11;b.player.y=8;}}});const er=BYT(r.dmg,'r330-erupt');
 ok(er.length===2&&Math.hypot(er[0].x-5,er[0].y-5)<.01&&Math.hypot(er[1].x-11,er[1].y-8)<.01&&Math.abs(er[1].damage/er[0].damage-.5)<1e-6&&Math.abs(er[1].born-er[0].born-1.8)<.11,'화산 폭발 광폭: 1.8초 뒤 영웅의 새 자리에 두 번째 산(피해 절반)',er.map(h=>[h.x,h.y,h.born,h.damage]));
 ok(BYT(r.dmg,'r330-lava').length===20&&r.ins.stats.errors===0,'화산 폭발 광폭: 산 둘이 각각 10덩이, 오류 0',BYT(r.dmg,'r330-lava').length);ok(r.maxFrame<=Math.max((globalThis.__cap||0)*2,400),'화산 폭발 광폭: 산 둘이 겹쳐도 한 화면 조각 수 상한 안',r.maxFrame);}
{/* 움직임 줄이기 · 협동 손님 쪽 */const rd=castRun('volcano',6,{boot:{noGround:true,reduce:true}});ok(rd.maxShake===0,'화산 폭발: 움직임 줄이기 설정이면 흔들림 없음',rd.maxShake);
 const b=boot({coop:'guest',noGround:true});const d0=b.draws.length;for(const kind of['erupt','lava']){b.env.__sc='';b.g.drawHaz({r330:true,type:'r330-'+kind,kind,x:5,y:5,radius:kind==='erupt'?1.3:.85,age:.4,warning:1.2,life:1.6,damage:5});}const gd=b.draws.slice(d0);
 ok(gd.length>=4&&gd.every(d=>SPRN.has(d.nm)&&d.nm!=='rune'&&d.nm!=='ring'),'화산 폭발: 협동 손님 화면의 예고도 바닥 장판 없이 피어오르는 그림',[...new Set(gd.map(d=>d.nm))]);}
// ⑳ R1476b 돌림: 화산 폭발을 쓰는 보스는 화산 폭발 → 유성우 → 화산 폭발 → 지진 균열 (유성우가 게임에 그대로 남는다)
{const r=rotate({zone:'dist06'},{id:'dist06-boss',name:'발록 · 지옥의 문지기',r330Kind:'volcano'});const k=r.kinds;ok(k.length>=8&&k.every((x,i)=>x===['volcano','meteor','volcano','quake'][i%4]),'화산 보스(발록): 화산 폭발 → 유성우 → 화산 폭발 → 지진 균열',k);ok(r.b.toasts.some(t=>/화산 폭발/.test(t))&&r.b.toasts.some(t=>/유성우/.test(t)),'화산 보스: 알림에 화산 폭발·유성우 둘 다',r.b.toasts);
 const e=BOSS('dist06-boss','발록 · 지옥의 문지기',{r330Kind:'volcano'});ok(r.b.D.secondOf(e)==='quake'&&r.b.D.secondOf(BOSS('x','x',{r330Kind:'meteor'}))==='eclipse'&&r.b.D.secondOf(BOSS('y','y',{r330Kind:'quake'}))==='volcano','짝 재해 표: 화산 폭발↔지진 균열 그대로, 유성우의 짝은 일식',[r.b.D.secondOf(e)]);}
{const r=rotate({zone:'last305'},{id:'l305-q',name:'고블린 지진술사',r330Kind:'quake'});const k=r.kinds;ok(k.length>=8&&k.every((x,i)=>x===(i%2?'volcano':'quake')),'지진 보스: 지진 균열 ↔ (새) 화산 폭발',k);}
{const r=rotate({zone:'ep1a08'},{id:'mb-ep1a08v',name:'백의 소각로 감독',r330Kind:'volcano'},230);const k=r.kinds;ok(k.length>=9&&k[0]==='volcano'&&k[2]==='meteor'&&k[4]==='volcano'&&k[6]==='quake'&&k[8]==='volcano'&&[1,3,5,7].every(i=>['filth','plague'].includes(k[i])),'테마 있는 화산 보스: 화산 폭발 → 테마 → 유성우 → 테마 → 화산 폭발 → 테마 → 지진 균열 → 테마',k);ok(k.every((x,i)=>i===0||x!==k[i-1]),'테마 있는 화산 보스: 같은 재해 연달아 없음',k);}
{const r=rotate({zone:'dist06',store:{'storyworld.r1468.surge':'0'}},{id:'dist06-boss',name:'발록 · 지옥의 문지기',r330Kind:'volcano'});ok(r.kinds.length>=8&&r.kinds.every(x=>x==='volcano'),'R1468 끄기(surge=0): 화산 보스는 (새) 화산 폭발만',r.kinds);}
{/* 실제 명단: 화산 폭발을 쓰는 보스가 그대로 5명, 맘몬 지역에는 없음 */const html=read('runtime-text/index.html'),pd=JSON.parse(html.match(/<script type="application\/json" id="portable-data">([\s\S]*?)<\/script>/)[1]);const sb={window:{},localStorage:{getItem:()=>null,setItem(){}},time:0,player:{x:10,y:10,hp:1},room:{id:'z',enemies:[]},effects:[],hazards:[],Math,JSON,String,Object,Number,Array,Set,Map,WeakMap,WeakSet,Promise,RegExp,console};sb.window.window=sb.window;vm.createContext(sb);
 for(const f of['boss-identity-r1346.js','boss-unique-r1358.js','boss-skill-mix-r1465.js','disaster-r330.js'])vm.runInContext(read('client-source/'+f),sb);const D=sb.window.__STORYWORLD_DISASTER_R330__;const rows=[];for(const z of pd.assetMap.zones||[])for(const a of z.actors||[])if(a.boss||a.midboss){sb.room={id:z.id,enemies:[]};const e={id:a.id,nativeId:a.id,name:a.name,boss:!!a.boss,midboss:!a.boss,hp:1,maxHp:1,x:0,y:0};rows.push({zone:z.id,name:a.name,own:D.kindOf(e),sec:D.secondOf(e)});}
 const vol=rows.filter(r=>r.own==='volcano');console.log('화산 폭발을 쓰는 보스: '+vol.map(r=>r.zone+' '+r.name).join(' · '));ok(vol.length>=5&&vol.every(r=>r.sec==='quake'),'실제 명단: 화산 폭발 보스 '+vol.length+'명 모두 짝이 지진 균열(→ 유성우와 번갈아 씀)',vol);
 ok(!rows.some(r=>r.own==='meteor'),'실제 명단: 유성우를 "자기 재해"로 가진 보스는 없음(화산 보스의 번갈이로만 나옴)');ok(!rows.some(r=>/^ep1b06b?$/.test(r.zone)&&(r.own==='volcano'||r.sec==='volcano'||r.own==='meteor')),'맘몬 지역 보스는 화산 폭발·유성우와 무관(예전 그대로)');}
// ⑮ R1476c 칠한 시트 판(12-11 두 번째 심사에서 기준 미달인 다섯 재해): 게임에 있는 칠한 그림(R108 EDEN·R1300 모래 기둥)을 재해 색으로 물들여 쓴다.
//    재해 문양이 뜨는 1초 동안 미리 굽고(틱마다 1장 이하) R106 색 조각도 미리 만든다. 굽지 못하면 예전 R106 합성으로 그린다. 판정·시간은 그대로.
{const WANT={filth:['gush|sludge','swirl|stench'],plague:['cloud|pus'],confuse:['swirl|daze','nova|daze'],mirage:['hit|clotred'],dread:['hit|clotred'],timeslip:['dome|brassy'],overload:['zap|arcred'],brand:['hit|clotred']};/* R1476d: 여덟 모두 칠한 판 + 흰 끝 없이 물들인 조각 */
 const LIM={gush:[6,12],swirl:[4,15],cloud:[4,16],nova:[4,16],hit:[4,15],dome:[4,16],zap:[4,16],rift:[4,16],blast:[4,16]};const cellOf=d=>d.sy/d.sh*LIM[d.paint.key][0]+d.sx/d.sw;
 const r106=r=>r.b.draws.filter(d=>d.nm!=='@sheet'&&!d.tinted&&d.sc!=='sigil');
 for(const k of Object.keys(WANT)){const r=castRun(k,9,{boot:{noGround:true,images:true}});const pd=r.b.draws.filter(d=>d.nm==='@sheet'&&d.paint),keys=new Set(pd.map(d=>d.paint.key+'|'+d.paint.tone));
  ok(pd.length>=20&&WANT[k].every(x=>keys.has(x))&&[...keys].every(x=>WANT[k].includes(x)),k+': 칠한 시트로 그림('+WANT[k].join(', ')+')',{n:pd.length,keys:[...keys]});
  ok(r.ins.stats.errors===0,k+': 칠한 판 시전·그리기 오류 0',r.ins.lastError);
  ok(pd.every(d=>String(d.path).startsWith('r1476:hazard:'+d.paint.tone+':assets/')),k+': 구운 그림 경로에 재해 표시(hazard) — 투명도 규칙 R1369 가 위험 범위로 본다',pd[0]&&pd[0].path);
  ok(pd.every(d=>{const c=d.sx/d.sw,rw=d.sy/d.sh,L=LIM[d.paint.key];return Number.isInteger(c)&&Number.isInteger(rw)&&c>=0&&c<L[0]&&rw*L[0]+c<L[1]&&d.w>1&&d.h>1&&d.alpha>0&&d.alpha<=1;}),k+': 칸 번호가 시트 안, 크기·불투명도 정상');
  for(const fk of FXK[k])if(MINWARN[fk]){const wd=pd.filter(d=>d.sc===fk&&d.t-d.t0<MINWARN[fk]-.02);ok(wd.every(d=>d.paint.key!=='nova'),k+': '+fk+' 예고 동안 칠한 바닥 고리 없음',[...new Set(wd.map(d=>d.paint.key))]);}
  if(k==='timeslip'){const dm=pd.filter(d=>d.paint.key==='dome'),dw=dm.filter(d=>d.t-d.t0<(MINWARN[d.sc]||1)-.02);ok(dm.length>=20&&dw.length>=10&&dw.every(d=>cellOf(d)>=4),'timeslip: 예고 동안 지붕 그림의 앞 4칸(바닥 고리)은 쓰지 않음(터진 뒤 무너지는 칸은 됨)',[...new Set(dw.map(cellOf))]);}
  if(k==='filth'){const col=pd.filter(d=>d.paint.key==='gush');ok(Math.max(...col.map(d=>d.h))>=60*1.5&&col.every(d=>d.h<=60*2.2),'filth: 오물 기둥이 영웅 키의 1.5~2.2배까지 솟음(R1476e: 영웅을 덮지 않게 낮춤)',Math.max(...col.map(d=>d.h)));}
  {const b=boot({noGround:true,images:true});const e=BOSS('b-prep-'+k,'시험 보스');b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,k);let maxPer=0;for(let t=10+DT;t<10.95;t+=DT){const n0=b.bakes.length;b.g.setT(t);b.g.tick();maxPer=Math.max(maxPer,b.bakes.length-n0);}
   const pi=b.D.inspect().paint;ok(WANT[k].every(x=>pi.baked.includes(x))&&pi.tinted.length>=8&&maxPer<=4&&pi.queue===0&&pi.failed.length===0,k+': 문양이 뜨는 1초 안에 굽기 끝(칠한 판 + 물들인 조각, 틱마다 4장 이하)',{...pi,maxPer});
   ok(b.bakes.length===WANT[k].length+pi.tinted.length&&b.bakes.every(c=>c.__storyworldStaticSource&&/^r1476:hazard:/.test(c.__storyworldStaticSource.path)&&c.px&&c.px[0]!==120)&&new Set(b.bakes.map(c=>c.__storyworldStaticSource.path)).size===b.bakes.length,k+': 구운 캔버스마다 고정 그림 표시(경로 겹침 없음)·색 물들임 적용',b.bakes.map(c=>c.__storyworldStaticSource&&c.__storyworldStaticSource.path));}
  {const sd=r106(r),td=r.b.draws.filter(d=>d.tinted);ok(td.length>20&&sd.every(d=>d.pw),k+': 물들인 조각으로 그리고, 남은 R106 색 조각도 시작 때 미리 준비',[...new Set(sd.filter(d=>!d.pw).map(d=>d.sc+':'+d.nm))]);}
  for(const[nm,bo]of[['굽기 불가',{noGround:true,images:true,noBake:true}],['그림 없음',{noGround:true}]]){const r2=castRun(k,9,{boot:bo}),sd=r106(r2);
   ok(r2.b.draws.every(d=>!d.paint)&&r2.ins.stats.errors===0&&FXK[k].every(fk=>r2.b.draws.filter(d=>d.sc===fk).length>=20)&&sd.every(d=>d.pw),k+': '+nm+'이면 예전 R106 합성으로 그림(오류 0, 색 조각 미리 준비)',{err:r2.ins.lastError,miss:[...new Set(sd.filter(d=>!d.pw).map(d=>d.sc+':'+d.nm))]});}}
 {/* R1476d: 물들인 조각은 흰 끝이 없다 — 가장 밝은 화소도 팔레트 끝색(흰색 아님) */const r=castRun('brand',6,{boot:{noGround:true,images:true}}),td=r.b.draws.filter(d=>d.tinted);ok(td.length>=40&&new Set(td.map(d=>d.nm)).size>=5,'brand: 물들인 조각으로 그림',[...new Set(td.map(d=>d.nm+':'+d.pn))]);
  const W=boot({noGround:true,images:true});W.D.prep('brand');for(let t=1;t<3;t+=DT){W.g.setT(t);W.g.tick();}const tb=W.bakes.filter(c=>c.r1476&&c.r1476.tint);ok(tb.length>=8&&tb.every(c=>c.r1476.c.join()!=='255,255,255'&&Math.max(...c.px.slice(0,3))<250),'물들인 조각의 끝색은 팔레트 색(흰색 아님)',tb.map(c=>c.r1476.pal+':'+c.r1476.c.join('/')));}
 {/* 한동안 안 쓰면 구운 그림을 놓아 준다(다시 쓰면 다시 굽는다) */const b=boot({noGround:true,images:true});const e=BOSS('b-sweep','시험 보스');b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,'confuse');for(let t=10;t<=20;t+=DT){b.g.setT(t);b.g.tick();b.g.drawFx();}const had=b.D.inspect().paint.baked.length;for(let t=20;t<=90;t+=.5){b.g.setT(t);b.g.tick();}
  ok(had===2&&b.D.inspect().paint.baked.length===0&&b.D.inspect().fx===0,'한동안(45초) 안 쓴 구운 그림은 놓아 줌',{had,now:b.D.inspect().paint});}}
console.log(bad?('FAIL '+bad+' / PASS '+n):('ALL PASS '+n));process.exit(bad?1:0);
