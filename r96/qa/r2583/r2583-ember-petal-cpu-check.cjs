// R2583 헌터 둘레에 지는 것: 납작한 타원 대신 뒤집히며 떨어지는 꽃잎 그림. 몸을 가리지 않고, 달리면 뒤에 남는다.
//  node r96/qa/r2583/r2583-ember-petal-cpu-check.cjs      (예전 코드로 견주기: SRC=<예전 client-source>)
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url'),R96=path.join(__dirname,'../..'),SRC=process.env.SRC||path.join(R96,'client-source');
const ART='assets/r2583/ember-petal.webp',C=48,N=16;let n=0,bad=0;const ok=(c,t,v)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+t+(v===undefined?'':' '+JSON.stringify(v)));};
const read=f=>{try{return fs.readFileSync(path.join(SRC,f),'utf8');}catch(_){return '';}},code=read('polish-r101.js'),mine=read('hero-petal-r2583.js'),cut=(a,b)=>{const i=code.indexOf(a),j=code.indexOf(b,i+1);if(i<0||j<0)throw Error('못 찾음: '+a);return code.slice(i,j);};
// 예전 오라(R101)의 꽃잎과 앞뒤 그리기는 진짜 코드 토막을, 새 꽃잎은 파일을 그대로 돌리고, 나머지 그림 도구만 흉내 낸다
const PARTS=cut('// Falling petals','// Vertical light pillar')+cut('const FORM7=','const skillPose=')+'const skillPose=()=>null;'+cut('function formLevel(','// R1202');
const H=100,TX=48,TY=24,TICK=1/60;
function stage({hero='hunter',tier=3,ready=true,low=false,seed=7,aura=true,off=false,solid=null}={}){let s=seed;const rnd=()=>(s=(s*1103515245+12345)%2147483648)/2147483648,log=[],asked=[];
 const st=[];let m={x:0,y:0,a:1},layer='back',owner=null;const put=o=>{log.push({...o,layer,owner});ctx.commands.push(1);},ctx={commands:[],fillStyle:'',strokeStyle:'',globalCompositeOperation:'',lineWidth:1,get globalAlpha(){return m.a;},set globalAlpha(v){m.a=v;},save(){st.push({...m});},restore(){m=st.pop();},translate(x,y){m.x+=x;m.y+=y;},rotate(r){if(!Number.isFinite(r))put({nan:1});},scale(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},quadraticCurveTo(){},
  ellipse(){put({shape:'ellipse'});},arc(){put({shape:'arc'});},rect(){put({shape:'rect'});},fill(){put({shape:'fill'});},stroke(){put({shape:'stroke'});},fillRect(){put({shape:'fillRect'});},scope(o,f){const was=owner;owner=o;f();owner=was;},
  drawImage(img,sx,sy,sw,sh,dx,dy,dw,dh){put({img:img.path,sx,sy,sw,sh,x:m.x+dx+dw/2,y:m.y+dy+dh/2,w:dw,h:dh,a:m.a});}};
 const form={hunter:'petals',seoha:'orbs',lauren:'runes',slayer:'dark'},p={hero,x:0,y:0,hp:1,ego:0,samong:0};
 const w=vm.createContext({ctx,Math:Object.assign(Object.create(Math),{random:rnd}),TAU:Math.PI*2,time:10,zoom:1,started:true,room:{},player:p,settings:{lowFx:low},localStorage:{getItem:k=>off&&k==='storyworld.r2583.petal'?'off':null},console,WeakMap,Object,Number,
  clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),finite:(v,d=0)=>Number.isFinite(v)?v:d,hash:()=>321,rgba:(c,a)=>'rgba('+c+','+a+')',Z:()=>1,lowFx:()=>low,reduced:()=>false,tierOf:()=>tier,heat:()=>.2,
  __STORYWORLD_HERO_FX_R102__:Object.freeze({PALETTE:Object.freeze(Object.fromEntries(Object.keys(form).map(k=>[k,Object.freeze({a:[255,96,40],b:[226,232,242],form:form[k]})]))),tier:()=>tier}),__STORYWORLD_POLISH_R101__:{prefs:()=>({aura}),heat:()=>.2},
  project:(x,y)=>({x:(x-y)*TX,y:(x+y)*TY}),actorHeight:()=>H,scope:(o,f)=>ctx.scope(o,f),HERO_WINGS:false,BLADE_ORBIT:false,SPR:()=>null,stats:{auraDraws:0},readyImage:p=>ready?{image:{path:p}}:null,addImage:p=>asked.push(p),
  groundGlow(){},field(){},flames(){},halo(){},runeRing(){},wings(){},wingsView(){},blades(){},actorOrbs(){}});w.window=w;const each=[];w.__STORYWORLD_HERO_SHADE_R1617__={kit:{LAYER:2,clamp:w.clamp,G:(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},host:()=>solid?.r||null,clock:()=>w.time,weak:()=>low,actor:()=>solid?.actor||null,each:f=>each.push(f)}};
 vm.runInContext('const own=new WeakMap(),heroOf=p=>window.__STORYWORLD_HERO_FX_R102__.PALETTE[p.hero];function stateOf(p){let s=own.get(p);if(!s){s={petals:[]};own.set(p,s);}return s;}\n'+PARTS+'\nthis.api={auraBack,auraFront};',w);
 w.drawHero=()=>{if(aura)w.api.auraBack(w.player);layer='front';ctx.commands.push(1);if(aura)w.api.auraFront(w.player);};if(mine)vm.runInContext(mine,w);
 return{p,w,asked,draw3d(dt=TICK){const f=this.frame(dt);for(const e of each)e(solid.r.scene);return f;},frame(dt=TICK,times=1){w.time+=dt;log.length=0;ctx.commands.length=0;for(let i=0;i<times;i++){layer='back';w.drawHero();}return log.map(x=>({...x}));}};}
const petals=f=>f.filter(x=>x.img===ART),run=(S,sec,dt=TICK,each)=>{const o=[];for(let i=0;i<Math.round(sec/dt);i++){each?.(i*dt,S);o.push(S.frame(dt));}return o;};
const cell=x=>x.sx/C,row=x=>x.sy/C;
// 장면 사이에서 같은 꽃잎을 잇기: 가까운 것끼리
const link=frames=>{const live=[],all=[];for(const f of frames){const pool=petals(f).slice();for(const t of live.slice()){let b=-1,bd=9;pool.forEach((q,i)=>{const l=t.at(-1),d=Math.hypot(q.x-l.x,q.y-l.y);if(row(q)===row(l)&&d<bd){bd=d;b=i;}});if(b<0)live.splice(live.indexOf(t),1);else t.push(pool.splice(b,1)[0]);}for(const q of pool){const t=[q];live.push(t);all.push(t);}}return all;};
(async()=>{
{// ① 그림
 const S=stage(),F=run(S,8),all=F.flat(),shapes=all.filter(x=>x.shape),imgs=all.filter(x=>x.img);
 ok(!shapes.length,'도형(타원·원·네모)을 하나도 안 그린다',shapes.length);
 ok(imgs.length>300&&imgs.every(x=>x.img===ART),'꽃잎 그림만 쓴다',{'그린 수':imgs.length});
 ok(imgs.length&&imgs.every(x=>x.sw===C&&x.sh===C&&Number.isInteger(cell(x))&&cell(x)>=0&&cell(x)<N&&[0,1].includes(row(x))),'칸을 어긋나지 않게 잘라 쓴다');
 const c=F.slice(240).map(f=>petals(f).length);ok(Math.max(...c)<=6&&c.reduce((a,b)=>a+b,0)/c.length>=1.5,'한 번에 여섯 장을 넘지 않고, 비어 있지도 않다',{'가장 많을 때':Math.max(...c),'평균':+(c.reduce((a,b)=>a+b,0)/c.length).toFixed(1)});
 const T=link(F.slice(60)).filter(t=>t.length>50);ok(T.length>5&&T.every(t=>new Set(t.map(cell)).size>=8),'떨어지며 여덟 장 넘는 그림으로 뒤집힌다',{'본 꽃잎':T.length,'가장 적은 장수':Math.min(...T.map(t=>new Set(t.map(cell)).size))});
 ok(T.length&&T.every(t=>t.every((x,i)=>!i||[0,1,2,N-1,N-2].includes(Math.abs(cell(x)-cell(t[i-1]))))),'한 장면에 두 칸 넘게 건너뛰지 않는다');
 const J=link(F).filter(t=>t.length>20),jump=Math.max(0,...J.flatMap(t=>t.slice(1).map((x,i)=>Math.abs(x.a-t[i].a))));ok(J.length&&jump<=.12&&J.slice(0,4).every(t=>t[0].a<=.15),'툭 나타나거나 사라지지 않는다(한 장면 .12 안)',+jump.toFixed(3));
 // ② 몸
 const front=F.flatMap(f=>petals(f).filter(x=>x.layer==='front')),back=F.flatMap(f=>petals(f).filter(x=>x.layer==='back'));
 ok(front.length&&front.every(x=>Math.abs(x.x)>=.17*H),'앞에 그리는 꽃잎은 얼굴과 가슴 위를 지나지 않는다',front.length?+(Math.min(...front.map(x=>Math.abs(x.x)))/H).toFixed(2):null);
 ok(back.length>20,'몸 뒤로 지는 꽃잎도 있다',back.length);
 // ③ 땅
 const E=T.filter(t=>t.at(-1).a<.2);ok(E.length>3&&E.every(t=>t.at(-1).y>-.30*H&&t.at(-1).y<.32*H),'땅에 닿아서 스러진다(공중에서 사라지지 않음)',E.slice(0,5).map(t=>+(t.at(-1).y/H).toFixed(2)));
}
{// ③-2 크기와 또렷함: 게임의 이펙트 옅게 하기 규칙(R1369)을 진짜 코드로 물어본다
 const w={localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},setInterval(){},setTimeout(){},console};w.window=w;vm.runInNewContext(fs.readFileSync(SRC+'/fx-alpha-rules-r1369.js','utf8'),w);const R=w.__STORYWORLD_FX_ALPHA_R1369__,f=run(stage(),6).flat().filter(x=>x.img);
 ok(f.length&&f.every(x=>x.w<=.16*H&&x.w===x.h),'꽃잎 한 칸이 키의 16% 를 넘지 않는다(손바닥만 하게)',f.length?+(f[0].w/H).toFixed(3):null);
 ok(typeof R?.classify==='function'&&f.length&&f.every(x=>R.classify({kind:'image',sourcePath:x.img,owner:x.owner})===null)&&Math.max(...f.map(x=>x.a))>=.75,'몸을 덮는 막으로 여겨져 옅어지지 않는다',f.length&&R?.classify?R.classify({kind:'image',sourcePath:f[0].img,owner:f[0].owner}):undefined);}
{// ④ 달리기·점멸
 const S=stage();run(S,4);const f0=petals(S.frame()),tr=run(S,.3,TICK,(t,s)=>{s.p.x+=6.47*TICK;}),old=link([f0,...tr].map(f=>f)).filter(t=>t.length>12&&f0.some(q=>q.x===t[0].x&&q.y===t[0].y));
 const drift=old.map(t=>Math.abs(t.at(-1).x-t[0].x));ok(old.length>=1&&Math.max(...drift)<.35*TX*2,'달리면 이미 진 꽃잎은 뒤에 남는다(몸에 붙어 끌려오지 않음)',{'잇댄 꽃잎':old.length,'옆으로 끌린 화면 거리':+Math.max(0,...drift).toFixed(1),'그동안 영웅이 간 거리':+(6.47*.3*TX).toFixed(0)});
 const B=stage();run(B,4);const b0=petals(B.frame());B.p.x+=4;const b1=petals(B.frame());ok(b0.length>0&&b0.filter(q=>b1.some(r=>Math.hypot(r.x-q.x,r.y-q.y)<4)).length>=b0.length-1,'점멸해도 앞서 진 꽃잎은 떠난 자리에 남는다',[b0.length,b1.length]);
 B.p.x+=80;const b2=petals(B.frame());ok(b2.every(q=>Math.abs(q.x-(B.p.x-B.p.y)*TX)<2*H),'다른 방으로 옮기면 옛 꽃잎은 치운다',b2.length);}
{// ④-2 3D 영웅: 꽃잎도 장면 안의 물건이라 뒤로 지는 것은 몸에 가려진다
 const T=await import(pathToFileURL(path.join(R96,'hospital-three-pc/site/vendor/three/build/three.module.js')).href),made={mat:0,geo:0,tex:0},T2={...T,ShaderMaterial:class extends T.ShaderMaterial{constructor(...a){super(...a);made.mat++;}},BufferGeometry:class extends T.BufferGeometry{constructor(...a){super(...a);made.geo++;}},Texture:class extends T.Texture{constructor(...a){super(...a);made.tex++;}}};
 const cam=new T.OrthographicCamera(-8,8,5,-5,.1,200);cam.position.set(20*Math.sqrt(1.5),20,20*Math.sqrt(1.5));cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
 const view=()=>{const scene=new T.Scene(),g=new T.Group();g.position.set(0,.3,0);scene.add(g);return{r:{T:T2,scene,camera:cam},actor:{id:'hunter',g}};},find=x=>x.r.scene.children.filter(o=>o.name==='r2583-ember-petal');
 const V=view(),S=stage({solid:V}),e=cam.matrixWorld.elements,nl=Math.hypot(e[8],e[10]),seen=[],cells=new Set();let two=0,most=0,maxN=0,bad=0;
 for(let i=0;i<60*8;i++){two+=S.draw3d().filter(x=>x.img||x.shape).length;const m=find(V);most=Math.max(most,m.length);if(!m.length||!m[0].visible)continue;const P=m[0].geometry.attributes.position,U=m[0].geometry.attributes.aU,O=m[0].geometry.attributes.aA,k=m[0].geometry.drawRange.count/6;maxN=Math.max(maxN,k);
  for(let q=0;q<k;q++){const c=[0,0,0],u=[9,-9],v=[9,-9];let lo=9;for(let j=0;j<4;j++){const p=[P.getX(q*4+j),P.getY(q*4+j),P.getZ(q*4+j)];if(!p.every(Number.isFinite))bad++;p.forEach((x,t)=>c[t]+=x/4);lo=Math.min(lo,p[1]);u[0]=Math.min(u[0],U.getX(q*4+j));u[1]=Math.max(u[1],U.getX(q*4+j));v[0]=Math.min(v[0],U.getY(q*4+j));v[1]=Math.max(v[1],U.getY(q*4+j));}
   if(Math.floor(u[0]*N)!==Math.floor(u[1]*N)||Math.floor(v[0]*2)!==Math.floor(v[1]*2)||u[0]<0||u[1]>1)bad++;cells.add(Math.floor(u[0]*N));const w=Math.hypot(P.getX(q*4)-P.getX(q*4+1),P.getY(q*4)-P.getY(q*4+1),P.getZ(q*4)-P.getZ(q*4+1));seen.push({near:(c[0]*e[8]+c[2]*e[10])/nl,right:c[0]*e[0]+c[2]*e[2],y:c[1]-.3,w,a:O.getX(q*4)});}}
 const m=find(V)[0],F=seen.filter(x=>x.near>0),B=seen.filter(x=>x.near<=0);
 ok(two===0&&most===1&&maxN>=2&&maxN<=6,'3D 영웅이면 2D 그림 없이 판 하나에 모아 한 번에 그린다 [2D 그림, 판, 가장 많은 장수]',[two,most,maxN]);
 ok(!!m&&m.material.depthTest&&!m.material.depthWrite&&m.material.transparent&&m.layers.mask===1<<2&&m.renderOrder>-9&&m.renderOrder<3,'깊이를 견주어 몸 뒤로 지는 꽃잎은 몸에 가려지고, 깊이는 남기지 않는다');
 ok(B.length>60&&Math.max(...B.map(x=>x.near))<=-.3&&F.length>60&&Math.min(...F.map(x=>x.near))>=.25,'뒤로 지는 것은 몸보다 30cm 넘게 뒤, 앞으로 지는 것은 25cm 넘게 앞이다(몸을 뚫고 나오지 않게)',[B.length,F.length]);
 ok(F.length>0&&Math.min(...F.map(x=>Math.abs(x.right)))>=.35,'앞으로 지는 꽃잎은 얼굴과 가슴에서 35cm 넘게 옆이다',F.length?+Math.min(...F.map(x=>Math.abs(x.right))).toFixed(2):null);
 ok(!bad&&cells.size===N&&seen.every(x=>x.y>=.09&&x.y<2.4&&x.w<.24&&x.a>=0&&x.a<=.96),'칸을 어긋나지 않게 잘라 쓰고, 땅에 묻히거나 너무 크지 않다',{어긋남:bad,'본 칸':cells.size});
 const n0=JSON.stringify(made);for(let i=0;i<300;i++){S.p.x+=.1;S.draw3d();}ok(JSON.stringify(made)===n0&&made.mat===1&&made.tex===1,'오래 달려도 자원이 늘지 않는다',made);
 S.p.hp=0;S.draw3d();const dead=!!m?.visible;S.p.hp=1;for(let i=0;i<200;i++)S.draw3d();const back=!!m?.visible;V.actor=null;S.draw3d();ok(!dead&&back&&!m.visible,'쓰러지거나 3D 영웅이 사라지면 같은 장면에 치운다',[dead,back,!!m?.visible]);
 const L=view(),K=stage({solid:L,low:true});let l=0;for(let i=0;i<400;i++){K.draw3d();const q=find(L)[0];if(q?.visible)l=Math.max(l,q.geometry.drawRange.count/6);}ok(l>=1&&l<=3,'간단한 이펙트 설정에서는 3D 도 세 장까지',l);
 for(const o of[{hero:'seoha'},{tier:1},{aura:false},{ready:false}]){const X=view(),Y=stage({solid:X,...o});for(let i=0;i<200;i++)Y.draw3d();ok(!find(X).some(q=>q.visible),'3D 에서도 없어야 할 때: '+JSON.stringify(o));}}
{// ⑤ 장면 수·멈춤·낮은 설정
 const avg=dt=>{const S=stage();run(S,3,dt);const c=run(S,8,dt).map(f=>petals(f).length);return +(c.reduce((a,b)=>a+b,0)/c.length).toFixed(2);},v=[1/15,1/30,1/60,1/144].map(avg);ok(Math.min(...v)>=1.5&&Math.max(...v)-Math.min(...v)<=1.4,'초당 15·30·60·144장에서 비슷하게 진다',v);
 const S=stage();run(S,4);const g=S.frame(9);ok(petals(g).length<=6&&!g.some(x=>x.nan),'오래 멈췄다 이어도 한꺼번에 쏟아지지 않는다',petals(g).length);
 S.w.time-=500;const b=run(S,2).flat();ok(b.length>0&&!b.some(x=>x.nan||x.img&&!(x.a>=0&&x.a<=1&&Number.isFinite(x.x+x.y+x.w))),'시계가 뒤로 가도(불러오기) 성함');
 const L=stage({low:true}),c=run(L,8).map(f=>petals(f).length);ok(Math.max(...c)<=3&&Math.max(...c)>=1,'간단한 이펙트 설정에서는 세 장까지',Math.max(...c));
 const Q=stage({ready:false}),q=run(Q,3).flat();ok(!q.length&&Q.asked.length>0&&Q.asked.every(x=>x===ART),'그림이 아직 안 왔으면 아무것도 안 그리고 부르기만 한다',{'그린 것':q.length,'부름':Q.asked.length>0});
 {const D=stage();run(D,5);const one=D.frame(0,1).length,three=D.frame(0,3).length,back=D.frame(0,1).length;ok(one>0&&three===one&&back===one,'분신이 같은 장면에 영웅 그리기를 또 불러도 한 번만 그리고, 시간이 멈춘 동안에도 깜빡이지 않는다',[one,three,back]);}
 ok(!run(stage({aura:false}),3).flat().length,'오라 끄기 설정이면 없다');
 {const O=run(stage({off:true}),4).flat();ok(O.length>0&&!O.some(x=>x.img),'끄는 열쇠를 쓰면 예전 모습 그대로다',O.length);}
 for(const t of[0,1])ok(!run(stage({tier:t}),3).flat().length,'성장 '+t+'단계에는 예전처럼 없다');
 for(const h of['seoha','lauren','slayer'])ok(!petals(run(stage({hero:h}),2).flat()).length,h+' 둘레에는 꽃잎이 없다');}
{// ⑥ 자산과 연결
 const f=path.join(R96,'runtime-text',ART),b=fs.existsSync(f)?fs.readFileSync(f):Buffer.alloc(40),X=b.toString('latin1',12,16)==='VP8X',size=X?[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]:null;ok(X&&size[0]===C*N&&size[1]===C*2&&b.length<40000,'꽃잎 그림 768×96, 40KB 아래',{size,bytes:b.length});
 const man=fs.readFileSync(path.join(R96,'runtime-manifest.json'),'utf8'),dec=fs.readFileSync(SRC+'/decode-ahead-r1714.js','utf8');ok(man.includes(ART),'배포 목록에 있다');ok(/hunter:\[[^\]]*r2583\/ember-petal\.webp/.test(dec),'미리 풀어 두는 목록(헌터)에 있다');
 const F='hero-petal-r2583.js',rd=f=>{try{return fs.readFileSync(path.join(R96,f),'utf8');}catch(_){return '';}};ok(!!mine&&(process.env.SRC||rd('runtime-text/'+F)===mine),'게임에 드는 사본이 원본과 같다');
 const ix=rd('runtime-text/index.html');ok(ix.split('<script src="./'+F+'"></script>').length===2&&ix.indexOf('./'+F)>ix.indexOf('./hero-fx-r102.js"')&&ix.indexOf('./'+F)>ix.indexOf('./hero-shade-r1617.js"'),'페이지가 한 번, 고유색 표와 새 몸 다음에 부른다');
 ok(rd('../scripts/verify-r96-public.py').includes('"'+F+'"')&&rd('../.github/workflows/pages.yml').includes('r2583-ember-petal-cpu-check.cjs')&&man.includes('"'+F+'"'),'공개판 확인 목록·CI·배포 목록에 있다');}
console.log(`통과 ${n-bad}/${n}`);process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL 검사가 멈춤 '+(e.stack||e));process.exit(1);});
