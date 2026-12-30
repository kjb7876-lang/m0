// R3601~R3604 악성 사념체 서른여덟이 모두 새 3D 로 나온다(Node, GPU 없음). 무대는 r1590 것을 그대로 쓴다.
//  사용자 2026-12-30 01:45Z "모든몹은 고품질 3d화해서 나와야해". 사념체 서른여덟 가운데 일곱(R2947)만 새 3D 였고 서른하나는 2D 였다.
//  이름은 여기에 적지 않고 게임 원본(thoughtform-r1462, thoughtform-tower-r1463)에서 읽는다 → 사념체가 새로 생겨도 3D 가 없으면 빨개진다.
//  node all-spirits-3d-cpu-check.cjs     ONLY=류찬,지연
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{stage,modules,ROOT,RT}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;if(!c||process.env.V)console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));return c;};
const SRC=f=>fs.readFileSync(path.join(ROOT,'r96/client-source',f),'utf8'),dt=1/60,tick=()=>new Promise(r=>setImmediate(r)),ON={'storyworld.r1396.mob3d':'on'},OFF={'storyworld.r1396.mob3d':'off'};
const ALL=['thoughtform-r1462.js','thoughtform-tower-r1463.js'].flatMap(f=>[...SRC(f).matchAll(/\{sn:'([A-Z]+-\d+)',zone:'([^']+)'[\s\S]*?name:'([^']+)',dir:'([^']+)'/g)].map(m=>({sn:m[1],zone:m[2],name:m[3],dir:m[4]})));
const W0={};W0.window=W0;for(const p of 'abcde')vm.runInNewContext(SRC(`boss3d-kinds-${p}.js`),W0);const K=Object.assign({},...W0.__STORYWORLD_BOSS3D_KINDS__);
// 사몽 구역의 몸은 그 장이 빌려 온 지역의 방이다(r1835 검사와 같은 표)
const BODY={S01:'ep1b05',S03:'dist04',S04:'ep1b08',S05:'last302',S06:'u201',RA:'ep1a10',RE:'u202',M:'kair05'};
const SIX=['greetS','form1S','form2S','kneelS'],SEVEN=['idleS','walkS','atk1S','atk2S','castS','hitS','deathS'];
const run=async(S,e,k,f)=>{for(let i=0;i<k;i++){S.draw(dt,e);f?.(i);await tick();}};
const open=async(kid,s,o={})=>{const sm=/^sz115-/.test(s.zone)?s.zone:null,S=await stage({kid,room:{id:o.id||K[kid].zone,layer:'STORY',enemies:[],...(sm&&!o.plain?{samongR103:{zone:o.sm||sm}}:{})},storage:o.storage||ON}),e=S.boss({name:o.name||s.name,boss:false,midboss:true,r1462:s.sn,floatR1462:true,r1462Cast:null});return [S,e,await S.ready(e,o.max||80)];};
(async()=>{
 ok(ALL.length>=38,'원본에서 읽은 사념체 수',ALL.length);ok(new Set(ALL.map(s=>s.name)).size===ALL.length,'이름이 겹치지 않음');
 const only=(process.env.ONLY||'').split(',').filter(Boolean),{T,GLTFLoader,MeshoptDecoder}=await modules(),sig={},glbs={};
 for(const s of ALL){if(only.length&&!only.some(o=>s.name.startsWith(o)))continue;const nm=s.name.replace(' 악성 사념체','');
  const kid=Object.keys(K).find(k=>K[k].name===s.name);if(!ok(kid,nm+': 새 3D 표에 있음'))continue;const D=K[kid];
  const m=s.zone.match(/^sz115-([A-Z]+\d*)-/),want=m?BODY[m[1]]:s.zone;ok(want&&D.zone===want,nm+': 나오는 지역이 맞음',[D.zone,want]);
  if(m)ok(D.room&&D.room({samongR103:{zone:s.zone}})&&!D.room({samongR103:{zone:'sz115-XX-1'}})&&!D.room({}),nm+': 제 구역 하나에서만');
  ok(D.size?.test(s.dir+'idle_side4.webp'),nm+': 2D 그림의 키를 따라 섬',String(D.size));
  const f=path.join(RT,D.glb);if(!ok(fs.existsSync(f),nm+': 모델 파일이 있음',D.glb))continue;ok(!glbs[D.glb],nm+': 모델을 다른 사념체와 나눠 쓰지 않음',glbs[D.glb]);glbs[D.glb]=nm;ok(fs.statSync(f).size<1.62e6,nm+': 모델 한도 안',fs.statSync(f).size);
  const b=fs.readFileSync(f),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');let X=null;g.scene.traverse(o=>{if(o.userData?.clips)X=o.userData;});
  const C=Object.fromEntries(g.animations.map(a=>[a.name,a]));ok([...SEVEN,...SIX,'idleF','idleB','atk1F','atk1B','deathF','deathB'].every(q=>C[q]&&X.clips[q]),nm+': 싸움 동작과 제 큰 동작 넷이 모두 있음',[...SEVEN,...SIX].filter(q=>!C[q]));
  // 큰 동작이 다른 사념체의 것과 똑같지 않다: 엉덩이 자리와 허리 각의 길을 견준다
  sig[nm]=SIX.map(q=>{const c=C[q];if(!c)return null;const o=[];for(const w of ['hips.position','spine.quaternion','head.quaternion']){const t=c.tracks.find(z=>z.name===w);if(!t)continue;const I=t.createInterpolant(new Float32Array(t.getValueSize()));for(let i=1;i<24;i++)o.push(...Array.from(I.evaluate(c.duration*i/24)));}return o;});
  // 게임 무대: 제 방에서 3D, 다른 구역·2D 를 고른 사람은 2D, 앞말이 붙어도 3D
  const [S,e,up]=await open(kid,s);if(!ok(up,nm+': 제 방에서 새 3D 로 나옴'))continue;await run(S,e,30);ok(S.finite(),nm+': 뼈 값이 온전함');
  const t0=S.W.time;e.r1462Cast={t0,t1:t0+1,rel:.5,sheet:'skill_cast_side',skill:'시험'};await run(S,e,3);ok(S.live().pose==='cast',nm+': 고유 기술에 시전 동작',S.live().pose);let at=NaN;await run(S,e,70,()=>{if(!Number.isFinite(at)&&S.W.time>=t0+.5-1e-6)at=S.live().A.t;if(S.W.time>=t0+1)e.r1462Cast=null;});
  ok(Math.abs(at-S.live().A.clips.cast.m.hit)<.07,nm+': 기술이 터지는 순간이 맞음',at);await run(S,e,120);ok(S.live().pose!=='cast'&&S.finite()&&!S.api.inspect().lastError,nm+': 끝나면 제자리로',S.api.inspect().lastError);
  {const [Q,g2,q]=await open(kid,s,{name:'중간보스 · '+s.name});if(q)await run(Q,g2,5);ok(q&&Q.live().quad?.visible===true,nm+': 앞말(중간보스 ·)이 붙은 이름도 3D 로 섬');}
  if(m){const [,,q]=await open(kid,s,{sm:'sz115-XX-9',max:20});ok(!q,nm+': 다른 구역에서는 아님');}
  {const [,,q]=await open(kid,s,{storage:OFF,max:20});ok(!q,nm+': 2D 를 고르면 2D');}
  {const [P,q]=await open(kid,s,{max:0});let u=false;for(let i=0;i<80&&!u;i++){P.draw(dt,q,{own:'r161:puppet:'});await tick();u=P.live()?.quad?.visible===true;}const left=P.draw(dt,q,{own:'r161:puppet:'});ok(u&&!left.includes('body:'+q.id)&&left.includes('body:other'),nm+': 사몽의 꼭두각시 길로 그려도 새 3D');}
 }
 // 큰 보스와 한 방을 쓰는 사념체(기억사수 + 백색 사수, 승전식 방): 들어서자마자 모델 둘을 한꺼번에 받지 않고, 나오는 자리에 다가가거나 이미 나와 있을 때 받는다
 if(!only.length||only.includes('기억사수')){const D=K.spiritMemoryShooter,look=async(far,foe)=>{const S=await stage({kid:'spiritMemoryShooter',room:{id:D.zone,layer:'STORY',enemies:[],exploration:{samongR103:{dais:{x:50,y:50}}},samongR103:{zone:'sz115-RE-3'}},storage:ON});S.W.player={...(S.W.player||{}),x:50-far,y:50};if(foe)S.boss({name:'기억사수 악성 사념체',boss:false,midboss:true,r1462:'SN-12'});for(let i=0;i<60;i++){S.W.time+=dt;S.pump();S.r.render({time:S.W.time,commands:[]});await tick();}return Object.keys(S.log.got).some(u=>u.includes('memory-shooter'));};
  ok(!(await look(45)),'기억사수: 단상에서 먼 입구에서는 아직 받지 않음');ok(!(await look(27)),'기억사수: 단상 27칸 밖에서도 아직');ok(await look(24),'기억사수: 단상 24칸 안이면 나오기(16칸) 전에 미리 받음');ok(await look(45,true),'기억사수: 이미 나와 있으면 어디서든 받음');}
 const N=Object.keys(sig);for(let q=0;q<4;q++)for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=sig[N[i]][q],b=sig[N[j]][q];if(!a||!b)continue;let d=0;for(let k=0;k<Math.min(a.length,b.length);k++)d=Math.max(d,Math.abs(a[k]-b[k]));if(d<.03)ok(false,`${N[i]}·${N[j]}: ${SIX[q]} 가 거의 같음`,+d.toFixed(3));}ok(true,'큰 동작 견줌');
 console.log(fail?`FAIL ${fail}/${n}`:`ALL PASS ${n}`);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
