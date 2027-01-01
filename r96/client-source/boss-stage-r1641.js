// R1641 스토리 보스전 연출 — 사용자 2026-12-23 "보스전 진입 컷인, 페이즈 전환 연출, 시그니처 패턴의 읽기 쉬운 예고 … 해당 보스의 서사적 성격과 맞물리게"
//  ① 진입 컷인: 싸움이 시작되면 보스 반대쪽 옆에 비스듬한 카드가 1.6초 들어왔다 나간다. 그 보스의 공격 시트가 움직이고 뒤에서 그 보스 고유 스킬 시트가 피어오른다. 이름만 적는다.
//  ② 페이즈 전환: 체력 65% 와 30%(또는 광폭화)에서 .35초 느려지고, 화면 가장자리가 보스 색으로 번지고, 보스 발밑에서 그 보스 계열의 프레임 시트가 한 번 터진다.
//  ③ 고유 스킬 예고: 쏘기 .7초 전부터 보스 머리 위에 스킬 이름과 차오르는 줄이 뜬다. 시전 시각은 각 스킬 파일이 announce(보스, 이름, 시각) 로 알린다.
//  ④ 글: 등장·65%·30%·기믹을 푼 순간의 정본 문장을 R450 상자에 한 번씩 띄운다(새로 쓴 문장 없음, 한 싸움에서 같은 문장은 한 번).
//  · 판정·피해·재사용 시간은 그대로다. 시간을 늦추는 것은 혼자 할 때만(협동은 시간이 어긋난다). 모션 줄이기와 성능 1~2단계는 멈춘 카드 1.1초이고 느려짐·흔들림이 없다.
//  · 사몽·역행·엔딩(R1643): 보스가 있는 구역에서 컷인·전환·예고를 한다. 전환은 대면 단계를 하나 풀 때마다(13층 후원자는 22초·44초). 글은 R115 가 창으로 보여 주므로 띄우지 않는다.
//  · 무한생존 본진·완전 3D 탑·표에 없는 사몽 방·EGO 재방문은 하지 않는다(이야기의 문과 탑 쿼터뷰는 R3080 부터 한다). 영화 모드는 글과 스킬 이름을 띄우지 않는다(낭독과 겹침).
//  끄기: localStorage['storyworld.r1641.stage']='{"on":false}'. 점검: window.__STORYWORLD_BOSS_STAGE_R1641__.inspect()
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_STAGE_R1641__)return;
const REV='R1641-boss-stage-1',KEY='storyworld.r1641.stage';
const RULE=Object.freeze({near:9,see:16,back:.5,cut:1.6,still:1.1,rise:.17,fall:.24,wait:1.2,slow:.35,scale:.3,edge:.95,burst:1.5,lead:.7,late:.8});
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={cutins:0,phases:0,captions:0,labels:0,draws:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=u=>{u=clamp(u,0,1);return 1-(1-u)**3;};
const T=()=>G(()=>Number.isFinite(time)?time:0,0),DATA=()=>window.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__,ID=()=>window.__STORYWORLD_BOSS_IDENTITY_R1346__,BEATS=()=>window.__STORYWORLD_BATTLE_BEATS_R450__;
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),null);return !m||m==='off';},cinema=()=>G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
const calm=()=>G(()=>settings.reducedMotion===true,false)||G(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,false),lite=()=>calm()||G(()=>JSON.parse(localStorage.getItem('storyworld.r1043.perf7')).step<=2,false);
const waiting=()=>G(()=>!!(modal||loading||typeof storyScene!=='undefined'&&storyScene),false),alive=e=>!!e&&e.hp>0&&!e.deadRecorded&&(!e.spawnState||e.spawnState==='active');
/* R3080: 이야기의 문과 탑 쿼터뷰는 같은 보스라 카드·전환·기술 이름을 함께 쓴다(정본 글은 그곳의 글과 겹치지 않게 띄우지 않는다) */const inRooms=()=>!!G(()=>window.__STORYWORLD_BOSS_ROOMS_R3080__.kind(),null);
function allowed(){const r=G(()=>room,null);return !!(prefs.on&&DATA()&&G(()=>started,false)&&r&&(r.layer==='STORY'||DATA().rowOf(r)?.dream)&&!r.egoVisitId151&&(inRooms()||!r.survivalR600&&!G(()=>window.__STORYWORLD_SURVIVAL_R600__.active(),false)&&!G(()=>window.__STORYWORLD_TOWER_R1431__.here(),false)));}
let book=new WeakMap(),lastT=-1,foe=null;/* foe = 지금 싸우는 보스 {e,row,room} */
const rec=e=>{let b=book.get(e);if(!b)book.set(e,b={cut:false,wait:0,stage:0,plays:null});return b;};
// ── 글 ── 정본 문장만. 창이 열렸거나 영화 모드·협동이면 R450 이 거절한다
let cap=null;
function say(e,row,i){const n=row.lines[i],B=BEATS();if(!n||!B?.say||inRooms())return;const s=B.sentence(room.id,n);if(s&&B.say(s,e)){cap={text:s,until:T()+4.2};stats.captions++;}}
// ── 그림 ──
const asked=new Map();
function ask(p){if(!p)return null;try{const r=typeof readyImage==='function'?readyImage(p):null;if(r?.image)return r.image;const n=G(()=>performance.now(),0);if(n-(asked.get(p)??-1e9)>1500){asked.set(p,n);if(typeof ensureImages==='function')Promise.resolve(ensureImages([p])).catch(()=>{});else if(typeof addImage==='function')addImage(p,'R1641 보스 연출');}}catch(e){fail(e);}return null;}
/* 공격 자세 시트(512칸, 오른쪽을 봄). 시트가 없는 보스는 지금 그려지는 몸 그림 한 장 */
function pose(e){const D=G(()=>window.__STORYWORLD_MOB_DIR_ART_R1377__.entryOf(e),null),S=D?.sheets?.atk_side,B=body.get(e);if(B&&!(D&&Object.values(D.sheets||{}).some(s=>s?.path===B.path)))return B;if(S&&S.n>0){const c=D.cell||512;return {path:S.path,n:S.n,cell:c,foot:D.foot||c*.95,vis:D.vis||c*.74,cx:D.cx||c/2};}
 const f=G(()=>window.__STORYWORLD_STORY_COMBAT_R54__.frameFor(e,null),null),a=f?.assetFrame,r=a?.sourceRect;if(r)return {path:f.path,rect:r,n:1,foot:a.pivot?.[1]??r[3],vis:a.visibleHeight||r[3]*.9,cx:a.pivot?.[0]??r[2]/2};return null;}
/* 사몽 보스는 이야기 몹 틀을 빌려 그 위에 제 그림을 그린다(R161·R380·R1098) → 표를 물으면 남의 그림이 나온다. 카드를 띄우기 전까지 화면에 실제로 그려진 가장 큰 몸 그림을 적어 두고 그것을 쓴다 */
const body=new WeakMap();
function noteBody(e,C,n){const ID=window.__STORYWORLD_BOSS_IDENTITY_R1346__;let c=null,bh=0;for(let i=n;i<C.length;i++){const k=C[i],P=k?.points;if(k?.kind!=='image'||k.owner&&k.owner.kind!=='enemy'||k.r620Ghost||k.r760Ghost||!k.image||!k.sourceRect||!Array.isArray(P)||P.length<4||ID?.sheetByPath?.(k.sourcePath||''))continue;/* 스킬 그림·잔상은 몸이 아니다 */const h=Math.abs(P[3][1]-P[0][1]);if(h>bh){bh=h;c=k;}}if(!c)return;
 const q=project(e.x,e.y),[a,b,,d]=c.points,r=c.sourceRect,hh=d[1]-a[1],ww=b[0]-a[0];if(!(hh>0)||!ww)return;/* 싸우는 보스는 영웅 쪽을 본다: 뒤집혀 그려졌으면 원화는 그 반대쪽을 본다 */
 body.set(e,{path:c.sourcePath||'',image:c.image,rect:[...r],n:1,foot:(q.y-a[1])/hh*r[3],vis:clamp(tall(e,q)/hh*r[3],r[3]*.3,r[3]),cx:(q.x-a[0])/ww*r[2],back:(project(player.x,player.y).x>q.x)===(ww<0)});}
/* 그림 칸에서 실제로 칠해진 몸을 잰다(N×N 알파). 머리 끝은 발 기준점 둘레의 세로 띠에서만 찾는다: 옆으로 뻗은 칼·불길이 더 높을 수 있다 */
function fit(A,N,cx){const on=(i,j)=>A[j*N+i]>70,lo=Math.max(0,Math.floor((cx-.14)*N)),hi=Math.min(N-1,Math.ceil((cx+.14)*N)),need=Math.max(2,(hi-lo)*.14);let top=-1,bot=-1,l=N,r=-1;
 for(let j=0;j<N;j++){let n=0;for(let i=lo;i<=hi;i++)if(on(i,j))n++;if(n>=need){if(top<0)top=j;bot=j;}}if(top<0||bot-top<N*.06)return null;for(let j=top;j<=bot;j++)for(let i=0;i<N;i++)if(on(i,j)){l=Math.min(l,i);r=Math.max(r,i);}return {top:top/N,bottom:(bot+1)/N,left:l/N,right:(r+1)/N};}
const peak=(A,N)=>{for(let j=0;j<N;j++){let n=0;for(let i=0;i<N;i++)if(A[j*N+i]>70)n++;if(n>=2)return j/N;}return NaN;};/* 장식·무기까지 넣은 맨 윗줄 */
function measure(P,im){if(!im||!P.rect)return P;return G(()=>{const N=64,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true}),r=P.rect;x.drawImage(im,r[0],r[1],r[2],r[3],0,0,N,N);const d=x.getImageData(0,0,N,N).data,A=[];for(let i=3;i<d.length;i+=4)A.push(d[i]);
 const b=fit(A,N,P.cx/r[2]);return b?{...P,foot:b.bottom*r[3],vis:(b.bottom-b.top)*r[3],span:(b.right-b.left)*r[2],mid:(b.left+b.right)/2*r[2],top:peak(A,N)*r[3]}:P;},P);}/* 다른 서버에서 온 그림이라 읽을 수 없으면 엔진 키를 그대로 쓴다 */
const signature=e=>{const s=G(()=>ID().spec(e),null);return s?G(()=>ID().sheetOf(s.sig?s.sig.sheet:s.burst),null):null;},family=e=>{const s=G(()=>ID().spec(e),null);return s?G(()=>ID().sheetOf(s.burst),null):null;};
// ── 화면 위 한 겹 ── 게임 캔버스 위, HUD 아래. 누르기를 막지 않는다
let card=null,edge=null;
const CSS='#r1641Cut{position:absolute;top:28%;width:clamp(200px,28%,420px);height:clamp(140px,36%,340px);z-index:3;pointer-events:none;visibility:hidden}#r1641Cut.l{left:0}#r1641Cut.r{right:0}'
 +'#r1641Cut i{position:absolute;inset:0;clip-path:polygon(0 0,100% 0,86% 100%,0 100%);background:linear-gradient(90deg,rgba(11,13,14,.94),rgba(11,13,14,.8) 55%,rgba(11,13,14,.5));overflow:hidden}#r1641Cut.r i{clip-path:polygon(14% 0,100% 0,100% 100%,0 100%);transform:none;background:linear-gradient(270deg,rgba(11,13,14,.94),rgba(11,13,14,.8) 55%,rgba(11,13,14,.5))}'
 +'#r1641Cut canvas{position:absolute;inset:0;width:100%;height:100%}#r1641Cut b{position:absolute;bottom:7%;font:800 clamp(17px,2.5vw,32px)/1.15 "Nanum Myeongjo","Noto Serif KR",serif;color:#f0e6d2;white-space:nowrap;text-shadow:0 2px 3px #000,0 0 14px #000}'
 +'#r1641Cut.f i,#r1641Cut.r.f i{clip-path:polygon(14% 0,100% 0,86% 100%,0 100%)}#r1641Cut.l.f b{left:11%}#r1641Cut.r.f b{right:18%}#r1641Cut.l b{left:7%}#r1641Cut.r b{right:7%;text-align:right}#r1641Cut small{display:block;font-size:.5em;font-weight:600;letter-spacing:.06em;color:#cbbd9f;margin-bottom:.25em}'
 +'#r1641Edge{position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0}';
function layerEl(id,tag){const s=document.getElementById('stage')||document.body;if(!document.getElementById('r1641Css')){const c=document.createElement('style');c.id='r1641Css';c.textContent=CSS;(document.head||s).appendChild(c);}const n=document.createElement(tag);n.id=id;n.style.pointerEvents='none';n.setAttribute('aria-hidden','true');s.appendChild(n);return n;}
let cut=null;
/* 휴대폰에서는 화면 가장자리의 회피·영웅 단추와 왼쪽 나침반(단추가 아니라 div)이 카드를 덮는다 → 카드가 통째로 단추 안쪽에 선다. 가로는 카드가 아니라 화면 테두리로 잰다 */
function clearCard(left){const S=card.style;S.left=S.right='';S.transform='none';card.gap=0;G(()=>{const s=(card.parentElement||document.body).getBoundingClientRect(),c=card.getBoundingClientRect();let gap=0;
 for(const el of document.querySelectorAll('button,#navCompassR100')){const b=el.getBoundingClientRect();if(!(b.width>0&&b.height>0)||b.bottom<=c.top+6||b.top>=c.bottom-6)continue;const d=left?b.right-s.left:s.right-b.left;if(d>0&&d<c.width*.6)gap=Math.max(gap,d);}
 if(gap){card.gap=Math.round(gap+12);S[left?'left':'right']=card.gap+'px';card.className+=' f';}});}
/* 머리 장식·치켜든 무기의 꼭대기(칸 안 px). 표의 키(vis)는 몸만 잰 값이라 그대로 두면 장식이 카드 위로 잘린다. 여섯 자세 가운데 가장 높은 줄, 못 재면 NaN */
function crest(P,im){if(P.rect||!(P.n>0))return NaN;return G(()=>{const N=32,n=Math.min(6,P.n),c=document.createElement('canvas');c.width=n*N;c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,n*P.cell,P.cell,0,0,n*N,N);const d=x.getImageData(0,0,n*N,N).data;if(d.length!==n*N*N*4)return NaN;
 for(let j=0;j<N;j++)for(let q=0;q<n;q++){let on=0;for(let i=0;i<N;i++)if(d[(j*n*N+q*N+i)*4+3]>70)on++;if(on>=2)return j/N*P.cell;}return NaN;},NaN);}
/* 카드 안의 자리: 선 몸은 가슴 위로 크게, 낮고 넓은 몸(전선 똬리)은 통째로. 장식이 카드 위로 넘치면 넘친 만큼 줄이고(최대 28%) 내린다 */
function place(P,w,h){const wide=P.span>P.vis*1.5;let s=Math.min(h*1.22/P.vis,wide?w*.95/P.span:Infinity);if(P.span>0)s*=clamp(w*.42/(P.span*s),1,1.5);/* 마른 사람은 상체가 카드를 채우게 */let y=wide?h*.44-(P.foot-P.vis/2)*s:h*.07-(P.foot-P.vis)*s;const o=h*.02-(y+P.top*s);if(o>0){s*=Math.max(.72,1-o/h*.8);y=h*.04-P.top*s;}return {s,cx:wide?P.mid:P.cx,y};}
/* R2460·R2951: 첫 보스 무대와 제1부 보스 장면이 맡은 싸움은 등장 카드와 전환 그림을 그쪽이 그린다 */
const staged=e=>G(()=>window.__STORYWORLD_FIRST_BOSS_R2460__.owns(e),false)===true||G(()=>window.__STORYWORLD_BOSS_SCENES_R2951__.owns(e),false)===true;
function cutIn(e,row){if(staged(e))return;const still=lite(),q=project(e.x,e.y),left=q.x>G(()=>W,960)*.5,name=String(e.name||'').replace(/\s*\([^)]*\)\s*$/,''),i=name.lastIndexOf(' · ');
 cut={e,room,id:e.nativeId,name,still,left,age:0,dur:still?RULE.still:RULE.cut,pose:pose(e),fx:signature(e),tone:row.tone,drawn:-1};stats.cutins++;
 if(!card||!card.isConnected){card=layerEl('r1641Cut','div');const band=document.createElement('i');card.cv=document.createElement('canvas');band.appendChild(card.cv);card.nm=document.createElement('b');card.appendChild(band);card.appendChild(card.nm);}
 card.className=left?'l':'r';card.nm.textContent='';if(i>0){const s=document.createElement('small');s.textContent=name.slice(0,i);card.nm.appendChild(s);}const t=document.createElement('span');t.textContent=i>0?name.slice(i+3):name;card.nm.appendChild(t);
 card.style.visibility='visible';clearCard(left);cutFrame();roar(e,0);}
/* R1841: 3D 보스의 포효. n = 0 처음 마주침, 1·2 = 체력 65%·30%. 2D 이거나 3D 를 끄면 아무 일도 없다 */
const roar=(e,n)=>G(()=>window.__STORYWORLD_BOSS3D_R1590__.rage(e,n,{rest:solo()}));
function endCut(){cut=null;if(card)card.style.visibility='hidden';}
function cutFrame(){const c=cut,a=c.age,out=c.dur-a,k=Math.min(ease(a/(c.still?.12:RULE.rise)),ease(out/(c.still?.12:RULE.fall)));card.style.opacity=c.still?k.toFixed(3):'1';const m=(c.left?-1:1)*(1-k);card.style.transform=c.still?'none':card.gap?'translateX(calc('+(m*104).toFixed(1)+'% '+(m<0?'-':'+')+' '+(Math.abs(m)*card.gap).toFixed(1)+'px))':'translateX('+(m*104).toFixed(1)+'%)';
 const f=Math.floor(a*12);if(f===c.drawn)return;c.drawn=f;const cv=card.cv,b=G(()=>card.getBoundingClientRect(),null),dpr=clamp(G(()=>devicePixelRatio,1)||1,1,2),w=Math.round((b?.width||300)*dpr),h=Math.round((b?.height||220)*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
 const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);const g=x.createRadialGradient(w*.5,h*.62,h*.05,w*.5,h*.62,h*.85);if(g?.addColorStop){g.addColorStop(0,c.tone);g.addColorStop(1,'rgba(11,13,14,0)');x.globalAlpha=.42;x.fillStyle=g;x.fillRect(0,0,w,h);}
 let P=c.pose;const pm=P&&(P.image||ask(P.path));if(pm&&P.rect&&!P.fit)P=c.pose={...measure(P,pm),fit:true};/* 표에서 온 칸도, 늦게 온 그림도 그릴 때 한 번 잰다 */const F=c.fx,fm=F&&ask(F.path);x.save();x.translate(w*.5,0);x.scale(c.left?1:-1,1);/* 그림은 오른쪽을 본다 → 화면 가운데 쪽을 보게 */
 if(fm&&!c.still){const n=Math.min(F.n-1,Math.floor(a*F.fps)),s=h*1.5*(F.scale>0?Math.min(F.scale,1.35):1);x.globalAlpha=.7;x.drawImage(fm,(n%F.cols)*F.cell,Math.floor(n/F.cols)*F.cell,F.cell,F.cell,-s*.5-w*.1,h*1.02-s*F.py/F.cell,s,s);}
  if(pm){const n=P.rect?0:c.still?Math.min(3,P.n-1):Math.min(P.n-1,a<.5?Math.floor(a*8):a<1.25?3:4+Math.floor((a-1.25)*8)),r=P.rect||[n*P.cell,0,P.cell,P.cell];if(P.top===undefined)P.top=crest(P,pm);const {s,cx,y}=place(P,w,h);x.globalAlpha=1;if(P.back)x.scale(-1,1);x.drawImage(pm,r[0],r[1],r[2],r[3],-cx*s,y,r[2]*s,r[3]*s);}
 x.restore();x.globalAlpha=1;}
// ── 페이즈 전환 ──
let slow=0,wash=null,bursts=[];
function phase(e,row,n){if(staged(e)){stats.phases++;e.r1346CastT=T();return;}stats.phases++;const quiet=lite();wash={age:0,tone:row.tone,top:n>1?.62:.46,still:quiet};e.r1346CastT=T();roar(e,n);
 if(!quiet&&solo()&&!(G(()=>window.__STORYWORLD_CLUTCH_R1564B__.inspect().slow,0)>0))slow=RULE.slow;
 const F=row.dream?signature(e):family(e);if(F){ask(F.path);bursts.push({e,room,F,t:T(),prop:{id:'r1641:'+room.id+':'+n,x:e.x-.01,y:e.y-.01,path:F.path,height:60,label:'보스 전환',solid:false,visible:true,enabled:true,interactive:false,autoTargetEligible6:false,r80PresentationOnly:true}});const b=bursts[bursts.length-1];b.prop.r1641=b;room.props.push(b.prop);}
 if(!quiet)G(()=>{shake=Math.max(shake||0,.35);});G(()=>{if(window.__STORYWORLD_SOUND_SPACE_R4120__?.phase?.(e))return;const s=sound('boss');s?.catch?.(()=>{});});say(e,row,n);}
function sweep(t,all){for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];if(!all&&b.room===G(()=>room,null)&&t>=b.t&&t<b.t+b.F.n/b.F.fps)continue;const k=b.room.props.indexOf(b.prop);if(k>=0)b.room.props.splice(k,1);bursts.splice(i,1);}}
function washFrame(dt){if(!wash)return;wash.age+=dt;if(!edge||!edge.isConnected)edge=layerEl('r1641Edge','div');if(!wash.set){wash.set=true;edge.style.background='radial-gradient(ellipse 64% 68% at 50% 50%,transparent 55%,'+wash.tone+' 135%)';}
 const u=wash.age/RULE.edge;edge.style.opacity=(u>=1?0:wash.top*(wash.still?.5:1)*(u<.16?u/.16:1-(u-.16)/.84)).toFixed(3);if(u>=1)wash=null;}
function slowed(dt){if(!(slow>0)||!(dt>0))return dt;if(waiting()||!solo()||!(G(()=>player.hp,0)>0)){slow=0;return dt;}const use=Math.min(dt,slow);slow=slow-use<1e-6?0:slow-use;return dt-use*(1-RULE.scale);}
function paint(p){const b=p?.r1641;if(!b)return false;try{const F=b.F,n=Math.floor((T()-b.t)*F.fps);if(n<0||n>=F.n||!ask(F.path))return true;const q=project(p.x,p.y),s=TILE*zoom*5.2*(F.scale>0?F.scale:1);
 const draw=()=>drawAssetFrame3(F.path,{path:F.path,assetFrame:{sourceRect:[(n%F.cols)*F.cell,Math.floor(n/F.cols)*F.cell,F.cell,F.cell],pivot:[F.cell/2,F.py],visibleHeight:F.cell},sourceAlphaCore:null,metricThreshold:16,sourcePixelsEdited:false},q.x,q.y,s,{angle:0,alpha:.85,flip:false});
 if(typeof ctx.scope==='function')ctx.scope({id:'prop:'+p.id,kind:'prop',x:p.x,y:p.y,bodyPath:F.path,alive:true},draw);else draw();stats.draws++;}catch(e){fail(e);}return true;}
// ── 고유 스킬 예고 ──
let sign=null;const SENT={type:'r1641-sign',x:0,y:0,age:0,life:Infinity};
const post=()=>G(()=>{if(!effects.includes(SENT)){SENT.age=0;effects.push(SENT);}});
/* 스킬 파일이 매 틱 부른다: e 가 at(게임 시각)에 name 을 쏜다 */
function announce(e,name,at){if(!prefs.on||!name||!alive(e)||!allowed()||cinema())return false;const t=T(),text=String(name).replace(/\s*\(.*\)$/,'').trim();if(!(at-t<=RULE.lead+1e-6)||t>at+RULE.late)return false;
 if(sign&&sign.e===e&&sign.text!==text&&t<sign.until&&(at<=sign.at||t<=sign.at+.05))return false;/* 같은 보스의 두 스킬이 겹치면 먼저 쏘는 것부터 하나씩 */
 if(!sign||sign.e!==e||sign.text!==text||t>sign.at+RULE.late||at>sign.at+1){stats.labels++;sign={e,text,at,from:t};}sign.until=Math.max(at,t)+.25;post();return true;}
/* 제 파일에 있는 스킬이 매 틱 부른다: 쏠 시각 next 를 받아, 기믹이 막 나왔거나 빈틈이면 뒤로 미룬 시각을 돌려준다. 이름이 있으면 .7초 전부터 띄운다 */
function cue(e,name,next){const q=+e?.r1640Quiet||0,n=q>T()?Math.max(next,q+RULE.lead):next;/* R3052: 이번 차례를 장면의 공격이 대신하면 그 이름과 때를 쓴다 */let m=null;try{m=window.__STORYWORLD_SCENE_ATTACKS_R3052__?.turn?.(e,name,n)||null;}catch(_){m=null;}if(m){if(m.name)announce(e,m.name,m.next);return m.next;}/* R4609 사몽의 보스는 본편 보스의 몸만 빌렸다: 그 몸 주인의 고유 기술(제72문 그림자, 웃는 가면 낙하 …)은 이름도 기술도 나오지 않는다 */const borrowed=()=>{try{return !!name&&room.layer==='DREAM'&&Object.values(window.__STORYWORLD_BOSS_SKILL_MIX_R1465__.own).some(L=>L.some(q=>q[1]===name));}catch(_){return false;}};if(borrowed())return Math.max(n,T()+1);if(name)announce(e,name,n);return n;}
/* 머리 위 글자와 줄 하나. u = 줄이 찬 정도 */
/* 지금 그려진 몸 그림의 꼭대기까지 높이(px). 휘두를 때 키가 줄어도 글자가 따라 내려오지 않게 천천히 낮아진다 */
function tall(e,q){const b=rec(e),t=T(),c=G(()=>window.__STORYWORLD_HIT_CENTER_R259__.centreOf(e),null),p=G(()=>window.__STORYWORLD_BOSS3D_R1590__.at(e,'head'),null),h=p?(p.h-(p.floor||0)+.5)*TILE:0,/* R4102: 3D 몸은 숨은 2D 그림보다 클 수 있다 → 머리뼈에서 반 칸 위(뿔·고리)까지 */v=Math.max(c&&Number.isFinite(c.top)?(q.y-c.top)/zoom:0,h>0?h:0),w=b.tall>0?b.tall-Math.max(0,t-b.tallT)*6:0;b.tallT=t;b.tall=Math.max(v,w)||TILE*4.4;return b.tall*zoom;}
/* R1656: 엔진 글자층(#phase1-labels)의 글자는 R2069 가 모두 11px 로 맞추고, ctx 로 그린 줄은 3D 장면 속에 들어가 벽·나무에 가리고 어두운 색보정까지 탔다 → 글자·먹 바탕·줄·금빛을 글자층 바로 아래의 요소 하나에 담는다. 엔진 글자는 비치지 않게(알파 0) 자리만 남겨 다른 글자가 계속 비켜 가게 하고, 글자층이 없으면(예비 2D 화면) 예전처럼 ctx 에 그린다 */
const FACE='400 $px "SWInk","Nanum Brush Script","Nanum Myeongjo",serif',INKS={open:34,must:31,skill:26};let mat=null,matUsed=false,matFor=null;
const MAT_CSS='#r1641Sign{position:absolute;left:0;top:0;width:0;height:0;z-index:1;pointer-events:none;visibility:hidden}#r1641Sign i{position:absolute;display:block}'
 +'#r1641Sign .m{inset:calc(var(--h)*-1.02) calc(var(--w)*-.5 - var(--h)*.85) calc(var(--h)*-.62);background:radial-gradient(50% 50% at 50% 50%,rgba(9,8,8,.8),rgba(9,8,8,.56) 48%,rgba(9,8,8,0))}'
 +'#r1641Sign .b{left:calc(var(--w)*-.5);top:var(--d);width:var(--w);height:3px;background:rgba(11,13,14,.85);box-shadow:0 0 0 1px rgba(11,13,14,.85)}#r1641Sign u{position:absolute;inset:0;transform-origin:0 50%;background:var(--c)}'
 +'#r1641Sign .g{inset:calc(var(--h)*-1.5) calc(var(--w)*-.5 - var(--h)*1.3) calc(var(--h)*-1.1);background:radial-gradient(50% 50% at 50% 50%,rgba(255,226,150,.85),rgba(240,184,74,.4) 38%,rgba(240,184,74,0));opacity:0}'
 +'#r1641Sign b{position:absolute;left:0;top:0;transform:translate(-50%,-80%);font:400 var(--h)/1 "SWInk","Nanum Brush Script","Nanum Myeongjo",serif;color:var(--i);white-space:pre;letter-spacing:.01em;text-shadow:0 0 2px #000,0 0 5px #000,0 1px 9px rgba(0,0,0,.8)}'
 +'#r1641Sign.x-pop b{animation:r1641Word .22s cubic-bezier(.2,.9,.3,1) 1 both}@keyframes r1641Word{from{transform:translate(-50%,-80%) scale(1.5);opacity:.2}to{transform:translate(-50%,-80%) scale(1)}}'
 +'#r1641Sign.x-word b{animation:r1641Word .22s cubic-bezier(.2,.9,.3,1) 1 both}#r1641Sign.x-pop .g{animation:r1641Pop .4s ease-out 1 both}@keyframes r1641Pop{from{opacity:.95;transform:scale(.55)}to{opacity:0;transform:scale(1.35)}}';
function matOf(){const L=G(()=>document.getElementById('phase1-labels'),null),P=L&&(L.parentNode||L.parent);if(!P)return null;if(mat&&mat.isConnected!==false&&(mat.parentNode||mat.parent)===P)return mat;
 if(!document.getElementById('r1641SignCss')){const c=document.createElement('style');c.id='r1641SignCss';c.textContent=MAT_CSS;document.head.appendChild(c);}
 const m=document.createElement('div');m.id='r1641Sign';m.setAttribute('aria-hidden','true');const part=c=>{const i=document.createElement('i');i.className=c;m.appendChild(i);return i;};part('m');part('g');m.fillBar=document.createElement('u');part('b').appendChild(m.fillBar);m.word=document.createElement('b');m.appendChild(m.word);if(P.insertBefore)P.insertBefore(m,L);else P.appendChild(m);return mat=m;}
function lay(kind,key,text,ink,x,Y,w,px,u,bar,fresh){const m=matOf();if(!m)return false;const s=m.style;s.transform=`translate(${x.toFixed(1)}px,${Y.toFixed(1)}px)`;s.setProperty('--w',w.toFixed(1)+'px');s.setProperty('--h',px+'px');s.setProperty('--d',Math.round(px*.3)+'px');s.setProperty('--c',bar);s.setProperty('--i',ink);if(m.word.textContent!==text)m.word.textContent=text;s.visibility='visible';m.fillBar.style.transform='scaleX('+clamp(u,0,1).toFixed(3)+')';
 if(matFor!==key){matFor=key;m.classList.remove('x-pop','x-word');if((kind==='open'||kind==='must')&&fresh&&!lite()){G(()=>void m.offsetWidth);m.classList.add(kind==='open'?'x-pop':'x-word');}}matUsed=true;return true;}
const lift=()=>{if(!matUsed&&mat&&mat.style.visibility!=='hidden'){mat.style.visibility='hidden';matFor=null;}matUsed=false;};
const SIDE={on:14,off:6},span=()=>G(()=>W,0)||G(()=>innerWidth,960);
/* 위가 막혀 글자가 보스 머리에 얹히면(휴대폰: 체력 막대 바로 밑) 영웅 반대쪽 옆으로 비켜 선다. 방향은 한 번 정하면 그 글자가 떠 있는 동안 지킨다 */
function aside(e,q,low,k,w){const b=rec(e),t=T();if(!(t-b.sideT<.5)){b.side=0;}b.sideT=t;if(low>SIDE.on*k&&!b.side){const p=G(()=>project(player.x,player.y),q);b.side=p.x>q.x?-1:1;}else if(low<SIDE.off*k)b.side=0;if(!b.side)return q.x;
 const c=G(()=>window.__STORYWORLD_HIT_CENTER_R259__.centreOf(e),null),half=Math.max(TILE*zoom*.55,Math.min(TILE*zoom*1.3,(c?.w||0)/2)),X=s=>q.x+s*(half+w/2+8*k),fit=x=>x-w/2>8&&x+w/2<span()-8;if(!fit(X(b.side))&&fit(X(-b.side)))b.side=-b.side;return X(b.side);}
function plate(e,text,u,ink,bar,kind='skill',age=9){const q=project(e.x,e.y),k=clamp(zoom,.85,1.35),line=G(()=>window.__STORYWORLD_BOSS_GIMMICK_R1640__.nameLine(e),null),px=Math.round(INKS[kind]*k),free=Math.min(q.y-tall(e,q)-16*k-28,line===null?1e9:line-13-9*k),y=Math.max(46*k,free);/* 그려진 몸 꼭대기와, 엔진이 쓰는 보스 이름 한 줄(글자 높이 11px) 가운데 높은 쪽 위로 비켜 선다 */
 const put=()=>{ctx.save();try{ctx.font=FACE.replace('$',px);ctx.textAlign='center';const tw=G(()=>window.__STORYWORLD_BOSS_GIMMICK_R1640__.wide(text),null)??ctx.measureText(text).width,w=Math.max(54,tw)*1.02,b=3*k,low=(x,v)=>G(()=>window.__STORYWORLD_BOSS_GIMMICK_R1640__.under(x,v,tw,k),v);let Y=low(q.x,y);const x=aside(e,q,Y-free,k,w);if(x!==q.x)Y=low(x,Math.max(y,q.y-TILE*zoom*1.1));
  const on=lay(kind,kind+text+(kind==='open'?e.r1640Open:''),text,ink,x,Y,w,px,u,bar,age<.5);if(on)ctx.globalAlpha=0;ctx.fillStyle=ink;ctx.shadowColor='#000';ctx.shadowBlur=3;ctx.fillText(text,x,Y);ctx.shadowBlur=0;tag={t:T(),C:ctx.commands,x,w:w/2,top:Y-px*.8,low:Y+px*.3+5*k,k};
  if(!on){ctx.fillStyle='rgba(11,13,14,.8)';ctx.fillRect(x-w/2-1,Y+6*k-1,w+2,b+2);ctx.fillStyle=bar;ctx.fillRect(x-w/2,Y+6*k,w*clamp(u,0,1),b);}}finally{ctx.restore();}};
 tag=null;if(typeof ctx.scope==='function')ctx.scope({id:'r1641:sign',kind:'objective',x:e.x,y:e.y,enemy:true,ownerType:'enemy'},put);else put();stats.draws++;}
/* 이름 줄과 겹친 피해 숫자는 줄 바로 아래로 내린다(휴대폰에서는 줄이 체력 막대에 밀려 숫자 자리까지 내려온다). from: 이 명령부터 살핀다 */
let tag=null;
function yieldNums(from){const C=ctx.commands,g=tag;if(!g||g.t!==T()||g.C!==C||!Array.isArray(C))return;for(let i=from;i<C.length;i++){const c=C[i],p=c?.point;if(c?.kind!=='text'||!Array.isArray(p)||!/^[-+]?\d[\d,.]*$/.test(c.text||''))continue;const h=12*g.k;if(p[1]>g.top&&p[1]-h<g.low&&Math.abs(p[0]-g.x)<g.w+c.text.length*3.5*g.k)c.point=[p[0],g.low+h+2];}}
const opened=()=>{const e=foe&&foe.room===G(()=>room,null)?foe.e:null;return e&&alive(e)&&e.r1640Open>T()?e:null;};
/* 스킬 이름·'빈틈'이 떠 있는 동안 보스 이름과 '· 기억의 전투' 안내는 숨긴다(한자리에 세 줄이 포개졌다). 이미 적힌 명령의 자리는 그대로 두고 비치기만 한다 */
const HINT=/ · (?:기억의 전투|기억 표식|복원한 기억)$/;
function hush(e){const C=ctx.commands;if(!Array.isArray(C))return;for(const c of C)if(c?.kind==='text'&&(c.text===e.name||HINT.test(c.text||'')))c.style={...c.style,globalAlpha:0};}
/* 빈틈이 열린 동안은 줄어드는 금빛 줄, 고유 스킬 예고는 차오르는 붉은 줄 */
function drawSign(){if(cinema())return;/* 바탕은 이번 장면에 글자를 그렸을 때만 남는다(lift) */const o=opened();if(o){hush(o);const all=Math.max(.1,+o.r1640Span||3),left=o.r1640Open-T();plate(o,'빈틈',left/all,'#ffe9ae','#f0b84a','open',Math.max(0,all-left));return;}
 /* R2510: 기믹을 못 풀어 벌이 온 순간 */const m=G(()=>window.__STORYWORLD_GIMMICK_MUST_R2510__.sign(),null);if(m){hush(m.e);plate(m.e,m.text,m.u,m.ink,m.bar,'must',m.age);return;}
 const s=sign;if(s)hush(s.e);if(s)plate(s.e,s.text,(T()-s.from)/Math.max(.05,s.at-s.from),'#f3d9cf','#D12835');}
/* 지역 보스 앞을 지키는 중간보스: 이름 카드만 한 번(글·전환 없음). 기둥처럼 서 있기만 하는 것은 뺀다 */
function minor(row,boss,dt){for(const q of room.enemies)if(q&&q.midboss&&q!==boss&&!q.stationary&&!q.r61Clone&&!q.r61Summoned&&alive(q)&&q.hp<+q.maxHp&&Math.hypot(q.x-player.x,q.y-player.y)<RULE.near){const b=rec(q);if(b.cut){if(!b.mad&&q.hp<=q.maxHp*.5){b.mad=true;roar(q,1);}/* R1841: 체력 절반에서 한 번 포효 */continue;}const P=pose(q);b.wait+=dt;if(!P||ask(P.path)||b.wait>=RULE.wait){b.cut=true;cutIn(q,row);}return;}}
// ── 한 틱 ──
function step(dt){const t=T();if(t<lastT-RULE.back){/* 예전 기록을 불러옴. 멀티 친구 화면은 방장 기록이 올 때마다 시계가 최대 .2초 되감기므로 그 정도는 이어서 본다 */book=new WeakMap();sign=cap=null;endCut();sweep(t,true);}lastT=t;washFrame(dt);sweep(t);if(cap&&t>=cap.until)cap=null;if(sign&&(t>=sign.until||!alive(sign.e)))sign=null;
 if(cut){if(cut.room!==G(()=>room,null)||!alive(cut.e)||waiting())endCut();else{cut.age+=dt;if(cut.age>=cut.dur)endCut();else cutFrame();}}
 if(foe&&!alive(foe.e)){const q=foe;foe=null;if(q.room===G(()=>room,null)&&q.row.late&&!(q.e.hp>0))say(q.e,q.row,3);}
 if(!allowed()||waiting()||!(player?.hp>0))return;const row=DATA().rowOf(room);if(row?.crowd)return;/* 보스가 없는 고비 */const e=row&&DATA().bossOf(room);if(row&&!row.dream&&!cut)minor(row,e,dt);if(!e||!alive(e))return;const b=rec(e),f=e.hp/Math.max(1,+e.maxHp||1),d=Math.hypot(e.x-player.x,e.y-player.y),fight=!!room.engaged||f<.999;if(fight)foe={e,row,room};
 const n=DATA().stageOf(row,e,f,!!room.engaged,t);if(b.stage&&DATA().isFresh(row,e,f))b.stage=0;if(!b.cut&&(row.steps||row.hold))b.stage=n;/* 이어 하기: 이미 푼 단계의 전환은 다시 보여 주지 않는다 */if(b.plays===null)b.plays=G(()=>window.__STORYWORLD_BOSS_CINEMATIC_R568__.inspect().stats.plays,0)||0;
 if(!b.cut&&fight&&d<RULE.see){ask(pose(e)?.path);ask(signature(e)?.path);ask(family(e)?.path);}
 if(!b.cut&&fight&&d<RULE.near){if((G(()=>window.__STORYWORLD_BOSS_CINEMATIC_R568__.inspect().stats.plays,0)||0)>b.plays){b.cut=true;say(e,row,0);}/* R568 마주침 컷신이 이미 보여 줬다 */
  else{b.wait+=dt;const P=pose(e);if(row.dream&&!body.has(e)&&b.wait<RULE.wait);/* 한 번 그려질 때까지 기다린다 */else if(!P||P.image||ask(P.path)||b.wait>=RULE.wait){b.cut=true;cutIn(e,row);say(e,row,0);}}}
 if(n>b.stage){b.stage=n;phase(e,row,n);}if(e.r1640Open>t)post();}
let installed=false;
const like=(w,b)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;};
function install(){if(installed)return;installed=true;if(typeof drawEnemy==='function'){const base=drawEnemy;drawEnemy=like(function(e,...a){const C=foe&&foe.e===e&&foe.row.dream&&!rec(e).cut&&Array.isArray(ctx?.commands)?ctx.commands:null,n=C?C.length:0,out=base.call(this,e,...a);if(C)try{noteBody(e,C,n);}catch(x){fail(x);}return out;},base);}const R=window.__STORYWORLD_PERF_GROUPS_R266__;if(typeof R?.registerPropRenderer==='function')R.registerPropRenderer(paint);else{const base=drawProp;drawProp=like(function(p,...a){return paint(p)?undefined:base.call(this,p,...a);},base);}
 if(typeof draw==='function'){const base=draw;draw=like(function(...a){const r=base.apply(this,a);try{lift();}catch(e){fail(e);}return r;},base);}/* 글자를 그리지 않은 장면에서는 바탕도 걷는다 */
 {const base=drawEffect;drawEffect=like(function(q,...a){if(q===SENT){try{drawSign();yieldNums(0);}catch(e){fail(e);}return;}if(!tag||q?.type!=='text')return base.call(this,q,...a);const n=ctx.commands?.length||0,r=base.call(this,q,...a);try{yieldNums(n);}catch(e){fail(e);}return r;},base);}
 window.__STORYWORLD_BOSS_GIMMICK_R1640__?.on?.(q=>{if(q.type==='solve'&&!q.row.late&&!q.row.crowd)say(q.e,q.row,3);});}
if(typeof tick==='function'){const base=tick;tick=like(function(dt,...a){let d=dt;try{d=slowed(dt);}catch(e){fail(e);slow=0;}const out=base.call(this,d,...a);try{if(!installed)install();if(prefs.on)step(dt>0?Math.min(dt,.1):0);}catch(e){fail(e);}return out;},base);}
window.__STORYWORLD_BOSS_STAGE_R1641__=Object.freeze({tall,signBox:()=>tag&&tag.t===T()?{x:tag.x,w:tag.w,top:tag.top,low:tag.low}:null,revision:REV,RULE,announce,cue,fit,place,
 set:v=>{prefs.on=typeof v==='boolean'?v:v?.on!==false;if(!prefs.on){endCut();sweep(0,true);sign=cap=wash=null;slow=0;if(edge)edge.style.opacity='0';}try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};},
 inspect:()=>({revision:REV,prefs:{...prefs},installed,cut:cut?{id:cut.id,name:cut.name,art:cut.pose?.path||null,back:!!cut.pose?.back,still:cut.still,side:cut.left?'left':'right',age:cut.age}:null,caption:cap?.text||null,label:sign&&T()<sign.until?{text:sign.text,at:sign.at}:null,slow,stats:{...stats},lastError})});
})();
