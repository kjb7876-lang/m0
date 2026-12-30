// R3280 — 무한의 탑 완전 3D 에도 영물(동물 소환수)이 나온다. 사용자 2026-12-27 "그러면 무한의 탑3d에도 나오게해".
//  · 완전 3D 는 엔진 전투를 멈추고 따로 싸우므로 본편 영물(spirit-beast-passive.js)이 돌지 않았다. 여기서 같은 규칙으로 한 마리를 따로 움직인다.
//  · 숫자(해금·7.77%·7초·잔상 셋·고유 스킬)와 소리는 본편 파일에서, 몸과 동작은 spirit-beast-3d-r2860.js 에서 가져온다. 여기에는 탑의 자리와 그리기만 있다.
//  · 피해는 기본 공격 한 대(HERO_DMG)를 본편의 '공격력'으로 보고 같은 배수를 곱한다. 난이도 배율·초당 상한은 탑의 hurtBoss 가 그대로 건다.
//  · 끄기: localStorage storyworld.r3280.towerBeast='off'. 점검: window.__STORYWORLD_TOWER_BEAST_R3280__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_TOWER_BEAST_R3280__)return;
const REV='R3280-tower-beast-1',KEY='storyworld.r3280.towerBeast',fin=Number.isFinite,{hypot,sin,cos,atan2,exp,min,max,abs,sign,PI}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
let on=G(()=>localStorage.getItem(KEY),null)!=='off',lastError=null,now=null;const shown={mounts:0,frames:0,errors:0,ms:0};const fail=e=>{shown.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
const BP=()=>window.SpiritBeastPassive,BR=()=>window.SpiritBeastRender,KIT=()=>G(()=>window.__STORYWORLD_BEAST3D_R2860__.kit,null);

// ── 움직임(그리기 없음) ── 자리는 탑의 x·z 를 x·y 로 적는다(본편 영물과 같은 이름이라 몸 동작 고르기를 그대로 쓴다)
// env: hero()·boss() 자리, heroId(), eligible(), ready(id)·want(id) 모델, rnd(), base() 기본 한 대, ray(x,z,각,길이) 벽까지, hurt(피해,큰가)·slow(초)·heal(몫)·cue(영웅,때)
// R3281: 몸이 큰 매머드는 보스 겉에서 더 떨어져 멈추고(m), 보스 앞을 지나가지 않고 그 옆에서 조금 더 밀고 선다. 번개·수정 그림이 보스를 덮던 두 영물은 고유 스킬 그림을 줄인다
const BERTH={mammoth:.4},GLOW={thunderbird:.82,mammoth:.86};
function sim(env){const P=BP(),L=P.rule;let clock=0,c=null,shots=[],bursts=[],serial=0,readyAt=-Infinity,dealing=false;const seen=new Set(),st={rolls:0,spawns:0,launches:0,blinks:0,finishers:0,impacts:0,misses:0};
 const foe=()=>{const b=env.boss();return b&&!b.dead?b:null;},cue=(v,k)=>G(()=>env.cue&&env.cue(v.hero,k));
 const aimAt=(o,x,y)=>{const dx=x-o.x,dy=y-o.y,d=hypot(dx,dy);if(d>.001){o.dx=dx/d;o.dy=dy/d;}return d;};
 // (x,y) 에서 (dx,dy) 쪽으로 벽에 닿기 전까지 갈 수 있는 만큼
 const reach=(x,y,dx,dy,len)=>len<=0?0:max(0,min(len,env.ray(x,y,atan2(-dx,-dy),len+.35)-.35));
 // 영웅 곁: 보스를 보는 방향의 옆, 조금 앞
 function beside(dt){const h=env.hero(),b=env.boss(),a=b?atan2(b.x-h.x,b.z-h.z):atan2(-sin(h.yaw),-cos(h.yaw)),fx=sin(a),fy=cos(a),ox=-fy*c.side*1.2+fx*.5,oy=fx*c.side*1.2+fy*.5,d=hypot(ox,oy),k=reach(h.x,h.z,ox/d,oy/d,d);let x=h.x+ox/d*k,y=h.z+oy/d*k;
  if(dt>0){const dx=c.x-x,dy=c.y-y,g=hypot(dx,dy);if(g>.001&&g<2.2){const s=min(.5/g,exp(-dt*9));x+=dx*s;y+=dy*s;}}c.x=x;c.y=y;c.dx=fx;c.dy=fy;}
 function blink(x,y){c.blink={at:c.age,x:c.x,y:c.y,lift:c.lift,tx:x,ty:y};c.x=x;c.y=y;c.movedAt=c.age;st.blinks++;}
 // 보스의 왼쪽·오른쪽 빈자리(영웅 쪽으로 조금 당겨 보스 몸 뒤에 숨지 않게)
 function spot(b,side){const h=env.hero(),a=atan2(h.x-b.x,h.z-b.z);for(const k of [1,.8,.62]){const d=(b.r+1.5)*k;if(d<b.r+.3)break;for(const s of [side,-side])for(const t of [1.15,.8,1.5,.45,1.9]){const w=a+s*t,dx=sin(w),dy=cos(w);if(reach(b.x,b.z,dx,dy,d)>=d-1e-6)return{x:b.x+dx*d,y:b.z+dy*d,side:s};}}return null;}
 function approach(b,side){const at=spot(b,side);c.flank=c.sent;if(at){blink(at.x,at.y);c.field=true;c.side=-at.side;}else c.movedAt=c.age;c.ox=c.x-b.x;c.oy=c.y-b.z;aimAt(c,b.x,b.z);}
 function hold(b,dt){const dx=b.x+c.ox-c.x,dy=b.z+c.oy-c.y,d=hypot(dx,dy);if(d>.02){const k=min(d,9*dt,d*(1-exp(-dt*12)));if(d>2.4||reach(c.x,c.y,dx/d,dy/d,k)<k-1e-6){if(c.age-c.movedAt>=L.BLINK_GAP)approach(b,-c.side);return;}c.x+=dx/d*k;c.y+=dy/d*k;}aimAt(c,b.x,b.z);}
 function strike(v,b,share,big){if(b){dealing=true;try{env.hurt(v.damage*share*v.spec.core,big);if(v.hero==='seoha')env.slow(v.slow);if(v.hero==='michaela')env.heal(share);}finally{dealing=false;}cue(v,'hit');}
  const B=env.boss(),d=B?hypot(v.x-B.x,v.y-B.z)||1:1;st.impacts++;/* 터지는 자리 = 보스 몸에서 영물 쪽 겉 */bursts.push({serial:v.serial,id:v.id,age:0,finisher:!!big,spec:v.spec,x:B?B.x+(v.x-B.x)/d*B.r*.8:v.x,y:B?B.z+(v.y-B.z)/d*B.r*.8:v.y,reach:v.reach||1});if(bursts.length>6)bursts.shift();}
 function launch(b){const d=aimAt(c,b.x,b.z);c.lastShot=c.age;shots.push({serial:++serial,hero:c.hero,id:c.id,spec:c.spec,phase:'travel',age:0,progress:0,x:c.x,y:c.y,dx:c.dx,dy:c.dy,lift:c.lift,startLift:c.lift,gone:0,range:max(1.25,d+.9),speed:min(c.spec.speed,max(3.5,d/.26)),damage:c.damage,slow:.85});c.sent++;st.launches++;cue(c,'launch');}
 function fly(v,dt){v.age+=dt;const run=min(dt,v.age-L.WINDUP);if(run<=0)return true;const b=foe();let go=min(v.range-v.gone,v.speed*run),hit=false;if(b){const d=hypot(b.x-v.x,b.z-v.y);if(v.spec.movement==='track')aimAt(v,b.x,b.z);/* 이번 걸음에 보스 몸 겉에 닿나 */const along=(b.x-v.x)*v.dx+(b.z-v.y)*v.dy,side2=d*d-along*along,R=b.r+.22;if(d<=R){hit=true;go=0;}else if(along>0&&side2<R*R){const t=along-Math.sqrt(R*R-side2);if(t<=go){hit=true;go=max(0,t);}}}
  v.x+=v.dx*go;v.y+=v.dy*go;v.gone+=go;v.progress=min(1,v.gone/v.range);const w=sin(PI*v.progress*(v.spec.movement==='hop'?2:1));v.lift=max(0,v.spec.height*(v.spec.movement==='track'?.8+.2*w:abs(w))+v.startLift*(1-v.progress)**3);
  if(hit){strike(v,b,L.SHOT_SHARE,false);return false;}if(v.progress>=1){st.misses++;return false;}return true;}
 function beginFinish(b){const move=P.finishers[c.id];c.finish={move,stage:'wind',t:0,u:0,from:c.lift,pulses:0,hidden:move.behind?spot(b,c.side):null};c.phase='finish';c.blink=null;st.finishers++;cue(c,'launch');}
 function pulse(){const f=c.finish;f.pulses++;strike({serial:++serial,hero:c.hero,id:c.id,spec:c.spec,damage:c.damage,x:c.x,y:c.y,slow:f.move.slow,reach:f.move.reach},foe(),L.FINISH_SHARE/f.move.pulses,true);}
 const next=(f,stage,o)=>Object.assign(f,{stage,t:max(0,f.t-(f.stage==='wind'?f.move.wind:f.stage==='dash'?f.move.dash:f.t)),u:0},o);/* 남은 시간을 넘겨 느린 화면에서도 차례가 밀리지 않게 */
 function finish(dt){const f=c.finish,m=f.move,b=env.boss();f.t+=dt;
  if(f.stage==='wind'){f.u=min(1,f.t/m.wind);c.lift=f.from+(m.arc?0:max(0,m.rise-f.from))*(1-(1-f.u)**2);if(b)aimAt(c,b.x,b.z);if(f.hidden&&f.u>=.55){c.x=f.hidden.x;c.y=f.hidden.y;f.hidden=null;if(b)aimAt(c,b.x,b.z);}if(f.u<1)return true;next(f,'dash',{sx:c.x,sy:c.y,sl:c.lift,hx:b?b.x:c.x+c.dx,hy:b?b.z:c.y+c.dy,edge:(b?b.r:0)+.22+(BERTH[c.id]||0)});return true;}
  if(f.stage==='dash'){if(b&&hypot(b.x-f.hx,b.z-f.hy)<1.5){f.hx=b.x;f.hy=b.z;}f.u=min(1,f.t/m.dash);const dx=f.hx-f.sx,dy=f.hy-f.sy,d=hypot(dx,dy),go=max(0,d-f.edge)*f.u**(m.arc?1:1.6);if(d>.001){c.dx=dx/d;c.dy=dy/d;}c.x=f.sx+c.dx*go;c.y=f.sy+c.dy*go;c.lift=max(0,f.sl*(1-f.u**2)+(m.arc?m.rise*abs(sin(PI*m.arc*f.u)):0));if(f.u<1)return true;
   c.blink={at:c.age,x:f.sx,y:f.sy,lift:f.sl,tx:c.x,ty:c.y};f.far=0;if(m.through){/* 보스 몸을 지나가지 않고 옆으로 스쳐 나간다: 완전 3D 의 보스는 몸이 커서 속을 뚫으면 겹쳐 보인다 */let s=c.side||1;if(BERTH[c.id]&&b){const h=env.hero(),q=c.dx*(b.z-h.z)-c.dy*(b.x-h.x);if(q)s=sign(q);}const a=.9*s,x=c.dx*cos(a)-c.dy*sin(a),y=c.dx*sin(a)+c.dy*cos(a);f.tx=x;f.ty=y;f.far=reach(c.x,c.y,x,y,BERTH[c.id]?.6:m.through+1);}
   next(f,'strike',{sx:c.x,sy:c.y});pulse();return true;}
  if(f.stage==='strike'){while(f.pulses<m.pulses&&f.t+1e-8>=f.pulses*m.every)pulse();const hop=m.arc===1&&f.pulses<m.pulses?sin(PI*(f.t%m.every)/m.every):0;c.lift=m.arc?m.rise*.55*max(0,hop):c.lift*exp(-dt*6);
   if(f.far>0){const u=min(1,f.t/.3),k=f.far*(1-(1-u)**2);c.x=f.sx+f.tx*k;c.y=f.sy+f.ty*k;c.dx=f.tx;c.dy=f.ty;if(u<1)return true;}if(f.pulses<m.pulses)return true;next(f,'leave');return true;}
  f.u=min(1,f.t/L.FADE);return f.u<1;}
 function visit(dt){if(c.phase==='finish')return finish(dt);c.progress=min(1,c.age/L.LIFETIME);const t=c.age+1e-8,b=foe();if(t<L.ARRIVE){beside(dt);return true;}
  if(!b){if(!c.field)beside(dt);else if(t-(c.lostAt??=c.age)>=L.LOST){const {x,y}=c;c.field=false;beside(0);const bx=c.x,by=c.y;c.x=x;c.y=y;blink(bx,by);}return t<L.LIFETIME;}
  c.lostAt=null;const last=c.sent>=L.VOLLEY.length,due=last?L.FINISH:max(L.VOLLEY[c.sent],c.lastShot+L.SHOT_GAP);
  if(c.flank!==c.sent&&t>=min(due-L.LEAD,c.field&&c.flank>=0?Infinity:0)&&t-c.movedAt>=L.BLINK_GAP)approach(b,c.side);else if(c.field)hold(b,dt);else beside(dt);
  if(t>=due&&t-c.movedAt>=L.LEAD-1e-6){if(last)beginFinish(b);else launch(b);}return t<L.LIFETIME;}
 function hit(key){if(!on||dealing||key==null||seen.has(key))return false;const id=env.heroId(),spec=P.catalog[id],h=env.hero();if(!spec||!h||h.dead||!foe()||!env.eligible())return false;if(seen.size>=96)seen.delete(seen.values().next().value);seen.add(key);if(c||clock<readyAt)return false;if(!env.ready(spec.id)){env.want(spec.id);return false;}st.rolls++;if(!(env.rnd()<L.CHANCE))return false;
  c={serial:++serial,hero:id,id:spec.id,name:spec.name,spec,phase:'companion',age:0,sent:0,dx:0,dy:-1,x:h.x,y:h.z,lift:['dive','dash','track','swoop'].includes(spec.movement)?.9:0,side:st.spawns%2?-1:1,damage:env.base()*spec.power,field:false,flank:-1,movedAt:-1,lastShot:-L.SHOT_GAP,blink:null,finish:null,progress:0};beside(0);readyAt=clock+L.COOLDOWN;st.spawns++;return true;}
 function clear(){c=null;shots=[];bursts=[];}
 function step(dt){if(!(dt>0)||!fin(dt))return;clock+=dt;const h=env.hero();if(!h||h.dead){clear();return;}for(let left=dt;left>1e-9;left-=1/60){const d=min(left,1/60);/* 큰 걸음은 나눠 걷는다 */for(const b of bursts)b.age+=d;bursts=bursts.filter(b=>b.age<(b.finisher?L.FINISH_GLOW:L.AFTERGLOW));shots=shots.filter(v=>fly(v,d));if(c){c.age+=d;if(!visit(d))c=null;}}}
 return{hit,step,clear,clock:()=>clock,body:()=>c,visuals:()=>c?[c,...shots]:shots.slice(),bursts:()=>bursts,stats:()=>({...st,active:!!c,readyAt})};}

// 적중 그림(본편 시트의 아랫줄 네 칸)의 칸·진하기: 첫 .1초 .6 이하, 그 뒤 .34 이하(R1369·R1475)
function burst(b){const L=BP().rule,D=b.finisher?L.FINISH_GLOW:L.AFTERGLOW,t=b.age;if(!fin(t)||t<0||t>=D)return{f:3,a:0};const u=t/D,f=b.finisher?t<.03?1:t<.3?2:3:min(3,Math.floor(u*4)),out=clamp((1-u)/(b.finisher?.42:.3),0,1);return{f,a:(t<.1?.6:.34)*out};}

// 적중 그림의 크기(m)
function glow(b){return clamp(b.spec.radius*1.25,2,3)*(b.finisher?1.25*b.reach*(GLOW[b.id]||1):.85);}

// ── 탑 장면에 세우기 ──
const FADE_IN=.16,ECHO=.36,HEROH=1.75;
function mount(env){if(!on||!BP()||!KIT())return null;const {T,scene}=env,S=sim({...env,ready:id=>ready(id),want:id=>want(id)}),bodies=new Map(),tex=new Map(),own={bodies:[],ghosts:[]};let gone=false,announced=0,planes=[],geo=null,t=0;shown.mounts++;
 const ready=id=>!gone&&KIT().ready(id)&&tex.get(id)?.map!==undefined;
 function want(id){if(gone)return Promise.resolve(false);G(()=>BR()&&BR().preload(id));let e=tex.get(id);const m=KIT().load(id);if(!e){e={map:undefined};tex.set(id,e);e.wait=Promise.resolve().then(()=>env.texture(BR().artOf(id))).then(x=>{if(gone){x&&x.dispose();return;}e.map=x||null;G(()=>env.init&&env.init(x));/* 그림을 미리 올려 첫 적중에서 멈칫하지 않게 */}).catch(()=>{e.map=null;/* 적중 그림이 없어도 몸은 나온다 */});}return Promise.all([m&&m.wait,e.wait]).then(()=>{if(ready(id))warm(id);return ready(id);});}
 function make(id,ghost){const A=KIT().build(T,id,ghost);A.id=id;A.g.traverse(o=>{o.layers.enable(0);o.userData.r1487=true;/* R3281: 잔상은 몸보다 나중에 그린다. 먼저 그리면 잔상 뒤에 선 몸이 잔상 모양대로 잘려 나갔다 */if(ghost&&o.isMesh)o.renderOrder=2.5;});scene.add(A.g);(ghost?own.ghosts:own.bodies).push(A);return A;}
 // 싸움이 시작되기 전에 몸 하나와 잔상 넷, 적중 판 둘을 미리 세워 셰이더까지 짓게 한다(첫 그리기에서 숨긴다)
 function warm(id){if(own.bodies.some(A=>A.id===id))return;for(let i=0;i<5;i++){const A=make(id,i>0);A.g.visible=true;A.g.position.set(0,-50,0);A.used=false;}while(planes.length<3)planes.push(plane());for(const p of planes){p.m.material.map=tex.get(id).map;p.m.visible=!!p.m.material.map;p.m.position.set(0,-50,0);p.m.material.needsUpdate=true;}}
 function plane(){geo||=new T.PlaneGeometry(1,1);const m=new T.Mesh(geo.clone(),new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));m.renderOrder=4;m.frustumCulled=false;m.userData.r1487=m.userData.r1055Skip=true;m.name='r3280-burst';scene.add(m);return{m,f:-1};}
 function actor(key,id,ghost){let A=bodies.get(key);if(A)return A;const L=ghost?own.ghosts:own.bodies;A=L.find(q=>!q.used&&q.id===id)||(L.length<(ghost?8:2)?make(id,ghost):null);if(!A)return null;A.used=true;A.t=A.yaw=NaN;A.run=0;A.at=null;A.blink=null;A.side=0;bodies.set(key,A);return A;}
 function put(key,c,o,cam,dt,calm){const A=actor(key,c.id,o.ghost);if(!A)return;const g=A.g,a=clamp(o.a,0,1);o.seen.add(key);if(a<=.01){g.visible=false;return;}g.visible=true;
  KIT().pose(A,{c,q:{reduced:calm,k:o.k||0},echo:!!o.echo,ghost:o.ghost});const to=atan2(cam.x-o.x,cam.z-o.y),wantYaw=KIT().face(o.dx,o.dy,to,A.side||1,true),jump=c.blink&&c.blink!==A.blink;A.blink=c.blink;A.yaw=!fin(A.yaw)||jump||o.ghost?wantYaw:A.yaw+atan2(sin(wantYaw-A.yaw),cos(wantYaw-A.yaw))*(1-exp(-dt*12));A.side=sin(A.yaw-to)<0?-1:1;
  const y=env.ground(o.x,o.y),k=o.size*KIT().bulk(c.id);g.position.set(o.x,y+o.lift,o.y);g.rotation.y=A.yaw;g.scale.setScalar(k);if(o.ghost)g.scale.z=k*1.08;/* 카메라 바로 앞에서 화면을 덮지 않게 옅어진다 */const d=hypot(cam.x-o.x,cam.y-y-o.lift-k*.35,cam.z-o.y),near=clamp((d-1.1)/1.1,0,1),v=a*near;for(const p of A.mats)p.opacity=v>=.94?1:v;A.U.uInk.value=clamp(.0032*d/k,.003,.012);g.visible=v>.01;
  if(A.shade){A.shade.position.y=(.02-o.lift)/k;const far=clamp(1-o.lift/3.2,.3,1);A.shade.scale.set(.5*(1+.3*o.lift),1,.8*(1+.2*o.lift));A.shade.material.uniforms.uA.value=.5*far*v;}}
 function draw(cam){const t0=performance.now(),dt=clamp(S.clock()-t,0,.1);t=S.clock();try{const seen=new Set(),calm=!!G(()=>env.calm&&env.calm(),false);
  for(const c of S.visuals()){const full=BR().sizeOf(c.id)*HEROH*.92;
   if(c.phase==='travel'){put('s'+c.serial,c,{ghost:true,a:.53,x:c.x,y:c.y,dx:c.dx,dy:c.dy,lift:c.lift,size:full*.72,seen},cam,dt,calm);continue;}
   if(announced!==c.serial){announced=c.serial;if(c.age<.5)G(()=>BR().announce(c.id,c.name));}
   let size=full*.6,a=1,f=c.finish;if(c.phase==='finish'){const g=f.stage==='wind'?1-(1-f.u)**2:1;size*=1+.35*g;if(f.stage==='leave')a=1-f.u;else if(f.stage==='wind'&&f.move.behind)a=clamp(f.u<.55?1-f.u/.45:(f.u-.6)/.3,0,1);}else{a=min(1,c.age/FADE_IN,(1-c.progress)*18);if(c.blink)a*=clamp((c.age-c.blink.at)/.12,0,1);}
   put('b'+c.serial,c,{a,x:c.x,y:c.y,dx:c.dx,dy:c.dy,lift:c.lift,size,seen},cam,dt,calm);
   const b=c.blink,q=b?c.age-b.at:9;if(b&&q>=0&&q<ECHO){const n=calm?1:3;for(let i=0;i<n;i++){const k=i/3,life=clamp(1-(q-k*.1)/(ECHO-.12),0,1);if(life>0)put('e'+c.serial+':'+i,c,{ghost:true,echo:true,k,a:.42*life,x:b.x+(b.tx-b.x)*k,y:b.y+(b.ty-b.y)*k,dx:b.tx-b.x,dy:b.ty-b.y,lift:b.lift*(1-k)+c.lift*k,size,seen},cam,dt,calm);}}}
  for(const [k,A] of bodies)if(!seen.has(k)){bodies.delete(k);A.used=false;}for(const A of [...own.bodies,...own.ghosts])if(!A.used)A.g.visible=false;
  const B=S.bursts();while(planes.length<B.length)planes.push(plane());for(let i=0;i<planes.length;i++){const p=planes[i],b=B[i],w=b&&tex.get(b.id)?.map;if(!b||!w){p.m.visible=false;continue;}const q=burst(b),B0=env.boss(),h=B0?B0.h*.5:1.4,m=p.m;if(m.material.map!==w){m.material.map=w;m.material.needsUpdate=true;}
   if(p.f!==q.f){p.f=q.f;const u=q.f/4,U=m.geometry.attributes.uv;/* 칸 끝의 이웃 그림이 새지 않게 한 화소 안쪽 */U.setXY(0,u+.001,.499);U.setXY(1,u+.249,.499);U.setXY(2,u+.001,.001);U.setXY(3,u+.249,.001);U.needsUpdate=true;}
   const s=glow(b),y=env.ground(b.x,b.y)+h,dx=cam.x-b.x,dy=cam.y-y,dz=cam.z-b.y,d=hypot(dx,dy,dz)||1,z=min(d*.4,(B0?B0.r:.6)*.75);m.position.set(b.x+dx/d*z,y+dy/d*z,b.y+dz/d*z);m.quaternion.copy(cam.q);m.scale.set(s,s,1);m.material.opacity=q.a*clamp((d-1.5)/1.5,0,1);m.visible=m.material.opacity>.01;}
  shown.frames++;}catch(e){fail(e);}shown.ms+=performance.now()-t0;}
 function dispose(){gone=true;S.clear();/* 도형과 그림은 본편과 나눠 쓰므로 그대로 두고 재질·뼈만 치운다 */for(const A of [...own.bodies,...own.ghosts]){A.g.parent&&A.g.parent.remove(A.g);G(()=>A.mix.stopAllAction());A.g.traverse(o=>{if(o.isSkinnedMesh)G(()=>o.skeleton.dispose());});for(const m of A.mats)m.dispose();if(A.shade){A.shade.geometry.dispose();A.shade.material.dispose();}}for(const p of planes){p.m.parent&&p.m.parent.remove(p.m);p.m.geometry.dispose();p.m.material.dispose();}geo&&geo.dispose();for(const e of tex.values())e.map&&e.map.dispose();bodies.clear();tex.clear();planes=[];own.bodies=[];own.ghosts=[];if(now===api)now=null;}
 const first=()=>{const id=env.heroId(),spec=BP().catalog[id];return spec&&env.eligible()?want(spec.id):Promise.resolve(false);};
 const api=Object.freeze({hit:S.hit,step:S.step,clear:S.clear,draw,dispose,wait:first().catch(e=>{fail(e);return false;}),inspect:()=>({...S.stats(),clock:+S.clock().toFixed(3),body:S.body()&&{id:S.body().id,phase:S.body().phase,stage:S.body().finish&&S.body().finish.stage,age:+S.body().age.toFixed(3),x:S.body().x,z:S.body().y,lift:S.body().lift,field:S.body().field},actors:[...bodies.values()].filter(A=>A.g.visible).map(A=>({id:A.id,ghost:A.ghost,a:A.mats[0].opacity,x:A.g.position.x,y:A.g.position.y,z:A.g.position.z})),bursts:planes.filter(p=>p.m.visible).map(p=>+p.m.material.opacity.toFixed(3)),built:own.bodies.length+own.ghosts.length})});now=api;return api;}
window.__STORYWORLD_TOWER_BEAST_R3280__=Object.freeze({revision:REV,on:()=>on,sim,mount,pure:Object.freeze({burst,glow}),
 set(v){on=v!==false;if(!on&&now)now.clear();G(()=>localStorage.setItem(KEY,on?'on':'off'));return on;},inspect:()=>({revision:REV,on,...shown,ms:+(shown.ms/max(1,shown.frames)).toFixed(3),lastError,now:now?now.inspect():null})});
})();
