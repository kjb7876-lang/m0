// R1620 사몽·사몽역행 방 꾸밈 — 사용자 2026-12-23 "사몽에피소드랑 사몽역행쪽맵및 조형물도 고품질화해줘 서사에맞게", "자산들마다 각 객체는 깔끔해야함 품질높고 군더더기없고".
//  구역마다 최종본 장면의 자리(식탁·의자·저울·교탁…)를 자료(samong-set-r1620-data.js)로 정해 두고, 이 파일은 그 자료를 놓기만 한다.
//  · 바닥·벽 그림: 자료 looks → world-tiles-r118 의 지역 표에 더해진다(같은 길, 새 재질 없음). 벽 윗면 색은 여기서 맞춘다.
//  · 조형물: 그리는 동안만 room.props 에 덧붙인다(R521·R523 과 같은 길) — 저장·다른 정리 덧씌우기가 건드리지 않는다. 한 장 묶음 그림(atlas)에서 자른다.
//  · 원래의 아무 데나 놓이던 소품(나무 상자·작업대·오벨리스크 등)은 그 구역에서만 숨긴다. 단서·기록·저장 등불·보물상자·기억 조각·출입 장치는 그대로다.
//  · 바닥에 붙는 것(깔개·리본·발밑 그늘)은 3D 바닥 바로 위의 얇은 판으로 그린다. 둥근 그림자는 쓰지 않는다.
//  · 빛과 어둠(1차 심사): vig = 방마다 벽 쪽 바닥을 어둡게, glow = 장면의 가운데(식탁·미카엘라)로 모이는 빛. 둘 다 바닥 판 하나씩.
//  · 움직임: ribbon = 의자에서 벽 속으로 팽팽히 당겨진 비단 끈, wire = 손끝의 실, hand = 시계 초침. 게임 시간으로만 움직인다(멈추면 멈춤, '움직임 줄이기'면 선다).
//  · 보물상자: 사몽 모든 구역에서 그리는 동안만 새 그림으로 바꾼다(원래 물건·여는 판정·저장은 그대로).
//  · 큰 물건(긴 식탁 등)은 자료의 네모 자리로 막힌다. 길찾기는 원래처럼 blocked 를 물으므로 몹도 돌아간다.
//  끄기: localStorage['storyworld.r1620.set']='{"on":false}' 뒤 새로고침.
(()=>{'use strict';
if(window.__STORYWORLD_SAMONG_SET_R1620__)return;
const REV='R1620-samong-set-6',KEY='storyworld.r1620.set',D=window.__STORYWORLD_SAMONG_SET_DATA_R1620__;if(!D)return;
//  다른 자료 묶음(같은 모양)도 받는다: window.__STORYWORLD_SET_PACKS_R1620__=[…] 에 넣어 두거나 register(pack). 열쇠는 사몽 구역 id 또는 본편 지역 id.
function merge(k){for(const n of['atlas','art','look','zone','clue','seat'])for(const[a,b]of Object.entries(k?.[n]||{}))if(!(a in(D[n]||(D[n]={}))))D[n][a]=b;}
for(const k of window.__STORYWORLD_SET_PACKS_R1620__||[])merge(k);
const props3d=()=>{try{window.__STORYWORLD_SAMONG_PROPS3D_R3616__?.apply(D);}catch(_){}try{window.__STORYWORLD_SAMONG_SCENE_R3617__?.apply(D);}catch(_){}try{window.__STORYWORLD_SAMONG_SCENE_R3618__?.apply(D);}catch(_){}try{window.__STORYWORLD_LEFT2D_R4015__?.apply(D);}catch(_){}/* R3617·R3618 장면 소품 */};props3d();// R3616 새 3D 소품 묶음 그림
let prefs={on:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const stats={rooms:0,hidden:0,drawn:0,ejected:0,meshes:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,400);};
const zoneOf=r=>r?.exploration?.samongR115?.zone||r?.samongR115?.zone||r?.exploration?.samongR103?.zone||r?.samongR103?.zone||null;
const samong=r=>!!(r?.exploration?.samongR103||r?.samongR103);
const keyOf=r=>samong(r)?zoneOf(r):(r?.layer==='STORY'?r.id:null);
const specOf=r=>{if(!prefs.on||!r?.exploration)return null;const k=keyOf(r),z=k?D.zone[k]:null;return z?seated(z,k):null;};
// R2760 앞벽에 묻혀 있던 물건의 새 자리(samong-seats-r2760.js). 그 물건의 막힘 네모와 등불 빛도 함께 옮기고, 뺀 것(0)은 그림과 막힘만 없앤다. 원래 자료는 그대로 둔다. 끄기: storyworld.r1620.set {"seats":false}
const seatMemo=new WeakMap(),within=(b,x,y)=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3];
function seated(z,k){const S=prefs.seats===false?null:D.seat?.[k];if(!S||!z.props)return z;let out=seatMemo.get(z);if(out)return out;
 out={...z,props:z.props.slice()};for(const n of['solid','lamp','glow'])if(z[n])out[n]=z[n].slice();
 const nearest=(x,y)=>{let b=-1,d=1.3;z.props.forEach((q,i)=>{const e=Math.hypot(q[1]-x,q[2]-y);if(e<d){d=e;b=i;}});return b;};
 for(const i of Object.keys(S).map(Number)){const q=z.props[i],t=S[i];if(!q)continue;const o=q[3]||{},flip=t&&t.length>2?!!t[2]:!!o.flip,feet=(D.art[q[0]]?.[7]||[]).map(f=>o.flip?[f[1],f[0],f[3],f[2]]:f);
  // 막힘 네모는 발밑 네모와 크기가 조금 다르다 → 가장 많이 겹치는 것 하나를 그 물건 것으로 본다
  for(const f of feet){const at=[q[1]+f[0],q[2]+f[1],q[1]+f[2],q[2]+f[3]],size=b=>(b[2]-b[0])*(b[3]-b[1]);let j=-1,m=.35;(z.solid||[]).forEach((b,n)=>{const w=Math.min(at[2],b[2])-Math.max(at[0],b[0]),h=Math.min(at[3],b[3])-Math.max(at[1],b[1]),v=w>0&&h>0?w*h/Math.max(size(at),size(b)):0;if(v>m){m=v;j=n;}});
   /* 발밑보다 훨씬 넓게 막는 것(무너진 잔해 등): 그 물건 하나만 들어 있는 네모 */if(j<0)j=(z.solid||[]).findIndex(b=>size(b)<6&&z.props.every((o,n)=>n===i||!within(b,o[1],o[2]))&&within(b,(at[0]+at[2])/2,(at[1]+at[3])/2));if(j<0)continue;
   const b=z.solid[j],g=[b[0]-q[1],b[1]-q[2],b[2]-q[1],b[3]-q[2]],e=flip===!!o.flip?g:[g[1],g[0],g[3],g[2]];out.solid[j]=t?[t[0]+e[0],t[1]+e[1],t[0]+e[2],t[1]+e[3]]:null;}
  if(!t){out.props[i]=null;continue;}out.props[i]=[q[0],t[0],t[1],t.length>2?{...o,flip}:q[3]];
  for(const n of['lamp','glow'])(z[n]||[]).forEach((l,j)=>{if(nearest(l[0],l[1])===i)out[n][j]=[l[0]+t[0]-q[1],l[1]+t[1]-q[2],...l.slice(2)];});}
 if(out.solid)out.solid=out.solid.filter(Boolean);seatMemo.set(z,out);return out;}

// ---- 등불 -------------------------------------------------------------------------------------
//  바닥 빛 웅덩이(R300·R123)는 이 구역에 실제로 서 있는 등 자리에서만. 자료 lamp = [[x, y, 반지름, [r,g,b]]…]
const lampMemo=new WeakMap();
function lamps(r){const z=specOf(r);if(!z)return null;let a=lampMemo.get(z);if(!a){a=(z.lamp||[]).map((q,i)=>({x:q[0],y:q[1],r:q[2]||3,prop:true,id:'r1620:lamp'+i,c:q[3]||null}));lampMemo.set(z,a);}return a;}

// ---- 숨길 것 ----------------------------------------------------------------------------------
//  다른 덧씌우기가 놓은 장식만. 판정·읽기·저장·보상·출입에 쓰이는 것은 건드리지 않는다.
const KEEP=p=>!!(p.r115Clue||p.r115Stmt!=null||p.r105Record||p.r115Book||p.r511Shard||p.chestR103||p.growthR103||p.r162Frag||p.r169Note||p.interactive||p.npc||p.r75NPC||p.r75NarrativeNPC||p.r74Door||p.solid||String(p.id||'').startsWith('r1282chest')||String(p.id||'').startsWith('r103'));
const GENERIC=p=>!!(p.r115Prop||p.r123Deco||p.r299||p.r161Sculpture||p.r80Dressing||p.r138||p.r406Boss||p.r355);
function hideOf(p,z){if(!p||p.r1620||KEEP(p))return false;const id=String(p.id||'');if((z.keep||[]).some(k=>id.includes(k)))return false;return GENERIC(p)||(z.hide||[]).some(k=>id.includes(k));}

// ---- 놓기 -------------------------------------------------------------------------------------
const memo=new WeakMap();
/* R1747 앞 모서리: 발밑 네모의 맨 앞(+x·+y) 끝. 벽에 건 것은 벽 면 하나만 본다. 천장에 매단 것(up)은 적지 않는다(옛 셈) */
function frontOf(q,a,o,drop){if(o.w)return o.w==='n'?[1e6,q[2]+.02]:[q[1]+.02,1e6];if(o.front)return o.front;/* 다른 소품 위에 얹은 것(R3618)은 밑의 것과 같은 모서리 */if(o.up)return null;const f=a[7]||[],x=f.length?Math.max(...f.map(b=>b[2])):drop,y=f.length?Math.max(...f.map(b=>b[3])):drop;return[q[1]+(o.flip?y:x),q[2]+(o.flip?x:y)];}
function rowsOf(r){const z=specOf(r);if(!z)return null;const L=r.exploration;let m=memo.get(L);if(m?.z===z)return m;
 let rows=(z.props||[]).map((q,i)=>{const a=q&&D.art[q[0]];if(!a)return null;const o=q[3]||{},k=D.atlas[a[0]][3],drop=o.drop??(a[4]-a[6])/k/34;/* R4015: 그림만 바꾼 불꽃은 앞뒤 차례를 옛 그림의 값으로 */
  return{front:frontOf(q,a,o,drop),id:'r1620:'+keyOf(r)+':'+i,r1620:q[0],path:D.atlas[a[0]][0],x:q[1]+(o.s||0),y:q[2],gx:q[1],gy:q[2],bx:q[1]+drop,by:q[2]+drop,up:o.up||0,flip:!!o.flip,tint:o.f||null,wall:o.w||null,height:a[4]/k,k,
   frame:{path:D.atlas[a[0]][0],assetFrame:{sourceRect:[a[1],a[2],a[3],a[4]],pivot:[a[5],a[4]],visibleHeight:a[4]}},left:a[5]/k,right:(a[3]-a[5])/k,top:a[6]/k,base:(a[4]-a[6])/k,
   solid:false,visible:true,autoTargetEligible6:false,r80PresentationOnly:true,r1620Group:o.g||null,lit:!!z.hand?.length&&/pendant|lamp/.test(q[0])};});
 for(const[i,q]of(z.props||[]).entries()){const a=rows[i]&&q[3]?.alt&&D.art[q[3].alt];if(!a)continue;const p=rows[i],g=D.atlas[a[0]],k=g[3];p.calm={...p,path:g[0],height:a[4]/k,k,left:a[5]/k,right:(a[3]-a[5])/k,top:a[6]/k,base:(a[4]-a[6])/k,frame:{path:g[0],assetFrame:{sourceRect:[a[1],a[2],a[3],a[4]],pivot:[a[5],a[4]],visibleHeight:a[4]}}};}
 //  여러 칸으로 움직이는 조형물(R1630 불길): seq = 칸 그림 이름들. 칸마다 크기·밑자리가 같아 그림만 바뀐다. 이웃끼리 함께 뛰지 않게 놓인 순서로 박자를 어긋낸다
 for(const[i,q]of(z.props||[]).entries()){const L=rows[i]&&q[3]?.seq;if(!L)continue;const F=L.map(k=>D.art[k]).filter(Boolean).map(a=>({path:D.atlas[a[0]][0],frame:{path:D.atlas[a[0]][0],assetFrame:{sourceRect:[a[1],a[2],a[3],a[4]],pivot:[a[5],a[4]],visibleHeight:a[4]}}}));if(F.length>1){rows[i].seq=F;rows[i].beat=q[3].phase??i*2.3;rows[i].fps=q[3].fps||0;/* R4015: 칸 빠르기·박자를 자료가 정할 수 있다 */}}
 //  다가가면 한 번만 움직이는 장면 소품(R3617): once = 칸 그림 이름들(크기·원점이 같다), near = 움직이기 시작하는 거리
 for(const[i,q]of(z.props||[]).entries()){const F=rows[i]&&q[3]?.once?.map(k=>D.art[k]).filter(Boolean).map(a=>({path:D.atlas[a[0]][0],frame:{path:D.atlas[a[0]][0],assetFrame:{sourceRect:[a[1],a[2],a[3],a[4]],pivot:[a[5],a[4]],visibleHeight:a[4]}}}));if(F?.length>1){rows[i].once=F;rows[i].near=q[3].near||5;const T=q[3].beat;let t=0;rows[i].ends=F.slice(1).map((_,k)=>t+=T?.[k]>0?T[k]:STEP);rows[i].jolt=q[3].jolt||0;}}
 rows=rows.filter(Boolean);
 //  공중에 매인 줄(손끝 → 문): 한 묶음이 한 번의 선 그리기. 깊이는 매인 자리(q[0],q[1])를 따른다
 for(const[i,q]of(z.wire||[]).entries())rows.push({id:'r1620:'+keyOf(r)+':w'+i,r1620:'wire',wire:q,x:q[0],y:q[1],gx:q[0],gy:q[1],solid:false,visible:true,autoTargetEligible6:false,r80PresentationOnly:true});
 m={z,L,rows,boxes:(z.solid||[]).map(b=>b.slice())};memo.set(L,m);stats.rooms++;return m;}
function prime(m){try{const want=[...new Set(m.rows.flatMap(p=>[p.path,p.calm?.path,...(p.seq||[]).map(f=>f.path)]))].filter(p=>p&&!readyImage(p));if(!want.length)return;const t=Date.now();if(t-(m.asked||0)<1500)return;m.asked=t;if(typeof ensureImages==='function')Promise.resolve(ensureImages(want)).catch(()=>{});}catch(e){fail(e);}}

// ---- 움직임 -----------------------------------------------------------------------------------
//  19초마다 2초 동안 여자가 떤다(정본 S-01): 천장의 시계가 다 같이 멎고, 시종 인형이 고개를 꺾고, 등불이 가라앉고, 팽팽한 끈이 크게 떨린다. t=null 이면 쉬는 모양. 양 끝은 늘 매인 채다.
const BEAT=19,HOLD=17,SEG=28,still=()=>!!(typeof settings!=='undefined'&&settings?.reducedMotion);
const ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
const hard=t=>{const c=t%BEAT;return c<HOLD?0:Math.sin((c-HOLD)/(BEAT-HOLD)*Math.PI);};
//  떠는 동안(시계가 멎은 동안) 등불의 밝기: 1 → .28 → 1
const dimAt=t=>{if(t==null||still())return 1;const c=t%BEAT;return 1-.72*ease((c-HOLD)/.4)*(c<HOLD?0:ease((BEAT-c)/.5));};
const tremble=t=>still()||t%BEAT>=HOLD;
const sway=(t,seed,amp)=>t==null||still()?0:amp*(.32+.68*hard(t))*(.6*Math.sin(t*9.7+seed*1.7)+.4*Math.sin(t*15.1+seed*2.9));
//  끈 [x0,y0,z0, x1,y1,z1, 폭, 꼬임(반 바퀴 수), 처짐, 씨앗, 진하기=1, 사라짐=0] → 가운데 줄의 점들
function ribbonAt(q,t){const[x0,y0,z0,x1,y1,z1,,,sag=0,seed=0]=q,L=Math.hypot(x1-x0,y1-y0)||1,nx=(y0-y1)/L,ny=(x1-x0)/L,a=sway(t,seed,.13),b=sway(t==null?null:t+.7,seed+3.1,.06),o=[];
 for(let i=0;i<=SEG;i++){const u=i/SEG,s=i===SEG?0:Math.sin(Math.PI*u);o.push([x0+(x1-x0)*u+nx*b*s,y0+(y1-y0)*u+ny*b*s,z0+(z1-z0)*u-4*sag*u*(1-u)+a*s]);}return o;}
//  납작한 띠의 폭과 진하기: 꼬인 자리에서 좁아졌다가 다시 펴진다. 사라짐(fade)이 있으면 그 비율까지 가는 동안 어둠에 묻힌다. 영웅 몸 앞을 지나는 곳만 옅어진다(화면 거리, 칸 단위)
function sashAt(q,hero,t){const P=ribbonAt(q,t??null),n=q[7]||0,seed=q[9]||0,dim=q[10]??1,fade=q[11]||0,hx=hero?hero.x-hero.y:0,hy=hero?(hero.x+hero.y)/2-.9*1.2247:0;
 return P.map((p,i)=>{const u=i/SEG,c=Math.cos(Math.PI*(n*u+.13+.07*Math.sin(seed*2.3)));let a=dim*(fade?1-ease((u-.12)/(fade-.12)):1);
  if(hero&&p[0]+p[1]>hero.x+hero.y-.4){const d=Math.hypot(p[0]-p[1]-hx,(p[0]+p[1])/2-p[2]*1.2247-hy);a*=.22+.78*ease((d-.7)/1.1);}
  return{w:q[6]*(.2+.8*Math.abs(c)),a,face:c};});}
//  실: 양 끝과 휘는 점(늘어짐만큼 아래)
//  R4015: q[6]={fps,tips} 가 있으면 손쪽 끝은 그 순간 그려지는 칸(움직이는 그림)의 손끝을 따라간다
function wireAt(q,i,t){const m=q[6],[x0,y0,z0]=m?m.tips[still()?0:Math.floor((t||0)*m.fps)%m.tips.length][i]:q[5][i],[,,,x1,y1,z1,sag=0]=q[5][i],v=sway(t,i*1.31+q[0],.12);return[[x0,y0,z0],[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2-sag+v],[x1,y1,z1]];}
//  초침: 한 초에 한 칸(6도), 여자가 떨 때 다 같이 멎는다
const beats=t=>Math.floor(t/BEAT)*HOLD+Math.min(HOLD,Math.floor(t%BEAT)),handAt=(q,t)=>(beats(t)%60)*Math.PI/30;

// ---- 보물상자 ---------------------------------------------------------------------------------
//  원래 물건을 등에 업은 그림자 물건(path·height 만 다르다): 금빛 고리·이름표·여는 판정은 그대로 붙는다. 그림이 아직이면 원래 그림을 그대로 둔다.
const boxes=new WeakMap();
function chestOf(p){const m=p&&(p.chestR103||p.cornerChestR1282)&&/assets\/r712\/chest-(open|closed)\.png$/.exec(p.path||''),w=m&&D.chest?.[m[1]];if(!w)return p;
 if(!readyImage(w[0])){askChest();return p;}let q=boxes.get(p);if(!q){q=Object.create(p);boxes.set(p,q);}q.path=w[0];q.height=w[1];q.r1620Chest=m[1];return q;}
//  닫힌 상자의 빛: 옛 덧씌우기(R103·R1282)는 상자 앞면 위에 테두리가 또렷한 노란 타원을 겹쳤다 → 그리는 순간에만 그 표식을 떼고, 바닥에 눕는 흐린 빛 하나로 바꾼다.
function chestGlow(p){const q=project(p.x,p.y),z=typeof zoom==='number'&&zoom>0?zoom:1,r=36*z,go=()=>{ctx.save();try{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.78+.22*Math.sin((typeof time==='number'&&!still()?time:0)*2.2+p.x);ctx.translate(q.x,q.y);ctx.scale(r/30,r/60);/* 기록기는 빛을 만드는 순간의 자리를 쓴다 → 옮긴 다음에 만든다 */const g=ctx.createRadialGradient(0,0,0,0,0,30);g.addColorStop(0,'rgba(255,196,96,.52)');g.addColorStop(.45,'rgba(255,190,92,.22)');g.addColorStop(1,'rgba(255,186,90,0)');ctx.fillStyle=g;ctx.fillRect(-30,-30,60,60);/* 기록기는 번지는 빛을 네모 칠로만 옮긴다(호로 칠하면 안 나옴) */}finally{ctx.restore();}};
 return ctx.scope?ctx.scope({id:'r1620:chest-glow:'+p.id,kind:'effect',x:p.x,y:p.y,groundAligned:true},go):go();}
const bare=new WeakMap();let frameNo=0;
function chestDraw(p){let q=bare.get(p);if(!q){q=Object.create(p,{growthR103:{value:undefined},cornerChestR1282:{value:undefined}});bare.set(p,q);}if(p.r1620Chest==='closed'&&p.r1620Lit!==frameNo){/* 한 그림에 물건을 두 번 그리는 층이 있다 → 빛은 한 번만 */p.r1620Lit=frameNo;chestGlow(p);}return q;}
let chestAt=0;function askChest(){const t=Date.now();if(t-chestAt<1500)return;chestAt=t;try{Promise.resolve(ensureImages([...Object.values(D.chest||{}),...Object.values(D.clue||{})].map(c=>c[0]))).catch(()=>{});}catch(e){fail(e);}}
//  단서 받침: 단서는 시대와 상관없이 나무 궤짝·부서진 조각상·그루터기로 서 있었다 → 그 구역에 맞는 받침(나무·쇠·돌·바위) 위에 펼친 기억 한 쪽.
//  자료 zone.clue 로 구역마다 고르고, 없으면 원래 물건 종류를 따른다. 읽는 판정·표시·이름표는 원래 물건의 것이다. 이름 있는 물건(빈 침상)은 그대로 둔다. 맘몬 구역(RB)도 2026-12-24 사용자 지시로 규칙이 풀려 같은 받침을 쓴다.
const CLUE={workbench:'wood',cabinet:'wood',crate:'stone',statue:'stone',stump:'rock'};
//  길 표식: 돌아가는 자리(부서진 비석 더미) → 반쯤 열린 문, 다음 자리(비석) → 빛이 드는 문, 저장·길목 등(맨 불꽃 화로) → 유리 등.
const MARK={back:['obelisk','back'],portal:['obelisk','next'],save:['brazier','save'],lamp:['brazier','lamp']};
function clueOf(p,r){if(!p||!D.clue)return p;const k=Object.prototype.hasOwnProperty.call(MARK,p.samongR103)?MARK[p.samongR103]:null,mark=k&&k[0]===p.r74Prop?k[1]:null,own=!mark&&(p.r115Clue||p.r115Stmt!==undefined||p.r115Book)?CLUE[p.r74Prop]:null;if(!mark&&!own)return p;
 const id=zoneOf(r),w=D.clue[mark||D.zone[id]?.clue||own];if(!w)return p;
 if(!readyImage(w[0])){askChest();return p;}let q=boxes.get(p);if(!q){q={};boxes.set(p,q);}Object.assign(q,p,{path:w[0],height:w[1]});
 /* 있기만 해도 옛 그림을 다시 고르는 덧씌우기가 있어 아예 뺀다: r74Prop·r81NativeSkin(R81), 길 표식의 samongR103(R303 이 무너진 계단·포탈로 갈아 끼움). 판정·이름표는 원래 물건을 본다 */
 delete q.r74Prop;delete q.r81NativeSkin;if(mark)delete q.samongR103;return q;}

// ---- 그리기 -----------------------------------------------------------------------------------
const FILTER=D.filter||'none';
//  줄: [매인 x, 매인 y, 색, 폭(zoom 1 의 px), 진하기, [[x0,y0,z0,x1,y1,z1,늘어짐]…]] — 높이 z 는 칸 단위
function wire(p){const[ax,ay,color,w,a,L]=p.wire,t=typeof time==='number'?time:0,z=typeof zoom==='number'&&zoom>0?zoom:1,s=window.__STORYWORLD_SIGHT24__;if(s?.enabled&&typeof s.pointVisible==='function'&&!s.pointVisible(ax,ay))return;
 const at=(x,y,h)=>{const q=project(x,y);return[q.x,q.y-h*41.64*z];},go=()=>{ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=color;ctx.lineWidth=Math.max(.6,w*z);ctx.lineCap='round';ctx.beginPath();for(let i=0;i<L.length;i++){const[A,C,B]=wireAt(p.wire,i,t).map(v=>at(...v));ctx.moveTo(A[0],A[1]);ctx.quadraticCurveTo(C[0],C[1],B[0],B[1]);}ctx.stroke();ctx.restore();};stats.drawn++;
 return ctx.scope?ctx.scope({id:p.id,kind:'prop',x:ax,y:ay,groundAligned:false,alive:false,presentationOnly:true},go):go();}
const FPS=9,cell=p=>{const t=typeof time==='number'&&Number.isFinite(time)?time:0,n=p.seq.length;return still()?p.seq[0]:p.seq[((Math.floor(t*(p.fps||FPS)+p.beat)%n)+n)%n];};
//  한 번만 움직이는 것: 다가온 때(게임 시간)를 적어 두고 칸을 차례로 넘긴다. 끝 칸에 닿으면 이번 실행 동안 그대로다(되감기·되풀이 없음). '움직임 줄이기'면 끝 칸으로 바로
const STEP=.43,JOLT=.4,played=new Map();
function onceAt(p){const n=p.once.length-1,t=typeof time==='number'&&Number.isFinite(time)?time:0;let s=played.get(p.id);if(s===undefined){if(typeof player==='undefined'||!player||!(Math.hypot(player.x-p.gx,player.y-p.gy)<=p.near)||!readyImage(p.path))return 0;played.set(p.id,s=t);}
 p.shift=0;if(s===Infinity)return n;const u=t-s+1e-6,E=p.ends[n-1];if(still()||u<0||u>=E+JOLT){played.set(p.id,Infinity);return n;}
 /* 무거운 것은 끝 칸에 닿는 순간 좌우로 짧게 떨다 멎는다 */if(u>=E){const k=(u-E)/JOLT;p.shift=p.jolt*Math.cos(k*Math.PI*5)*(1-k)**2;return n;}return p.ends.findIndex(e=>u<e);}
function paint(p){if(p.wire)return wire(p);if(p.once){const f=p.once[onceAt(p)];p={...p,path:f.path,frame:f.frame};}if(p.seq){const f=cell(p);p={...p,path:f.path,frame:f.frame};}if(p.calm&&!tremble(typeof time==='number'?time:0)&&readyImage(p.calm.path))p=p.calm;const z=typeof zoom==='number'&&zoom>0?zoom:1,q=project(p.gx,p.gy),x=q.x+(p.shift||0)*z,y=q.y+(p.base-p.up)*z;
 if(x+p.right*z<-8||x-p.left*z>W+8||y<-8||y-p.height*z>H+8)return;
 const s=window.__STORYWORLD_SIGHT24__;if(s?.enabled&&typeof s.pointVisible==='function'&&!s.pointVisible(p.gx,p.gy))return;
 const h=project(player.x,player.y),front=p.gx+p.gy>player.x+player.y+.2&&(!p.front||player.x<p.front[0]-.05&&player.y<p.front[1]-.05),tall=p.height-p.base>40,over=front&&tall&&h.x>x-p.left*z-6&&h.x<x+p.right*z+6&&h.y-20*z>y-p.height*z&&h.y-52*z<y;
 /* 시계가 있는 방의 등은 바닥 빛과 함께 가라앉는다(밝기는 다섯 단계로만 — 필터 가짓수를 늘리지 않게) */const k=p.lit?Math.round(dimAt(typeof time==='number'?time:0)*5)/5:1,f=p.tint||FILTER;
 const go=()=>drawAssetFrame3(p.path,p.frame,x,y,p.height*z,{alpha:over?.42:1,filter:k<1?(f==='none'?'':f+' ')+'brightness('+(.45+.55*k).toFixed(2)+')':f,flip:p.flip});stats.drawn++;
 /* 벽에 거는 것은 문(R83)·벽걸이(R1441)와 같은 '세로 월드 평면'에 싣는다: 벽 면과 깊이가 맞아 묻히지 않는다 */
 const plane=p.wall==='n'?{ax:p.gx-1,ay:p.gy+.02,bx:p.gx+1,by:p.gy+.02}:p.wall==='w'?{ax:p.gx+.02,ay:p.gy-1,bx:p.gx+.02,by:p.gy+1}:null;
 return ctx.scope?ctx.scope(plane?{id:p.id,kind:'prop',x:p.gx,y:p.gy,bodyPath:p.path,alive:true,presentationOnly:true,frontR1747:p.front,r83DoorPlane:plane}:{id:p.id,kind:'prop',x:p.bx,y:p.by,bodyPath:p.path,groundAligned:false,alive:false,presentationOnly:true,frontR1747:p.front},go):go();}
/* 이 구역에서 그리지 않는 것: R523 이 방 이름만 보고 붙인 일반 가구(장면 가구와 겹친다), 빌려 온 본편 지역의 공통 장식(regionalDecoration — 은 봉인 기둥·돌탑). 판정 없는 그림이라 길은 그대로다 */
const swap=p=>{try{const z=specOf(typeof room!=='undefined'?room:null);return !z||!!z.furniture;}catch(e){fail(e);return true;}};
function wrapProp(){if(typeof drawProp!=='function')return;const base=drawProp;drawProp=function(p,...a){if(p&&p.r1620){try{paint(p);}catch(e){fail(e);}return;}
 if(p&&p.r1620Chest){try{p=chestDraw(p);}catch(e){fail(e);}}
 if(p&&(p.r523Room||p.regionalDecoration)&&!swap(p))return;return base.apply(this,[p,...a]);};}
function looks(){try{const R=window.__STORYWORLD_TILES_R118__?.regions;if(R&&prefs.on)for(const[k,v]of Object.entries(D.look||{}))R[k]=v;}catch(e){fail(e);}}
//  재질 손질(지역에 들어와 R118 이 그림을 입힌 뒤 한 번씩):
//  · 벽 그림 높이 — 벽 조각이 길쭉한 지역 묶음(forge, wallRect 85x291)은 벽 그림이 위아래로 3.4배 늘어나 아래 20% 만 보였다 → 바닥과 같은 크기(4.5칸)로 되돌린다.
//  · 방 밖 바닥 — 같은 바닥 그림이 벽 너머까지 이어져 방 모양이 흐려졌다 → 어둡게 가라앉힌다.
function wallScale(r,z){try{const R=window.__STORYWORLD_PHASE1__?.controller?.state?.three;if(!R)return;const t=R.wallMaterial?.map,q=r.exploration?.surface?.art?.wallRect,b=R.backgroundMaterial;
 if(t?.userData?.r118Tile&&!t.userData.r1620&&q){t.userData.r1620=true;const k=q[3]/q[2];if(k>1.05||k<.95){t.repeat.y*=k;stats.wallTex=(stats.wallTex||0)+1;}}
 if(b?.map?.userData?.r118Tile&&!b.map.userData.r1620out){b.map.userData.r1620out=true;b.color?.setHex?.(z.outside??0x3a383c);}}catch(e){fail(e);}}
function wrapDraw(){if(typeof draw!=='function')return;const base=draw;draw=function(...a){frameNo++;let r=null,m=null;try{r=typeof room!=='undefined'?room:null;m=r?rowsOf(r):null;if(m)prime(m);}catch(e){fail(e);m=null;}
 let list=null;try{list=m?r.props.filter(p=>!hideOf(p,m.z)):null;if(prefs.on&&(D.chest||D.clue)&&samong(r)){const src=list||r.props,q=src.map(p=>{const c=chestOf(p);return c===p?clueOf(p,r):c;});if(q.some((p,i)=>p!==src[i]))list=q;}}catch(e){fail(e);list=m?r.props.slice():null;}
 if(!list)return base.apply(this,a);if(m?.z.look)wallScale(r,m.z);
 const original=r.props,stains=r.r299Decals;r.props=m?list.concat(m.rows):list;if(m&&stains?.length&&!m.z.stain)r.r299Decals=[];/* R299 가 아무 데나 까는 핏자국 — 장면에 피가 있는 구역만 stain:true */
 try{return base.apply(this,a);}finally{r.props=original;if(stains)r.r299Decals=stains;}};}

// ---- 막힘 -------------------------------------------------------------------------------------
const inBox=(b,x,y,r)=>x>b[0]-r&&x<b[2]+r&&y>b[1]-r&&y<b[3]+r;
function wrapBlocked(){if(typeof blocked!=='function')return;const base=blocked;blocked=function(x,y,r=.27,where=(typeof room!=='undefined'?room:null)){if(base.call(this,x,y,r,where))return true;try{const m=where?rowsOf(where):null;if(m)for(const b of m.boxes)if(inBox(b,x,y,r))return true;}catch(e){fail(e);}return false;};}
function eject(r,m){const all=[player,...(r.enemies||[]).filter(e=>e&&e.hp>0)];for(const e of all)for(const b of m.boxes){if(!inBox(b,e.x,e.y,.2))continue;const c=[[b[0]-.45,e.y],[b[2]+.45,e.y],[e.x,b[1]-.45],[e.x,b[3]+.45]].filter(([x,y])=>!blocked(x,y,.3,r)).sort((p,q)=>Math.hypot(p[0]-e.x,p[1]-e.y)-Math.hypot(q[0]-e.x,q[1]-e.y))[0];if(c){e.x=c[0];e.y=c[1];if(e.homeX!=null&&inBox(b,e.homeX,e.homeY,.2)){e.homeX=c[0];e.homeY=c[1];}stats.ejected++;}}}
let clock=0;function wrapTick(){if(typeof tick!=='function')return;const base=tick;tick=function(...a){const out=base.apply(this,a);try{const t=typeof time==='number'?time:0,r=typeof room!=='undefined'?room:null,m=r?rowsOf(r):null;if(m?.live)for(const f of m.live)f(t);if(t-clock>.4||t<clock){clock=t;if(m&&m.boxes.length)eject(r,m);if(m&&!m.hid){for(const p of r.props)if(hideOf(p,m.z)&&!p.r303Hide){p.r303Hide='r1620';stats.hidden++;}}}}catch(e){fail(e);}return out;};}

// ---- 바닥에 붙는 것(깔개·발밑 그늘) + 벽 윗면 ------------------------------------------------------
const pics=new Map();
const RETRY=[700,2500,8000];/* R1631: 받기가 끊기면 세 번 더 받고, 그래도 안 오면 구역에 다시 들어올 때 새로 받는다 */
function pic(path){let q=pics.get(path);if(!q)pics.set(path,q={im:null,ready:false,busy:false,tries:0,wait:[]});if(!q.ready&&!q.busy){q.tries=0;fetchPic(q,path);}return q;}
function fetchPic(q,path){const im=new Image();q.busy=true;q.im=im;im.decoding='async';im.onload=()=>{q.busy=false;q.ready=true;for(const f of q.wait.splice(0))try{f(im);}catch(e){fail(e);}};
 im.onerror=()=>{const ms=RETRY[q.tries++];if(ms&&typeof setTimeout==='function'){setTimeout(()=>fetchPic(q,path),ms);return;}q.busy=false;q.wait.length=0;fail(Error('r1620 '+path));};im.src=path;}
function shade(T,rects,A,soft){const pos=[],col=[],idx=[];let n=0;// 네모 발밑 그늘: 안쪽은 어둡고 바깥으로 풀리는 9칸 판
 for(const [x0,y0,x1,y1,a=1] of rects){const sx=Math.min(soft,(x1-x0)/2),sy=Math.min(soft,(y1-y0)/2),X=[x0-soft,x0+sx*.5,x1-sx*.5,x1+soft],Y=[y0-soft,y0+sy*.5,y1-sy*.5,y1+soft];
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){pos.push(X[i],0,Y[j]);const e=(i===0||i===3||j===0||j===3)?0:A*a;col.push(0,0,0,e);}
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){const c=n+j*4+i;const flip=(i===0&&j===0)||(i===2&&j===2);if(flip)idx.push(c,c+4,c+5,c,c+5,c+1);else idx.push(c,c+4,c+1,c+1,c+4,c+5);}n+=16;}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setIndex(idx);g.computeBoundingSphere();return g;}
function strips(T,lines){const pos=[],col=[],idx=[];let n=0;const c=new T.Color();// 리본·전선·금: 점들을 잇는 납작한 띠. [색, 폭, 진하기, [x,y,x,y…], 끝에서 가늘어지는 정도]
 for(const [hex,w,a,P,tip=0] of lines){const k=P.length/2;if(k<2)continue;c.setHex(hex);for(let i=0;i<k;i++){const x=P[2*i],y=P[2*i+1],i0=Math.max(0,i-1),i1=Math.min(k-1,i+1);let dx=P[2*i1]-P[2*i0],dy=P[2*i1+1]-P[2*i0+1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const h=w/2*(1-tip*i/(k-1));pos.push(x-dy*h,0,y+dx*h,x+dy*h,0,y-dx*h);col.push(c.r,c.g,c.b,a,c.r,c.g,c.b,a);if(i)idx.push(n+2*i-2,n+2*i-1,n+2*i,n+2*i-1,n+2*i+1,n+2*i);}n+=2*k;}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setIndex(idx);g.computeBoundingSphere();return g;}
//  기둥 덩어리 block = [옆면 그림, 윗면 그림, x0, y0, x1, y1, 높이]: 벽 조각 넷으로 선 속 빈 기둥을 상자 하나로 감싼다. 벽 조각은 저마다 높이가 달라(3.3~3.7칸)
//  뚜껑을 그림으로 얹으면 밑이 벌어지고 결이 어긋났다. 벽처럼 깊이를 쓰고, 영웅이 뒤에 서면 옆면과 윗면이 함께 열린다(R89 가 이름으로 알아본다). 옆면 그림은 남·동 두 면에 한 장씩.
function blocks(r,m){const T=r.T,own=o=>{r.spatialResources?.add(o);return o;},out=[];
 for(const [side,top,x0,y0,x1,y1,h]of m.z.block||[]){const pos=[],uv=[],col=[],idx=[],quad=(P,k)=>{const n=pos.length/3;for(const p of P)pos.push(...p);uv.push(0,0,1,0,1,1,0,1);for(let i=0;i<4;i++)col.push(k,k,k);idx.push(n,n+1,n+2,n,n+2,n+3);};
  quad([[x0,0,y1],[x1,0,y1],[x1,h,y1],[x0,h,y1]],1);quad([[x1,0,y1],[x1,0,y0],[x1,h,y0],[x1,h,y1]],.80);quad([[x0,h,y1],[x1,h,y1],[x1,h,y0],[x0,h,y0]],1);/* 빛은 왼쪽 위에서 온다: 동쪽 면은 조금 어둡다 */
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.addGroup(0,12,0);g.addGroup(12,6,1);g.computeVertexNormals();g.computeBoundingSphere();
  const mats=[side,top].map(path=>{const mat=own(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));try{if(r.sightState24)window.StoryPhase1?.attachSight24?.(mat,r.sightState24);}catch(_){}return mat;}),me=new T.Mesh(own(g),mats);
  me.name='r1620-block';me.layers.set(2);me.userData.presentationOnly=true;me.userData.r1620=true;me.visible=false;let left=2;/* 두 그림이 다 와야 보인다: 그 전에는 원래 벽이 서 있다 */
  [side,top].forEach((path,i)=>{const q=pic(path),set=im=>{if(r.disposed)return;const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=Math.min(8,r.renderer?.capabilities?.getMaxAnisotropy?.()||1);t.needsUpdate=true;own(t);mats[i].map=t;mats[i].needsUpdate=true;if(!--left)me.visible=true;};q.ready?set(q.im):q.wait.push(set);});
  out.push(me);stats.meshes++;}
 return out;}
//  벽 쪽 바닥 어둠: 방 네모마다 [x0,y0,x1,y1, 번지는 너비, 벽에서의 진하기] — 벽에서 멀어질수록 부드럽게 풀린다
function vignette(T,rows,hex){const pos=[],col=[],idx=[],K=[0,.12,.28,.5,.75,1],c=new T.Color(hex);let n=0;for(const[x0,y0,x1,y1,w,a]of rows){const ax=(p,q)=>[...K.map(k=>p+k*w),...K.map(k=>q-k*w).reverse()],X=ax(x0,x1),Y=ax(y0,y1),e=(v,p,q)=>{const d=Math.max(0,Math.min(1,Math.min(v-p,q-v)/w)),s=1-d;return s*s*(3-2*s);},N=X.length;
  for(const y of Y)for(const x of X){pos.push(x,0,y);col.push(c.r,c.g,c.b,a*(1-(1-e(x,x0,x1))*(1-e(y,y0,y1))));}for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const q=n+j*N+i;idx.push(q,q+N,q+1,q+1,q+N,q+N+1);}n+=N*N;}
 return shell(T,pos,col,4,idx);}
//  바닥 모양대로 번지는 어둠 edge = [너비, 벽에서의 진하기]: 바닥 칸이 아닌 곳까지의 거리로 잰다. 둥근 마당·미로·이어진 방에서도 네모 띠가 생기지 않는다
function edgeOf(L,[w,a]){const C=L?.floorCells||[],R=Math.ceil(w)+1;let x0=1/0,y0=1/0,x1=-1/0,y1=-1/0;for(const[x,y]of C){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
 if(!C.length)return{cells:0,list:C,at:()=>0};x0-=R;y0-=R;const W=x1-x0+R+1,H=y1-y0+R+1,on=new Uint8Array(W*H);for(const[x,y]of C)on[(y-y0)*W+x-x0]=1;
 const at=(x,y)=>{let d=w*w;const i0=Math.floor(x-w),i1=Math.floor(x+w),j0=Math.floor(y-w),j1=Math.floor(y+w);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const p=i-x0,q=j-y0;if(p>=0&&q>=0&&p<W&&q<H&&on[q*W+p])continue;const dx=Math.max(i-x,0,x-i-1),dy=Math.max(j-y,0,y-j-1),e=dx*dx+dy*dy;if(e<d)d=e;}const s=1-Math.sqrt(d)/w;return a*s*s*(3-2*s);};
 return{cells:C.length,list:C,at};}
function edgeMesh(T,L,q,hex){const E=edgeOf(L,q),k=q[0]<3?2:1,pos=[],col=[],idx=[],seen=new Map(),c=new T.Color(hex),v=(x,y)=>{const n=x*4096+y;let i=seen.get(n);if(i===undefined){i=pos.length/3;seen.set(n,i);pos.push(x/k,0,y/k);col.push(c.r,c.g,c.b,E.at(x/k,y/k));}return i;};
 for(const[x,y]of E.list)for(let i=0;i<k;i++)for(let j=0;j<k;j++){const X=x*k+i,Y=y*k+j,p=v(X,Y),r=v(X+1,Y),s=v(X,Y+1),t=v(X+1,Y+1);if(col[4*p+3]+col[4*r+3]+col[4*s+3]+col[4*t+3]<=.004)continue;/* 대각선은 밝기가 비슷한 두 모서리를 잇는다 */if(Math.abs(col[4*p+3]-col[4*t+3])<Math.abs(col[4*r+3]-col[4*s+3]))idx.push(p,s,t,p,t,r);else idx.push(p,s,r,r,s,t);}
 return shell(T,pos,col,4,idx);}
//  모이는 빛: [x, y, 반지름 x, 반지름 y, 색, 세기] — 화면에 더하는 빛이라 세기는 화면 밝기 기준. 가운데에서 가장자리로 부드럽게 사라진다
function pools(T,rows){const pos=[],col=[],idx=[],R=10,S=36,c=new T.Color(),h=new T.Color();let n=0;for(const[x,y,rx,ry,hex,a]of rows){h.set(hex);const q=h.getRGB({r:0,g:0,b:0},T.SRGBColorSpace);for(let j=0;j<=R;j++){const u=j/R,f=a*(1-u*u)**2;c.setRGB(q.r*f,q.g*f,q.b*f,T.SRGBColorSpace);for(let i=0;i<S;i++){const g=i/S*Math.PI*2;pos.push(x+Math.cos(g)*rx*u,0,y+Math.sin(g)*ry*u);col.push(c.r,c.g,c.b);}}
  for(let j=0;j<R;j++)for(let i=0;i<S;i++){const p=n+j*S+i,k=n+j*S+(i+1)%S;idx.push(p,p+S,k,k,p+S,k+S);}n+=(R+1)*S;}return shell(T,pos,col,3,idx);}
function shell(T,pos,col,k,idx){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,k));g.setIndex(idx);g.computeBoundingSphere();return g;}
//  비단 끈: 폭을 따라 다섯 점(가장자리·결·가운데·결·가장자리)이고 늘 보는 쪽을 향한 납작한 검은 띠. 꼬인 자리는 좁아지고, 뒤집힌 면은 조금 더 어둡고,
//  결을 따라 가는 윤기 한 줄이 흐른다. 진하기는 꼭짓점마다 다르다(사라지는 끝, 영웅 앞).
const EYE=[1,1,.8165],ACROSS=[1,.42,0,-.42,-1],SHEEN=[.10,.62,.20,.44,0];
function satin(T,rows,tone){const N=SEG+1,K=ACROSS.length,n=rows.length*N*K,pos=new Float32Array(n*3),col=new Float32Array(n*4),idx=[],c=new T.Color(),rgb=h=>new T.Color(h).getRGB({r:0,g:0,b:0},T.SRGBColorSpace),lo=rgb(tone?.[0]??'#0c080c'),hi=rgb(tone?.[1]??'#5b4652'),dir=[],base=new Float32Array(n*3);
 rows.forEach((q,k)=>{const t=[q[3]-q[0],q[4]-q[1],q[5]-q[2]];let d=[t[1]*EYE[2]-t[2]*EYE[1],t[2]*EYE[0]-t[0]*EYE[2],t[0]*EYE[1]-t[1]*EYE[0]];const l=Math.hypot(...d)||1,up=d[2]*41.64-(d[0]+d[1])*17<0?-1:1;dir.push(d.map(v=>v/l*up/2));
  sashAt(q,null,null).forEach((s,i)=>{const lit=s.face>0?.55+.45*Math.abs(s.face):.30,g=(s.face>0?1:.55)*(.86+.14*Math.sin(i*2.7+k));
   for(let j=0;j<K;j++){const u=Math.max(0,Math.min(1,SHEEN[s.face>0?j:K-1-j]*lit*g+(j===2?.06:0))),o=((k*N+i)*K+j)*3;c.setRGB(lo.r+(hi.r-lo.r)*u,lo.g+(hi.g-lo.g)*u,lo.b+(hi.b-lo.b)*u,T.SRGBColorSpace);base[o]=c.r;base[o+1]=c.g;base[o+2]=c.b;
    if(i&&j){const b=(k*N+i)*K+j,a=b-K;idx.push(a-1,a,b-1,a,b,b-1);}}});});
 const put=(t,hero)=>{let w=0,v=0,o=0;rows.forEach((q,k)=>{const P=ribbonAt(q,t),S=sashAt(q,hero,t),d=dir[k];for(let i=0;i<N;i++)for(let j=0;j<K;j++){const p=P[i],m=ACROSS[j]*S[i].w;pos[w++]=p[0]+m*d[0];pos[w++]=p[2]+m*d[2];pos[w++]=p[1]+m*d[1];col[v++]=base[o++];col[v++]=base[o++];col[v++]=base[o++];col[v++]=S[i].a;}});};put(null,null);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(col,4).setUsage(T.DynamicDrawUsage));g.setIndex(idx);g.computeBoundingSphere();return{g,put};}
//  초침 [x, y, 가운데 높이, 길이, 벽(n|w)]: 시계 얼굴 바로 앞의 가는 바늘
function needles(T,rows){const pos=new Float32Array(rows.length*12),idx=rows.flatMap((_,k)=>[4*k,4*k+1,4*k+2,4*k,4*k+2,4*k+3]),put=t=>{let w=0;for(const q of rows){const a=handAt(q,t),s=Math.sin(a),c=Math.cos(a);for(const[l,h]of[[-.24,-.011],[-.24,.011],[.84,.006],[.84,-.006]]){const u=s*l*q[3]+c*h,v=c*l*q[3]-s*h;pos[w++]=q[0]+(q[4]==='w'?0:u);pos[w++]=q[2]+v;pos[w++]=q[1]-(q[4]==='w'?u:0);}}};put(0);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setIndex(idx);g.computeBoundingSphere();return{g,put};}
function flat(r,m){const T=r.T,G=new T.Group();G.name='r1620-floor';G.userData.r1620=true;const own=o=>{r.spatialResources?.add(o);return o;};
 const add=(g,mat,y,order,name)=>{try{if(r.sightState24)window.StoryPhase1?.attachSight24?.(mat,r.sightState24);}catch(_){}const me=new T.Mesh(own(g),own(mat));me.name=name;me.position.y=y;me.layers.set(2);me.renderOrder=order;me.userData.presentationOnly=true;me.userData.r1620=true;G.add(me);stats.meshes++;return me;};
 const base={transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,polygonOffset:true};
 /* R1748: 층(z)이 같으면 자료에 나중에 적은 것이 위. 차례를 안 적으면 Three 가 가운데가 먼 판부터 그려, 구역을 덮는 눈밭·광택 밑에 눈더미·전찻길·물웅덩이가 묻혔다 */for(const [i,d] of (m.z.decal||[]).entries()){const [path,x0,y0,x1,y1]=d,o=d[5]||{},u=o.turn?[[0,1],[0,0],[1,0],[1,1]]:[[0,1],[1,1],[1,0],[0,0]],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x0,0,y0,x1,0,y0,x1,0,y1,x0,0,y1],3));g.setAttribute('uv',new T.Float32BufferAttribute(u.flat(),2));g.setIndex([0,2,1,0,3,2]);g.computeBoundingSphere();
  const mat=new T.MeshBasicMaterial({...base,color:new T.Color(o.color??0xffffff),opacity:0,polygonOffsetFactor:-2-(o.z||0)}),me=add(g,mat,.012+.004*(o.z||0),-24+(o.z||0)+i*1e-4,'r1620-decal');if(o.raw)me.userData.r1055Skip=true;/* 눈처럼 흰빛이 주인공인 깔개: 먹빛 종이색(R1055)을 거치면 모래처럼 누렇게 가라앉는다. 등불 빛(R451)은 그대로 받는다 */const q=pic(path),set=im=>{if(r.disposed)return;const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=Math.min(8,r.renderer?.capabilities?.getMaxAnisotropy?.()||1);t.needsUpdate=true;own(t);mat.map=t;mat.opacity=o.a??1;mat.needsUpdate=true;};q.ready?set(q.im):q.wait.push(set);}
 if((m.z.line||[]).length)add(strips(T,m.z.line),new T.MeshBasicMaterial({...base,vertexColors:true,polygonOffsetFactor:-8}),.034,-15,'r1620-line');
 const solid={side:T.DoubleSide,toneMapped:false},live=[];if(m.z.vig?.length)add(vignette(T,m.z.vig,m.z.dark??0x050304),new T.MeshBasicMaterial({...base,vertexColors:true,polygonOffsetFactor:-1}),.006,-26,'r1620-vig');
 if(m.z.edge)add(edgeMesh(T,m.L,m.z.edge,m.z.dark??0x050304),new T.MeshBasicMaterial({...base,vertexColors:true,polygonOffsetFactor:-1}),.006,-26,'r1620-vig');
 if(m.z.glow?.length){const me=add(pools(T,m.z.glow),new T.MeshBasicMaterial({...base,vertexColors:true,blending:T.AdditiveBlending,polygonOffsetFactor:-9}),.036,-14,'r1620-glow');/* 시계가 있는 방만: 멎는 동안 가라앉는다 */if(m.z.hand?.length){const v=m.z.vig?.[0],g=v&&new T.BufferGeometry();let hush=null;if(g){g.setAttribute('position',new T.Float32BufferAttribute([v[0],0,v[1],v[2],0,v[1],v[2],0,v[3],v[0],0,v[3]],3));g.setIndex([0,2,1,0,3,2]);g.computeBoundingSphere();hush=add(g,new T.MeshBasicMaterial({...base,color:new T.Color(m.z.dark??0x050304),opacity:0,polygonOffsetFactor:-1}),.007,-25,'r1620-hush');hush.visible=false;}
  let at=1;live.push(t=>{const k=dimAt(t);if(k===at)return;at=k;me.material.color.setScalar(k);if(hush){hush.visible=k<1;hush.material.opacity=(1-k)*.38;}});}}
 if(m.z.ribbon?.length){const q=satin(T,m.z.ribbon,m.z.satin),me=add(q.g,new T.MeshBasicMaterial({...solid,vertexColors:true,transparent:true,depthWrite:false}),0,-13,'r1620-ribbon');let at=-1;live.push(t=>{if(Math.abs(t-at)<1/40)return;at=t;q.put(t,typeof player!=='undefined'?player:null);me.geometry.attributes.position.needsUpdate=true;me.geometry.attributes.color.needsUpdate=true;});}
 if(m.z.hand?.length){const q=needles(T,m.z.hand),me=add(q.g,new T.MeshBasicMaterial({...solid,color:new T.Color(0x9c2026)}),0,-12,'r1620-hand');let at=-1;live.push(t=>{const n=beats(t);if(n===at)return;at=n;q.put(t);me.geometry.attributes.position.needsUpdate=true;});}
 m.live=live;
 const feet=[];for(const p of m.rows){const a=D.art[p.r1620];for(const f of a?.[7]||[])feet.push(p.flip?[p.gx+f[1],p.gy+f[0],p.gx+f[3],p.gy+f[2],f[4]]:[p.gx+f[0],p.gy+f[1],p.gx+f[2],p.gy+f[3],f[4]]);}for(const f of m.z.shade||[])feet.push(f);
 if(feet.length)add(shade(T,feet,D.shade?.a??.5,D.shade?.soft??.28),new T.MeshBasicMaterial({...base,vertexColors:true,polygonOffsetFactor:-6}),.03,-16,'r1620-shade');
 return G.children.length?G:null;}
function cap(r,z){const c=z.cap,m=r.wallCapMaterial61;if(!c||!m)return;if(c.color!=null)m.color?.setHex?.(c.color);if(c.plain)m.map=null;m.needsUpdate=true;}
function wrapSpatial(){const C=window.StoryPhase1?.ThreeRenderer?.prototype;if(!C?.createSpatial)return;const base=C.createSpatial;C.createSpatial=function(asset,art,...a){const out=base.call(this,asset,art,...a);try{const r=typeof room!=='undefined'?room:null,m=r&&r.exploration?.surface?.art?.path===art?.path?rowsOf(r):null;if(m)prime(m);/* 불러오는 동안 묶음 그림을 먼저 부른다 */if(samong(r)&&prefs.on)askChest();if(m&&this.spatialRoot){const g=flat(this,m);if(g)this.spatialRoot.add(g);for(const o of blocks(this,m))this.spatialRoot.add(o);cap(this,m.z);}}catch(e){fail(e);}return out;};}
//  다른 덧씌우기가 모두 읽히고 자리 잡은 뒤(화면 준비 다음 순서)에 맨 바깥으로 감싼다 — 태그 순서에 기대지 않는다. 덧씌운 그림자·좌우 뒤집기가 이 조형물에 붙지 않는다.
let installed=false;function install(){if(installed)return;installed=true;for(const f of[looks,wrapProp,wrapDraw,wrapBlocked,wrapTick,wrapSpatial])try{f();}catch(e){fail(e);}}
if(typeof document!=='undefined'&&document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(install,0),{once:true});else install();
function set(o){for(const k of['on','seats'])if(o&&typeof o[k]==='boolean')prefs[k]=o[k];try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
window.__STORYWORLD_SAMONG_SET_R1620__=Object.freeze({revision:REV,data:D,specOf,rowsOf,hideOf,keyOf,lamps,set,motion:Object.freeze({ribbon:ribbonAt,sash:sashAt,wire:wireAt,hand:handAt,dim:dimAt}),register:k=>{merge(k);props3d();looks();},edge:edgeOf,
 inspect:()=>{const r=typeof room!=='undefined'?room:null,m=r?rowsOf(r):null;return{revision:REV,prefs:{...prefs},stats:{...stats},lastError,zone:keyOf(r),placed:m?m.rows.length:0,boxes:m?m.boxes.length:0};}});
})();
