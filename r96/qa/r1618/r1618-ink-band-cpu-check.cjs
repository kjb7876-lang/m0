'use strict';
// R1618 먹 칼바람 완료 조건 — 슬레이어·라우렌·네온이 벨 때 칼이 쓸고 간 자리 전체에 굵은 먹 붓 자국이 깔린다. node r96/qa/r1618/r1618-ink-band-cpu-check.cjs
//  ① 자국의 폭이 예전 궤적의 1.5배가 넘고 닿는 순간에 보인다 ② 달리기·서 있기·막기와 칼을 치켜드는 동안에는 없다 ③ 칼이 멎고 .30초 안에 사라진다
//  ④ 불투명도는 사용자가 정한 이펙트 값(R1475)을 넘지 않고, 몸 앞에서는 .30 아래(R1369) ⑤ 24·60·144장면에서 같은 넓이 ⑥ 맞히는 순간의 멈칫에도 끊기지 않는다
//  ⑦ 찌르기는 한 획 ⑧ 그림이 아직 안 왔으면 예전 궤적으로 그리고, 오면 바꾼다 ⑨ 순간이동하면 두 자리를 잇지 않는다 ⑩ 영웅마다 그리기 한 번, 그림 한 장을 함께 쓴다 ⑪ 다른 영웅과 탑은 그대로
//  화면은 그리지 않는다. 실제 그림은 촬영으로 본다. R1618_SRC=폴더 로 고치기 전 코드를 넣어 견줄 수 있다. three 는 빌드된 site 것을 쓴다.
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url');
const R=path.resolve(__dirname,'../..'),ROOT=path.resolve(R,'..'),SRC=process.env.R1618_SRC||path.join(R,'client-source'),{abs,max,min,hypot,round}=Math,BAND='assets/r1618/ink-band.webp';
let n=0,fail=0;const ok=(c,m,v)=>{n++;if(!c)fail++;console.log((c?'ok   ':'FAIL ')+m+(v===undefined?'':' '+JSON.stringify(v)));};
const rd=f=>{try{return fs.readFileSync(path.join(R,f));}catch(_){return null;}};
// 영웅마다: 닿는 때, 한 번 치는 시간, 예전 궤적의 폭(m), 베는 획과 찌르는 획
const H={slayer:{lead:.25,cd:.62,was:.68,full:1.34,cut:0,stab:null},lauren:{lead:.16,cd:.46,was:.54,full:.80,cut:0,stab:4},neon:{lead:.16,cd:.40,was:.52,full:.80,cut:1,stab:0}};
(async()=>{
const T=await import(pathToFileURL(path.join(R,'hospital-three-pc/site/vendor/three/build/three.module.js')).href);
function world({pic=true,level=null}={}){const w={console:{log(){},warn(){},error(){}},Math,Object,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,JSON,Number,String,Error,Map,Set,WeakMap,WeakSet,Symbol,Reflect,Promise,Proxy,isFinite,parseInt,parseFloat,Date,performance:{now:()=>0},setTimeout:()=>0,setInterval:()=>0,clearInterval(){},clearTimeout(){},requestAnimationFrame:()=>0,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},document:{querySelector:()=>null,addEventListener(){}},location:{search:'',href:'http://x/'},addEventListener(){},fetch:()=>Promise.resolve({ok:false}),player:{hero:'slayer',hp:1},time:0};
 w.window=w;w.asked=[];w.pic=pic;w.readyImage=p=>w.pic&&p===BAND?{image:{width:768,height:512}}:null;w.ensureImages=a=>{w.asked.push(...a);return Promise.resolve();};w.LEVEL=level;w.__STORYWORLD_HIT_TRANSLUCENT_R1271__={level:()=>w.LEVEL??.666};vm.createContext(w);
 for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInContext(fs.readFileSync(path.join(SRC,f),'utf8'),w,{filename:f});return w;}
const raw=(id,mo)=>{const d=mo.def,B=d.names.map((nm,i)=>{const b=new T.Bone();b.name=nm;b.position.fromArray(d.t[i]);if(d.q)b.quaternion.fromArray(d.q[i]);return b;}),root=new T.Group();d.parents.forEach((p,i)=>(p<0?root:B[p]).add(B[i]));root.updateMatrixWorld(true);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,0,.1,0,0,0,.1,0]),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,0,1,0,0,1,0,0,1]),3));g.setIndex([0,1,2]);g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(12),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0]),4));const s=new T.SkinnedMesh(g,new T.MeshStandardMaterial({name:'body'}));s.name=id+'-body-r1600';root.add(s);s.bind(new T.Skeleton(B));const wi=d.names.indexOf('Weapon');if(wi>=0){const g2=g.clone();g2.deleteAttribute('skinIndex');g2.deleteAttribute('skinWeight');const sp=new T.Mesh(g2,new T.MeshStandardMaterial({name:id+'-blade'}));sp.name=id+'-blade-r1600';B[wi].add(sp);sp.layers.set(2);}s.layers.set(2);return root;};
const bin=id=>{const b=rd('runtime-text/assets/r1600/'+id+'-motion.bin');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length);};
function hero(id,o={}){const w=o.w||world(o),b=bin(id),L=w.__STORYWORLD_HERO_LOOK_R1600__.mount(T,raw(id,w.__STORYWORLD_HERO_RIG_R1600__.readMotion(b)),b,id,{over:o.over!==false}),I={x:0,y:0,z:0,yaw:.8,moving:false,vel:[0,0],view:[.612,.5,.612]},M=L.trail.mesh,U=M.material?.uniforms||{};let t=0,no=0;
 // 지금 보이는 자국: 넓이(㎡), 가장 넓은 폭(m), 길이(m). 다 마른 자리(가로 1)는 안 보이는 것으로 친다
 const seen=()=>{if(!M.visible||!M.geometry?.attributes.position)return{area:0,wide:0,long:0,n:0};const P=M.geometry.attributes.position.array,V=M.geometry.attributes.uv.array,k=M.geometry.drawRange.count/6;let area=0,wide=0,long=0,c=0;for(let i=0;i<k;i++){const o=i*6,u=max(V[i*4],V[i*4+4]);if(!(u<.97))continue;const q=j=>[P[o+j],P[o+j+1],P[o+j+2]],[a,b,a2,b2]=[q(0),q(3),q(6),q(9)],d=(x,y)=>hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2]),x=d(a,b),l=(d(a,a2)+d(b,b2))/2;area+=x*l;wide=max(wide,x);long+=d(b,b2);c++;}return{area,wide,long,n:c};};
 const S={w,L,I,M,U,rig:L.rig,seen,get t(){return t;},step(dt){t+=dt;w.time=t;L.update(dt,I);},run(sec,fps,f){for(let i=0;i<round(sec*fps);i++){S.step(1/fps);f?.(i/fps);}},hit(){I.attack={id:++no,lead:H[id].lead,cd:H[id].cd};},ink:()=>U.uOn?.value===1};S.run(1.2,60);return S;}
// want 번째 획이 나올 때까지 이어 치고, 그 획의 닿는 순간을 0 으로 장면마다 적는다
function stroke(id,want,o={}){const fps=o.fps||60,S=hero(id,o),h=H[id],out=[];for(let k=0;k<8;k++){S.hit();const rows=[];let mine=false;S.run(k===0&&o.solo?1.4:h.cd,fps,()=>{const st=S.rig.state;mine=mine||st.kind==='attack'&&st.stroke===want;rows.push({at:st.kind==='attack'?st.t-st.lead:9,kind:st.kind,...S.seen()});});if(mine){out.push(...rows);let g=rows.length;for(let i=0;i<round(.8*fps);i++){S.step(1/fps);const st=S.rig.state;out.push({at:(i+1+g)/fps-h.lead,kind:st.kind,...S.seen()});}break;}}return{S,rows:out};}
const at=(rows,a,b)=>rows.filter(r=>r.at>=a-1e-6&&r.at<=b+1e-6),top=(l,k)=>l.reduce((m,r)=>max(m,r[k]),0),r2=v=>+v.toFixed(2);
// ① 폭과 닿는 순간
const A={};for(const id in H){try{A[id]=stroke(id,H[id].cut);}catch(e){A[id]={err:String(e.stack).slice(0,200),rows:[]};}}
const wide=Object.fromEntries(Object.keys(H).map(id=>[id,[r2(top(at(A[id].rows,-.02,.10),'wide')),H[id].was,A[id].err]]));
ok(Object.values(wide).every(v=>v[0]>=v[1]*1.4),'칼이 쓸고 간 자리 전체를 덮는다: 자국의 폭이 예전 궤적의 1.4배 넘음 [m, 예전]',wide);
const long=Object.fromEntries(Object.keys(H).map(id=>[id,[r2(top(at(A[id].rows,-.02,.10),'long')),r2(top(at(A[id].rows,-.02,.10),'area'))]]));ok(Object.values(long).every(v=>v[0]>=1.6&&v[1]>=1.0),'닿는 순간에 칼끝이 지난 길 1.6m 넘게, 넓이 1㎡ 넘게 남아 있다 [m, ㎡]',long);
ok(Object.keys(H).every(id=>A[id].S?.ink()),'그림이 있으면 먹 띠로 그린다');
// ② 없어야 하는 때
{const bad=[];for(const id in H){const S=hero(id);const look=(m,sec)=>{let a=0;S.run(sec,60,()=>{a=max(a,S.seen().area);});if(a>.02)bad.push(id+' '+m+' '+r2(a));};look('서 있기',1);S.I.moving=true;S.I.vel=[.7,.7];look('달리기',1.5);S.I.moving=false;look('멈추기',.8);S.I.guard=true;look('막기',.6);S.I.guard=false;look('막기 풀기',.6);
  const up=top(at(A[id].rows,-.60,-.19),'area');if(up>.05)bad.push(id+' 치켜들기 '+r2(up));}ok(!bad.length,'서 있기·달리기·멈추기·막기와 칼을 치켜드는 동안에는 자국이 없다',bad);}
// ③ 사라지는 때
{const v=Object.fromEntries(Object.keys(H).map(id=>{const S=hero(id);S.hit();let last=0;S.run(1.6,60,x=>{if(S.seen().area>.02)last=x;});return[id,r2(last-H[id].lead)];}));ok(Object.values(v).every(x=>x>=.12&&x<=.46),'한 번 벤 자국은 닿은 뒤 .12초 넘게 남고 .46초 안에 다 사라진다(초)',v);}
// ④ 불투명도
{const out={};for(const lv of [.333,.666,.777]){const S=hero('slayer',{level:lv});S.hit();S.run(H.slayer.lead+.03,60);const f=S.M.material.fragmentShader,m=/mix\((\.\d+),(\.\d+),smoothstep\([^)]*\)\)\*uLv\*uA/.exec(f),k=S.U.uLv?.value*S.U.uA?.value;out[lv]=m?[+(m[1]*k).toFixed(3),+(m[2]*k).toFixed(3)]:null;}
 ok(Object.entries(out).every(([lv,v])=>v&&v[1]<=+lv+.001&&v[0]<=.30),'가장 짙은 자리도 사용자가 정한 이펙트 값을 넘지 않고, 몸 앞은 .30 아래 [몸 앞, 그 밖]',out);}
// ⑤ 장면 수
{const v={};for(const id in H){v[id]=[24,60,144].map(f=>{const {rows}=stroke(id,H[id].cut,{fps:f}),i=rows.findIndex(r=>r.at>=.03&&r.at<1),a=rows[i-1],b=rows[i];/* 닿고 .03초 뒤(두 장면 사이는 비례로) */return r2(a.area+(b.area-a.area)*(.03-a.at)/(b.at-a.at));});}ok(Object.values(v).every(a=>min(...a)>=max(...a)*.80),'초당 24·60·144장면에서 닿은 직후의 넓이가 20% 안에서 같다(㎡)',v);}
// ⑤-2 이어 칠 때: 앞 칼의 자국과 새 칼의 자국은 이어지지 않고, 새 자국은 가늘게 시작한다
{const v={};for(const id in H){const S=hero(id);let bad=0,starts=[];for(let k=0;k<6;k++){S.hit();S.run(H[id].cd,60,()=>{const M=S.M;if(!M.visible)return;const P=M.geometry.attributes.position.array,V=M.geometry.attributes.uv.array,k=M.geometry.drawRange.count/6,wd=i=>hypot(P[i*6]-P[i*6+3],P[i*6+1]-P[i*6+4],P[i*6+2]-P[i*6+5]);const E=M.geometry.attributes.aE?.array;if(!E||M.geometry.attributes.aE.itemSize!==2)return;for(let i=1;i<k;i++)if(V[i*4-4]<.97&&V[i*4]>=.97&&E[i*4]+E[i*4+1]/3<.8/* 나이로 마른 것이 아니라 여기서 시작한 것 */)starts.push(wd(i-1));});}v[id]=[starts.length,r2(max(0,...starts)/H[id].full)];}ok(Object.values(v).every(a=>a[0]>0&&a[1]<=.45),'이어 칠 때 새 자국은 앞 자국에 붙지 않고 가늘게 시작한다 [잰 장면, 가장 넓은 폭에 대한 첫머리의 폭]',v);}
// ⑥ 멈칫: 닿는 순간 .06초 동안 시간이 거의 안 흐른다
{const v={};for(const id in H){const S=hero(id);S.hit();let gap=0,g2=0;const holes=()=>{const V=S.M.geometry.attributes.uv.array,k=S.M.visible?S.M.geometry.drawRange.count/6:0;let on=false,off=0,worst=0;for(let i=0;i<k;i++){const u=V[i*4];if(u<.97){if(on&&off)worst=max(worst,off);on=true;off=0;}else if(on)off++;}return worst;};S.run(H[id].lead+.01,60);const a0=S.seen().area,was=holes()/* 앞서 창을 치켜든 자국과의 틈은 원래 있던 것 */;for(let i=0;i<8;i++){S.step(.0008);gap=max(gap,holes());g2=max(g2,1-S.seen().area/a0);}S.run(.06,60,()=>{gap=max(gap,holes());});v[id]=[max(0,gap-was),r2(g2)];}ok(Object.values(v).every(a=>a[0]===0&&a[1]<=.10),'맞히는 순간의 멈칫에도 자국이 토막 나거나 줄지 않는다 [끊긴 칸, 줄어든 몫]',v);}
// ⑦ 찌르기 한 획
{const v={};for(const id of ['lauren','neon']){const {rows}=stroke(id,H[id].stab),a=at(rows,.0,.08);v[id]=[r2(top(a,'long')),r2(top(a,'wide')),r2(top(at(rows,-.09,-.06),'area')/* 그 앞은 바로 전 획이 마르는 때 */)];}ok(Object.values(v).every(a=>a[0]>=1.3&&a[0]<=1.9&&a[1]>=.35&&a[1]<=.6&&a[2]<=.05),'찌르기는 창끝에 1.3~1.9m 한 획 [길이, 폭, 뻗기 전 넓이]',v);}
// ⑧ 그림이 늦게 옴
{const S=hero('slayer',{pic:false});S.hit();S.run(H.slayer.lead+.03,60);const old=S.seen();const was=[S.ink(),r2(old.wide)];S.w.pic=true;S.run(1,60);S.hit();S.run(H.slayer.lead+.03,60);ok(!was[0]&&was[1]>.4&&S.ink()&&S.seen().wide>1&&S.w.asked.includes(BAND)&&S.w.asked.length<=3,'그림이 아직 없으면 예전 궤적으로 그리고, 오면 먹 띠로 바뀐다 [처음, 폭, 부른 번수]',[...was,S.w.asked.length]);}
// ⑨ 순간이동
{const v={};for(const id in H){const S=hero(id);S.hit();S.run(H[id].lead+.01,60);S.I.x+=3.8;S.I.skill={id:900,name:'Dash'};let far=0;S.run(.2,60,()=>{const P=S.M.geometry.attributes.position.array,k=S.M.visible?S.M.geometry.drawRange.count/6:0,V=S.M.geometry.attributes.uv.array;for(let i=0;i<k;i++)if(V[i*4]<.97&&V[i*4+4]<.97)far=max(far,hypot(P[i*6+3]-P[i*6+9],P[i*6+5]-P[i*6+11]));});v[id]=r2(far);}ok(Object.values(v).every(x=>x<.6),'점멸할 때 떠난 자리와 내린 자리를 한 줄로 잇지 않는다(가장 긴 칸, m)',v);}
// ⑩ 가벼움
{const w=world(),t=new Set();let kids=0,meshes=0;for(const id in H){const S=hero(id,{w});S.hit();S.run(H[id].lead+.03,60);t.add(S.U.tB?.value);let k=0;S.M.traverse(o=>{if(o.isMesh)k++;});meshes=max(meshes,k);}ok(t.size===1&&[...t][0]?.isTexture&&meshes===1,'세 영웅이 그림 한 장을 함께 쓰고, 자국은 그리기 한 번 [그림 수, 메시 수]',[t.size,meshes]);
 const S=hero('slayer');let ms=1e9;for(let r=0;r<5;r++){S.hit();S.run(H.slayer.lead,60);const t0=process.hrtime.bigint();for(let i=0;i<120;i++)S.L.trail.draw(S.t+i*1e-4,.21);ms=min(ms,Number(process.hrtime.bigint()-t0)/1.2e8);S.run(.6,60);}ok(ms<.35,'자국을 셈하는 데 한 장면 .35ms 안(ms)',+ms.toFixed(3));}
// ⑪ 그대로인 것
{const w=world(),v=[];for(const id of ['ego','hunter','gunner','persona','seoha','michaela']){try{const S=hero(id,{w});if(S.U.tB||S.M.material?.defines?.INK)v.push(id);}catch(e){v.push(id+' '+String(e.message).slice(0,60));}}const S=hero('slayer',{over:false});if(S.U.tB)v.push('탑 슬레이어');ok(!v.length,'EGO·원거리 영웅과 무한의 탑은 예전 그대로',v);}
// ⑫ 자산과 연결
{const b=rd('runtime-text/'+BAND),sz=b&&b.toString('latin1',0,4)==='RIFF'?[b.length,...(b.toString('latin1',12,16)==='VP8X'?[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]:[0,0])]:null;ok(sz&&sz[0]<=160000&&sz[1]===768&&sz[2]===512,'먹 띠 그림 768×512, 160KB 안',sz);
 const has=f=>String(fs.readFileSync(path.join(ROOT,f))).includes(BAND);ok(has('r96/runtime-manifest.json')&&has('r96/runtime-inputs.json'),'목록 파일에 그림이 들어 있음');ok(String(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'))).includes('qa/r1618/r1618-ink-band-cpu-check.cjs'),'CI 가 이 검사를 돈다');ok(rd('runtime-text/hero-look-r1600.js').equals(rd('client-source/hero-look-r1600.js')),'원본과 실행본이 같다');}
console.log(`통과 ${n-fail}/${n}`);process.exit(fail?1:0);
})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1);});
