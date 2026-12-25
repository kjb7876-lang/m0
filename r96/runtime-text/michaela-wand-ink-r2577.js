// R2577 미카엘라 장미 먹 — 지팡이를 휘두르면 하트가 쓸고 간 자리에, 칼을 쓰는 영웅과 같은 굵은 붓 자국(R1618)을 미카엘라의 장미빛으로 깐다.
//  · 전에는 지팡이가 초당 15~49m 로 도는데도 아무 자취가 없어, 네 타와 Q·E·R 의 큰 휘두름이 팔만 움직인 것처럼 보였다.
//  · 뼈대(R1600)가 그 장면에 놓은 지팡이 자리를 그대로 읽는다. 이어 치기에서는 한쪽으로 쓸고 가는 동안에만, 기술에서는 크게 휘두르는 동안에만 긋는다(드는 동작·걷기·막기·맞기에는 없다).
//  · 몸 앞은 .28, 그 밖은 .66(R1475 의 설정값을 따름). 판정·시간·입력·자세는 읽기만 한다. 무한의 탑과 배치 영웅에는 없다.
(()=>{'use strict';
if(window.__STORYWORLD_MICHAELA_WAND_INK_R2577__)return;const Q=window.__STORYWORLD_HERO_SHADE_R1617__?.kit,{makeTrail:make,sweepOf}=window.__STORYWORLD_HERO_LOOK_R1600__||{},RIG=window.__STORYWORLD_HERO_RIG_R1600__;if(!Q||!make||!sweepOf||!RIG)return;
const REV='R2577-michaela-wand-ink-1',KEY='storyworld.r2577.wand',{hypot,abs}=Math,{clamp,G,host,clock,actor}=Q;
// main 의 .22배가 붓털의 바탕빛이 된다(R1618 셰이더) → 풀밭 위에서도 장미빛이 남게 1 보다 크게. r0·r1: 손잡이에서 잰 띠의 안팎(하트 끝 = .58)
const CFG=Object.freeze({dark:[.20,.01,.09],main:[1.75,.12,.80],hot:[1,.90,.95],a:.60,life:.13,ink:Object.freeze({r0:.04,r1:.80,ink:[.40,.012,.18],edge:[1,.60,.82],life:.24,wash:.22,fold:-.4/* 한 타가 한 획이다: 옆에서 돌려 내리찍는 타에서도 붓을 떼지 않는다 */})});
// from: 첫 타는 옆으로 돌려 세운 뒤 내리찍는다 → 내리찍는 데서부터 긋는다(돌리는 데부터 그으면 띠가 꺾여 두 조각으로 보인다)
const CUT=Object.freeze({on:5,skill:8,full:7,gap:.1,rest:1.2,from:Object.freeze([-.058])});
let on=G(()=>localStorage.getItem(KEY),null)!=='off',L=null;const stats={cuts:0,points:0,frames:0,built:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
function build(r,A){const T=r.T,k=A.look,K=CFG.ink;if(k.rig.ix.Weapon===undefined)return null;const trail=make(T,CFG,k.trail.mesh.layers.mask,k.rig);trail.mesh.name='r2577-michaela-wand-ink';stats.built++;return{T,A,trail,rig:k.rig,sweep:sweepOf(RIG,k.rig.motion,K.r0,K.r1),a:[0,0,0],b:[0,0,0],p:[0,0,0],x:0,z:0,t:NaN,hit:9,key:'',cuts:0,since:NaN,warm:false};}
function free(S){S.trail.mesh.removeFromParent();S.trail.mesh.geometry.dispose();S.trail.mesh.material.dispose();}
const wipe=()=>{if(L){L.trail.clear();L.t=NaN;}};
// 처음 휘두르는 순간 멈칫하지 않게, 서 있는 동안 셰이더와 그림을 올려 둔다
function warm(r,now){if(L.warm)return;if(!(now-L.since<CUT.rest*4))L.since=now;if(now-L.since<CUT.rest||!L.trail.inked())return;L.warm=true;const R=r.renderer,m=L.trail.mesh,p=m.parent,s=new L.T.Scene();G(()=>R.initTexture(m.material.uniforms.tB.value));s.add(m);m.visible=true;G(()=>R.compileAsync?R.compileAsync(s,r.camera).catch(()=>{}):R.compile(s,r.camera));m.visible=false;p.add(m);}
function step(scene){const r=host(),now=clock();if(!r||!on||stats.errors>=3||!Number.isFinite(now))return;const A=actor();if(!A||A.id!=='michaela'||!A.look){wipe();return;}
 if(!L||L.A!==A){if(L)free(L);L=build(r,A);if(!L)return;}const m=L.trail.mesh,home=A.look.trail.mesh;if(m.parent!==scene)scene.add(m);if(L.t===now)return;/* 뼈대의 자리 → 장면: 몸과 같은 틀 */m.layers.mask=home.layers.mask;m.position.copy(home.position);m.scale.copy(home.scale);m.updateMatrixWorld(true);
 const {rig,trail}=L,K=CFG.ink,s=rig.state,dt=now-L.t,ok=dt>0&&dt<=CUT.gap&&!rig.root.jump,key=s.kind+s.clip+s.stroke;if(dt<0||rig.root.jump)trail.clear();L.t=now;
 rig.blade(L.a,K.r0);rig.blade(L.b,K.r1);const v=ok?hypot(L.b[0]-L.p[0],L.b[1]-L.p[1],L.b[2]-L.p[2])/dt:0;for(let i=0;i<3;i++)L.p[i]=L.b[i];if(!trail.inked()){trail.draw(now,CFG.life);return;}warm(r,now);
 if(key!==L.key){L.key=key;trail.seed();}const chain=s.kind==='attack',act=chain||s.kind==='skill'&&s.clip!=='Dash',hit=chain?s.t-s.lead:9,W=chain?L.sweep?.[s.stroke]:null;if(hit<L.hit-.05){L.cuts++;stats.cuts++;}L.hit=hit;
 const mt=W?rig.shotTime(s.t)-rig.motion.hit:0,near=!chain?1:W?clamp((mt-Math.max(W[0],CUT.from[s.stroke]??-9))/.02,0,1)*clamp((W[1]+.02-mt)/.04,0,1):0,w=act&&ok?clamp((v-(chain?CUT.on:CUT.skill))/CUT.full,0,1)*near:0;
 if(dt>0){trail.push(L.a,L.b,now,w,0,abs(hit-.04)<.07?.09:.05,L.cuts);if(w>0)stats.points++;}
 m.material.uniforms.uA.value=CFG.a*(A.look.sources[0]?.opacity??1);trail.draw(now,K.life);if(m.visible)stats.frames++;}
Q.each(s=>{try{step(s);}catch(e){fail(e);wipe();}});
window.__STORYWORLD_MICHAELA_WAND_INK_R2577__={revision:REV,CFG,CUT,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on)wipe();return on;},live:()=>!!L?.trail.mesh.visible,trail:()=>L?.trail||null,inspect:()=>({revision:REV,on,live:!!L?.trail.mesh.visible,...stats,lastError})};
})();
