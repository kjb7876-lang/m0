'use strict';
// R4090 벽 가까이에 서면 카메라가 방 안쪽을 더 담는다. 1) 배선 2) 작은 방으로 자리 셈 3) 작은 세상에서 카메라 감싸기 4) 진짜 게임의 본편 지역 전부.
// 화면 그림·GPU·손맛 검증은 아니다.
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,!c&&d!==undefined?JSON.stringify(d).slice(0,900):'');};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},N='frame-room-r4090.js',src=rd(path.join(R,'client-source',N));
const near=(a,b,e=1e-9)=>Math.abs(a-b)<=e;
// ── 1. 배선 ──
ok(src.length>0,'파일이 있다');ok(src&&rd(path.join(R,'runtime-text',N))===src,'사본 같음');
{const h=rd(path.join(R,'runtime-text/index.html')),t='<script src="./'+N+'"></script>';ok(h.split(t).length===2,'스크립트 태그 하나');
 const at=h.indexOf(t),pos=f=>h.indexOf('<script src="./'+f+'"></script>');
 ok(at>pos('world-presentation-r81.js')&&at>pos('dream-camera-r1245.js'),'기본 카메라를 감싼다');ok(at>0&&at<pos('combat-r114.js')&&at<pos('blink-camera-r1236.js')&&at<pos('view-r217.js'),'실검무 기준점·블링크·시야 배율은 이 파일 바깥에서 돈다');
 ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'공개판 기대 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r4090/r4090-cpu-check.cjs'),'CI 검사 줄');ok(rd(path.join(R,'runtime-inputs.json')).includes(N),'런타임 입력 목록');}
if(!src){console.log(`R4090 ${n-bad}/${n}`);process.exit(1);}
// ── 작은 세상 ──
const cells=(w,h,f)=>{const a=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(f(x,y))a.push([x,y]);return a;};
const lay=(w,h,f)=>({bounds:[0,0,w,h],floorCells:cells(w,h,f)});
function world(o={}){const store=o.store||{};const S={console,Math,Object,Number,String,Array,Map,Set,WeakMap,Uint8Array,Float32Array,JSON,isFinite,TILE:34,W:o.W||1280,H:o.H||676,zoom:1.0916,modal:false,loading:false,started:true,layer:'STORY',
  player:{x:50,y:50,hero:'hwando',hp:100},room:{id:'dist03',exploration:o.layout||lay(100,100,()=>true),enemies:[]},cam:{x:50,y:50},seen:[],loads:[],
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}}};
 S.addEventListener=(t,f)=>{if(t==='load')S.loads.push(f);};S.window=S;S.globalThis=S;vm.createContext(S);
 vm.runInContext(`var __raw=1.0916;function cameraTick(dt){seen.push([player.x,player.y]);if(!player||modal||loading)return'rest';if(window.__boom)throw Error('안쪽 고장');const g=1-Math.exp(-9*Math.min(.1,dt));cam.x+=(player.x-cam.x)*g;cam.y+=(player.y-cam.y)*g;return 'base';}`,S);
 vm.runInContext(src,S,{filename:N});S.api=S.__STORYWORLD_FRAME_ROOM_R4090__;S.go=(k=240,dt=1/60)=>{for(let i=0;i<k;i++)S.r=vm.runInContext(`cameraTick(${dt})`,S);};for(const f of S.loads)f();
 S.at=()=>({x:((S.player.x-S.player.y-S.cam.x+S.cam.y)*S.TILE*S.zoom)/S.W+.5,y:((S.player.x+S.player.y-S.cam.x-S.cam.y)*S.TILE*.5*S.zoom)/S.H+.52});return S;}
// 화면(위아래 글 자리를 뺀 싸움 자리)에서 바닥이 아닌 넓이
const voidAt=(S,F,cx,cy)=>{let v=0,t=0;const u0=S.W/(S.TILE*S.zoom),v0=S.H/(S.TILE*.5*S.zoom);for(let j=0;j<24;j++)for(let i=0;i<40;i++){const u=((i+.5)/40-.5)*u0,w=(.08+.76*(j+.5)/24-.52)*v0;t++;if(!F(cx+(u+w)/2,cy+(w-u)/2))v++;}return v/t;};
const S0=world();ok(typeof S0.api?.inspect==='function'&&/^R4090/.test(S0.api.inspect().revision||''),'밖에서 상태를 읽을 수 있다');
// ── 2. 자리 셈 ──
S0.go();ok(Math.abs(S0.at().x-.5)<.005&&Math.abs(S0.at().y-.52)<.012,'사방이 바닥이면 영웅이 가운데 그대로',S0.at());
{const S=world({layout:lay(100,100,()=>false)});S.go();ok(near(S.at().x,.5,1e-3)&&near(S.at().y,.52,1e-3),'바닥이 하나도 없으면 옮기지 않는다',S.at());}
{const S=world({layout:{bounds:[0,0,100,100],floorCells:[]}});S.go();ok(near(S.at().x,.5,1e-3),'빈 바닥 목록');S.room.exploration=null;S.go(3);S.room=null;S.go(3);S.player.x=NaN;S.go(2);ok(S.api.inspect().stats.errors===0&&S.r==='base','방·바닥·좌표가 없어도 조용히 원래 카메라',S.api.inspect());}
// 화면에서 왼쪽이 바닥, 오른쪽이 어둠: u=x-y 가 큰 쪽이 오른쪽
{const F=(x,y)=>x>=0&&y>=0&&x<100&&y<100&&x-y<1,S=world({layout:lay(100,100,F)});S.go();const a=S.at();ok(a.x>.60&&a.x<=.685,'오른쪽이 벽이면 영웅이 오른쪽으로 비켜 서고 방 안쪽이 넓게 보인다',a);ok(Math.abs(a.y-.52)<.03,'위아래는 그대로',a);
 const b=voidAt(S,F,50,50),c=voidAt(S,F,S.cam.x,S.cam.y);ok(c<b-.1,'빈 어둠이 화면의 10% 넘게 줄어든다',{b,c});}
{const F=(x,y)=>x+y<101&&x>=0&&y>=0,S=world({layout:lay(100,100,F)});S.go();const a=S.at();ok(a.y>.60&&a.y<=.675&&Math.abs(a.x-.5)<.02,'아래쪽이 벽이면 영웅이 아래로 비켜 선다(아래 단추 줄 84%는 넘지 않음)',a);}
{const F=(x,y)=>x+y>=99&&x<100&&y<100,S=world({layout:lay(100,100,F)});S.go();const a=S.at();ok(a.y<.46&&a.y>=.365,'위쪽이 벽이면 위로 비켜 선다',a);}
{const F=(x,y)=>x+y>=99&&x<100&&y<100,S=world({layout:lay(100,100,F)});S.go();ok(S.at().y>=.43,'키 큰 적의 머리가 잘리지 않게 위로는 조금만 비켜 선다(43% 위로는 안 올라감)',S.at());
 // 보스전: 보스는 영웅보다 훨씬 크고 카메라가 이미 보스 쪽으로 기운다 → 위로는 안 올라가고 옆으로는 절반만
 const T=world({layout:lay(100,100,F)});T.__STORYWORLD_BOSS_SCENES_R2951__={kit:{S:{mode:'fight'}}};T.go();ok(T.at().y>.51&&T.at().y<.53,'보스전에서는 위로 올라가지 않는다(보스 머리와 이름이 위 띠에 안 닿음)',T.at());
 const A=world({layout:lay(100,100,(x,y)=>x-y<1)}),B=world({layout:lay(100,100,(x,y)=>x-y<1)});B.__STORYWORLD_FIRST_BOSS_R2460__={owns:()=>true,inspect:()=>({mode:'fight'})};A.go();B.go();const q=(B.at().x-.5)/(A.at().x-.5);ok(q>.4&&q<.6,'보스전에서는 옆으로 절반만 비켜 선다',q);
 let j=0,p=B.at().x;B.__STORYWORLD_FIRST_BOSS_R2460__=undefined;for(let i=0;i<240;i++){B.go(1);j=Math.max(j,Math.abs(B.at().x-p));p=B.at().x;}ok(j<.01&&Math.abs(p-A.at().x)<.005,'보스전이 끝나면 부드럽게 보통 자리로',{j,p});}
// ── 3. 감싸기 ──
const half=lay(100,100,(x,y)=>x-y<1);
{const S=world({layout:half});S.go(5);ok(S.player.x===50&&S.player.y===50&&S.r==='base','영웅 자리와 돌려주는 값은 그대로');S.__boom=true;let t=false;try{S.go(1);}catch(_){t=true;}ok(t&&S.player.x===50&&S.player.y===50,'안쪽 카메라가 던져도 영웅 자리를 되돌리고 던진 것은 감추지 않는다');}
{const S=world({layout:half}),z=S.zoom;S.go();ok(S.zoom===z,'시야 거리는 건드리지 않는다');const c={...S.cam};S.room.enemies=[{x:51,y:50,hp:9}];let m=0;for(let i=0;i<120;i++){S.room.enemies[0].x+=i%2?.4:-.4;S.go(1);m=Math.max(m,Math.hypot(S.cam.x-c.x,S.cam.y-c.y));}ok(m<1e-6,'서 있는 동안 적이 움직여도 카메라는 가만히 있다',m);}
for(const [m,f] of [['사몽 층',S=>{S.layer='DREAM';}],['무한생존',S=>{S.room.survivalR600={};}],['무한의 탑',S=>{S.room.towerR1431={};}],['함께하기',S=>{S.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host'};}],['멈춤 창',S=>{S.modal=true;}]]){const S=world({layout:half});f(S);S.go(120);ok(near(S.at().x,.5,1e-3),m+'에서는 쉰다',S.at());}
{const S=world({layout:half,store:{'storyworld.r4090.frame':'off'}});S.go();ok(near(S.at().x,.5,1e-3),'꺼 두면 원래 카메라');S.api.set(true);S.go();ok(S.at().x>.6,'다시 켜면 돌아온다');S.api.set(false);S.go();ok(near(S.at().x,.5,1e-3)&&S.localStorage.getItem('storyworld.r4090.frame')==='off','끄면 곧바로 원래대로, 저장됨');}
{const S=world({layout:half});S.go();const a=S.at().x;S.__STORYWORLD_BOSS_SCENES_R2951__={kit:{S:{mode:'intro'}}};let p=S.at().x,j=0;for(let i=0;i<180;i++){S.go(1);const q=S.at().x;j=Math.max(j,Math.abs(q-p));p=q;}ok(a>.6&&Math.abs(p-.5)<.01,'보스 등장 장면에서는 그 장면의 카메라에 자리를 내준다',{a,p});ok(j<.02,'내줄 때 화면이 튀지 않는다(한 장에 2% 미만)',j);S.__STORYWORLD_BOSS_SCENES_R2951__.kit.S.mode='fight';S.go();ok(S.at().x>.56,'싸움이 시작되면 다시 담는다');S.__STORYWORLD_BOSS_SCENES_R2951__.kit.S.mode='dead';S.go();ok(Math.abs(S.at().x-.5)<.01,'처치 장면에서도 내준다');}
{const S=world({layout:half});S.__STORYWORLD_FIRST_BOSS_R2460__={owns:()=>true,inspect:()=>({mode:'intro'})};S.go();ok(Math.abs(S.at().x-.5)<.01,'첫 보스 등장 장면에서도 내준다',S.at());}
{// 바깥에서 확대해 그리면(대결 1.35배) 화면에서 비켜 서는 폭이 같이 커지지 않는다
 const S=world({layout:half});S.go();const a=S.at().x;const T=world({layout:half});vm.runInContext(`{const b=cameraTick;let raw=null;cameraTick=function(...a){if(raw!==null)zoom=raw;const r=b.apply(this,a);raw=zoom;zoom=raw*1.35;return r;};}`,T);for(const f of T.loads)f();T.go();ok(Math.abs(T.at().x-a)<.03,'바깥 확대에도 화면 속 자리는 비슷하다',{a,b:T.at().x});}
{// 걸으면 카메라가 뒤로 가지 않고, 이음매에서 튀지 않는다
 const S=world({layout:lay(100,100,(x,y)=>x-y<1&&x+y>40)});let back=0,jump=0;for(const [dx,dy] of [[.08,-.08],[-.08,.08],[.08,.08],[-.08,-.08]]){S.player.x=45;S.player.y=55;S.go(240);let c={...S.cam};for(let i=0;i<60;i++){S.player.x+=dx;S.player.y+=dy;S.go(1);const k=((S.cam.x-c.x)*dx+(S.cam.y-c.y)*dy)/(dx*dx+dy*dy);if(i>20){back=Math.min(back,k);}jump=Math.max(jump,Math.hypot(S.cam.x-c.x,S.cam.y-c.y)/Math.hypot(dx,dy));c={...S.cam};}}ok(back>-.02&&jump<2,'걷는 쪽과 거꾸로 밀리지 않고 두 배 넘게 빨라지지도 않는다',{back,jump});}
{const S=world({layout:half});S.go();S.W=844;S.H=390;S.zoom=.8;S.go();ok(S.at().x>.58&&S.at().x<=.70,'휴대폰 가로 크기에서도 같은 비율',S.at());S.room.exploration=lay(100,100,()=>true);S.go();ok(Math.abs(S.at().x-.5)<.005,'바닥이 새로 갈리면 다시 센다',S.at());}
{const S=world({layout:half});S.go(600);ok(S.api.inspect().stats.errors===0&&S.api.inspect().stats.nodes<60,'한 자리에 서 있으면 다시 세지 않는다',S.api.inspect());const r=vm.runInContext('(()=>{let k=0;const m=Math.random;Math.random=()=>{k++;return m();};player.x=30;player.y=70;cameraTick(1/60);Math.random=m;return k;})()',S);ok(r===0,'게임 난수를 쓰지 않는다');}
// ── 4. 진짜 게임의 본편 지역 ──
(async()=>{const {createHarness}=require('../harness.cjs'),h=createHarness({timeoutMs:600000});const b=await h.boot();ok(b.booted!==false,'진짜 게임이 켜진다',b.errors);
 const rows=JSON.parse(h.run(`(()=>{const A=__STORYWORLD_FRAME_ROOM_R4090__,out=[];for(const id of Object.keys(regionById)){let L=null;try{L=__STORYWORLD_EXPLORATION__.layout(id);}catch(_){}if(!L?.floorCells?.length)continue;const w=1280,h=676,z=34*1.0916,F=new Set(L.floorCells.map(c=>c[0]+':'+c[1])),U=w/z,V=h/(z*.5);
  const vo=(x,y)=>{let v=0;for(let j=0;j<12;j++)for(let i=0;i<20;i++){const a=((i+.5)/20-.5)*U,b=(.08+.76*(j+.5)/12-.52)*V;if(!F.has(Math.floor(x+(a+b)/2)+':'+Math.floor(y+(b-a)/2)))v++;}return v/240;};
  let a=0,c=0,n=0,worse=0,slow=9,fast=0,mx=0,my=0;const P=[];for(let i=0;i<L.floorCells.length;i+=61){const x=L.floorCells[i][0]+.5,y=L.floorCells[i][1]+.5,s=A.pure.offset(L,x,y,U,V),v0=vo(x,y),v1=vo(x+s.x,y+s.y);a+=v0;c+=v1;n++;P.push([v0,v1]);if(v1>v0+.03)worse++;mx=Math.max(mx,Math.abs(s.x-s.y)/U);my=Math.max(my,Math.abs(s.x+s.y)/V);for(const[ex,ey]of[[.2,0],[0,.2],[.14,.14],[.14,-.14]]){const t=A.pure.offset(L,x+ex,y+ey,U,V),k=1+((t.x-s.x)*ex+(t.y-s.y)*ey)/(ex*ex+ey*ey);slow=Math.min(slow,k);fast=Math.max(fast,k);}}
  P.sort((p,q)=>q[0]-p[0]);const T=P.slice(0,Math.ceil(P.length*.2));out.push({id,n,a:a/n,c:c/n,ta:T.reduce((s,p)=>s+p[0],0)/T.length,tc:T.reduce((s,p)=>s+p[1],0)/T.length,worse:worse/n,slow,fast,mx,my});}return JSON.stringify(out);})()`));
 const first=rows.filter(r=>/^(dist0[0-6]|ep1a08|ep1a09b?|ep1a10|ep1a11)$/.test(r.id)),avg=(k,R)=>R.reduce((s,r)=>s+r[k],0)/R.length;
 console.log(`     1부 열두 지역 빈 어둠 ${(avg('a',first)*100).toFixed(1)}% → ${(avg('c',first)*100).toFixed(1)}%, 가장 어두운 다섯에 하나 ${(avg('ta',first)*100).toFixed(1)}% → ${(avg('tc',first)*100).toFixed(1)}%; 지역 ${rows.length}곳 ${(avg('a',rows)*100).toFixed(1)}% → ${(avg('c',rows)*100).toFixed(1)}%`);
 ok(first.length===12,'1부 열두 지역을 모두 쟀다',first.map(r=>r.id));ok(rows.length>50,'본편 지역을 모두 쟀다',rows.length);
 ok(avg('c',first)<avg('a',first)*.80,'1부의 빈 어둠이 평균 다섯에 하나 넘게 줄어든다');ok(avg('tc',first)<avg('ta',first)-.10,'가장 어두운 자리들은 화면의 10% 넘게 줄어든다');
 ok(rows.every(r=>r.c<=r.a+1e-9),'어느 지역도 평균이 나빠지지 않는다',rows.filter(r=>r.c>r.a));ok(rows.every(r=>r.worse<.03),'눈에 띄게(3% 넘게) 나빠지는 자리는 지역마다 3% 미만',rows.filter(r=>r.worse>=.03));
 ok(rows.every(r=>r.slow>=0&&r.fast<2),'어느 자리에서도 카메라가 거꾸로 가거나 두 배로 빨라지지 않는다',rows.filter(r=>!(r.slow>=0&&r.fast<2)).map(r=>[r.id,r.slow,r.fast]));ok(rows.every(r=>r.mx<=.1801&&r.my<=.1501),'영웅은 늘 화면 가운데 자리(가로 32~68%, 세로 37~67%) 안에 있다',rows.map(r=>[r.id,r.mx,r.my]).filter(r=>r[1]>.18||r[2]>.15));
 console.log(`R4090 ${n-bad}/${n}`);process.exit(bad?1:0);})().catch(e=>{console.log('FAIL 예외',e.stack);process.exit(1);});
