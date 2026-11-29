// R1406 '온몸 베기' 브라우저 검사(헤드리스 Chromium + SwiftShader — 그래픽 검증 아님, 그리는 순간의 뼈 자리 측정).
//  사용자 11-29 13:01Z "환도영웅 슬레이어영웅 공격모션 … 검만 휘젓는거 같아서 맥아리가 없어 확실히 한동작씩 절도 있고 강렬하게".
//  r1360-browser 틀(이어 치기, 게임 시간 1/4, 영웅 모델 좌표 +Z 앞)로 동작 한 번씩 잰다.
//  ① 허리가 베기를 끈다: 빠른 베기(strike−.14~strike) 동안 두 허벅지 뿌리 잇는 선이 ≥ 8° 돈다(틀지 않는 정수리 내려치기는 그 동안 골반 낮춤 ≥ .02).
//     또 그 도는 쪽이 동작 표의 몸 틀기(windup→베기 끝 twist)와 같은 쪽(역횡베기·올려베기처럼 반대로 도는 동작도 허리가 그쪽으로).
//  ② 무게: 빠른 베기 동안 골반이 앞으로 ≥ .03 이고 아래로 ≥ .025(무릎을 굽혀 싣는다).
//   (두 번째 실행 fail-first-browser-v2.txt: 원래 클립도 베는 순간 늘 같은 쪽으로 11~18°·앞 .06 을 움직여 ①② 대부분 통과 → 도는 쪽·낮춤을 더함)
//   (첫 실행 fail-first-browser.txt: 처음엔 '동작 전체 틀기 폭 ≥ 10°·벤 순간 앞 ≥ .035' 였는데 원래 공격 클립이 동작과 상관없이 늘 20.8°·.05 를 움직여 통과 → 베기 순간과 맞물리는지로 바꿈) ③ 디딤: 앞발(왼발) 내딛음 ≥ .07, 뒷발(오른발) 미끄러짐 ≤ .035, 두 발바닥 땅 밑으로 안 묻힘(≥ 처음 높이 −.02).
//  ④ 히트스톱: strike+.01 ~ strike+.09(50ms 안쪽, 사용자 결정 — 처음엔 70ms) 프레임 사이 칼끝 이동 ≤ .012·골반 ≤ .006. ⑤ 오류·셰이더 오류 0.
// 실행: 정적 서버(http://127.0.0.1:4410/m0/ → 빌드 site) 뒤 `node r96/qa/r1406/r1406-browser.mjs` (HEROES=hwando,slayer 로 일부만)
import {chromium,boot,go} from '../r444/lib.mjs';
const W=640,H=400,HEROES=(process.env.HEROES||'hwando,ego,slayer').split(',');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const {p}=await boot(b,{vp:{width:W,height:H}});await go(p,process.env.ZONE||'dist00');
const shaderErrors=[];p.on('console',m=>{const t=m.text();if(/Shader Error|WebGLProgram|GL_INVALID|WebGL: INVALID/.test(t))shaderErrors.push(t.slice(0,160));});
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++;};
await p.evaluate(()=>{player.hp=player.maxHp=99999;for(const e of room.enemies){e.speed=0;e.damage=0;e.visible=false;e.x+=9999;}});
await p.evaluate(()=>window.__STORYWORLD_HWANDO3D_R1302__.set(true));
// 게임 시간을 1/4 로 늦춰 70ms 구간에도 프레임이 여럿 들어오게(r1351 과 같은 방식) — 공격 진행도는 게임 시간 기준이라 동작은 같다.
await p.evaluate(()=>{window.__SLOW=.25;const tb=tick;tick=function(dt,...a){return tb.call(this,dt*(window.__SLOW??1),...a);};});
const WEAPON={hwando:'r1313-hwando-weapon',ego:'r1313-ego-weapon',gunner:'r1313-gunner-weapon',slayer:'r1309-slayer-greatsword'};
const pick=async h=>{await p.evaluate(async h=>{const base=h==='ego'?'hwando':h;try{await ensureImages(heroPaths(base));}catch(_){}clearInterval(window.__r1347A);player.personaHeroR1113=false;player.egoSovereignR1046=h==='ego';player.hero=base;player.moving=false;player.attackAnim=0;player.direction='right';},h);
 await p.waitForFunction(([h,w])=>{const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();if(!(i.hero===h&&i.shown))return false;const r=window.__STORYWORLD_PHASE1__.controller.state.three;return !!r.scene.getObjectByName('r1305-'+h+'-3d-shared')?.getObjectByName(w);},[h,WEAPON[h]],{timeout:240000});await p.waitForTimeout(2500);};
const install=()=>p.evaluate(()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three,s=r.scene,T=r.T;if(s.__r1347M)return;const prev=s.onAfterRender;s.__r1347M=true;
 const palmCache=new WeakMap();
 const palm=(body,fore)=>{let c=palmCache.get(fore);if(c)return c;const sk=body.skeleton,fb=sk.bones.indexOf(fore),sbs=sk.bones.map((x,i)=>x.parent===fore&&/^Weapon_Socket/.test(x.name)?i:-1).filter(i=>i>=0),G=body.geometry,P=G.attributes.position,SI=G.attributes.skinIndex,SW=G.attributes.skinWeight,M=new T.Matrix4().multiplyMatrices(sk.boneInverses[fb],body.bindMatrix),v=new T.Vector3(),pts=[];
  for(let i=0;i<P.count;i++){let w=0;for(let k=0;k<4;k++){const bi=SI.getComponent(i,k);if(bi===fb||sbs.includes(bi))w+=SW.getComponent(i,k);}if(w<.5)continue;pts.push(v.fromBufferAttribute(P,i).applyMatrix4(M).clone());}
  const ys=pts.map(q=>q.y).sort((a,b)=>a-b),top=ys[Math.floor(ys.length*.98)]||0;c=new T.Vector3();let n=0;for(const q of pts)if(q.y>=top-.07&&q.y<=top+.02){c.add(q);n++;}c.multiplyScalar(1/Math.max(1,n));palmCache.set(fore,c);return c;};
 const soleCache=new WeakMap();
 const soleOf=(body,shin)=>{let c=soleCache.get(shin);if(c)return c;const sk=body.skeleton,fb=sk.bones.indexOf(shin),G=body.geometry,P=G.attributes.position,SI=G.attributes.skinIndex,SW=G.attributes.skinWeight,M=new T.Matrix4().multiplyMatrices(sk.boneInverses[fb],body.bindMatrix),v=new T.Vector3(),pts=[];
  for(const th of [.5,.2,.05]){pts.length=0;for(let i=0;i<P.count;i++){let w=0;for(let k=0;k<4;k++)if(SI.getComponent(i,k)===fb)w+=SW.getComponent(i,k);if(w<th)continue;v.fromBufferAttribute(P,i);const y=v.clone().applyMatrix4(body.bindMatrix).y;pts.push([y,v.clone().applyMatrix4(M)]);}if(pts.length>=30)break;}// 환도 도포: 정강이 무게 <.5
  const lo=Math.min(...pts.map(q=>q[0]));c=new T.Vector3();let n=0;for(const [y,q] of pts)if(y<=lo+.03){c.add(q);n++;}c.multiplyScalar(1/Math.max(1,n));soleCache.set(shin,c);return c;};
 const boxCache=new WeakMap();
 const measure=q=>{const g=s.getObjectByName('r1305-'+q.hero+'-3d-shared'),m=g?.getObjectByName('r1305-'+q.hero+'-3d-model');if(!g||!m||!g.visible)return null;const f=v=>v.toArray().map(x=>+x.toFixed(4));
  const L=o=>m.worldToLocal(o.getWorldPosition(new T.Vector3())),api=window.__STORYWORLD_SWORD_COMBO_R1347__,o={time:+time.toFixed(3),pose:window.__STORYWORLD_HWANDO3D_R1302__.inspect().weights,combo:api?.inspect().last?.[q.hero]||null};
  let body=null;m.traverse(x=>{if(!body&&x.isSkinnedMesh&&!x.material?.userData?.r1305Ink&&!/^r13/.test(x.name||''))body=x;});
  for(const side of ['R','L']){const B=m.getObjectByName('Forearm_'+side);if(B&&body)o['palm'+side]=f(m.worldToLocal(B.localToWorld(palm(body,B).clone())));}
  const A=m.getObjectByName('Arm_R');if(A)o.armR=f(L(A));const FR=m.getObjectByName('Forearm_R');if(FR)o.elbowR=f(L(FR));
  {const Pl=m.getObjectByName('Pelvis'),TL=m.getObjectByName('Thigh_L'),TR=m.getObjectByName('Thigh_R');if(Pl)o.pelvis=f(L(Pl));if(TL&&TR){const a=L(TL),c=L(TR);o.hipYaw=+(Math.atan2(-(a.z-c.z),a.x-c.x)*180/Math.PI).toFixed(2);}
   for(const k of ['L','R']){const S=m.getObjectByName('Shin_'+k);if(S&&body)o['sole'+k]=f(m.worldToLocal(S.localToWorld(soleOf(body,S).clone())));}}
  const w=g.getObjectByName(q.weapon);if(w){let bb=boxCache.get(w);const nodes={};w.traverse(x=>{if(x.name)nodes[x.name.replace(/\d+$/,'')]=x;});
   if(!bb){const inv=new T.Matrix4().copy(w.matrixWorld).invert();bb=new T.Box3();w.traverse(x=>{if(x.isMesh&&!/^r1320/.test(x.name||'')&&x.visible){const P=x.geometry.attributes.position,M=new T.Matrix4().multiplyMatrices(inv,x.matrixWorld),v=new T.Vector3();for(let i=0;i<P.count;i+=2)bb.expandByPoint(v.fromBufferAttribute(P,i).applyMatrix4(M));}});boxCache.set(w,bb);}
   const P=(x,y,z)=>m.worldToLocal(w.localToWorld(new T.Vector3(x,y,z)));o.grip=f(P(0,0,0));o.lo=f(P(0,bb.min.y,0));o.hi=f(P(0,bb.max.y,0));
   if(nodes.BladeTip){o.tip=f(L(nodes.BladeTip));const d=nodes.BladeTip.getWorldPosition(new T.Vector3()).sub(w.getWorldPosition(new T.Vector3())).normalize(),c=r.camera.getWorldDirection(new T.Vector3());o.camAng=+(Math.acos(Math.min(1,Math.abs(d.dot(c))))*180/Math.PI).toFixed(1);}
   o.mountQ=w.quaternion.toArray().map(x=>+x.toFixed(5));o.mountP=f(w.position);}
  return o;};
 s.onAfterRender=function(...a){const q=window.__r1347Q;if(q){try{const o=measure(q);if(o)(q.log||(q.log=[])).push(o);}catch(e){q.err=String(e);}}return prev?.apply(this,a);};
 window.__r1347Outside=q=>measure(q);});
const startLog=h=>p.evaluate(([h,w])=>{window.__r1347Q={hero:h,weapon:w,log:[]};},[h,WEAPON[h]]);
const stopLog=()=>p.evaluate(()=>{const q=window.__r1347Q;window.__r1347Q=null;return q?.log||[];});
const logErr=()=>p.evaluate(()=>window.__r1347Q?.err||null);
const snap=async h=>{await startLog(h);await p.waitForFunction(()=>window.__r1347Q?.log?.length>0,null,{timeout:60000});return (await stopLog())[0];};
const idle=async d=>{await p.evaluate(d=>{clearInterval(window.__r1347A);player.attackAnim=0;route.length=0;player.moving=false;if(d)player.direction=d;},d);await p.waitForFunction(()=>window.__STORYWORLD_HWANDO3D_R1302__.inspect().weights.idle>.97,null,{timeout:60000});await p.waitForTimeout(500);};
// 이어 치기: 엔진처럼 누를 때 .24 로 올리고 줄어들게, 공격 클립(.5초)의 80% 지점마다 다시 누른다(게임 시간 기준).
const chain=async()=>{await p.evaluate(()=>{clearInterval(window.__r1347A);route.length=0;player.moving=false;let t0=-9;window.__r1347A=setInterval(()=>{player.moving=false;if(time-t0>=.42){t0=time;player.attackAnim=.24;}else player.attackAnim=Math.max(0,.24-(time-t0));},4);});};
const V={sub:(a,c)=>a.map((x,i)=>x-c[i]),len:a=>Math.hypot(...a),dot:(a,c)=>a.reduce((s,x,i)=>s+x*c[i],0)};
const dist=(a,c)=>V.len(V.sub(a,c));const segDist=(q,a,c)=>{const d=V.sub(c,a),t=Math.max(0,Math.min(1,V.dot(V.sub(q,a),d)/Math.max(1e-9,V.dot(d,d))));return dist(q,a.map((x,i)=>x+d[i]*t));};
const r2=x=>Array.isArray(x)?x.map(v=>+v.toFixed(2)):+(+x).toFixed(2);
const IDS=['down','rise','thrust','sweep','chop','backsweep','lunge','wrap'],HS=.10;// 히트스톱 50ms(사용자 결정 11-29 14:00Z, 처음 .14)
const moves=await p.evaluate(()=>window.__STORYWORLD_SWORD_COMBO_R1347__?.pure?.MOVES?.map(m=>{const k=m.keys,kw=k.find(x=>Math.abs(x.t-m.windup)<1e-6)||k[0];return {id:m.id,strike:m.strike,windup:m.windup,tdir:Math.sign(k[k.length-1].twist-kw.twist)};})||null);
ok(!!moves&&moves.length===8,'R1347 오버레이가 실렸다');
for(const h of HEROES){
 await pick(h);await install();await idle('right');
 await chain();await startLog(h);
 await p.waitForFunction(()=>{if(window.__r1347Q?.err)return true;const L=window.__r1347Q?.log||[];let n=0,last=null;for(const o of L)if(o.combo?.move&&o.combo.w>.5&&o.combo.move!==last){n++;last=o.combo.move;}return n>=10;},null,{timeout:900000,polling:500});
 {const e=await logErr();if(e)ok(false,'측정 오류 '+e);}const log=await stopLog();await idle('right');
 const runs=[];let cur=null;for(const o of log){const c=o.combo;if(!c?.move||!o.tip||!o.pelvis){cur=null;continue;}if(!cur||cur.move!==c.move||c.t<cur.last-.05){cur={move:c.move,fr:[]};runs.push(cur);}cur.fr.push(o);cur.last=c.t;}
 const per={};
 for(const r of runs){const F=r.fr.filter(o=>o.combo.t>=0&&o.combo.t<=1).sort((a,c)=>a.combo.t-c.combo.t);if(F.length<12||F[F.length-1].combo.t-F[0].combo.t<.75||F[0].combo.t>.12)continue;
  const mv=moves.find(x=>x.id===r.move),o0=F[0],at=t=>F.reduce((a,c)=>Math.abs(c.combo.t-t)<Math.abs(a.combo.t-t)?c:a,F[0]),os=at(mv.strike+.03);
  const oa=at(mv.strike-.14),ob=at(mv.strike),yawR=(ob.hipYaw-oa.hipYaw)*(mv.tdir||1),fwd=ob.pelvis[2]-oa.pelvis[2],drop=oa.pelvis[1]-ob.pelvis[1];
  const footF=os.soleL[2]-o0.soleL[2],slide=Math.max(...F.map(o=>Math.hypot(o.soleR[0]-o0.soleR[0],o.soleR[2]-o0.soleR[2]))),sink=Math.min(...F.map(o=>Math.min(o.soleL[1]-o0.soleL[1],o.soleR[1]-o0.soleR[1])));
  let tipJ=0,pelJ=0,nh=0;for(let i=1;i<F.length;i++){const a=F[i-1],c=F[i];if(a.combo.t<mv.strike+.01||c.combo.t>mv.strike+HS-.01)continue;nh++;tipJ=Math.max(tipJ,dist(a.tip,c.tip));pelJ=Math.max(pelJ,dist(a.pelvis,c.pelvis));
  if(process.env.HOLDDUMP)console.log(h,r.move,F.filter(o=>o.combo.t>mv.strike-.03&&o.combo.t<mv.strike+HS+.03).map(o=>o.combo.t.toFixed(3)+':'+r2(o.tip).join('/')+':g'+r2(o.grip).join('/')+':p'+r2(o.palmR).join('/')).join(' '));}
  (per[r.move]||(per[r.move]=[])).push({yawR,fwd,drop,footF,slide,sink,tipJ,pelJ,nh,n:F.length});}
 ok(IDS.every(id=>per[id]?.length),`${h}: 여덟 동작 모두 잼 (${IDS.map(id=>id+':'+(per[id]?.length||0)).join(' ')})`);
 for(const id of IDS){const L=per[id]||[];if(!L.length)continue;const mn=k=>Math.min(...L.map(c=>c[k])),mx=k=>Math.max(...L.map(c=>c[k]));
  if(id==='chop')ok(mn('drop')>=.02,`① ${h} ${id}: 틀지 않는 내려치기 — 베는 동안 골반 낮춤 ${r2(mn('drop'))} ≥ .02`);
  else ok(mn('yawR')>=8,`① ${h} ${id}: 베는 동안 허리가 동작 쪽으로 ${r2(mn('yawR'))}° ≥ 8°`);
  ok(mn('fwd')>=.03&&mn('drop')>=.025,`② ${h} ${id}: 베는 동안 골반 앞으로 ${r2(mn('fwd'))} ≥ .03, 낮춤 ${r2(mn('drop'))} ≥ .025`);
  ok(mn('footF')>=.07&&mx('slide')<=.035&&mn('sink')>=-.02,`③ ${h} ${id}: 앞발 내딛음 ${r2(mn('footF'))} ≥ .07, 뒷발 미끄러짐 ${r2(mx('slide'))} ≤ .035, 발 묻힘 ${r2(mn('sink'))} ≥ −.02`);
  ok(L.every(c=>c.nh>=2)&&mx('tipJ')<=.012&&mx('pelJ')<=.006,`④ ${h} ${id}: 히트스톱 — 프레임 사이 칼끝 ${r2(mx('tipJ'))}≤.012·골반 ${(mx('pelJ')).toFixed(3)}≤.006 (프레임 ${Math.min(...L.map(c=>c.nh))}개 이상)`);}
 if(process.env.DUMP)console.log(h,JSON.stringify(per));}
{const s=await p.evaluate(()=>window.__STORYWORLD_SWORD_COMBO_R1347__?.inspect?.()??null),e=await p.evaluate(()=>({st:window.__STORYWORLD_HERO_STANCE_R1320__?.inspect().errors??0,sl:window.__STORYWORLD_SLAYER_BLADE_R1309__?.inspect().errors??0}));
 ok(s&&s.errors===0&&e.st===0&&e.sl===0,'⑤ 오류 0 '+JSON.stringify({c:s?.errors,l:s?.lastError,...e}));ok(shaderErrors.length===0,'⑤ 셰이더 오류 0');}
await b.close();console.log(fail?`\nR1406 FAIL ${fail}`:'\nR1406 PASS');process.exit(fail?1:0);
