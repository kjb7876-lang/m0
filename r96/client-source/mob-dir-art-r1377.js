// R1377 2D 몹·보스 상·하·옆 공격·이동 그림 — 사용자 2026-11-27 "2d몹들 상하옆(좌우반전)공격이동모션 크기및 동작일관성있게 어색함없게 닷츠랑상호작용해서 전수조사해서 적용 … 특히일관성부분".
//  전수조사(qa/r1377/census.mjs, 95지역): 2D 몸 272종 가운데 위·아래 공격 전용 그림은 없고(옆 그림을 그대로 씀), 위·아래 걷기는 R974·R1018 표 49종만.
//  Dots SW-2D-R1377 시트(512칸, 발 488, 같은 몹은 한 축척)를 표(mob-dir-art-r1377-data.js)로 받아
//  · 공격: 영웅이 화면에서 위·아래에 있으면(세로가 가로의 1.25배 넘음) atk_up/atk_down, 아니면 atk_side(영웅 쪽을 봄). 방향은 한 번 휘두르는 동안 고정.
//    칸은 공격 진행도로 고른다: 준비(windup) → 치기(가운데 칸, active) → 회수(recovery). 판정·피해·시간은 그대로(그림만).
//  · 걷기: 화면 진행 방향(R974 와 같은 1.25/.8 문턱)으로 walk_up/down/side, 칸은 걸은 거리로 넘긴다(미끄러짐 없음). 옆은 가는 쪽으로 뒤집는다.
//  · 대기·피격: 표에 idle_side/hit_side 가 있을 때만.
//  · 크기·발: 그 몹이 마지막으로 서 있던 엔진 대기 그림(표의 idle, 경로·칸이 같을 때)의 몸통 키·발 줄·가운데를 화면 한 칸 길이로 나눠 기억해 두고,
//    시트를 같은 몸통 키·같은 발 줄·같은 가운데에 놓는다(다른 덧씌우기가 키운 크기·화면 배율을 그대로 따른다). 대기를 아직 못 봤으면 바꾸지 않는다(크기 짐작 금지).
//  · R974 가 맨 바깥 drawEnemy 감싸기에서 moveArt 다음에 post() 를 부른다(감싸기를 새로 만들지 않음 — R1344 핑퐁 방지).
//  끄기: localStorage['storyworld.r1377.dirArt']='{"on":false}'. 점검: window.__STORYWORLD_MOB_DIR_ART_R1377__.inspect()
(()=>{'use strict';
if(window.__STORYWORLD_MOB_DIR_ART_R1377__)return;
const REV='R1377-dir-art-1',KEY='storyworld.r1377.dirArt';
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={posts:0,swapped:0,atk:0,walk:0,idle:0,hit:0,noRef:0,waiting:0,errors:0};let last=null,lastError=null;
const DATA=()=>window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies||{};
const T=()=>typeof time==='number'&&Number.isFinite(time)?time:performance.now()/1000;
const FX=/r251\/atlas|pixelfx|\/fx|effect|vfx|ring|circle|sigil|shadow|aura|hexagram|blood|flame|r572|r571|r92\/boss|death|dissol|burn/i;
const srcOf=c=>String(c?.sourcePath||c?.image?.currentSrc||c?.image?.src||'');
const Hq=c=>Math.abs(c.points[3][1]-c.points[0][1]);
/* R1394 사몽 전용 그림: 사몽 몹(id 'sm103:')은 이야기 몹 틀(nativeId)을 이름만 바꿔 쓰므로, 표의 '@samong:<이름>' 이 있으면 nativeId·호스트 표보다 먼저 쓴다.
   이름 앞 '보스 · '·'중간보스 · ' 같은 등급 말과 뒤 ' · 짙은 형상' 은 떼고 찾는다. 사몽이 아닌 같은 nativeId(교단 c105-mid 등)는 그대로 */
const SM_PRE=/^(?:(?:보스격|보스|중간보스|준보스|출현 둥지)\s*·\s*)+/,SM_SUF=/\s*·\s*짙은 형상$/;
/* R1442: 빈 조각 자리를 채우는 복제 몹(R1206 'r1206:fill:', 사몽 몹을 그대로 본뜸)도 사몽 몹 — 옛 R410·R1187 그림으로 떨어지던 것 */
function smName(e){if(!String(e?.id||'').startsWith('sm103:')&&!(e?.r1206Fill&&e.samongR103)&&!(typeof room!=='undefined'&&room?.survivalR600?.roster?.samongKey))return '';/* R1438: 무한생존 사몽 16장(R1006, 명단 samongKey)도 같은 이름이라 같은 새 그림 */return String(e.name||'').replace(SM_PRE,'').replace(SM_SUF,'').trim();}
/* R1408 같은 지역 이름 맞춤: 같은 지역에서 엔진 id 와 몹 이름이 엇갈린다(보랏빛 알집지기 4 = dist01-sp1, 표는 dist01-sp2 / 재 나방 우두머리 = dist01-s1 / 뿌리 추적자 = a11-c1).
   id 표의 game 이 이름과 안 맞으면 버리기만 하던 것 → 그 지역('<id>@<지역>') full 표 가운데 game 줄기가 이름에 든 것(긴 이름 먼저). 다른 지역·game 없는 표로는 번지지 않는다 */
let NIDX=null,NN=-1;
function nameIdx(D){const ks=Object.keys(D);if(NIDX&&NN===ks.length)return NIDX;NIDX=new Map();NN=ks.length;
 for(const k of ks){const v=D[k],at=k.indexOf('@');if(at<=0||!v||!v.full||v.own)continue;/* R1395m own: 제 엔진 id 에만(이름 맞춤으로 번지지 않음) */const g=String(v.game||'').trim().replace(/\s+\d+$/,'')/* R1418: 표 이름 끝 번호('기계화 망각거미 1')는 떼고 맞춘다 — 무한생존은 같은 몹을 다른 엔진 id 로 낸다 */;if(g.length<2)continue;const z=k.slice(at+1);let L=NIDX.get(z);if(!L)NIDX.set(z,L=[]);L.push([g,v]);}
 for(const L of NIDX.values())L.sort((a,b)=>b[0].length-a[0].length);return NIDX;}
function byName(D,z,nm){const L=z&&nm?nameIdx(D).get(z):null;if(!L)return null;for(const [g,v] of L)if(nm.includes(g))return v;return null;}
function entry(e){if(!prefs.on||!e||!(e.hp>0)||e.persona||e.disabled)return null;const D=DATA(),n=smName(e);if(n&&D['@samong:'+n])return D['@samong:'+n];const id=String(e.nativeId||''),z=typeof room!=='undefined'&&room?.id?String(room.id):'',nm=String(e.name||'');
 /* R1392 교단: 같은 엔진 id 를 다른 몹(기계화 복종 봉인구·자비 교정관·태엽 수집자·설원 아래의 기계 다리 등)이 같이 쓴다 → 표 game(게임 이름 줄기)이 이름에 있을 때만 */
 const fit=R=>R&&!(R.game&&!nm.includes(R.game))?R:null;
 const Z=z?D[id+'@'+z]:null;if(Z)return fit(Z)||byName(D,z,nm);/* 지역 표가 다른 몹 것이면 지역 없는 옛 id 표로 내려가지 않는다(R1392 ③) */return byName(D,z,nm)||fit(D[id])||null;}
function img(p){try{const r=typeof readyImage==='function'?readyImage(p):null;if(r&&r.ready!==false&&r.image)return r.image;}catch(_){}
 try{if(typeof addImage==='function')addImage(p,'R1377 방향 그림');}catch(_){}return null;}
function bodyCmd(cmds,st0){let best=null,bh=0;for(let i=st0;i<cmds.length;i++){const c=cmds[i];if(c?.kind!=='image'||c.owner?.kind!=='enemy'||c.r620Ghost||c.r760Ghost||!Array.isArray(c.points)||c.points.length<4)continue;
  if(FX.test(srcOf(c))&&!/assets\/r974\/|assets\/r1377\/|\/mobs\/hexagram-experiment|assets\/r\d+\/move\/|\/r380\/mobs\/legacy-m\d+-|\/r380\/mobs\/syringe-/.test(srcOf(c)))continue;/* R1390: 백은 없는 그림자 몸 그림 이름에 'shadow' *//* R1395 12-01: 'syringe'(주사기 환영체 몸 그림) 안의 'ring' 이 FX 로 잡혀 새 시트가 안 탔음 */const h=Hq(c);if(h>bh){bh=h;best=c;}}return best;}
function idleOf(D,c){const p=srcOf(c).split('?')[0],r=c.sourceRect;for(const I of D.idle){if(!p.endsWith(I.path))continue;if(!Array.isArray(r)||r.length<4)return I;
  if(I.rect.every((v,i)=>Math.abs(v-r[i])<=1.5))return I;}return null;}
const ST=new WeakMap();const stOf=e=>{let s=ST.get(e);if(!s)ST.set(e,s={wx:NaN,wy:NaN,lastT:-1,hx:0,hy:0,move:0,dir:'side',sideSg:1,stride:0,ref:null,akey:null,adir:null,asg:1,aT0:0,rwMax:0});return s;};
// 화면 한 칸 길이(배율이 바뀌어도 기억한 크기가 따라가게)
function unitAt(x,y){try{const a=project(x,y),b=project(x+1,y);const u=Math.hypot(b.x-a.x,b.y-a.y);return u>1e-6&&Number.isFinite(u)?u:null;}catch(_){return null;}}
function track(e,s){const t=T(),dt=s.lastT<0?0:Math.max(0,Math.min(.1,t-s.lastT));if(s.lastT>=0&&dt<=0)return;s.lastT=t;
 if(Number.isFinite(s.wx)&&dt>0){const d=Math.hypot(e.x-s.wx,e.y-s.wy),sp=d/dt,jump=d>.9;
  if(!jump){if(sp>.18)s.stride+=d;let sx,sy;try{const a=project(s.wx,s.wy),b=project(e.x,e.y);sx=(b.x-a.x)/dt;sy=(b.y-a.y)/dt;}catch(_){sx=sy=NaN;}
   if(Number.isFinite(sx)&&Number.isFinite(sy)&&sp>.18){const k=Math.min(1,dt*6);s.hx+=(sx-s.hx)*k;s.hy+=(sy-s.hy)*k;const ax=Math.abs(s.hx),ay=Math.abs(s.hy),v=s.dir==='up'||s.dir==='down';
    if(v?ay<ax*.8:!(ay>ax*1.25)){s.dir='side';if(ax>1e-6)s.sideSg=s.hx>0?1:-1;}else s.dir=s.hy<0?'up':'down';}}
  s.move+=(((!jump&&sp>.18)?1:0)-s.move)*Math.min(1,dt*8);}
 s.wx=e.x;s.wy=e.y;}
// 지금 공격 중인가 + 진행 단계. 반환 {key, ph:'windup'|'active'|'recovery', p:0..1}
function attackOf(e,s,t){const A=e.attack;
 if(A&&typeof A==='object'){const sh=A.shape154||e.combatProfile?.attackShape||{},W=Number(A.castWindup150??sh.windup)||0,Ac=Number(sh.active)||0,Rc=Number(sh.recovery)||0,el=Number(A.elapsed)||0;
  if(W+Ac+Rc<=0)return {key:A,ph:'windup',p:Math.min(1,el/.6)};
  if(el<W)return {key:A,ph:'windup',p:W>0?el/W:1};if(el<W+Ac)return {key:A,ph:'active',p:0};return {key:A,ph:'recovery',p:Rc>0?Math.min(1,(el-W-Ac)/Rc):1};}
 if(e.storyAttackState5&&t<e.storyAttackUntil5){const key='s'+e.storyAttackStart5+'|'+e.storyAttackUntil5,st=e.storyAttackStart5,tail=e.storyAttackUntil5-.12;
  if(s.akey!==key)s.aT0=t;
  if(t<st)return {key,ph:'windup',p:st>s.aT0?(t-s.aT0)/(st-s.aT0):1};if(t<tail)return {key,ph:'active',p:0};return {key,ph:'recovery',p:Math.min(1,(t-tail)/.12)};}
 if(s.artAtk){const el=T()-s.artT0;return {key:'art'+s.artT0,ph:el<.32?'windup':el<.46?'active':'recovery',p:el<.32?el/.32:el<.46?0:Math.min(1,(el-.46)/.3)};}
 if(e.rangedWindup>0){const key='rw';if(s.akey!==key||e.rangedWindup>s.rwMax)s.rwMax=e.rangedWindup;return {key,ph:'windup',p:s.rwMax>0?1-e.rangedWindup/s.rwMax:0};}
 return null;}
function atkCell(n,a){const k=Math.floor(n/2);if(a.ph==='active')return k;if(a.ph==='windup')return Math.max(0,Math.min(k-1,Math.floor(a.p*k)));
 return Math.max(k+1,Math.min(n-1,k+1+Math.floor(a.p*(n-k-1))));}
function heroDir(e){try{const pl=typeof player==='object'&&player?player:null;if(!pl)return null;const a=project(e.x,e.y),b=project(pl.x,pl.y),dx=b.x-a.x,dy=b.y-a.y;
  if(Math.abs(dy)>Math.abs(dx)*1.25)return {dir:dy<0?'up':'down',sg:1};
  let sg=dx<0?-1:1;try{const F=window.__STORYWORLD_ENEMY_FACE_R444__;if(F&&typeof F.left==='function'){const l=F.left(e);if(typeof l==='boolean')sg=l?-1:1;}}catch(_){}
  return {dir:'side',sg};}catch(_){return null;}}
/* R1394 anyRef(사몽 전용 그림): 엔진 대기 그림 표가 없으니 지금 몸으로 그려지는 그림의 실제 알파 몸통 키·발 줄을 기준으로(몹이 지금 보이는 크기 그대로) — 서 있을 때만 배움 */
/* R1408: 쫓고 때리기만 하는 몹(실제 플레이 대부분)은 서 있는 순간이 없어 기준이 끝내 없었다 → 옛 엔진 그림 그대로. 기준이 아직 없으면 걷기·공격 그림으로 임시 기준(prov)을 잡고,
   처음 서 있을 때 그 대기 크기로 한 번에 바꾼다(그 뒤로는 서 있을 때만 천천히 따라감) */
function anyRef(e,s,c,atk){const mv=s.move>.2||!!atk;if(mv&&s.ref)return null;const v=abox(c);if(!v||!(v.h>0))return null;const r=Array.isArray(c.sourceRect)&&c.sourceRect.length>=4?c.sourceRect:[0,0,100,100];
 return {path:'',rect:[r[0],r[1],r[2],r[3]],body:v.h*r[3],bbox:[0,0,r[2],v.b*r[3]],prov:mv};}
/* R1394 anyRef 몹은 엔진(빌린 원본 몹) 그림의 좌우 극성을 모르니, 서 있을 때·맞을 때 좌우도 R444 얼굴 방향을 바로 묻는다(Dots 시트는 오른쪽을 봄) */
function faceSg(e,D,dflt){if(!D.anyRef&&!D.full)return dflt;try{const F=window.__STORYWORLD_ENEMY_FACE_R444__;if(F&&typeof F.left==='function'){const l=F.left(e);if(typeof l==='boolean')return l?-1:1;}}catch(_){}return dflt;}
/* R1408b(사용자 11-30 "고쳐서 새그림으로 나오게"): 엔진 대기 표 몹(full 아님)도 대기를 아직 못 봤으면 지금 몸 그림 알파로 임시 기준(prov) — 시트가 있는 표만.
   엔진 대기 그림을 처음 보면 표 크기로 한 번에 바뀐다. 임시 기준 그림은 '대기 그림 유지'(holdIdle)에 쓰지 않는다 */
const hasSheets=D=>!!D&&!!D.sheets&&Object.keys(D.sheets).length>0;
function remember(e,s,D,c,atk){let I=D.anyRef?anyRef(e,s,c,atk):atk?null:idleOf(D,c);if(!I&&!D.anyRef&&!s.ref&&hasSheets(D)){I=anyRef(e,s,c,atk);if(I)I.prov=true;}if(!I)return;const G=project(e.x,e.y),u=unitAt(e.x,e.y);if(!u||!G)return;
 const P=c.points,px=I.pad?.[0]||0,py=I.pad?.[1]||0,W=(P[1][0]-P[0][0])/(1+2*px),H=Hq(c)/(1+2*py),top=Math.min(P[0][1],P[3][1])+py*H,[,,rw,rh]=I.rect,B=I.bbox;
 const vis=H*I.body/rh,foot=top+H*B[3]/rh,cx=P[0][0]+W*(px+(B[0]+B[2])/2/rw);if(![vis,foot,cx].every(Number.isFinite)||vis<=0)return;
 /* 엔진 대기 그림이 출렁이거나(대기 애니) 대기 변형 그림이 번갈아 나와도 기준 키·발 줄이 흔들리지 않게 천천히 따라간다(R1377b QA 발 줄 폭) */
 const n={visU:vis/u,footU:(foot-G.y)/u,cxU:(cx-G.x)/u*(W<0?-1:1)},o=s.ref&&!(s.ref.prov&&!I.prov)?s.ref:null,q=o?.08:1;
 /* 공중에 뜨는 대기 그림(I.noFoot, 예: h103 p4-float)은 발 줄을 가르치지 않는다 — 뜬 높이만큼 Dots 시트 발이 오르내리던 것(R1377c 격자 12~40px). 땅 대기 그림을 처음 보면 바로 그 발 줄로 맞춘다 */
 const fq=I.noFoot?0:(o&&o.footGround?q:1),fU=o?o.footU+(n.footU-o.footU)*fq:n.footU;
 s.ref={visU:o?o.visU+(n.visU-o.visU)*q:n.visU,footU:fU,footGround:!!(o&&o.footGround)||!I.noFoot,cxU:o?o.cxU+(n.cxU-o.cxU)*q:n.cxU,flip:W<0?-1:1,prov:!!I.prov&&(!o||!!o.prov)};
 if(I.prov&&!D.anyRef)return;s.art={image:c.image,path:c.sourcePath,rect:Array.isArray(c.sourceRect)?c.sourceRect.slice():null,size:Array.isArray(c.imageSize)?c.imageSize.slice():null,rel:P.map(([x,y])=>[(x-G.x)/u,(y-G.y)/u]),flip:W<0?-1:1,h:Hq(c)/u};}
// 막은 그림(표 block: 다른 인물·다른 결로 그려진 걷기·공격·피격 그림) 대신 마지막 대기 그림을 같은 자리에 — 걸을 때 출렁임, 칠 때 영웅 쪽으로 살짝 숙임, 맞을 때 뒤로.
//  Dots 가 같은 인물로 그린 시트가 표에 들어오면 그 시트가 먼저다(이건 그 전까지의 일관성 지킴이).
function blocked(D,c){const B=D.block;if(!Array.isArray(B)||!B.length)return false;const p=srcOf(c);return B.some(b=>p.includes(b));}
function holdIdle(e,s,c,cmds,st0,mode,a){const A=s.art;if(!A||!A.image)return false;const G=project(e.x,e.y),u=unitAt(e.x,e.y);if(!u||!G)return false;
 let sg=A.flip,dx=0,dy=0,sq=1;const h=A.h*u;
 if(mode==='atk'){if(s.adir==='side')sg=s.asg;const k=a?.ph==='active'?1:a?.ph==='windup'?-.35*(a.p||0):Math.max(0,1-(a?.p||0));
  if(s.adir==='side')dx=sg*h*.05*k;else dy=(s.adir==='down'?1:-1)*h*.035*k;sq=1-.03*Math.max(0,-k);}
 else if(mode==='walk'){if(s.dir==='side')sg=s.sideSg;const st=Math.sin((s.stride/.72)*Math.PI*2);dy=-Math.abs(st)*h*.02;dx=st*h*.012;}
 else if(mode==='hit'){const q=Math.min(1,e.hitTimer/.15);dx=-A.flip*h*.04*q;}
 const m=sg*A.flip;
 for(let i=cmds.length-1;i>=st0;i--){const k=cmds[i];if(k!==c&&k?.kind==='image'&&k.r620Ghost&&k.owner?.kind==='enemy')cmds.splice(i,1);}
 c.points=A.rel.map(([x,y])=>[G.x+x*u*m+dx,G.y+(y*u)*(y<0?sq:1)+dy]);c.image=A.image;c.sourcePath=A.path;if(A.rect)c.sourceRect=A.rect.slice();if(A.size)c.imageSize=A.size.slice();c.r1377=true;c.r1377Hold=mode;
 stats.held=(stats.held||0)+1;return true;}
// 시트가 없는 방향은 엔진 그림을 그대로 두되, 그 그림 파일(같은 인물)의 실제 몸 키 중앙값·발 줄을 기억한 대기 몸통 키·발 줄에 맞춘다
//  (엔진이 상태마다 다른 배율로 그려 몸이 커졌다 작아졌다 하던 것 — 칸마다 배우지 않아 자세 차이는 그대로 남는다).
const ABOX=new Map(),PATHB=new Map();
function abox(c){const r=Array.isArray(c.sourceRect)&&c.sourceRect.length>=4?c.sourceRect:null,p=srcOf(c).split('?')[0],k=p+'|'+(r?r.join(','):'');
 if(ABOX.has(k))return ABOX.get(k);let v=null;
 /* R1408: 그림이 아직 안 실린 순간의 '모름'을 캐시하지 않는다(그 칸은 영영 기준을 못 배웠다) */if(c.image&&c.image.complete===false)return null;
 try{const im=c.image;if(im&&im.complete!==false&&r&&r[2]>0&&r[3]>0&&typeof document!=='undefined'&&document.createElement){
  const Hh=64,Ww=Math.max(4,Math.min(128,Math.round(Hh*r[2]/r[3]))),cv=document.createElement('canvas');cv.width=Ww;cv.height=Hh;const g=cv.getContext('2d',{willReadFrequently:true});
  g.drawImage(im,r[0],r[1],r[2],r[3],0,0,Ww,Hh);const d=g.getImageData(0,0,Ww,Hh).data,rows=[];let m=0;
  for(let y=0;y<Hh;y++){let n=0;for(let x=0;x<Ww;x++)if(d[(y*Ww+x)*4+3]>24)n++;rows.push(n);if(n>m)m=n;}
  if(m>0){let t=-1,b=-1;for(let y=0;y<Hh;y++)if(rows[y]>=m*.12){if(t<0)t=y;b=y;}if(t>=0)v={h:(b-t+1)/Hh,b:(b+1)/Hh};}}}catch(_){v=null;}
 ABOX.set(k,v);if(v){let L=PATHB.get(p);if(!L)PATHB.set(p,L=[]);if(L.length<24)L.push(v);}return v;}
const med=a=>{const q=a.slice().sort((x,y)=>x-y);return q[q.length>>1];};
function fitEngine(e,s,c){if(c.r1377||c.r1377Fit||!s.ref)return false;const v=abox(c);if(!v)return false;const L=PATHB.get(srcOf(c).split('?')[0]);if(!L||!L.length)return false;
 const G=project(e.x,e.y),u=unitAt(e.x,e.y);if(!u||!G)return false;const h=Hq(c),mh=med(L.map(q=>q.h)),mb=med(L.map(q=>q.b));if(!(h>0&&mh>0))return false;
 const g=s.ref.visU*u/(mh*h),P=c.points,top=Math.min(P[0][1],P[1][1]),fy=top+h*mb,cx=(P[0][0]+P[1][0])/2,dy=G.y+s.ref.footU*u-fy;
 if(!Number.isFinite(g)||g<.4||g>2.5||!Number.isFinite(dy))return false;
 c.points=P.map(([x,y,...r])=>[cx+(x-cx)*g,fy+(y-fy)*g+dy,...r]);c.r1377Fit=true;stats.fit=(stats.fit||0)+1;return true;}
/* R1392j(R1376 '최종보스 교주는 끝까지 한 인물, 체력 따라 색만 짙어짐'): 표 darkBy=[형태 경계…] 면 같은 새 시트를 체력 형태마다 한 단계씩 어둡게 —
   오프스크린 캔버스에 brightness·contrast 로 한 번 구워 둔다(게임 ctx.filter 는 쓰지 않음, Three 기록기 Legacy 함정) */
const DARK=new Map(),DARK_K=[1,.86,.74,.62];
function darkImg(im,path,k){const key=path+'|'+k;let v=DARK.get(key);if(v!==undefined)return v;v=null;try{const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(w>0&&h>0&&typeof document!=='undefined'){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.filter='brightness('+k+') contrast(1.1) saturate(1.15)';x.drawImage(im,0,0);v=cv;}}catch(_){v=null;}DARK.set(key,v);return v;}
function formOf(e,t){const r=e&&e.maxHp>0&&Number.isFinite(e.hp)?e.hp/e.maxHp:1;return r>t[0]?0:r>t[1]?1:r>t[2]?2:3;}
function place(e,s,D,c,S,f,sg,cmds,st0){let im=img(S.path);if(!im){stats.waiting++;return false;}
 if(Array.isArray(D.darkBy)){const k=DARK_K[formOf(e,D.darkBy)];if(k<1)im=darkImg(im,S.path,k)||im;}
 /* R1392m: 표 phaseDark='<폴더>/' 면 보스 단계(e.phase) 1 이상(루시퍼 가면 공개·거짓 빛 붕괴)에 같은 이름의 '흰 날개가 검게 물든' 시트로 —
    옛 그림 R1239 darkFor(masks-r1239.js) 와 같은 규칙을 새 시트에. 칸·발 자리 같음, 아직 안 읽혔으면 1단계 시트 그대로 */
 let ip=S.path;/* R1392n: 실제로 그린 시트 경로 — 그리기 명령·죽음 연출(keepLook→R462)이 같은 판을 쓰게(밝은 경로가 남아 죽을 때 흰 날개로 돌아가던 것) */
 if(D.phaseDark&&Number(e.phase)>=1){const dp=D.phaseDark+String(S.path).slice(String(S.path).lastIndexOf('/')+1),di=img(dp);if(di){im=di;ip=dp;stats.phaseDark=(stats.phaseDark||0)+1;}}
 const G=project(e.x,e.y),u=unitAt(e.x,e.y),R=s.ref;if(!u||!G)return false;
 const vis=R.visU*u,kk=vis/(S.vis||D.vis),foot=G.y+R.footU*u,cx=G.x+R.cxU*u*sg,cell=D.cell,w=cell*kk,x0=cx-sg*D.cx*kk;
 /* 칸마다 실제 몸 아래 끝(표 feet)을 대기 발 줄에 — Dots 칸끼리 발이 12~15px 오르내리던 것(R1377b QA) */const fr=Array.isArray(S.feet)?Number(S.feet[f]):NaN,y0=foot-(fr>0&&fr<=cell?fr:D.foot)*kk;
 if(![kk,x0,y0,w].every(Number.isFinite)||kk<=0)return false;
 for(let i=cmds.length-1;i>=st0;i--){const k=cmds[i];if(k!==c&&k?.kind==='image'&&k.r620Ghost&&k.owner?.kind==='enemy')cmds.splice(i,1);}
 c.points=[[x0,y0],[x0+sg*w,y0],[x0+sg*w,y0+w],[x0,y0+w]];c.image=im;c.sourcePath=ip;c.imageSize=[cell*S.n,cell];c.sourceRect=[f*cell,0,cell,cell];c.r1377=true;
 /* 뒤 단계(R1229 발록 크기 고정)가 이 칸을 몸으로 알아보고 한 배율로 맞추게 몸 키·발 자리를 남긴다 */c.r1377Vis=vis;c.r1377Foot=[cx,foot];
 /* R1416: 죽음 연출(R462)이 이 칸을 그대로 쓰게 지금 그린 새 그림 칸을 남긴다(발 기준점·몸 키·좌우 포함) */try{keepLook(e,ip,[f*cell,0,cell,cell],[D.cx,fr>0&&fr<=cell?fr:D.foot],S.vis||D.vis,vis,sg<0,c,cell);}catch(_){}
 stats.swapped++;return true;}
// R1416(사용자 2026-12-02 "몹들죽을때예전몹그림안나오게"): 몹마다 마지막으로 그린 새 그림 칸. R462 재 소멸이 이걸 먼저 쓴다(옛 엔진 그림·옛 Dots 죽음 시트 대신).
const LOOKS=new Map();
function keepLook(e,path,rect,pivot,vh,vis,flip,cmd,cell){if(!e||e.id==null)return;const z=typeof zoom==='number'&&zoom>0?zoom:1;let L=LOOKS.get(e.id);
 if(!L){if(LOOKS.size>300){const it=LOOKS.keys();for(let i=0;i<60;i++)LOOKS.delete(it.next().value);}L={r1416:true,frame:{assetFrame:{}}};LOOKS.set(e.id,L);}
 const A=L.frame.assetFrame;A.sourceRect=rect;A.pivot=pivot;A.visibleHeight=vh;L.path=path;L.h=vis/z;L.flip=!!flip;L.name=e.name;L.nativeId=e.nativeId;L.id=e.id;L.t=T();L.cmd=cmd||null;L.cell=cell||0;L.z=z;}
function lookOf(id){const L=LOOKS.get(id);/* 오래된 칸(3초 넘게 새 그림으로 안 그려짐 — 3D 로 바뀜 등)은 쓰지 않는다 */if(!L||!L.path||!(T()-L.t<=3))return null;
 /* R1418(외부 검수 "발록은 죽는 순간 작아짐"): 몸 키는 놓을 때 값이 아니라 그 프레임 마지막 그리기 명령 크기 — R1229 발록 크기 고정 등 뒤 단계가 칸을 키운다(헤드리스 244px→죽음 126px) */
 let h=L.h;try{const P=L.cmd&&L.cmd.points,vh=L.frame.assetFrame.visibleHeight;if(Array.isArray(P)&&P.length>=4&&L.cell>0&&vh>0&&String(L.cmd.sourcePath||'').includes(L.path)){const hc=Math.hypot(P[3][0]-P[0][0],P[3][1]-P[0][1]),v=hc*vh/L.cell/(L.z||1);if(Number.isFinite(v)&&v>0&&v/L.h>.25&&v/L.h<4)h=v;}}catch(_){}
 const {cmd,cell,z,...R}=L;return {...R,h,frame:{assetFrame:{...L.frame.assetFrame,sourceRect:L.frame.assetFrame.sourceRect.slice(),pivot:L.frame.assetFrame.pivot.slice()}}};}
function post(e,cmds,st0){const D=entry(e);if(!D)return;stats.posts++;const s=stOf(e),t=T();track(e,s);
 /* 처음 본 몹이면 시트를 모두 미리 불러 둔다(첫 위 공격이 엔진 그림으로 새지 않게) */if(!s.pre){s.pre=1;for(const S of Object.values(D.sheets||{})){img(S.path);if(D.phaseDark)img(D.phaseDark+String(S.path).slice(String(S.path).lastIndexOf('/')+1));}}
 const c=bodyCmd(cmds,st0);if(!c)return;
 // 엔진이 e.attack 없이 공격 그림만 바꾸는 몹(표 atkArt) — 그 그림이 보이는 동안을 한 번의 공격으로 읽는다
 const src=srcOf(c),aa=Array.isArray(D.atkArt)&&D.atkArt.some(b=>src.includes(b));if(aa&&!s.artAtk)s.artT0=t;s.artAtk=aa;
 const a=attackOf(e,s,t),hurt=!a&&e.hitTimer>0&&!(!D.sheets.hit_side&&s.move>.5&&!(e.stunned>0||e.frozen>0)&&D.sheets['walk_'+s.dir]);/* R1439 피격 시트 없는 몹이 걷는 중 맞으면 대기 시트로 미끄러지지 않고 걷기 유지 */
 if(!a){s.akey=null;/* 손본(R974·R1029) 칸은 기준을 흔들어 평소엔 안 배우지만, 그런 칸만 오는 보스(악몽왕 떠 있는 p4)는 첫 기준만 거기서 잡는다 */if(!c.r974&&!c.r1029||!s.ref)remember(e,s,D,c);}
 else if(!s.ref&&(D.anyRef||hasSheets(D)))remember(e,s,D,c,true);/* R1408 처음부터 때리는 몹도 임시 기준 */
 if(!s.ref){stats.noRef++;last={id:e.nativeId,why:'no-ref',src:srcOf(c).slice(-64),rect:Array.isArray(c.sourceRect)?c.sourceRect.map(Math.round):null,marks:[!!c.r974,!!c.r1029]};return;}
 let S=null,f=0,sg=1,k='';
 if(a){if(s.akey!==a.key){s.akey=a.key;const h=heroDir(e);s.adir=h?.dir||'side';s.asg=h?.sg||1;}
  k='atk_'+s.adir;S=D.sheets[k];if(S){f=atkCell(S.n,a);sg=s.adir==='side'?s.asg:1;}}
 else if(hurt){k='hit_side';S=D.sheets[k];if(S){f=Math.max(0,Math.min(S.n-1,Math.floor((1-Math.min(1,e.hitTimer/.15))*S.n)));sg=faceSg(e,D,s.ref.flip);}
  /* 피격 시트가 없으면 엔진 피격 그림(크기·발 자리가 다른 그림) 대신 같은 대기 시트로 — 한 모습 유지 */else if(D.sheets.idle_side){k='idle_side';S=D.sheets[k];f=Math.floor(t*(S.fps||6))%S.n;sg=s.ref.flip;}}
 else if(s.move>.5&&!(e.stunned>0||e.frozen>0)){k='walk_'+s.dir;S=D.sheets[k];if(S){const per=(S.stride||.18*S.n);f=Math.floor(((s.stride/per)%1)*S.n)%S.n;sg=s.dir==='side'?s.sideSg:1;}}
 else{k='idle_side';S=D.sheets[k];if(S){f=Math.floor(t*(S.fps||6))%S.n;sg=faceSg(e,D,s.ref.flip);}}
 /* R1395 전면 재설계 몹(표 full=1): 새 시트에 대기·피격(또는 그 방향)이 없으면 옛 엔진 원화 대신 같은 배우 새 시트의 중립 칸(표 neutral, 기본 walk_side 0칸)을
    같은 몸 키·발 줄로 — Dots QA "필수 6장만이면 대기·첫 피격에 이전 원화가 선택됨". 좌우는 R444 얼굴 방향(공격 중이면 휘두르는 쪽) */
 if(!S&&D.full){const N=D.neutral||{k:'walk_side',f:0},NS=D.sheets[N.k]||D.sheets.atk_side;if(NS){S=NS;f=Math.max(0,Math.min(NS.n-1,N.f|0));sg=a&&s.adir==='side'?s.asg:faceSg(e,D,s.ref.flip);k=(k||'idle_side').split('_')[0]+'_n';}}
 /* 대기 시트가 없는 보스가 서 있는데 엔진이 대기 그림이 아닌 그림(패턴 연출 그림 — 분노의 귀 p2 연기 손 같은 다른 형체)을 몸으로 그리면 마지막 대기 그림 유지(R1377b QA) */
 const odd=!D.anyRef&&!a&&!hurt&&k==='idle_side'&&!idleOf(D,c);
 if(!S){if((odd||blocked(D,c))&&holdIdle(e,s,c,cmds,st0,k.split('_')[0],a)){last={id:e.nativeId,k,hold:true};return;}const fit=!idleOf(D,c)&&fitEngine(e,s,c);last={id:e.nativeId,why:'no-sheet',k,fit};return;}
 if(place(e,s,D,c,S,f,sg,cmds,st0)){if(D.full)juice(e,s,c,a,hurt,k,sg,t);stats[k.split('_')[0]]++;last={id:e.nativeId,k,f,flip:sg<0};}}
/* R1395 7분야 QA(#1145): full 몹은 칸 위에 몸짓을 더한다(발 줄 고정) — 대기 숨쉬기(키 ±1.2%), 피격 뒤로 젖힘(7°·키 4% 밀림, 0.15초에 걸쳐 풀림),
   공격 앞으로 들이밂(준비 때 살짝 물러났다가 때리는 순간 키 6% 영웅 쪽, 위·아래는 4%). 시트 칸만으로는 0.3·0.7 이 비슷해 보이던 것 */
function juice(e,s,c,a,hurt,k,sg,t){const V=c.r1377Vis,F=c.r1377Foot;if(!(V>0)||!F)return;const fx=F[0],fy=F[1];let ang=0,dx=0,dy=0,sy=1,sx=1;
 if(a){const q=a.ph==='active'?1:a.ph==='windup'?-.35*(a.p||0):Math.max(0,1-(a.p||0));if(s.adir==='side')dx=sg*V*.06*q;else dy=(s.adir==='down'?1:-1)*V*.04*q;}
 else if(hurt){const q=Math.min(1,e.hitTimer/.15);ang=-sg*.122*q;dx=-sg*V*.04*q;}
 else if(/^idle/.test(k)){const b=Math.sin(t*Math.PI*2/2.4);sy=1+.012*b;sx=1-.006*b;}
 if(!ang&&!dx&&!dy&&sy===1)return;const cs=Math.cos(ang),sn=Math.sin(ang);
 c.points=c.points.map(([x,y,...r])=>{const X=(x-fx)*sx,Y=(y-fy)*sy;return [fx+X*cs-Y*sn+dx,fy+X*sn+Y*cs+dy,...r];});c.r1395Juice=1;}
/* R1442: 사몽 전용 그림(R1394 '@samong:<이름>') 몹은 엔진 원본 틀이 다른 이야기 몹이다 — 시트를 읽는 첫 순간·크기 기준을 배우기 전에
   원본 그림(다른 몹)이 1~4칸 번쩍이던 것. 새 칸으로 못 바꾼 몸 그림은 처음 2게임초 동안만 빼고 그린다(시트가 끝내 안 오면 예전처럼 원본) */
const BLANK=new WeakMap();
function blankHost(e,cmds,st0){const n=smName(e);if(!n||!(e.hp>0))return;const D=DATA();if(!D['@samong:'+n]||entry(e)!==D['@samong:'+n])return;const c=bodyCmd(cmds,st0);if(!c||c.r1377)return;
 const t=T(),w0=BLANK.has(e)?BLANK.get(e):(BLANK.set(e,t),t);if(t-w0>2)return;const i=cmds.indexOf(c);if(i>=st0){cmds.splice(i,1);stats.blankHost=(stats.blankHost||0)+1;}}
function wants(e){return !!entry(e);}
/* R1438: 방에 들어서면 방 몹 + 무한생존 명단(R600 normal·mid·boss·finaleBoss — 물결·둥지·보스 차례에 처음 나오는 몹)의 시트를 미리 받는다.
   예전엔 처음 그려지는 순간(post 의 s.pre)에야 받기 시작해 받는 동안 엔진 옛 그림이 보였다(헤드리스 로컬도 보스 등장 첫 3프레임). 같은 방은 한 번, 새 방(일기토·다음 단계)은 다시 */
let warmRoom=null,warmRoster=null;stats.warmed=0;
function warm(){try{if(!prefs.on||typeof room!=='object'||!room)return;const ros=room.survivalR600?.roster||null;if(room===warmRoom&&ros===warmRoster)return;warmRoom=room;warmRoster=ros;
 const L=[...(room.enemies||[])];if(ros)for(const k of ['normal','mid','boss','finaleBoss']){const v=ros[k];if(Array.isArray(v))L.push(...v);else if(v)L.push(v);}
 const seen=new Set();for(const e of L){if(!e||typeof e!=='object')continue;const D=entry({...e,hp:Math.max(1,+e.hp||1)});if(!D)continue;
  for(const S of Object.values(D.sheets||{})){const p=S&&S.path;if(!p||seen.has(p))continue;seen.add(p);img(p);if(D.phaseDark)img(D.phaseDark+String(p).slice(String(p).lastIndexOf('/')+1));stats.warmed++;}}}catch(err){stats.errors++;lastError=String(err?.message||err).slice(0,160);}}
if(typeof setInterval==='function')setInterval(warm,400);
window.__STORYWORLD_MOB_DIR_ART_R1377__=Object.freeze({rev:REV,wants,full:e=>{try{const D=entry(e);return !!(D&&D.full);}catch(_){return false;}},lookOf:id=>{try{return lookOf(id);}catch(_){return null;}},post:(e,cm,st0)=>{try{post(e,cm,st0);blankHost(e,cm,st0);}catch(err){stats.errors++;lastError=String(err?.message||err).slice(0,160);}},
 inspect:()=>({rev:REV,installed:!!window.__STORYWORLD_MOVE_DIR_R974__,enemies:Object.keys(DATA()).length,prefs:{...prefs},stats:{...stats},last,lastError}),
 set(p={}){if(typeof p.on==='boolean')prefs.on=p.on;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};}});
})();
