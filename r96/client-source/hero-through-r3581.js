// R3581 난전에서 앞의 몹에 가려진 영웅을 비쳐 보이기.
//  (사용자 2026-12-28 "응너가 추천한방향대로 수요일오전에 작업해줘": 난전에서 잘 보이게)
//  까닭: R350 의 '영웅 다시 보이기'는 2D 몸 명령을 한 번 더 그리는 것이고 이펙트가 덮을 때만 센다. 입체 영웅·입체 몹(기본 화면)에서는 떼가 영웅 앞에 서면 영웅이 통째로 사라졌다.
//  · 영웅보다 앞에 선 적들이 영웅 몸을 3할 넘게 덮으면, 장면을 다 그린 뒤 영웅만 제 색 그대로 옅게(최대 .62) 한 번 더 그린다. 덮이지 않은 곳은 같은 색 위에 같은 색이라 달라지지 않는다.
//  · 깊이만 먼저 그려 몸 안쪽이 겹쳐 비치지 않게 한다. 덮는 만큼 .15초에 걸쳐 나타나고 사라진다. 몹은 옅게 하지 않으므로 누가 때리는지는 그대로 보인다.
//  · 가려지지 않을 때는 적 자리만 세고(그리기 추가 없음), 가려졌을 때만 영웅 두 번을 더 그린다.
//  · R4095: 3D 보스는 서 있는 상자가 아니라 지금 자세의 뼈로 센다(기준 싸움, 사용자 2026-12-31 "응그러면 다크소울이나 하데스쪽느낌으로"). 까닭: 뿌리의 문지기가 앞으로 숙이면 환도가 통째로 사라져도 상자는 옆에 있어 덮인 몫이 0 이었다.
//  · R4115: 3D 보스가 제 몸에 이미 낸 창(R1849, 가장 셀 때 .80)만큼은 덧그리지 않는다. 까닭: 둘이 겹쳐 .92 가 되어, 발록 뒤에 선 환도가 앞에 선 것처럼 진했다.
//  판정·자리·몹 그림은 그대로. 끄기: localStorage storyworld.r3581.through='off'. 미검증: 실제 그래픽카드·휴대폰·자연 플레이.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_THROUGH_R3581__)return;
const REV='R3581-hero-through-1',KEY='storyworld.r3581.through',BIT=1<<28,LAST=8;
const C=Object.freeze({FROM:.3,FULL:.75,MAX:.62,MIN:.4,TAU:.06,WIDE:.42,FRONT:.12,NX:4,NY:6,NEAR:4});
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>v<a?a:v>b?b:v,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
let on=G(()=>localStorage.getItem(KEY),null)!=='off',a=0,at=NaN,cover=0,rest=0,pane=0,hero=null,seek=-9;
const stats={ghosts:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const three=()=>G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);
/** 상자들이 영웅 상자를 덮는 몫(0~1). 격자 점으로 세어 겹쳐 선 몹을 두 번 세지 않는다 */
function covered(b,L){let k=0;for(let i=0;i<C.NX;i++)for(let j=0;j<C.NY;j++){const x=b[0]+(b[2]-b[0])*(i+.5)/C.NX,y=b[1]+(b[3]-b[1])*(j+.5)/C.NY;if(L.some(q=>x>=q[0]&&x<=q[2]&&y>=q[1]&&y<=q[3]))k++;}return k/(C.NX*C.NY);}
const want=c=>c<C.FROM?0:C.MIN+(C.MAX-C.MIN)*clamp((c-C.FROM)/(C.FULL-C.FROM),0,1);
/** 3D 보스의 살: 뼈와 뼈 사이를 이어 만든 상자들. [뼈, 뼈, 앞쪽 굵기, 뒤쪽 굵기](높이 1 = 게임 한 칸) */
const LIMBS=[['head','chest',.3,.42],['chest','hips',.42,.38],['armR','foreR',.24,.22],['foreR','handR',.22,.34],['armL','foreL',.24,.22],['foreL','handL',.22,.34],['hips','shR',.32,.2],['hips','shL',.32,.2],['shR','ftR',.2,.18],['shL','ftL',.2,.18]];
function limbs(e,L){const B=window.__STORYWORLD_BOSS3D_R1590__;if(typeof B?.at!=='function'||!B.takes?.(e))return;const c=three()?.camera,u=c?.projectionMatrix?.elements?.[5]*c?.matrixWorldInverse?.elements?.[5]*H/2;if(!(u>0))return;
 const got={},pt=n=>{if(n in got)return got[n];const p=B.at(e,n),q=p&&project(p.x,p.y),v=q&&[q.x,q.y-(p.h+(p.floor||0))*u];return got[n]=v&&fin(v[0]+v[1])?v:null;};
 for(const [m,n,r0,r1] of LIMBS){const a=pt(m),b=pt(n);if(!a||!b)continue;const k=Math.max(1,Math.min(6,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(u*.3))));for(let i=0;i<=k;i++){const t=i/k,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,r=(r0+(r1-r0)*t)*u;L.push([x-r,y-r,x+r,y+r]);}}}
/** 이 적을 그리는 새 3D 몸이 영웅 자리에 낸 창(0~.8). 모르면 0 */
let seat=null;function paneOf(e){const B=window.__STORYWORLD_BOSS3D_R1590__;if(typeof B?.live!=='function')return 0;const s=String(e.id),see=k=>{const L=B.live(k);if(!L||L.eid!==s||!L.quad?.visible)return null;seat=k;const n=L.quad.material?.uniforms?.uWn?.value;return fin(n)?clamp(n,0,.95):0;};
 const M=typeof B.body==='function'?B.body(e):null,w=M?.quad?.visible?M.quad.material?.uniforms?.uWn?.value:null;/* 같은 보스가 여럿일 때(R4618) */if(fin(w))return clamp(w,0,.95);const v=seat===null?null:see(seat);if(v!==null)return v;for(const k in B.kinds||{}){const n=see(k);if(n!==null)return n;}return 0;}
/** 창이 n 만큼 열렸을 때 합쳐서 w 가 되게 하는 몫 */
const over=(w,n)=>n>0?Math.max(0,1-(1-w)/(1-n)):w;
function measure(){rest=pane=0;const p=G(()=>player,null),r=G(()=>room,null),at0=window.__STORYWORLD_HIT_CENTER_R259__;if(!p||!(p.hp>0)||!Array.isArray(r?.enemies)||r.towerR1431===true||!at0||!G(()=>started,true))return 0;
 const h=actorHeight(),q=project(p.x,p.y);if(!(h>0)||!fin(q?.x+q?.y))return 0;const b=[q.x-h*C.WIDE/2,q.y-h,q.x+h*C.WIDE/2,q.y],L=[],O=[],d=p.x+p.y+C.FRONT;
 for(const e of r.enemies){const from=L.length;if(!(e.hp>0)||!(e.x+e.y>d)||Math.abs(e.x-p.x)+Math.abs(e.y-p.y)>9)continue;const v=at0.centreOf(e);if(!v||!fin(v.cx+v.w+v.top+v.bottom))continue;/* 몸은 상자를 다 채우지 않는다: 양옆 1할, 위 1할을 뺀다 */const x=v.w*.4,y=v.top+(v.bottom-v.top)*.1;if(v.cx+x>b[0]&&v.cx-x<b[2]&&v.bottom>b[1]&&y<b[3])L.push([v.cx-x,y,v.cx+x,v.bottom]);if(Math.hypot(e.x-p.x,e.y-p.y)<C.NEAR)G(()=>limbs(e,L));if(L.length===from)continue;const n=G(()=>paneOf(e),0);if(n>0)pane=Math.max(pane,n);else for(let i=from;i<L.length;i++)O.push(L[i]);}
 if(!L.length)return 0;const c=covered(b,L);rest=pane>0?O.length?covered(b,O):0:c;return c;}
function step(){const t=G(()=>time,0);if(t===at)return;const dt=t>at?Math.min(.1,t-at):.016;at=t;cover=measure();const w=Math.max(want(rest),over(want(cover),pane));a+=(w-a)*(1-Math.exp(-dt/C.TAU));if(w===0&&a<.03)a=0;}
const NAME=/^r1305-.+-3d-shared$/;
function find(s){if(hero&&hero.parent===s&&hero.visible)return hero;const t=G(()=>time,0);if(hero===null&&t>=seek&&t-seek<.3)return null;seek=t;return hero=s.children.find(o=>o.visible&&NAME.test(o.name||''))||null;}
function ghost(gl,base,scene,camera){const h=find(scene);if(!h)return;const undo=[],mats=new Set(),shells=[],put=(o,k,v)=>{undo.push(o,k,o[k]);o[k]=v;};let k=0;
 try{h.traverse(o=>{if(!o.isMesh||!o.layers.mask||o.visible===false)return;const L=[].concat(o.material);if(!L.every(m=>m&&m.transparent&&m.opacity>0))return;for(const m of L)mats.add(m);if(/ink-shell/.test(o.name||'')){shells.push(o);return;}/* 먹 테두리는 색을 그릴 때만 */put(o.layers,'mask',o.layers.mask|BIT);k++;});if(!k)return;
  put(h.layers,'mask',h.layers.mask|BIT);for(const o of scene.children)if(o.isLight&&o.layers.mask&4&&!(o.layers.mask&BIT))put(o.layers,'mask',o.layers.mask|BIT);/* 빛 수가 달라지면 셰이더를 다시 굽는다 */
  put(camera.layers,'mask',BIT);if(gl.autoClear)put(gl,'autoClear',false);gl.clearDepth();
  for(const m of mats)put(m,'colorWrite',false);base.call(gl,scene,camera);for(const o of shells)put(o.layers,'mask',o.layers.mask|BIT);for(const m of mats){m.colorWrite=true;put(m,'opacity',m.opacity*a);}base.call(gl,scene,camera);stats.ghosts++;}
 finally{for(let i=undo.length-3;i>=0;i-=3)undo[i][undo[i+1]]=undo[i+2];}}
const MARK={};
function wrapGL(){const r=three(),gl=r?.renderer;if(!gl||gl.r3581===MARK||typeof gl.render!=='function'||typeof gl.clearDepth!=='function')return;const base=gl.render;
 gl.render=function(scene,camera,...q){const v=base.call(this,scene,camera,...q);if(a>0&&on&&scene===r.scene&&camera===three()?.camera&&camera.layers.mask===LAST)try{ghost(gl,base,scene,camera);}catch(e){fail(e);}return v;};gl.r3581=MARK;}
let installed=false;
function install(){if(installed||typeof draw!=='function')return installed;installed=true;const b=draw,w=function(...q){if(on)try{wrapGL();step();}catch(e){fail(e);}else a=0;return b.apply(this,q);};for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}draw=w;return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
function set(v){on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}if(!on)a=0;return on;}
window.__STORYWORLD_HERO_THROUGH_R3581__=Object.freeze({revision:REV,C,install,set,pure:Object.freeze({covered,want}),inspect:()=>({on,installed,cover:+cover.toFixed(2),alpha:+a.toFixed(3),stats:{...stats},lastError})});
})();
