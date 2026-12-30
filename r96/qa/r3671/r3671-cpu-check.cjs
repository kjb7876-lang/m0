// R3671: 옛 3D 파일(R1317)로 그리는 '흑장미 눈가린 신도'도 어느 쪽을 보아도 몸 크기가 같아야 한다(R3670 과 같은 결함, 헤드리스 실측 12~16%).
//  모델은 사용자가 고른 그대로 둔다. ① 정상: 48방향 같은 배율·평균 크기는 예전과 같음(실제 GLB) ② 경계: 못 재면 예전 길 ③ 회귀: 모델 파일·남은 보정값
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert'),crypto=require('crypto'),{pathToFileURL}=require('url');
const RT=path.resolve(__dirname,'../../runtime-text')+'/',src=fs.readFileSync(path.resolve(__dirname,'../../client-source/mob-3d-r1317.js'),'utf8');
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;},near=(a,b,m,e=1e-6)=>ok(Math.abs(a-b)<=e*Math.max(1,Math.abs(b)),m+' '+a+' ≈ '+b);
const win={},ctx={window:win,navigator:{},location:{search:''},room:{id:'cult01',layer:'STORY',enemies:[]},player:{x:0,y:0},time:1,settings:{},matchMedia:()=>({matches:false}),console,performance:{now:()=>1},requestAnimationFrame:()=>1,setInterval:()=>({unref(){}}),setTimeout,localStorage:{getItem:()=>null,setItem(){}},fetch:()=>new Promise(()=>{}),URL,WeakSet,WeakMap};
vm.createContext(ctx);vm.runInContext(src,ctx);const A=win.__STORYWORLD_MOB3D_R1317__,el=Math.PI/6,YAW=[...Array(48)].map((_,j)=>-Math.PI+j*Math.PI/24);
// 게임 카메라(직교, 방위 45도). 화면 세로 1 = 눈 좌표 1 × unit 화소
const cam=(el=Math.PI/6,unit=50,persp=false)=>{const c=Math.cos(el),s=Math.sin(el),h=Math.SQRT1_2;return{camera:{matrixWorld:{elements:[h,0,-h,0, -s*h,c,-s*h,0, c*h,s,c*h,0, 0,0,0,1]},projectionMatrix:{elements:[1,0,0,0,0,unit/360,0,0,0,0,-1,persp?-1:0,0,0,0,persp?0:1]}},projection:{tile:unit/Math.SQRT2,zoom:1,height:720,worldToScreen:(x,y,h)=>({x:0,y:-(h*c-(x+y)*Math.SQRT1_2*s)*unit})}};};
const tall=(P,yaw,el,unit)=>{let lo=1e9,hi=-1e9;for(const [x,y,z] of P){const wx=x*Math.cos(yaw)+z*Math.sin(yaw),wz=-x*Math.sin(yaw)+z*Math.cos(yaw),v=y*Math.cos(el)-(wx+wz)*Math.SQRT1_2*Math.sin(el);lo=Math.min(lo,v);hi=Math.max(hi,v);}return(hi-lo)*unit;};
(async()=>{
 ok(typeof A.steadyPx==='function'&&typeof A.sizeOf==='function'&&typeof A.place==='function','방향과 무관한 크기 함수가 있음');
 const {MeshoptDecoder}=await import(pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await MeshoptDecoder.ready;
 const glb=fs.readFileSync(RT+A.kinds.rose),M=await require('../r1792/skin.cjs').open(glb,MeshoptDecoder);
 ok(crypto.createHash('sha256').update(glb).digest('hex')==='776bf573d6e6071b4b505943c1c525fca4a959d1a5df4ca880ca3dc0b358dfee','모델은 그대로');
 const poses=[['Idle',0],['Idle',.6],['Walk',0],['Walk',.3]].map(([c,t])=>{const P=M.pose(c,t),q=Math.max(1,Math.floor(P.length/400));return P.filter((_,j)=>j%q===0);}),r=cam(),base={kind:'rose',poses,target:100,x:3,y:4,h:0,corr:1.7,corrN:9};
 const S=YAW.map(yaw=>A.sizeOf({...base,yaw},r));ok(S.every(s=>s>0&&Number.isFinite(s)),'크기가 나옴');near(Math.max(...S)/Math.min(...S),1,'어느 쪽을 보아도 같은 배율');
 const want=YAW.map(yaw=>poses.reduce((s,P)=>s+100/tall(P,yaw,el,50),0)/poses.length);ok(Math.max(...want)/Math.min(...want)>1.05,'예전 길이면 방향마다 달랐을 몹 '+(Math.max(...want)/Math.min(...want)).toFixed(2));near(S[0],want.reduce((a,b)=>a+b)/48,'평균 크기는 예전과 같음',.02);
 near(A.sizeOf({...base,yaw:1,target:180},cam(el,90)),S[0],'줌을 바꿔도 같은 크기');near(A.sizeOf({...base,yaw:1,target:160},r),1.6*S[0],'커진 몹(중간보스)');
 for(const yaw of [NaN,undefined,Infinity])near(A.sizeOf({...base,yaw},r),S[0],'방향을 아직 몰라도 같은 크기');
 for(const yaw of [0,.8,2.4,-2]){let s=NaN;const i={...base,yaw,pose:'walk',g:{position:{set(){}},scale:{setScalar:v=>{s=v;}}}};A.place(i,r,3,4,0);near(s,S[0],'놓을 때 배율');ok(i.corr===1.7&&i.corrN===9,'방향마다 다시 맞추지 않음');}
 const long=[];for(const x of [-.3,.3])for(const y of [0,.9])for(const z of [-1.4,1.4])long.push([x,y,z]);const i={kind:'rose',poses:[long],target:80,yaw:0};
 for(const kind of Object.keys(A.kinds)){const S=YAW.map(yaw=>A.sizeOf({...i,kind,yaw},cam()));near(Math.max(...S)/Math.min(...S),1,kind+' 긴 몸도 같은 배율');}
 for(const [m,q,r] of [['카메라 없음',i,{projection:cam().projection}],['행렬 없음',i,{camera:{},projection:cam().projection}],['원근 카메라',i,cam(el,50,true)],['장면 없음',i,null],['빈 표본',{...i,poses:[]},cam()],['표본 없음',{...i,poses:undefined},cam()],['깨진 표본',{...i,poses:[[[NaN,0,0]]]},cam()],['빈 자세',{...i,poses:[[]]},cam()],['한 점',{...i,poses:[[[0,1,0]]]},cam()]])ok(Number.isNaN(A.steadyPx(q,r)),m+' 이면 예전 길');
 near(A.steadyPx(i,cam(el,100)),2*A.steadyPx(i,cam(el,50)),'줌 두 배면 화소도 두 배');ok(Math.abs(A.steadyPx(i,cam(.5))/A.steadyPx(i,cam(.8))-1)>.01,'카메라 각이 바뀌면 새로 셈함');
 console.log('R3671 rose turn-size cpu-check PASS',n);
})().catch(e=>{console.error('FAIL after',n,e.message);process.exit(1);});
