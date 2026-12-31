// R2576 환도 먹 칼바람 — 기본 베기에서 칼날이 실제로 쓸고 간 자리에, 다른 아홉 영웅과 같은 굵은 먹 띠(R1618)를 환도의 먹과 흰빛으로 깐다.
//  · 전에는 칼끝 길에 얹힌 가늘고 옅은 흰 반달(R1353)뿐이라 벤 힘이 보이지 않았다. 흰 반달은 그대로 두고, 그 안쪽을 먹이 채운다 → 어두운 먹 위에서 반달이 또렷해진다.
//  · 띠의 두 가장자리는 그 장면에 그려지는 3D 칼(손과 칼끝)에서 읽는다. 한 장면에 크게 돌아간 칼은 손 둘레로 고르게 나눠 잇는다 → 느린 화면에서도 둥글다.
//  · 찌르기 둘은 칼이 제 길로만 가서 쓸고 간 넓이가 없다 → 닿는 순간의 칼끝에서 앞으로 뻗는 붓 자국 하나(R1618 의 찌른 자국).
//  · 베는 칼의 빠른 동안에만 쓴다: 기본 베기와, R4147 부터는 기술(Q·W·E·R)이 베는 순간도(motion 의 skillCut). 걷기·겨눔·막기·점멸·EGO 에는 없다. 판정·시간·입력은 읽기만 한다.
(()=>{'use strict';
if(window.__STORYWORLD_HWANDO_INK_BAND_R2576__)return;const Q=window.__STORYWORLD_HERO_SHADE_R1617__?.kit,make=window.__STORYWORLD_HERO_LOOK_R1600__?.makeTrail;if(!Q||!make)return;
const REV='R2576-hwando-ink-1',KEY='storyworld.r2576.band',{hypot,sin,cos,acos,ceil,abs}=Math,{clamp,G,host,clock,actor,usable}=Q;
// win: 치는 때(R1347 의 strike, 초) 앞뒤로 이만큼 동안만. on·off: 칼끝 빠르기(모델 m/초, 몸이 나아간 몫은 뺌). far: 한 장면에 이보다 더 돌면(초당 15장 아래) 짧은 쪽으로 돌았다고 볼 수 없다 → 그 동작이 베는 길의 가운데를 보고 도는 쪽을 고른다. step: 이만큼(라디안)마다 한 점
const CUT=Object.freeze({sec:.5,win:[-.10,.05],stab:Object.freeze(['thrust','lunge']),rise:[.012,.030],on:22,off:17,full:30,far:1.9,step:.14,most:14,hold:.05,gap:.1,rest:1.4});
const CFG=Object.freeze({dark:[.05,.045,.06],main:[.60,.63,.72],hot:[1,1,1],a:.95,life:.13,bend:1,ink:Object.freeze({r0:.22,r1:1.17,ink:[.105,.012,.100],edge:[.93,.95,1.],life:.25,wash:.14,thrust:.17,round:.006/* 칼이 .05초에 다 도는 만큼 짧게 고른다 */,fold:-.4/* 한 동작이 한 획이다: 몸을 감아 도는 베기에서도 붓을 떼지 않는다 */})});
let poke=null,on=G(()=>localStorage.getItem(KEY),null)!=='off',L=null,was=null,span=null,cuts=0,since=NaN,inked;const stats={cuts:0,points:0,frames:0,built:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
function build(r,g){const T=r.T,at=n=>{let o=null;g.traverse(x=>{if(!o&&n(x))o=x;});return o;},hand=at(o=>o.name==='r1313-hwando-weapon'),tip=at(o=>/^BladeTip/.test(o.name||'')),skin=at(o=>o.isSkinnedMesh&&usable(o)),head=at(o=>o.isBone&&/^Head/.test(o.name)),hips=at(o=>o.isBone&&o.name==='Pelvis');if(!hand||!tip||!skin||!head||!hips)return null;
 const S={T,g,hand,tip,skin,box:new T.Object3D(),v:new T.Vector3(),k:1,warm:false},body=[head,hips];S.trail=make(T,CFG,skin.layers.mask,{ix:{Head:0,Pelvis:1},root:{get y(){return g.position.y/S.k;}},at:(i,_,o)=>{body[i].getWorldPosition(S.v).multiplyScalar(1/S.k).toArray(o);}});
 S.trail.mesh.name='r2576-hwando-ink-band';S.box.name='r2576-hwando-ink';S.box.userData.r1055Skip=S.box.userData.r451=true;S.box.add(S.trail.mesh);stats.built++;return S;}
function free(S){S.box.removeFromParent();S.trail.mesh.geometry.dispose();S.trail.mesh.material.dispose();}
const wipe=()=>{L?.trail.clear();was=span=poke=null;};
// 처음 베는 순간 멈칫하지 않게, 서 있는 동안 셰이더와 그림을 올려 둔다
function warm(r,now){if(L.warm)return;if(!(now-since<CUT.rest*4))since=now;if(now-since<CUT.rest)return;const K=L.trail.inked();if(!K)return;L.warm=true;const R=r.renderer,m=L.trail.mesh;G(()=>R.initTexture(m.material.uniforms.tB.value));const s=new L.T.Scene(),p=m.parent;s.add(m);m.visible=true;G(()=>R.compileAsync?R.compileAsync(s,r.camera).catch(()=>{}):R.compile(s,r.camera));m.visible=false;p.add(m);}
// 지금 치고 있는 동작: {id, hit(닿는 순간 = 0, 초)}
const blow=()=>G(()=>{const c=window.__STORYWORLD_SWORD_COMBO_R1347__,z=window.__STORYWORLD_HWANDO_MOTION_R1581__?.skillCut?.();if(z){const i=c.pure.MOVES.findIndex(m=>m.id===z.id);return{id:z.id,key:z.key,hit:z.hit,mid:()=>c.pure.sample('hwando',i,c.pure.MOVES[i].strike-.03/CUT.sec).dir};}const l=c.on()?c.inspect().last.hwando:null;if(!l||!(l.w>0)||!l.move||!Number.isFinite(l.t))return null;const M=c.pure.MOVES[l.idx].strike;return{id:l.move,hit:(l.t-M)*CUT.sec,mid:()=>c.pure.sample('hwando',l.idx,M-.03/CUT.sec).dir};},null);
function step(scene){const r=host(),now=clock();if(!r||!on||stats.errors>=3||!Number.isFinite(now))return;const A=actor();if(!A||A.id!=='hwando'||G(()=>player.hp<=0,false)){if(L)wipe();return;}
 if(!L||L.g!==A.g||!L.hand.parent){if(L)free(L);was=span=null;L=build(r,A.g);if(!L)return;}if(!r.camera.layers.test(L.skin.layers))return;const p=was;if(p&&p.now===now)return;
 const V=L.T.Vector3,k=L.k=abs(A.g.scale.y)||1,o=A.g.position,h=L.hand.getWorldPosition(new V()),d=L.tip.getWorldPosition(new V()).sub(h),l=d.length()||1;d.divideScalar(l);was={now,h,d,l,x:o.x,y:o.y,z:o.z};if(L.box.parent!==scene)scene.add(L.box);
 const J=L.trail.inked();if(!J){span=null;L.trail.draw(now,CFG.life);return;}warm(r,now);
 const c=blow(),stab=!!c&&CUT.stab.includes(c.id),busy=!!c&&!stab&&c.hit-.5*(now-(p?.now??now))>=CUT.win[0]&&c.hit<=CUT.win[1]/* 이 장면의 반 넘게가 베는 동안일 때만: 치켜든 끝까지 이으면 첫머리가 접힌다 */,ok=p&&now>p.now&&now-p.now<=CUT.gap;if(p&&hypot(o.x-p.x,o.z-p.z)>.8*k)L.trail.clear();
 let v=0;if(ok)v=hypot(h.x+d.x*l-o.x-(p.h.x+p.d.x*p.l-p.x),h.y+d.y*l-o.y-(p.h.y+p.d.y*p.l-p.y),h.z+d.z*l-o.z-(p.h.z+p.d.z*p.l-p.z))/k/(now-p.now);
 const go=ok&&busy&&v>=(span?CUT.off:CUT.on),fresh=go&&(c.key?c.key!==inked/* 기술은 칼이 멎기 전에 다음 칼이 오고, 몸이 돌며 벨 때는 도중에 잠깐 느려진다 → 획은 빠르기가 아니라 칼마다 하나 */:!span);if(go&&!span&&!fresh)span={t0:p.now,key:c.key};if(go)inked=c.key;if(fresh){span={t0:p.now,key:c.key};cuts++;stats.cuts++;L.trail.seed();}
 if(go){/* 칼이 멎으면 더 긋지 않는다: 멎으며 되튀는 칼까지 그으면 끝이 접힌다 */let a=acos(clamp(p.d.dot(d),-1,1));if(a>CUT.far){const m=G(()=>c.mid(),null),y=A.g.rotation.y;if(m&&(p.d.x+d.x)*(m[0]*cos(y)+m[2]*sin(y))+(p.d.y+d.y)*m[1]+(p.d.z+d.z)*(m[2]*cos(y)-m[0]*sin(y))<0)a-=2*Math.PI;}const s=sin(a),n=clamp(ceil(abs(a)/CUT.step),2,CUT.most),w=clamp((v-CUT.off)/(CUT.full-CUT.off),.35,1);
  for(let i=fresh?0:1;i<=n;i++){const f=i/n,x=abs(s)<1e-3?1-f:sin((1-f)*a)/s,y=abs(s)<1e-3?f:sin(f*a)/s,e=[p.d.x*x+d.x*y,p.d.y*x+d.y*y,p.d.z*x+d.z*y],q=[p.h.x+(h.x-p.h.x)*f,p.h.y+(h.y-p.h.y)*f,p.h.z+(h.z-p.h.z)*f],m=p.l+(l-p.l)*f,at=u=>e.map((c,j)=>(q[j]+c*m*u)/k);L.trail.push(at(J.r0),at(J.r1),p.now+(now-p.now)*f,w,0,CUT.hold,cuts);stats.points++;}}
 if(!go)span=null;
 // 찌르기: 닿는 순간에야 칼이 겨눈 쪽을 본다(그 앞 .03초는 위에서 돌아 내려오는 중) → 거기서부터 .03초 동안 앞으로 뻗고, 다 뻗은 때부터 마른다
 if(!stab||c.hit<-CUT.rise[0])poke=null;else if(ok&&c.hit<=.09&&(!poke||poke.n<1)){if(!poke){cuts++;stats.cuts++;L.trail.seed();}poke={t:poke?.t??now,n:clamp((c.hit+CUT.rise[0])/CUT.rise[1],.15,1),aim:poke&&c.hit>CUT.hold?poke.aim/* 칼을 거두는 장면(느린 화면)에서는 찔렀을 때 겨눈 쪽을 지킨다 */:[[0,1,2].map(j=>(was.h.getComponent(j)+d.getComponent(j)*l*J.r1)/k),d.toArray()]};const E=r.camera.matrixWorld.elements;L.trail.stab(...poke.aim,[E[8],E[9],E[10]],poke.n,poke.t+CUT.rise[1],J.life);stats.points++;}L.trail.draw(now,J.life);if(L.trail.mesh.visible)stats.frames++;L.box.scale.setScalar(k);L.box.updateMatrixWorld(true);}
Q.each(s=>{try{step(s);}catch(e){fail(e);if(L)wipe();}});
window.__STORYWORLD_HWANDO_INK_BAND_R2576__={revision:REV,CUT,CFG,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on&&L)wipe();return on;},live:()=>!!L?.trail.mesh.visible,pts:()=>L?.trail.pts.slice(),inspect:()=>({revision:REV,on,live:!!L?.trail.mesh.visible,...stats,lastError})};
})();
