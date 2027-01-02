// R4616 무한의 탑 완전 3D: 앞에 선 영웅을 보스가 덮지 않는다(사용자 2027-01-02 "무한의탑3d 보스가 영웅을 가리는데 영웅이 더앞에있는거아님?").
//  까닭: 보스 판의 깊이 값 넷 가운데 마지막을 빠뜨려(Vector4.set 에 셋) NaN → 셰이더의 clamp 가 0 = 늘 맨 앞.
//  보는 것: ① 셰이더에 가는 값 넷이 모두 수 ② 어느 거리·각도에서도 앞에 선 영웅의 몸이 보스보다 가까움 ③ 영웅이 보스 뒤면 보스가 앞 ④ 보스 발끝이 바닥에 묻히지 않음 ⑤ 망가진 값
//  실제 화면은 r4616-browser.mjs 가 본다.
const fs=require('fs'),vm=require('vm'),path=require('path'),ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',F='tower-boss3d-r2490.js';
let n=0;const bad=[],ok=(c,m,d)=>{n++;if(!c)bad.push(m+(d===undefined?'':' '+JSON.stringify(d)));};
const src=fs.readFileSync(CS+F,'utf8'),win={StoryPhase1:{ThreeRenderer:class{render(){}}},addEventListener(){}};win.window=win.globalThis=win;
const ctx={window:win,navigator:{},localStorage:{getItem:()=>null},console,performance,setInterval:()=>0,setTimeout:()=>0,document:{getElementById:()=>null,addEventListener(){}},Math,Object,Number,String,Array,Promise};vm.createContext(ctx);vm.runInContext(src,ctx,{filename:F});
const P=win.__STORYWORLD_TOWER_BOSS3D_R2490__.pure;ok(typeof P.seat==='function','판의 앞뒤를 정하는 셈 seat');
// 탑 카메라(원근, near .08·far 90)와 같은 셈
const NEAR=.08,FAR=90,A=-(FAR+NEAR)/(FAR-NEAR),B=-2*FAR*NEAR/(FAR-NEAR);
function cam(pos,yaw,pitch,fov=60,asp=16/9){const cp=Math.cos(pitch),f=[-Math.sin(yaw)*cp,Math.sin(pitch),-Math.cos(yaw)*cp],r=[Math.cos(yaw),0,-Math.sin(yaw)],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],t=1/Math.tan(fov*Math.PI/360);
 const see=p=>{const q=p.map((v,i)=>v-pos[i]),dot=a=>a[0]*q[0]+a[1]*q[1]+a[2]*q[2],d=dot(f);return {d,x:dot(r)*t/asp/d,y:dot(u)*t/d,z:((-A*d+B)/d)*.5+.5};};return {f,see};}
// 셰이더 D9 와 같은 셈. GLSL clamp(NaN)=min(max(NaN,0),1) 은 흔히 0 이 된다
const D9=(z,y)=>{const v=z[0]+Math.min(0,(y-z[1])*z[2])-Math.max(0,y-z[1])*z[3];return Number.isFinite(v)?Math.min(1,Math.max(0,v)):0;};
if(P.seat){let cases=0;
 for(const yaw of [0,.9,-2.4])for(const pitch of [.2,0,-.15,-.35,-.7,-1.05])for(const back of [2.6,4.2,6.5])for(const gap of [1.55,1.8,2.4,4,7])for(const side of [0,.5,-1.2])for(const gy of [0,.4]){
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw),boss=[3,gy,-2],g=Math.sqrt(Math.max(0,gap*gap-side*side)),hero=[boss[0]-fx*g+rx*side,gy,boss[2]-fz*g+rz*side];
  const pos=[hero[0]-fx*back*Math.cos(pitch),Math.max(gy+.35,gy+1.35-Math.sin(pitch)*back),hero[2]-fz*back*Math.cos(pitch)],C=cam(pos,yaw,pitch);
  const z=P.seat(A,B,C.see,C.f,boss,hero),tag=JSON.stringify({yaw,pitch,back,gap,side,gy});cases++;
  ok(Array.isArray(z)&&z.length===4&&z.every(Number.isFinite),'값 넷이 모두 수 '+tag,z);
  let worst=null;for(const h of [.08,.5,1,1.4,1.75])for(const [dx,dz] of [[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]]){const q=C.see([hero[0]+fx*dx+rx*dz,gy+h,hero[2]+fz*dx+rz*dz]);if(q.d>.2&&!(q.z<D9(z,q.y)))worst={h,dx,dz,hero:q.z,boss:D9(z,q.y)};}
  ok(!worst,'앞에 선 영웅이 보임 '+tag,worst);
  // 발끝·내린 무기: 보스 발 앞 바닥 2 m 까지 판이 바닥보다 앞
  for(const k of [0,.3,.8,1.4,2]){const q=C.see([boss[0]-fx*k,gy,boss[2]-fz*k]);if(q.d>.3)ok(D9(z,q.y)<q.z,'발끝이 바닥에 안 묻힘 '+k+' '+tag);}
  // 영웅이 보스 뒤에 서면 보스가 앞
  const H2=[boss[0]+fx*gap,gy,boss[2]+fz*gap],z2=P.seat(A,B,C.see,C.f,boss,H2);for(const h of [.3,1,1.7]){const q=C.see([H2[0],gy+h,H2[2]]);ok(D9(z2,q.y)<q.z,'뒤에 선 영웅은 보스에 가림 '+h+' '+tag);}}
 ok(cases>=1600,'본 자리 수',cases);
 const C=cam([0,2,6],0,-.2);for(const h of [null,undefined,[NaN,0,0],[0,0,0]]){const z=P.seat(A,B,C.see,C.f,[0,0,0],h);ok(z.length===4&&z.every(Number.isFinite),'영웅 자리가 없어도 수',[h,z]);}
 for(const c of [cam([0,.0,.1],0,0),cam([0,5,0],0,-1.57),cam([0,0,6],0,0)]){const z=P.seat(A,B,c.see,c.f,[0,0,0],[0,0,1.55]);ok(z.length===4&&z.every(Number.isFinite),'붙거나 곧장 내려다보거나 바닥 높이의 카메라도 수',z);}
 // 영웅이 옆으로 돌 때 판이 툭 튀지 않는다
 {const c=cam([0,2,6],0,-.2);let last=null,jump=0;const m=z=>-B/(2*z-1+A);for(let a=0;a<6.3;a+=.02){const z=P.seat(A,B,c.see,c.f,[0,0,0],[Math.sin(a)*1.6,0,Math.cos(a)*1.6]),d=-m(z[0]);if(last!=null)jump=Math.max(jump,Math.abs(d-last));last=d;}ok(jump<=.06,'옆으로 돌 때 이어짐(m)',jump);}
}
// 판에 쓰는 줄: 값 넷을 다 준다
{const m=[...src.matchAll(/uHz\.value\.(set|fromArray)\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g)];ok(m.length>0,'깊이 값을 쓰는 줄');for(const q of m)ok(q[1]==='fromArray'||/^\.\.\./.test(q[2])||q[2].split(',').length===4,'Vector4 에 값 넷',q[0]);}
// 기둥의 줄과 물건(R4607): 보스 뒤에 있는 것은 보스보다 먼저 그린다(보스 판은 반투명이라 깊이를 안 적어, 나중에 그리면 뒤의 줄이 보스 위로 나온다)
{const D='tower-duel-r4607.js',d=fs.readFileSync(CS+D,'utf8');vm.runInContext(d,ctx,{filename:D});const R=win.__STORYWORLD_TOWER_DUEL_R4607__.pure;
 class V3{constructor(x=0,y=0,z=0){this.set(x,y,z);}set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}copy(v){return this.set(v.x,v.y,v.z);}sub(v){return this.set(this.x-v.x,this.y-v.y,this.z-v.z);}lerp(v,k){return this.set(this.x+(v.x-this.x)*k,this.y+(v.y-this.y)*k,this.z+(v.z-this.z)*k);}length(){return Math.hypot(this.x,this.y,this.z);}multiplyScalar(k){return this.set(this.x*k,this.y*k,this.z*k);}normalize(){return this.multiplyScalar(1/(this.length()||1));}cross(v){return this.set(this.y*v.z-this.z*v.y,this.z*v.x-this.x*v.z,this.x*v.y-this.y*v.x);}distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z);}}
 class V4{constructor(x=0,y=0,z=0,w=0){this.set(x,y,z,w);}set(x,y,z,w){Object.assign(this,{x,y,z,w});return this;}}
 class Geo{constructor(){this.attributes={};}setAttribute(k,a){this.attributes[k]=a;}setIndex(){}dispose(){this.gone=1;}}class Mat{constructor(o){Object.assign(this,o);}dispose(){this.gone=1;}}
 class Mesh{constructor(g,m){this.geometry=g;this.material=m;this.children=[];this.visible=true;}add(c){this.children.push(c);}removeFromParent(){this.out=1;}}
 const T={Vector3:V3,Vector4:V4,BufferGeometry:Geo,BufferAttribute:class{constructor(a){this.array=a;}setUsage(){}},ShaderMaterial:Mat,Mesh,TextureLoader:class{load(){return {dispose(){}};}}},r=Object.keys(R.ROWS).map(k=>R.row(k)).find(q=>q&&q.grip);
 const posts=[[6,6],[-6,6],[6,-6],[-6,-6]].map(q=>({x:q[0],y:2.6,z:q[1],r:.45})),skin=R.rig(T,{add(){}},R.art(r)||{cell:0,row:0,src:''},posts,r),M=skin.mesh,K=M.children[0];
 ok(K&&K.geometry===M.geometry&&K.renderOrder<.49&&M.renderOrder>.5,'뒤의 줄은 보스(.49~.5)보다 먼저, 앞의 줄은 나중에',K&&[K.renderOrder,M.renderOrder]);
 if(K){const E=Array(16).fill(0);E[0]=E[5]=E[10]=1;const C={position:new V3(0,2,6),matrixWorld:{elements:E}},u=K.material.uniforms.uCut,w=M.material.uniforms.uCut,hid=(m,x,z)=>{const c=m.material.uniforms.uCut.value,s=m.material.uniforms.uSide.value;return ((x*c.x+z*c.y-c.z)*s)<0;};// 셰이더가 버리는 쪽(음수)과 같은 셈
  ok(u&&u===w,'자르는 자리는 둘이 함께');skin.draw(C,[],0,{T:0},{x:1,z:1},1);
  ok([u.value.x,u.value.y,u.value.z].every(Number.isFinite),'자르는 자리는 수');
  for(const [x,z,back] of [[6,-6,1],[-6,-6,1],[1,-1,1],[6,6,0],[1,1,0],[1,2.5,0],[-5,.9,0]])ok(hid(M,x,z)===!!back&&hid(K,x,z)===!back,'한 마디는 꼭 한쪽에서만 '+[x,z]);
  E[0]=-1;E[10]=-1;C.position.set(0,2,-6);skin.draw(C,[],0,{T:0},{x:1,z:1},1);ok(hid(M,6,6)&&!hid(M,6,-6),'카메라가 돌면 앞뒤도 바뀜');
  skin.draw(C,[],0,{T:0},null,1);for(const [x,z] of [[6,6],[-6,-6]])ok(!hid(M,x,z)&&hid(K,x,z),'보스가 없으면 모두 예전처럼');
  ok(/uCut/.test(M.material.vertexShader+M.material.fragmentShader)&&/uSide/.test(M.material.fragmentShader),'셰이더가 읽음');skin.free();ok(M.out&&M.material.gone&&K.material.gone,'다 치움');}
 ok(d===fs.readFileSync(ROOT+'/r96/runtime-text/'+D,'utf8'),'runtime-text 사본 같음: 줄');}
if(fs.readFileSync(ROOT+'/r96/runtime-text/'+F,'utf8')!==src)ok(false,'runtime-text 사본 같음');else ok(true,'');ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('r4616-cpu-check.cjs'),'CI 줄');
if(bad.length){console.error('R4616 cpu: '+(n-bad.length)+'/'+n+' 통과, 실패 '+bad.length);for(const b of bad.slice(0,15))console.error(' ✗ '+b);process.exit(1);}
console.log('R4616 cpu: '+n+'/'+n+' 통과');
