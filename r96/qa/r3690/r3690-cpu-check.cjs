// R3690 화면 밖 3D 일반 몹은 뼈 계산(mixer.update)과 그리기를 쉰다. 실제 파일(mob-3d-hf-r1410.js 의 animate·place·offView·tuck, mob3d-gpu-release-r1432.js)을 vm 에서 돌린다.
//  완료 조건: ① 화면 안·여유 띠 안은 예전 그대로 ② 화면 밖은 섞기 0번·숨김, 그래도 자세 시각·방향은 계속 흐른다 ③ 돌아온 첫 장면의 자세가 쉬지 않은 몹과 똑같다
//  ④ 죽음·보스·탑·처음 몇 장면·값이 깨졌을 때는 쉬지 않는다 ⑤ PC 에서는 쉬는 동안에도 그림을 놓지 않고(되올리기 멈칫 방지), 휴대폰은 예전 규칙대로 놓는다. 화면은 따로(헤드리스), 실기기는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),rd=(d,p)=>fs.readFileSync(path.join(R,d,p),'utf8');
let bad=0,n=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL '+m);}};
const src=rd('client-source','mob-3d-hf-r1410.js'),rel=rd('client-source','mob3d-gpu-release-r1432.js');
for(const f of ['mob-3d-hf-r1410.js','mob3d-gpu-release-r1432.js'])ok(rd('client-source',f)===rd('runtime-text',f),'사본 같음 '+f);
const cut=name=>{const a=src.indexOf('\nfunction '+name+'(')+1;if(!a)return `function ${name}(){}`;const e=src.slice(a+1).search(/\n(?=function |const |let |\/\/ |\/\*\*|\/\*)/);return src.slice(a,a+1+e);};
const line=k=>(src.match(new RegExp('^const [^\\n]*\\b'+k+'=[^\\n]*$','m'))||['const '+k+'={};'])[0];
function make({low=false,tower=false}={}){const win={};win.window=win;const own=new Set(['animate','place','offView','tuck','OFF_R3690']);
 const sb={window:win,console,Math,Number,Object,Array,settings:{lowFx:low},room:{id:'dist06',towerR1431:tower},player:{x:0,y:0}};vm.createContext(sb);
 const K={mob:{},boss:{boss:true}},kinds={mob:{},boss:{}};sb.kinds=kinds;
 sb.stub=new Proxy({},{has:(_,k)=>typeof k==='string'&&!(k in sb)&&!['undefined','NaN','Infinity','Error'].includes(k)&&!own.has(k),get:(_,k)=>k===Symbol.unscopables?undefined:k==='choosePose'?(i,e,dead)=>dead?'death':e.mode||'idle':k==='LOOP'?new Set(['idle','walk']):k==='KINDS'?K:k==='scaleFor'?()=>1:k==='turn'||k==='wide'?()=>0:k==='projH'?()=>{sb.meas=(sb.meas||0)+1;return 100;}:k==='stats'?{frames:0}:/^[A-Z_0-9]+$/.test(k)?({FADE:.12,YAW_RATE:8,DEATH_HOLD:1.7,CAM_YAW:Math.PI/4}[k]??{}):()=>undefined});
 vm.runInContext('with(stub){(function(){'+[line('OFF_R3690'),...['offView','tuck','animate','place'].map(cut)].join('\n')+'\nwindow.go={animate,place,offView,tuck};})();}',sb);return {sb,go:win.go,kinds};}
const act=d=>({a:{enabled:true,time:0,w:0,setEffectiveWeight(w){this.w=w;},reset(){this.time=0;}},clip:{duration:d}});
const P=(cam=0)=>({width:1280,height:504,worldToScreen:(a,b)=>({x:a-cam,y:b})});
function mob(kind='mob'){const g={visible:false,userData:{},rotation:{y:0},position:{x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;}},scale:{setScalar(){}}};
 const i={id:'m',kind,g,w:{idle:1},pose:'idle',poseT:0,yaw:NaN,lastT:NaN,target:100,actions:{idle:act(2),walk:act(1.1),attack:act(1),hit:act(.4),death:act(1.5)},n:0,bones:null};
 i.mixer={update(){i.n++;i.bones=Object.values(i.actions).map(A=>A.a.enabled?[A.a.time,A.a.w]:0);}};return i;}
/** 실제 consume 이 부르는 차례 그대로 */
function step(w,i,e,t,x,y,{dead=false,cam=0}={}){const r={projection:P(cam),camera:{}};i.x=x;i.y=y;i.h=0;i.off=w.go.offView(i,r,dead)===true;w.go.animate(i,e,dead,t,1);w.go.place(i,r,x,y,0);if(i.off)w.go.tuck(i);}
const run=(w,i,at,N,o)=>{for(let k=0;k<N;k++){const [x,y,mode,cam]=at(k);step(w,i,{x,y,moveDX:mode==='walk'?1:0,moveDY:0,mode},k/60,x,y,{...o,cam});}};
// ① 화면 안과 여유 띠: 늘 섞고 늘 보인다
for(const [x,y] of [[640,250],[0,0],[1280,504],[-190,250],[1470,250],[640,-60],[640,700]]){const w=make(),i=mob();run(w,i,()=>[x,y],30);ok(i.n===30&&i.g.visible&&i.visible,'안쪽 '+x+','+y+' 섞기 '+i.n);}
// ② 화면 밖: 처음 3장면(그림 올리기)만 그리고 그 뒤로 쉰다. 엔진이 보는 i.visible 은 그대로
for(const [x,y] of [[-260,250],[1560,250],[640,-160],[640,760],[-5000,9000]]){const w=make(),i=mob();run(w,i,()=>[x,y,'walk'],30);ok(i.n===3,'밖 '+x+','+y+' 섞기 '+i.n);ok(i.g.visible===false,'밖이면 안 그림 '+x);ok(i.visible===true,'상태는 살아 있음 '+x);}
// 큰 몸은 여유도 크다
{const w=make(),i=mob();i.target=300;run(w,i,()=>[-420,250],20);ok(i.n===20,'큰 몸은 더 멀리까지 그림 '+i.n);run(w,i,()=>[-640,250],20);ok(i.n<=23,'그보다 밖이면 쉼 '+i.n);}
// ③ 나갔다 돌아온 몹 = 쉬지 않은 몹(걷기·공격·맞음을 섞어서, 돌아온 바로 그 장면부터)
{const w=make(),b=mob(),c=mob(),mode=k=>k<20?'walk':k<50?'attack':k<70?'hit':'walk';/* 몹은 같은 자리, 카메라만 멀리 갔다 온다 */run(w,b,k=>[300,250,mode(k)],91);
 run(make(),c,k=>[300,250,mode(k),k>10&&k<90?2000:0],91);ok(c.n<20,'나가 있는 동안 쉼 '+c.n);ok(JSON.stringify(c.bones)===JSON.stringify(b.bones),'돌아온 첫 장면 자세 같음 '+JSON.stringify([c.bones,b.bones]));ok(c.g.visible,'돌아오면 보임');ok(Math.abs(c.yaw-b.yaw)<1e-9&&c.poseT===b.poseT&&c.pose===b.pose,'방향·자세 시각 같음');}
// ④ 쉬지 않는 경우
{const w=make(),i=mob();run(w,i,()=>[-900,250],20,{dead:true});ok(i.n===20,'죽는 몸은 끝까지 계산 '+i.n);}
{const w=make(),i=mob('boss');run(w,i,()=>[-900,250],20);ok(i.n===20,'보스는 그대로 '+i.n);}
{const w=make({tower:true}),i=mob();run(w,i,()=>[-900,250],20);ok(i.n===20,'탑은 그대로 '+i.n);}
{const w=make(),i=mob(),f=w.go.offView;w.kinds.mob.r3690=9;for(const p of [{},{width:NaN,height:504,worldToScreen:()=>({x:-900,y:0})},{width:1280,height:504,worldToScreen:()=>null},{width:1280,height:504,worldToScreen:()=>({x:NaN,y:9})}])ok(f(i,{projection:p},false)===false,'깨진 값이면 쉬지 않음');i.target=NaN;i.x=-900;i.y=250;ok(f(i,{projection:P()},false)===true,'키를 아직 몰라도 판정');}
// 같은 종류의 둘째 몹은 그림이 이미 올라가 있으니 처음부터 쉰다
{const w=make(),i=mob(),j=mob();run(w,i,()=>[300,250],10);run(w,j,()=>[-900,250],10);ok(j.n===0,'둘째 몹은 처음부터 쉼 '+j.n);}
// ⑤ 그림 놓기: 쉬는 몹의 그림
for(const low of [false,true]){const w=make({low}),i=mob();run(w,i,()=>[-900,250],10);let now=0;const tex={isTexture:true,d:0,dispose(){this.d++;}},geo={dispose(){}},scene={children:[Object.assign(i.g,{name:'r1410-mob3d:m',children:[{isMesh:true,visible:true,geometry:geo,material:{map:tex},children:[]}]})]};
 const c={console,Math,Object,Number,String,Array,Map,performance:{now:()=>now},setInterval(){},room:{id:'A'}};c.window=c;c.__STORYWORLD_PHASE1__={controller:{state:{three:{scene}}}};vm.createContext(c);vm.runInContext(rel,c);const S=()=>c.__STORYWORLD_MOB3D_GPU_RELEASE_R1432__.scan();
 i.g.visible=true;S();i.g.visible=false;for(;now<200000;now+=1000)S();ok(tex.d===(low?1:0),(low?'휴대폰은 2분 뒤 놓음 ':'PC 는 쉬는 동안 놓지 않음 ')+tex.d);
 delete i.g.userData.r3690Off;for(;now<400000;now+=1000)S();ok(tex.d===1,'정말 숨은 몸은 예전처럼 놓음 '+tex.d);}
{const w=make(),i=mob();run(w,i,()=>[-900,250],10);ok(i.g.userData.r3690Off===true,'쉬는 표식');run(w,i,()=>[300,250],1);ok(!i.g.userData.r3690Off,'돌아오면 표식 지움');}
console.log(bad?`R3690 cpu-check FAIL ${bad}/${n}`:`R3690 cpu-check PASS ${n}`);process.exitCode=bad?1:0;
