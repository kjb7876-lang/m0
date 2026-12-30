// R3670: 일반 몹 3D 의 크기는 어느 쪽을 보아도 같아야 한다.
//  예전 길(px 를 안 적은 몹)은 '지금 방향의 화면 키'를 2D 그림 키에 맞추고 걸으며 또 보정해서, 같은 몹이 돌 때마다 몸 배율이 12~49% 바뀌었다(헤드리스 실측).
//  ① 정상: 48방향 같은 배율, 평균 크기는 예전과 같음(실제 GLB 의 쉬는 자세로) ② 경계: 카메라 없음·원근 카메라·빈 표본·깨진 방향·줌·커진 몹 ③ 회귀: 원화 비율(px)로 셈하는 몹·부조 인형은 그대로, 보정값(corr)이 남아 있어도 안 곱함
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert'),{pathToFileURL}=require('url');
const RT=path.resolve(__dirname,'../../runtime-text')+'/',src=fs.readFileSync(path.resolve(__dirname,'../../client-source/mob-3d-hf-r1410.js'),'utf8');
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;},near=(a,b,m,e=1e-6)=>ok(Math.abs(a-b)<=e*Math.max(1,Math.abs(b)),m+' '+a+' ≈ '+b);
const win={},ctx={window:win,navigator:{},location:{search:''},room:{id:'dist03',layer:'STORY',enemies:[]},player:{x:0,y:0},time:1,settings:{},matchMedia:()=>({matches:false}),console,performance:{now:()=>1},requestAnimationFrame:()=>1,setInterval:()=>({unref(){}}),setTimeout,localStorage:{getItem:()=>null,setItem(){}},fetch:()=>new Promise(()=>{}),URL,WeakSet,WeakMap};
vm.createContext(ctx);vm.runInContext(src,ctx);const A=win.__STORYWORLD_MOB3D_R1410__,CAM=Math.PI/4;
// 게임 카메라(직교, 방위 45도, 올려본 각 el). 화면 세로 1 = 눈 좌표 1 × unit 화소
const cam=(el=Math.PI/6,unit=50,persp=false)=>{const c=Math.cos(el),s=Math.sin(el),h=Math.SQRT1_2;return{camera:{matrixWorld:{elements:[h,0,-h,0, -s*h,c,-s*h,0, c*h,s,c*h,0, 0,0,0,1]},projectionMatrix:{elements:[1,0,0,0,0,unit/360,0,0,0,0,-1,persp?-1:0,0,0,0,persp?0:1]}},projection:{tile:unit/Math.SQRT2,zoom:1,height:720,worldToScreen:(x,y,h)=>({x:0,y:-(h*c-(x+y)*Math.SQRT1_2*s)*unit})}};};
// 검사 쪽에서 따로 셈한 화면 키(배율 1): 눈높이 변형·돌려세움·거울까지 게임이 그리는 순서대로
function tall(kind,P,yaw,el,unit){const flip=A.flipped(kind,yaw,false),ry=yaw+A.turn(kind,yaw)+A.wide(kind,yaw,flip),m=A.eyeMatrix(ry,el,eyeOf(kind))||[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];let lo=1e9,hi=-1e9;
 for(const [x0,y0,z0] of P){const fx=flip?-x0:x0,x=m[0]*fx+m[4]*y0+m[8]*z0,y=m[1]*fx+m[5]*y0+m[9]*z0,z=m[2]*fx+m[6]*y0+m[10]*z0,wx=x*Math.cos(ry)+z*Math.sin(ry),wz=-x*Math.sin(ry)+z*Math.cos(ry),v=y*Math.cos(el)-(wx+wz)*Math.SQRT1_2*Math.sin(el);lo=Math.min(lo,v);hi=Math.max(hi,v);}return(hi-lo)*unit;}
const T3=[...src.match(/const NEW3D=\{([\s\S]*?)\n\};/)[1].matchAll(/^\s*(\w+):\{(.*)\}/gm)].map(m=>({k:m[1],glb:(m[2].match(/glb:'([^']+)'/)||[])[1],px:+(m[2].match(/\bpx:(\d+)/)||[])[1]||0,card:/card:true/.test(m[2])}));
const old=[...src.matchAll(/^TABLE\.(\w+)=\['(assets\/[^']+\.glb)'/gm)].map(m=>({k:m[1],glb:m[2],px:0,card:false}));
const EYES={};for(const m of src.matchAll(/((?:EYE\.\w+=)+)(\d+)/g))for(const q of m[1].matchAll(/EYE\.(\w+)/g))EYES[q[1]]=+m[2];EYES.rootTracker=18;for(const m of src.match(/const NEW3D=\{([\s\S]*?)\n\};/)[1].matchAll(/^\s*(\w+):\{.*?\beye:(\d+)/gm))EYES[m[1]]=+m[2];const eyeOf=k=>EYES[k];
const YAW=[...Array(48)].map((_,j)=>-Math.PI+j*Math.PI/24),el=Math.PI/6;
(async()=>{
 ok(typeof A.steadyPx==='function'&&typeof A.place==='function','방향과 무관한 크기 함수가 있음');
 const free=[...T3,...old].filter(v=>!v.px&&!v.card&&v.glb&&fs.existsSync(RT+v.glb));ok(free.length>=100,'원화 비율이 없는 몹 '+free.length);
 const {MeshoptDecoder}=await import(pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await MeshoptDecoder.ready;const skin=require('../r1792/skin.cjs');
 // ① 실제 모델: 네 발·날개·사람·돌려세우는 몹. 예전에 가장 심했던 것들
 let seen=0;for(const k of ['scentTracker','stabilizer','sealHeap','glassWraith2','swampSpirit','hellgateSentry','bogMage','mudSpider','rootTracker','coatRestrainer']){const v=free.find(v=>v.k===k);if(!v)continue;seen++;
  const M=await skin.open(fs.readFileSync(RT+v.glb),MeshoptDecoder),poses=[['Idle',0],['Idle',.6],['Walk',0],['Walk',.3]].map(([c,t])=>{const P=M.pose(c,t),step=Math.max(1,Math.floor(P.length/400));return P.filter((_,j)=>j%step===0);}),r=cam(),base={kind:k,poses,target:100,x:3,y:4,h:0,corr:1.7,corrN:9};
  const S=YAW.map(yaw=>A.sizeOf({...base,yaw},r));ok(S.every(s=>s>0&&Number.isFinite(s)),k+' 크기가 나옴');near(Math.max(...S)/Math.min(...S),1,k+' 어느 쪽을 보아도 같은 배율');
  const want=YAW.map(yaw=>poses.reduce((s,P)=>s+100/tall(k,P,yaw,el,50),0)/poses.length),mean=want.reduce((a,b)=>a+b)/want.length;if(k!=='coatRestrainer')/* 곧게 선 사람 꼴은 원래 거의 안 바뀐다 */ok(Math.max(...want)/Math.min(...want)>1.05,k+' 예전 길이면 방향마다 달랐을 몹 '+(Math.max(...want)/Math.min(...want)).toFixed(2));near(S[0],mean,k+' 평균 크기는 예전과 같음',.02);
  near(A.sizeOf({...base,yaw:1,target:180},cam(el,90)),S[0],k+' 줌을 바꿔도 같은 크기');near(A.sizeOf({...base,yaw:1,target:160},r),1.6*S[0],k+' 커진 몹');
  for(const yaw of [NaN,undefined,Infinity])near(A.sizeOf({...base,yaw},r),S[0],k+' 방향을 아직 몰라도 같은 크기');
  // 화면에 놓을 때도 예전 보정값을 곱하지 않고, 다시 재지도 않는다
  const put=yaw=>{let s=NaN;const i={...base,yaw,pose:'walk',g:{position:{set(){}},scale:{setScalar:v=>{s=v;}},rotation:{y:yaw}},model:{matrix:{clone(){return this;},fromArray(){return this;},scale(){return this;},multiply(){return this;}},userData:{},updateMatrix(){}}};A.place(i,r,3,4,0);ok(i.corr===1.7&&i.corrN===9,k+' 방향마다 다시 맞추지 않음');return s;};
  for(const yaw of [0,.8,2.4,-2])near(put(yaw),S[0],k+' 놓을 때 배율');}
 ok(seen>=8,'실제 모델로 본 몹 '+seen);
 // ① 모든 종류: 앞뒤로 긴 몸(가장 나쁜 꼴)
 const long=[];for(const x of [-.3,.3])for(const y of [0,.9])for(const z of [-1.4,1.4])long.push([x,y,z]);
 for(const v of free){const S=YAW.map(yaw=>A.sizeOf({kind:v.k,poses:[long],yaw,target:80},cam()));near(Math.max(...S)/Math.min(...S),1,v.k+' 긴 몸도 같은 배율');}
 // ② 경계
 const i={kind:'scentTracker',poses:[long],target:80,yaw:0};
 for(const [m,q,r] of [['카메라 없음',i,{projection:cam().projection}],['행렬 없음',i,{camera:{},projection:cam().projection}],['원근 카메라',i,cam(el,50,true)],['장면 없음',i,null],['빈 표본',{...i,poses:[]},cam()],['표본 없음',{...i,poses:undefined},cam()],['깨진 표본',{...i,poses:[[[NaN,0,0],[0,NaN,0]]]},cam()],['빈 자세',{...i,poses:[[]]},cam()],['한 점',{...i,poses:[[[0,1,0]]]},cam()]])ok(Number.isNaN(A.steadyPx(q,r)),m+' 이면 예전 길');
 near(A.steadyPx(i,cam(el,100)),2*A.steadyPx(i,cam(el,50)),'줌 두 배면 화소도 두 배');near(A.steadyPx(i,cam(.5)),A.steadyPx(i,cam(.8)),'눈높이를 정한 몹은 카메라 각이 달라도 같은 모습');{const i={kind:'bossOrgan',poses:[long],target:80,yaw:0},a=A.steadyPx(i,cam(.5)),b=A.steadyPx(i,cam(.8));ok(Math.abs(a/b-1)>.01,'카메라 각이 바뀌면 새로 셈함');near(A.steadyPx(i,cam(.5)),a,'되돌아오면 처음 값');}
 // ③ 회귀
 for(const v of T3.filter(v=>v.px&&!v.card)){const s=A.artScale(v.k,2.5);for(const yaw of [0,1,-2])near(A.sizeOf({kind:v.k,poses:[long],cellU:2.5,target:80,yaw},cam()),s,v.k+' 원화 비율로 셈하는 몹은 그대로');}
 for(const v of T3.filter(v=>v.card))ok(Number.isNaN(A.steadyPx({kind:v.k,card:{},poses:[long],target:80,yaw:0},cam())),v.k+' 부조 인형은 제 길 그대로');
 console.log('R3670 turn-size cpu-check PASS',n);
})().catch(e=>{console.error('FAIL after',n,e.message);process.exit(1);});
