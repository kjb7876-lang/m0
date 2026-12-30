// 일반 몹 새 3D 공용 CPU 검사(R1802~). 몹마다 qa/rNNNN/rNNNN-cpu-check.cjs 는 설정(spec)과 그 몹만의 모습 검사만 적는다.
//  ① 판정: 켬이면 새 모델 하나만(옛 3D 와 겹치지 않음). 끔·자동 검사·보스·다른 이름은 예전 그대로. 쓰러지는 동안에도 옛 모델로 바뀌지 않음.
//  ② 표: 크기 재기·닿는 순간·눈높이·바깥 테·돌려세우기, 다른 새 몹들의 판정은 그대로.
//  ③ GLB: 뼈대 하나, 동작 다섯, 길이, 삼각형, 투명 조각 없음, 바닥, 걷기 이음, 늘어남(R1339 기준).
//  실제 파일을 vm 에서 돌린다. 화면은 따로(헤드리스), GPU 실기기는 미검증.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert'),cp=require('child_process'),{pathToFileURL}=require('url');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',RT=ROOT+'/r96/runtime-text/',KEY='storyworld.r1396.mob3d',D=Math.PI/180;
const OVER=['mob-3d-r1312.js','mob-3d-r1315.js','mob-3d-r1316.js','mob-3d-r1317.js','mob-3d-r1322.js','mob-3d-r1322c.js','mob-3d-r1329.js','mob-3d-r1330.js','mob-3d-r1338.js','mob-3d-r1343.js','mob-3d-r1382.js','mob-3d-hf-r1410.js'];
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;},eq=(a,b,m)=>{assert.strictEqual(a,b,m);n++;},near=(a,b,m,e=1e-6)=>ok(Math.abs(a-b)<=e,m+' '+a+' ≈ '+b);
const C0=Math.PI/4,settle=()=>new Promise(r=>setTimeout(r,0)),room0=(id,x={})=>({id,layer:'STORY',enemies:[],...x}),read=f=>fs.readFileSync(f,'utf8');
function world({mode='on',room,webdriver=false}){
 const store=mode?{[KEY]:mode}:{},raf=[],win={__STORYWORLD_SURVIVAL_WINGS_R1430__:{duelSide:()=>null}};
 const three={scene:{add(){}},T:{Vector3:class{}},projection:{height:720},camera:null,commands:{render(){}}};
 win.__STORYWORLD_PHASE1__={controller:{state:{three}}};
 const ctx={window:win,navigator:{webdriver},location:{search:''},room,player:{x:0,y:0},time:1,settings:{lowFx:false},matchMedia:()=>({matches:false}),console,performance:{now:()=>1},requestAnimationFrame:f=>{raf.push(f);return 1;},setInterval:()=>({unref(){}}),setTimeout,
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},fetch:()=>new Promise(()=>{}),URL,WeakSet,WeakMap};
 vm.createContext(ctx);for(const f of ['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js',...OVER])vm.runInContext(read(CS+f),ctx,{filename:f});
 const cmd=(e,src,alive)=>three.commands.render([{kind:'image',key:'k'+e.id,sourcePath:src,owner:{kind:'enemy',id:'enemy:'+e.id,x:0,y:0,boss:!!e.boss,alive},style:{globalAlpha:1},order:1}]);
 return {win,draw(e,src){room.enemies.push(e);raf.splice(0).forEach(g=>g());cmd(e,src,true);},gone(e,src){room.enemies.splice(room.enemies.indexOf(e),1);cmd(e,src,false);}};}
// 오버레이가 '이 몸은 내 것'이라며 지정표에 묻는 순간을 적는다
function spy(w){const B=w.win.__STORYWORLD_MOB_DIM_R1385__,asked=[];w.win.__STORYWORLD_MOB_DIM_R1385__={...B,use:(t,k,b)=>{const v=B.use(t,k,b);if(v)asked.push(t+':'+k);return v;}};return asked;}
async function run(o,e,src){const w=world(o),asked=spy(w);w.draw({id:'t1',hp:9,...e},src);await settle();const N=w.win.__STORYWORLD_MOB3D_R1410__;return {asked,neu:N.inspect().stats.loads,kind:N.kindOf('t1'),api:N};}
// 지금 저장소에 있는 새 몹(R1791~)의 표: 종류 → [파일, 이름, 사몽 방에만 나오는가]
function siblings(){const s=read(CS+'mob-3d-hf-r1410.js'),o={};for(const m of s.matchAll(/^TABLE\.(\w+)=\['(assets\/r(?:179|180)\d\/[^']+)',\/\(\?!\)\/,'([^']+)',false\]/gm))o[m[1]]=[m[2],m[3]];
 const t=s.match(/const NEW3D=\{([\s\S]*?)\n\};/);if(t)for(const m of t[1].matchAll(/^\s*(\w+):\{glb:'([^']+)',name:'([^']+)'(.*)$/gm))o[m[1]]=[m[2],m[3],/,samong:true/.test(m[4]),(m[4].match(/size:\/([^/]+)\//)||[])[1]||'',/,sv:true/.test(m[4])];return o;}
/* spec: {round,kind,name,zone,glb,rim?:부드러운 테(표의 rim:true),mirror?:왼쪽을 볼 때 좌우 뒤집기(표의 mirror:true),art(원화 폴더),src?(2D 가 쓰는 예전 그림들),old?(['r1317:extSignal']),oldGlb?,others?(다른 이름들),mid?:같은 이름의 중간보스가 따로 쓰는 종류,eye:[lo,hi],turn:도, turnMax?,H:[lo,hi],tri?:[lo,hi],float?:떠 있는 몹이면 바닥에서 띄운 최소 높이, low?:바닥 허용, locked?:2D 로 잠긴 지역(R1396)에서 따로 연 몹, deathLow?, reach?:[lo,hi] 공격이 닿는 순간 몸 앞끝(m, 영웅은 약 .75 앞), hitY?:[lo,hi] 그 끝의 높이, samong?:'sz115-…' 사몽 방에만 나오는 몹이 사는 방(zone 에는 그 방이 빌려 쓰는 이야기 지역 id), sv?:무한생존에서만 이 모델인 몹(표의 sv:true, 이야기에서는 보스)} */
const SV={survivalR600:{roster:{normal:[],boss:null,mid:null}}};
async function suite(S,shape){
 const DREAM=z=>({samongR103:{zone:z}}),home=x=>room0(S.zone,S.samong?{...DREAM(S.samong),...x}:S.sv?{...SV,...x}:x),ART=S.art+(S.artFile||'walk_side6.webp'),SRC=[ART,...(S.src||[]),...(S.twin?[]:['r409:o:1'])],OLD=S.old||[],oldAsked=q=>q.asked.filter(x=>OLD.includes(x)).length;
 // ① 판정
 // twin: 이름은 같고 원화만 다른 몹. 원화를 모르는 그림으로는 가를 수 없으니, 2D 원화가 제 것이면 이 몹·아니면 짝으로 가는지 본다(card.cjs 와 같은 잣대)
 if(S.twin)for(const [p,k] of [[ART,S.kind],['assets/none/walk_side6.webp',S.twin]]){const w=world({room:home()});spy(w);w.win.__STORYWORLD_MOB_DIR_ART_R1377__={entryOf:()=>({sheets:{walk_side:{path:p}}})};w.draw({id:'t2',hp:9,name:S.name},'r409:o:1');await settle();eq(w.win.__STORYWORLD_MOB3D_R1410__.kindOf('t2'),k,'2D 표의 원화로 고름 '+p);}
 for(const src of SRC){const q=await run({room:home()},{name:S.name},src);eq(q.kind,S.kind,'종류 '+src);eq(q.neu,1,'새 모델 '+src);eq(oldAsked(q),0,'옛 모델과 겹치지 않음 '+src);eq(q.asked.filter(x=>x!=='r1410:'+S.kind).length,0,'다른 모델도 그리지 않음 '+q.asked);}
 for(const nm of [S.name+' · 짙은 형상',S.name+' 증원',S.name+' 우두머리',...(/^중간보스/.test(S.name)?[]:['중간보스 · '+S.name])]){const q=await run({room:home()},{name:nm},ART);eq(q.kind,S.mid&&/^중간보스/.test(nm)?S.mid:S.kind,nm);eq(oldAsked(q),0,nm+' 겹침 없음');}
 {const q=await run({mode:'off',room:home()},{name:S.name},ART);eq(q.asked.length+q.neu,0,'끔 2D 그대로');}
 {const q=await run({mode:null,webdriver:true,room:home()},{name:S.name},ART);eq(q.neu,0,'단추를 안 고른 자동 검사 화면은 새 모델 없음');}
 {const q=await run({room:home()},{name:S.name,boss:true},ART);eq(q.neu,0,'보스 표시는 건드리지 않음');}
 {const q=await run({room:home({survivalR600:{roster:{normal:[],boss:null,mid:null}}})},{name:S.name},ART);eq(q.neu,1,'무한생존 켬');eq(oldAsked(q),0,'무한생존 겹침 없음');}
 for(const nm of S.others||[]){const q=await run({room:home()},{name:nm},'assets/m/other.webp');ok(q.kind!==S.kind,'다른 이름 '+nm);}
 for(const src of SRC){const w=world({room:home()}),asked=spy(w),e={id:'t1',hp:9,name:S.name};w.draw(e,src);await settle();asked.length=0;w.gone(e,src);eq(asked.filter(x=>OLD.includes(x)).length,0,'쓰러질 때 옛 모델로 바뀌지 않음 '+src);ok(S.samong?w.win.__STORYWORLD_MOB3D_R1410__.kindOf('t1')===S.kind:asked.includes('r1410:'+S.kind),'쓰러질 때도 새 모델 '+src);}
 if(S.sv){const q=await run({room:room0(S.zone)},{name:S.name},ART);eq(q.kind===S.kind,false,'이야기 방에서는 고르지 않음');}
 if(S.samong){const q=await run({room:room0('ep1a08')},{name:S.name},ART);eq(q.neu,0,'사몽 몹은 이야기 방에서 2D');}
 const sib=siblings();ok(Object.keys(sib).length>=9,'새 몹 표 '+Object.keys(sib).length);for(const [k,[g,nm,dream,art,sv]] of Object.entries(sib)){ok(fs.existsSync(RT+g),'파일 있음 '+g);if(k!==S.kind){/* 표에 samong:true 인 몹은 사몽 방에서, 원화로 고르는 몹(twins)은 제 원화로 본다 */const q=await run({room:sv?room0(S.zone,SV):dream?room0('u201',DREAM('sz115-S06-1')):S.locked?room0('u203'):S.samong||S.sv?room0('ep1a08'):home()},{name:nm},art?'assets/m/'+art+'/x.webp':'assets/m/other.webp');eq(q.kind,k,'회귀 '+nm);eq(q.neu,1,'회귀 하나만 '+nm);}}
 // 2D 로 잠긴 지역(R1396 LOCK2D)에서 이 몹만 열렸는지(R2038~): 옛 3D 와 다른 새 몹은 계속 2D, 끔·이웃 이름은 그대로
 if(S.locked){const w=world({room:home()}),D=w.win.__STORYWORLD_MOB_DIM_R1385__;eq(D.use('r1410',S.kind,false),true,'잠긴 지역에서 열림');eq(D.use('r1410','rootTracker',true),false,'다른 새 몹은 잠김');eq(D.use('r1316','trash',true),false,'옛 3D 는 잠김');eq(D.active('r1316',true),false,'옛 오버레이 잠김');const q=world({mode:'off',room:home()}).win.__STORYWORLD_MOB_DIM_R1385__;eq(q.use('r1410',S.kind,true),false,'끔이면 2D');eq(world({room:room0(S.zone==='u204'?'u205':'u204')}).win.__STORYWORLD_MOB_DIM_R1385__.use('r1410',S.kind,true),false,'다른 잠긴 지역에서는 열리지 않음');}
 // ② 표
 let api;{const A=api=(await run({room:home()},{name:S.name},ART)).api;if(S.rim){/* 부드러운 테(R2032~): 게임 화면에서 한 점 두께라 흰 점선으로 끊기던 테를 끊기지 않게 넓고 옅게. 먹선과 색은 그대로, 다른 몹의 테도 그대로 */const a=A.shells(S.kind),b=A.shells('rootTracker');eq(JSON.stringify(a[0]),JSON.stringify(S.line?{...b[0],color:S.line}:b[0]),'먹선 그대로(표에 색을 적은 몹만 그 색)');eq(a.length,b.length,'테 한 겹');eq(a[1].color,b[1].color,'테 색');ok(a[1].width-a[0].width>=.030,'한 점 반보다 넓은 테 '+a[1].width);ok(a[1].opacity>=.35&&a[1].opacity<=.5,'옅은 테 '+a[1].opacity);eq(b[1].width,.024,'다른 몹의 테 그대로');eq(b[1].opacity,.6,'다른 몹의 테 그대로');}
  else if(S.edge){/* 원화가 굵고 검은 외곽선인 몹(R3810): 먹선은 그대로 두고 바깥 테만 표에 적은 색·폭·세기로. 다른 몹의 테는 그대로 */const a=A.shells(S.kind),b=A.shells('rootTracker');eq(JSON.stringify(a[0]),JSON.stringify(b[0]),'먹선 그대로');eq(JSON.stringify(a.slice(1)),JSON.stringify([{...b[1],...S.edge}]),'어두운 외곽선');eq(b[1].width,.024,'다른 몹의 테 폭');eq(b[1].color,0xfff0dc,'다른 몹의 테 색');}
  else eq(JSON.stringify(A.shells(S.kind)),JSON.stringify(A.shells('rootTracker')),'바깥 테');
  if(A.choosePose&&A.strikeTime){/* 엔진 원거리 공격(rangedWindup): 준비가 끝나 쏜 뒤에도 잠깐 쏘는 자세를 잇는다. 끊긴 준비·죽음·시간이 지난 뒤에는 잇지 않는다 */
   const HOLD=new RegExp('^\\s*'+S.kind+':\\{glb','m').test(read(CS+'mob-3d-hf-r1410.js'))?'attack':'idle';/* 표(NEW3D)의 몹만 잇고, 그 앞에 심사를 통과한 몹은 그대로 */
   const shot=rw=>{const i={kind:S.kind,pose:'attack',flash:0,strikeRw:rw+.02,strikeT:.4,actions:{hit:{clip:{duration:.44}}}};A.strikeTime(i,{rangedWindup:rw},1,.5,.02);return i;},e={rangedWindup:0,state:'move',moving:false};
   eq(A.choosePose(shot(.04),e,false,1.06),HOLD,'쏜 직후 자세를 이음');eq(A.choosePose(shot(.04),e,false,1.25),HOLD,'쏜 자세가 보일 만큼 이음');eq(A.choosePose(shot(.04),e,false,1.6),'idle','오래 끌지 않음');eq(A.choosePose(shot(.4),e,false,1.02),'idle','끊긴 준비는 잇지 않음');eq(A.choosePose(shot(.04),e,true,1.06),'death','죽으면 쓰러짐');
   {const i=shot(.04);i.pose='idle';eq(A.choosePose(i,e,false,1.06),'idle','이미 다른 자세면 되돌리지 않음');}}
  {/* 왼쪽을 볼 때 거울로(한 손만 내민 몹): 2D 처럼 화면 왼쪽을 보면 좌우를 뒤집고, 앞뒤 경계(±10도)에서는 하던 대로 */const F=A.flipped,R=C0+Math.PI/2,L=C0-Math.PI/2;for(const prev of [false,true]){eq(F(S.kind,L,prev),!!S.mirror,'왼쪽을 볼 때 거울');eq(F(S.kind,R,prev),false,'오른쪽은 그대로');for(const a of [C0,C0+Math.PI,C0+.12,C0-.12])eq(F(S.kind,a,prev),S.mirror?prev:false,'앞뒤 경계에서 튀지 않음');}eq(F(S.kind,L+Math.PI*4,false),!!S.mirror,'몇 바퀴 돌아도 같음');eq(F(S.kind,NaN,true),!!S.mirror,'깨진 방향은 하던 대로');eq(F('rootTracker',L,false),false,'다른 몹은 거울 없음');eq(F('없는몹',L,true),false,'모르는 종류');}eq(sib[S.kind]?.[0],S.glb,'표의 파일');eq(sib[S.kind]?.[1],S.row||S.name,'표의 이름');
  const row=read(CS+'mob-3d-hf-r1410.js').match(new RegExp('^\\s*'+S.kind+':\\{.*$','m'))[0],num=k=>{const m=row.match(new RegExp('\\b'+k+':([\\d.]+)'));return m?Number(m[1]):null;};const re=new RegExp(row.match(/size:\/(.+?)\/[,}]/)[1].replace(/\\\//g,'/'));ok(re.test(ART),'크기를 재는 원화 '+re);ok(num('eye')>=S.eye[0]&&num('eye')<=S.eye[1],'눈높이 '+num('eye'));eq(num('strike')??.5,.5,'닿는 순간');
  const T=A.turn,C=Math.PI/4;near(T(S.kind,C),0,'앞에서 그대로');near(T(S.kind,C+Math.PI),0,'뒤에서 그대로');const a=T(S.kind,C+Math.PI/2),b=T(S.kind,C-Math.PI/2);near(a,-b,'왼오른 대칭');near(a,-(S.turn||0)*D,'옆에서 카메라 쪽으로 돌려세움');near(T(S.kind,C+Math.PI/2+Math.PI*4),a,'몇 바퀴 돌아도 같음');eq(T(S.kind,NaN),0,'깨진 방향');ok((S.turn||0)<=(S.turnMax||50),'너무 돌리지 않음');for(let y=-7;y<7;y+=.1)ok(Math.abs(T(S.kind,y+.1)-T(S.kind,y))<.095,'뚝 끊기지 않음 '+y.toFixed(1));eq(T('없는것',1.9),0,'다른 몹은 돌리지 않음');}
 // ③ 파일
 for(const f of ['mob-3d-hf-r1410.js','mob3d-master-r1396.js',...OLD.map(o=>'mob-3d-'+o.split(':')[0]+'.js')])eq(read(CS+f),read(RT+f),'사본 같음 '+f);
 for(const f of [ART,...(S.src||[]),...(S.oldGlb?[S.oldGlb]:[])])if(!/^r\d+:/.test(f))ok(fs.existsSync(RT+f),'원본 보존 '+f);
 const buf=fs.readFileSync(RT+S.glb);ok(buf.length<=1.2e6,'1.2MB 이하 '+buf.length);const j=JSON.parse(buf.slice(20,20+buf.readUInt32LE(12)).toString('utf8')),nm=a=>a.name.split('_')[0];
 eq(j.skins.length,1,'뼈대 하나');eq((j.animations||[]).map(nm).sort().join(),'Attack,Death,Hit,Idle,Walk','동작 다섯');const dur=Object.fromEntries(j.animations.map(a=>[nm(a),Math.max(...a.samplers.map(s=>j.accessors[s.input].max[0]))]));near(dur.Attack,1,'공격 1초',.01);ok(dur.Death<=1.7&&dur.Hit<=.5&&dur.Walk<=1.7&&dur.Idle>=1.8,'동작 길이 '+JSON.stringify(dur));
 const tri=j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0),[t0,t1]=S.tri||[4000,30000];ok(tri>=t0&&tri<=t1,'삼각형 '+tri);ok(j.materials.every(m=>(m.alphaMode||'OPAQUE')==='OPAQUE'),'투명 조각 없음');
 const {MeshoptDecoder}=await import(pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await MeshoptDecoder.ready;const M=await require('../r1792/skin.cjs').open(buf,MeshoptDecoder);
 const range=(clip,f,k=20)=>{const v=[];for(let i=0;i<=k;i++)v.push(f(M.pose(clip,dur[clip]*i/k)));return v;},mm=(P,a,g=()=>true)=>{let lo=1e9,hi=-1e9;for(const p of P)if(g(p)){lo=Math.min(lo,p[a]);hi=Math.max(hi,p[a]);}return [lo,hi];},span=(P,a,g)=>{const w=mm(P,a,g);return w[1]-w[0];};
 const rest=M.pose('Idle',0),H=span(rest,1);ok(H>=S.H[0]&&H<=S.H[1],'키 '+H.toFixed(2));
 for(const c of ['Idle','Walk','Attack','Hit'])for(const lo of range(c,P=>mm(P,1)[0])){ok(lo>-(S.low??.04),'바닥을 뚫지 않음 '+c+' '+lo.toFixed(3));if(S.float!=null&&c!=='Hit'&&c!=='Attack')ok(lo>=S.float,'떠 있음 '+c+' '+lo.toFixed(3));if(S.float==null&&(c==='Idle'||c==='Walk'))ok(lo<.05,'발이 땅에 닿음 '+c+' '+lo.toFixed(3));}
 {const lo=range('Death',P=>mm(P,1)[0]);ok(Math.min(...lo)>-(S.deathLow??.09),'죽을 때 바닥을 뚫지 않음 '+Math.min(...lo).toFixed(3));const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[0]<.04,'쓰러진 몸이 바닥에 닿음 '+mm(E,1)[0].toFixed(3));ok(mm(E,1)[1]<(S.flat??.62)*mm(rest,1)[1],'낮게 쓰러짐 '+mm(E,1)[1].toFixed(2));}
 {const a=M.pose('Walk',0),z=M.pose('Walk',dur.Walk);let d=0;for(let i=0;i<a.length;i++)d=Math.max(d,Math.hypot(a[i][0]-z[i][0],a[i][1]-z[i][1],a[i][2]-z[i][2]));ok(d<.02,'걷기 이음 '+d.toFixed(3));}
 if(S.reach){const P=M.pose('Attack',.5),z=mm(P,2)[1],tip=P.filter(p=>p[2]>z-.12),y=tip.reduce((a,p)=>a+p[1],0)/tip.length;ok(z>=S.reach[0]&&z<=S.reach[1],'닿는 순간 끝이 영웅 자리에 닿고 지나치지 않음 '+z.toFixed(2));if(S.hitY)ok(y>=S.hitY[0]&&y<=S.hitY[1],'닿는 높이 '+y.toFixed(2));}
 if(shape)await shape({M,dur,rest,range,mm,span,ok,eq,near,api});
 {const out=cp.execFileSync(process.execPath,[ROOT+'/r96/qa/r1339/stretch-check.mjs',RT+S.glb],{encoding:'utf8'}),g=k=>Number(out.match(new RegExp(k.replace('.','\\.')+'=\\s*([\\d.]+)'))[1]);const [sl,pp]=S.stretch||[.6,.05];/* stretch: 심사를 통과한 보스 몸을 줄여 쓰는 몹(R3457)은 그 보스의 치마 늘어남까지 */ok(g('slab%')<=sl&&g('p99.9')<=pp&&g('gap')<=.02,'늘어남 '+out.trim());}
}
module.exports=(S,shape)=>suite(S,shape).then(()=>console.log(S.round+' cpu-check PASS',n)).catch(e=>{console.error('FAIL after',n,e.message);process.exit(1);});
module.exports.tools={world,run,spy,settle,room0,read,siblings,ROOT,CS,RT};// 부조 인형 검사(card.cjs)가 같은 판정 장면을 쓴다
