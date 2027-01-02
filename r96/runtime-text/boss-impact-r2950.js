/* R2950 모든 이야기 보스의 한 대: 뿌리의 문지기(R2464)에서 고른 타격감을 다른 보스로 넓힌다(사용자 2026-12-26 "응저런방향으로").
 *  · 벨 때: 몸의 재질마다 다른 벤 자국(살·쇠·돌·유리·그림자·나무), 밀리는 몸(보스 3D 의 shove), 칼이 간 쪽으로 튀는 화면. 이어 벤 다섯째와 기술만 깊은 한 칼(짧은 멈칫)
 *  · 맞을 때: 맞은 쪽으로 밀리는 화면과 짧은 멈칫 · 보스가 내려칠 때: 한 번 눌리는 화면
 * 피해·체력·판정·자리·키는 바꾸지 않는다. 뿌리의 문지기가 제 무대(R2460)에 있을 때, 무한생존·탑·함께하기·영화 모드에서는 쉰다.
 * 렉: 그리기는 자국 두 장뿐이고 보이는 .4초 동안만 그린다. 시트는 그 방 보스의 재질 한 장만 받는다.
 * 끄기: localStorage 'storyworld.r2950.impact'='off' 또는 설정 창. 자동 검사 브라우저(webdriver)에서는 'on' 을 적은 때만 켜진다. */
(()=>{'use strict';
if(window.__STORYWORLD_BOSS_IMPACT_R2950__)return;
const REV='R2950',KEY='storyworld.r2950.impact',G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;

// ── 셈 ──
/* 값은 R2464 와 같다(검사가 견준다). chain·link = 이어 벤 다섯째가 깊은 칼, gap = 한순간의 여러 피해는 한 번으로 */
const RULE=Object.freeze({chain:5,link:1.5,gap:.07,skill:.6,stop:.07,freeze:Object.freeze([.04,.045,.05,.06,.1]),push:Object.freeze([.8,.9,1.05,1.2,2]),cam:Object.freeze([.09,.095,.105,.12,.2]),max:.4,
 hurt:Object.freeze({after:.06,stop:.09,cam:.24,least:.012,gap:.45}),slam:Object.freeze({cam:.07,gap:.3}),size:Object.freeze([2.3,2.4,2.5,2.7,3.4]),cells:12,step:1/30,alpha:.666,off:.3,
 /* 겨루는 동안의 가까운 화면(문지기 1.3 보다 덜). 큰 몸은 화면에 다 들게 덜 가까이, 기믹이 나오거나 멀어지면 넓게 */near:Object.freeze({z:1.2,big:1.1,tall:2.9,reach:6.5,ease:.55})});
/* 재질의 무게: 쇠는 짧고 날카롭게, 돌은 무겁게 굳고 덜 밀리고, 그림자는 덜 걸리고 더 밀린다 */
/* glow = 밝은 결만 이만큼 밝힌다(화면 색보정이 불씨·쇠의 빛을 눌러서). 투명도 규칙은 그대로 */
const kind=(name,push,freeze,cam,glow)=>Object.freeze({glow,src:name==='bark'?'assets/r2464/bark-gash.webp':'assets/r2950/'+name+'-gash.webp',push,freeze,cam});
const MATS=Object.freeze({flesh:kind('flesh',1,1,1,1.4),metal:kind('metal',.85,.8,1.1,1.7),stone:kind('stone',.7,1.2,1.1,1.35),ember:kind('ember',.75,1.15,1.1,1.75),glass:kind('glass',.95,.8,1,1.4),shade:kind('shade',1.15,.75,.9,2.6),bark:kind('bark',1,1,1,1.2)});
/* 새 3D 모델의 검수 그림을 하나씩 보고 고른 몸의 재질. 이름에 이 말이 들어 있으면 그 재질이고, 모르는 이름은 그림자다(기계나 유령에서 피가 튀지 않게) */
const BODY=Object.freeze({
 flesh:['보라검천사','늪의 뿔악마','핏빛 수호로 추격자','집도의','안정화 감독','루시퍼','나태에 잠식된 남자','레비아탄','폐기주방 감독','베엘제붑','무대감독','서윤','맘몬','총지배인','분노의 귀','시체경호체','호텔 그룹 회장','백색 손님','강재헌','고블린 추장','세이렌 모르','생체조 관리자','한리안','백이온','당직감사'],
 metal:['타락천사 기사','제72문','연산핵','사이보그','전쟁관리자','기억 검열기','역전 관리자','중앙이주 코어','최초명령 코어','휴식 수확관','대수문장','상위수문장','방화벽','집행핵','인과핵','코어 운반 집행자','환수검 모조체','적 지휘 개체','적 지휘 기체','상대 초인','나팔'],
 ember:['발록','검은기둥','화염기사'],
 stone:['오만의 폐허핵','나태의 껍데기','수호 프레임','배양좌','교주의 인장','검은 고리','재판관','스토리텔러','상위수문장 54','상위수문장 58','상위수문장 60'],
 glass:['웃는 가면','비교잔영','상위수문장 55','상위수문장 56'],
 shade:['악마잔영','전령의 그림자','주사기 환영체','장부감시자','자비 교정관','컨트롤러','꼭두각시 실안개','불면귀','변조 명령','망각 묘지기','합창체','의존 신호 포식자','역주행 목격자','옥상 인과보관인','파란불','검은 명령선','종이 왕','봉합부인','순찰자','대수문장 02','대수문장 05','대수문장 06'],
 bark:['뿌리의 문지기','검은 뿌리','가시파수','악몽왕']});
const LIST=Object.entries(BODY).flatMap(([m,a])=>a.map(k=>[k,m])).sort((a,b)=>b[0].length-a[0].length);
const find=name=>{const s=String(name||'').replace(/상위 수문장/g,'상위수문장');return LIST.find(v=>s.includes(v[0]))||null;},matOf=name=>find(name)?.[1]||'shade';
/* 바닥에 붙은 것은 밀지 않고, 떠 있는 핵은 절반만(보스 3D 스레드가 알려 준 이름) */
const ROOTED=/검은기둥|방화벽|코어 아래의 검은 뿌리|배양좌/,FLOAT=/폐허핵|집행핵|연산핵|인과핵/,heft=name=>ROOTED.test(name)?0:FLOAT.test(name)?.5:1;
/* 화면에서 칼이 민 쪽(오른쪽·위가 +) */const turnOf=(dx,dy)=>Math.atan2(-(dx+dy)*.5,dx-dy);
/* 자국의 배율: 문지기의 몸키 2.96 에서 1 */const scaleOf=fit=>clamp(Math.sqrt((fit>0?fit:2.3)/2.96),.75,1.1),/* 벤 자리의 높이(칸): 몸키의 절반쯤 */highOf=fit=>clamp((fit>0?fit:2.3)*.5,.85,1.75),/* 작은 보스에서는 깊은 한 칼이 몸을 다 가린다 → 12% 작게 */deepOf=fit=>fit>0&&fit<2.2?.88:1;
const pure=Object.freeze({RULE,MATS,BODY,matOf,known:n=>!!find(n),heft,turnOf,scaleOf,highOf,deepOf});

// ── 켜고 끄기 ──
const load=()=>{const v=G(()=>localStorage.getItem(KEY),null);return v==='off'?false:v==='on'?true:!G(()=>navigator.webdriver===true,false);};
let on=load(),installed=false,lastError=null;const stats={cuts:0,deep:0,wounds:0,slams:0,errors:0},fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
const T=()=>G(()=>time,0),P=()=>G(()=>player,null),R=()=>G(()=>room,null),B3=()=>window.__STORYWORLD_BOSS3D_R1590__;
const calm=()=>G(()=>settings.reducedMotion===true,false)||G(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,false),still=()=>calm()||G(()=>settings.shake===false,false);
const here=()=>{const r=R();return !!(on&&r&&G(()=>started,false)&&(r.layer==='STORY'||r.layer==='DREAM')&&!r.egoVisitId151)&&!G(()=>modal||loading||typeof storyScene!=='undefined'&&storyScene,false)
 &&G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode()??'off','off')==='off'&&!G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false)
 &&(!!G(()=>window.__STORYWORLD_BOSS_ROOMS_R3080__.kind(),null)||!r.survivalR600&&!G(()=>window.__STORYWORLD_SURVIVAL_R600__.active(),false)&&!G(()=>window.__STORYWORLD_TOWER_R1431__.here(),false))&&!G(()=>window.__STORYWORLD_FIRST_BOSS_R2460__.owns(),false);};
/* 보스·중간보스, 그리고 새 3D 보스 표에 이름이 있는 정예 수문장(카이로) */
const chief=e=>!!e&&!e.r61Clone&&!e.r61Summoned&&(!!(e.boss||e.midboss||e.miniBoss)||!!find(e.name)&&G(()=>B3().takes(e),false)===true);

// ── 한 대 ──
let blows=new WeakMap(),due=new Map(),home=null,face=null,mat=null,size=0,high=0,hurtAt=-9,slamAt=-9,owed=0,camAt=-9;const slow={left:0,k:1},clock={game:0,dt:0};
/* 이 보스를 그리는 새 3D 몸(없으면 null): 큰 동작 중인지와 몸키를 읽는다 */
function bodyOf(e){const B=B3();return G(()=>{/* 같은 보스가 여럿일 때(R4618) */const M=B.body?.(e);if(M)return{big:!!M.big,fit:+B.rig.kind(M.id)?.fit||0};for(const k in B.kinds){const L=B.live(k);if(L&&L.eid===String(e.id))return{big:!!L.big,fit:+B.rig.kind(k)?.fit||0};}return null;},null);}
const away=(e,p)=>{const x=e.x-p.x,y=e.y-p.y,d=Math.hypot(x,y);return d>1e-6?[x/d,y/d]:[Math.SQRT1_2,Math.SQRT1_2];};
const slowmo=(k,s)=>{if(slow.left<s){slow.k=k;slow.left=s;}};
function struck(e){const t=T(),p=P(),C=RULE;if(!p)return;let F=blows.get(e);if(!F)blows.set(e,F={at:-9,deepAt:-9,n:0});if(t-F.at<C.gap&&t>=F.at)return;F.n=t-F.at<=C.link&&t>=F.at?F.n+1:1;F.at=t;stats.cuts++;
 const skill=p.skillAnim>0||p.ultimateAnim>0,deep=F.n%C.chain===0||skill&&t-F.deepAt>C.skill,k=deep?C.chain-1:(F.n-1)%C.chain,[dx,dy]=away(e,p),side=F.n%2?1:-1,name=String(e.name||''),W=MATS[mat=matOf(name)],b=bodyOf(e),w=heft(name);
 if(t-camAt>=C.gap||t<camAt){camAt=t;nudge(dx,dy,C.cam[k]*W.cam);}
 if(w>0&&!b?.big)B3()?.shove?.(e,dx,dy,Math.min(2,C.push[k]*W.push)*w,C.freeze[k]*W.freeze);
 const s=scaleOf(b?.fit);gash(e,dx,dy,side,size=C.size[k]*s*(deep?deepOf(b?.fit):1),high=Math.max(.8,highOf(b?.fit)+(Math.random()-.5)*.24));if(!deep)return;F.deepAt=t;stats.deep++;slowmo(.08,C.stop);}
/* 이 방 보스의 공격인가. 재해(r330)는 따로 */
const byBoss=q=>{if(!q||q.r330)return null;for(const e of R()?.enemies||[])if(chief(e)&&(q===e||q.source===e||q.enemy===e||q.owner===e||e.id!=null&&(q.owner===e.id||q.ownerId===e.id)))return e;return null;};
function wounded(e,lost){const p=P(),H=RULE.hurt,t=T();if(!(lost>=H.least*(+p.maxHp||777))||t-hurtAt<H.gap&&t>=hurtAt)return;hurtAt=t;stats.wounds++;const[x,y]=away(e,p);nudge(-x,-y,H.cam);owed=H.after;}
const fighting=e=>!!e&&e.hp>0&&!e.deadRecorded;
function slam(e,x,y){const t=T();if(t-slamAt<RULE.slam.gap&&t>=slamAt)return;slamAt=t;stats.slams++;const[dx,dy]=away({x,y},e);nudge(dx,dy,RULE.slam.cam);}
/* 예고가 끝나 떨어지는 때와 평타가 나가는 때 */
function landing(e){const L=G(()=>hazards,null),p=P();if(Array.isArray(L)){for(const h of L){if(!h||!(h.warning>0)||h.r330||!(h.owner===e.id||h.owner===e))continue;const was=due.get(h);due.set(h,h.age);if(was<h.warning&&h.age>=h.warning)slam(e,h.x,h.y);}if(due.size>L.length)for(const h of due.keys())if(!L.includes(h))due.delete(h);}
 const a=!!e.attack?.committed,F=blows.get(e)||blows.set(e,{at:-9,deepAt:-9,n:0}).get(e);if(a&&!F.swung&&p)slam(e,p.x,p.y);F.swung=a;}
function step(real){const r=R();if(r!==home){clear();home=r;}if(!here()){if(face||gashes.some(Boolean))clear();return;}
 let e=null;const old=face;for(const v of r.enemies||[])if(chief(v)&&v.hp>0&&!v.deadRecorded){landing(v);if(!e||v.boss)e=v;}face=e;if(e&&(e!==old||(lookAt-=real)<=0)){lookAt=1;tall=bodyOf(e)?.fit||0;}
 if(owed>0&&(owed-=real)<=1e-6){owed=0;slowmo(.06,RULE.hurt.stop);}}
function clear(){pull=1;unzoom();blows=new WeakMap();due.clear();gashes[0]=gashes[1]=null;jolt.x=jolt.y=jolt.vx=jolt.vy=0;slow.left=owed=0;face=null;hurtAt=slamAt=camAt=-9;undress();}

// ── 화면: 때린 쪽으로 튀었다가 .3초 안에 제자리로 오는 용수철(칸) ──
let tall=0,lookAt=0;const jolt={x:0,y:0,vx:0,vy:0},JW=30,JZ=.55;
function nudge(dx,dy,a){if(still())return;const f=G(()=>+window.__STORYWORLD_FEEL_R1421__.shake(),1),v=a*(f>=0&&f<=3?f:1)*JW/.52;jolt.vx=jolt.vx*.3+dx*v;jolt.vy=jolt.vy*.3+dy*v;}
function joltStep(dt){for(let n=Math.max(1,Math.ceil(dt/.005)),h=dt/n;n>0;n--){jolt.vx+=(-JW*JW*jolt.x-2*JZ*JW*jolt.vx)*h;jolt.vy+=(-JW*JW*jolt.y-2*JZ*JW*jolt.vy)*h;jolt.x+=jolt.vx*h;jolt.y+=jolt.vy*h;}
 const d=Math.hypot(jolt.x,jolt.y),M=RULE.max;if(d>M){jolt.x*=M/d;jolt.y*=M/d;}if(d<5e-4&&Math.hypot(jolt.vx,jolt.vy)<.02)jolt.x=jolt.y=jolt.vx=jolt.vy=0;}
/* 가까운 화면: 앞 장면에 곱한 확대를 먼저 돌려놓고(다른 파일이 그 사이 바꿨으면 그 값이 새 바탕) 다시 곱한다 */
let pull=1,raw=null,shown=null;const unzoom=()=>{if(raw!==null&&G(()=>zoom===shown,false))zoom=raw;raw=null;};
function want(){const N=RULE.near,e=face,p=P();if(calm()||!fighting(e)||!p||!(p.hp>0)||e.hidden||Math.hypot(e.x-p.x,e.y-p.y)>N.reach||G(()=>window.__STORYWORLD_BOSS_GIMMICK_R1640__.active(),null))return 1;return tall>N.tall?N.big:N.z;}
function closer(dt){const w=want();pull+=(w-pull)*(1-Math.exp(-dt/RULE.near.ease));if(Math.abs(pull-w)<.0015)pull=w;if(pull!==1&&G(()=>zoom>0,false)){raw=zoom;zoom=shown=raw*pull;}}
function camera(base,self,args){unzoom();try{return sway(base,self,args);}finally{if(face||pull!==1)closer(clamp(clock.dt||0,0,.1));}}
function sway(base,self,args){const p=P();if(jolt.x||jolt.y||jolt.vx||jolt.vy)joltStep(clamp(clock.dt||0,0,.1));if(!p||!jolt.x&&!jolt.y)return base.apply(self,args);const a=p.x,b=p.y;p.x=a+jolt.x;p.y=b+jolt.y;try{return base.apply(self,args);}finally{p.x=a;p.y=b;}}

// ── 벤 자국 ── 시트 4×3칸, 한 칸 1/30초(qa/r2950/wounds.py). 게임 시간으로 넘기므로 멈칫하는 동안 터지는 칸이 머문다
const VS=`uniform vec3 uP,uR,uU;uniform vec4 uC;varying vec2 vU;void main(){vec2 q=position.xy*uC.y;q.y*=uC.z;float c=cos(uC.x),s=sin(uC.x);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);vU=vec2((mod(uC.w,4.)+uv.x)*.25,1.-(floor(uC.w*.25)+1.-uv.y)/3.);gl_Position=projectionMatrix*viewMatrix*vec4(uP+uR*q.x+uU*q.y,1.);}`;
const FS=`precision highp float;uniform sampler2D uMap;uniform float uA,uG;varying vec2 vU;void main(){vec4 t=texture2D(uMap,vU);if(t.a<.02)discard;float l=max(t.r,max(t.g,t.b));gl_FragColor=vec4(t.rgb*mix(1.,uG,smoothstep(.3,.85,l)),t.a*uA);}`;
let X=null,turn=0;const gashes=[null,null];
function gash(e,dx,dy,side,s,h){gashes[turn]={at:clock.game,x:e.x-dx*RULE.off,y:e.y-dy*RULE.off,h,a:turnOf(dx,dy)+side*.22,d:side,s,m:mat};turn^=1;}
function dress(r){const Q=r.T,geo=new Q.PlaneGeometry(1,1),uR={value:new Q.Vector3()},uU={value:new Q.Vector3()};X={r,geo,uR,uU,tex:{},meshes:gashes.map((_,i)=>{const m=new Q.Mesh(geo,new Q.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{uP:{value:new Q.Vector3()},uR,uU,uC:{value:new Q.Vector4(0,1,1,0)},uA:{value:RULE.alpha},uG:{value:1},uMap:{value:null}},side:Q.DoubleSide,transparent:true,blending:Q.NormalBlending,depthTest:false,depthWrite:false,toneMapped:false}));
  m.name='r2950-gash-'+i;m.frustumCulled=false;m.visible=false;m.layers.set(3);m.renderOrder=89400+i;m.userData.r1055Skip=m.userData.r451=true;r.scene.add(m);return m;})};}
function undress(){if(!X)return;for(const m of X.meshes){m.removeFromParent();m.material.dispose();}X.geo.dispose();for(const k in X.tex)X.tex[k].dispose();X=null;}
/* 보스를 만나면 그 재질의 그림을 미리 받아 첫 칼에서 멈추지 않는다 */
const skin=(r,m)=>X.tex[m]||(X.tex[m]=Object.assign(new r.T.TextureLoader().load(MATS[m].src),{anisotropy:2}));
function paint(r){if(!r.scene||!r.T?.ShaderMaterial||!r.camera)return;if(X&&X.r!==r)undress();if(!face){if(X)for(const m of X.meshes)m.visible=false;return;}if(!X)dress(r);skin(r,matOf(face.name));let any=false;
 gashes.forEach((q,i)=>{const m=X.meshes[i],f=q?Math.floor((clock.game-q.at)/RULE.step+1e-6):-1;if(!(m.visible=f>=0&&f<RULE.cells)){if(f>=RULE.cells)gashes[i]=null;return;}any=true;if(m.parent!==r.scene)r.scene.add(m);const z=m.material.uniforms;z.uMap.value=skin(r,q.m);z.uG.value=MATS[q.m].glow;z.uP.value.set(q.x,q.h,q.y);z.uC.value.set(q.a,q.s,q.d,f);});
 if(any){X.uR.value.set(1,0,0).applyQuaternion(r.camera.quaternion);X.uU.value.set(0,1,0).applyQuaternion(r.camera.quaternion);}}

// ── 엔진에 잇기 ──
const like=(w,b)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;},drawn=new WeakSet();
function wrapRender(){const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);if(!r||drawn.has(r)||typeof r.render!=='function')return;drawn.add(r);const b=r.render;r.render=like(function(...a){if(X||face)try{paint(this);}catch(e){fail(e);}return b.apply(this,a);},b);}
function install(){if(installed||typeof tick!=='function'||typeof hitEnemy!=='function')return installed;installed=true;
 {const b=tick;tick=like(function(dt,...a){let d=dt;if(slow.left>0&&dt>0){const use=Math.min(dt,slow.left);slow.left-=use;if(slow.left<1e-6)slow.left=0;d=dt-use*(1-slow.k);}clock.dt=dt;clock.game+=d;const r=b.call(this,d,...a);try{step(dt);wrapRender();}catch(e){fail(e);}return r;},b);}
 if(typeof cameraTick==='function'){const b=cameraTick;cameraTick=like(function(...a){return camera(b,this,a);},b);}
 {const b=hitEnemy;hitEnemy=like(function(e,v,src,...a){const h=chief(e)&&here()?e.hp:0,r=b.call(this,e,v,src,...a);if(h>0&&e.hp<h&&e.hp>0&&src?.friendly!==false)try{struck(e);}catch(x){fail(x);}return r;},b);}
 if(typeof hurt==='function'){const b=hurt;hurt=like(function(v,q,...a){const e=here()?byBoss(q):null,p=e?P():null,h=p?.hp,r=b.call(this,v,q,...a);if(p&&P()===p&&p.hp<h&&p.hp>0)try{wounded(e,h-p.hp);}catch(x){fail(x);}return r;},b);}
 if(typeof showSettings==='function'){const b=showSettings;showSettings=like(function(...a){const r=b.apply(this,a);G(()=>{const g=document.querySelector('#panel .settings')||document.querySelector('.settings');if(g&&!document.getElementById('r2950Set')){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.id='r2950Set';c.checked=on;c.onchange=()=>set(c.checked);l.appendChild(c);l.appendChild(document.createTextNode(' 보스 타격감(벤 자국·밀림·화면 반동)'));g.appendChild(l);}});return r;},b);}
 return true;}
function set(v){on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on)clear();return on;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_BOSS_IMPACT_R2950__=Object.freeze({revision:REV,pure,install,set,inspect:()=>({revision:REV,on,installed,mat,size,h:high,pull,gashes:gashes.filter(Boolean).length,meshes:X?X.meshes.length:0,sheets:X?Object.keys(X.tex):[],jolt:{...jolt},stats:{...stats},lastError})});
})();
