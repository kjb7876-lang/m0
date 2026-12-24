// 새 3D 몹의 크기는 '화면에 실제로 보이는 방향'으로 재야 한다(R2035).
//  돌려세우는 몹(TURN)은 몸 방향과 보이는 방향이 다르고, 눈높이를 낮춰 그리는 몹(EYE)은 몸 깊이가 화면 세로로 덜 비친다. 둘 다 빼고 재면 넓은 몸이 옆에서 앞으로 돌 때마다 크기가 튀었다가 1초쯤 뒤에 돌아왔다(복종 봉인구, 헤드리스 실측 최대 1.4배).
//  실제 파일을 vm 에서 돌린다. 화면은 따로(헤드리스), GPU 실기기는 미검증.
const {read,CS,RT,world,room0,siblings}=require('./lib.cjs'),assert=require('assert');let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;},near=(a,b,m,e=1e-9)=>ok(Math.abs(a-b)<=e,`${m} ${a} ≈ ${b}`);
const A=world({room:room0('u202')}).win.__STORYWORLD_MOB3D_R1410__,C=Math.PI/4,D=Math.PI/180;ok(typeof A.bodyYaw==='function','보이는 방향 함수');ok(typeof A.spanOf==='function','보이는 세로 폭 함수');
// 정상: 옆에서는 돌려세운 만큼, 앞뒤에서는 그대로
near(A.bodyYaw('sealLock',C+Math.PI/2),C+Math.PI/2-40*D,'봉인구 오른쪽');near(A.bodyYaw('sealLock',C-Math.PI/2),C-Math.PI/2+40*D,'봉인구 왼쪽');near(A.bodyYaw('sealLock',C),C,'앞');near(A.bodyYaw('sealLock',C+Math.PI),C+Math.PI,'뒤');
// 경계: 깨진 방향·여러 바퀴·모르는 종류
ok(A.bodyYaw('sealLock',NaN)===0,'깨진 방향은 0');near(A.bodyYaw('sealLock',C+Math.PI/2+Math.PI*6),C+Math.PI/2+Math.PI*6-40*D,'여러 바퀴');near(A.bodyYaw('없는종류',1.2),1.2,'모르는 종류');
// 회귀: 돌려세우지 않는 몹은 예전과 똑같은 방향으로 잰다
for(const k of ['rootTracker','ashMoth'])for(let y=-7;y<7;y+=.5)near(A.bodyYaw(k,y),y,'돌려세우지 않는 몹 '+k);
// 넓고 얇은 몸(봉인구)의 세로 폭: 눈높이 12도로 낮춰 그리면 화면 세로 = 키·cos12 + 깊이·sin12. 옆(돌려세움)과 앞에서 모두 손으로 셈한 값과 같아야 한다(쿼터뷰 흉내 투영: 내려다보는 각 t)
const t=.6155,proj=(x,y,h)=>({y:((x+y)/Math.SQRT2*Math.sin(t)-h*Math.cos(t))*100}),rest={x0:-.95,x1:.95,z0:-.45,z1:.45,h:1.6},E=12*D;
for(const [nm,yaw] of [['옆',A.bodyYaw('sealLock',C+Math.PI/2)],['앞',C],['뒤',C+Math.PI],['비스듬히',C+.6]]){
 const a=yaw-C,depth=1.9*Math.abs(Math.sin(a))+.9*Math.abs(Math.cos(a)),want=(1.6*Math.cos(E)+depth*Math.sin(E))*50;near(A.spanOf(rest,yaw,proj,A.eyeMatrix(yaw,t,12)),want,nm+'에서 낮춘 눈높이의 폭',.02*want);
 near(A.spanOf(rest,yaw,proj),(1.6*Math.cos(t)+depth*Math.sin(t))*50,nm+' 눈높이를 안 낮춘 몹(회귀)',1e-6);}
{const f=y=>A.spanOf(rest,y,proj,A.eyeMatrix(y,t,12)),g=y=>A.spanOf(rest,y,proj),side=A.bodyYaw('sealLock',C+Math.PI/2);ok(Math.abs(f(side)/f(C)-1)<.15,'옆↔앞 크기 차이가 작다 '+(f(side)/f(C)).toFixed(3));ok(g(side)/g(C)>1.2,'예전 셈은 옆↔앞이 크게 달랐다 '+(g(side)/g(C)).toFixed(3));}
ok(Number.isNaN(A.spanOf(null,1,proj)),'상자가 없으면 NaN');ok(Number.isNaN(A.spanOf(rest,1,null)),'투영이 없으면 NaN');
const s=read(CS+'mob-3d-hf-r1410.js');ok(/function scaleFor[\s\S]{0,400}?bodyYaw\(i\.kind,i\.yaw\)/.test(s),'크기 맞춤이 보이는 방향을 씀');ok(/function spanAt[\s\S]{0,400}?eyeMatrix\(yaw/.test(s),'크기 맞춤이 눈높이를 씀');ok(s===read(RT+'mob-3d-hf-r1410.js'),'사본 같음');ok(Object.keys(siblings()).length>=11,'새 몹 표');
console.log('mob3d size-yaw PASS',n);
