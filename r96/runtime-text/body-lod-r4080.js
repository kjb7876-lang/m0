// R4080 작게 보이는 3D 몸은 면을 줄여 그리기 — 사용자 2026-12-31 "그리는 구조를 엔진화하되 버그가 생기지않도록", "몹이 일정수이상 늘어나면 심해지는거같아"(i5-7500·내장 그래픽: 가만히 60장, 몹 3~4마리와 싸우면 30장).
//  · 잰 것(qa/r4072/tris.mjs): 화면에서 60~150점 크기인 몹 하나를 삼각형 약 7만 7천 개(몸 + 테두리 껍질 둘)로 칠해, 몹 8마리면 한 장면에 96만 개였다. 점 하나보다 작은 면이 대부분이라 눈에는 안 보이고 그래픽 카드만 바쁘다.
//  · 게임 엔진의 LOD 원리: 화면에 보이는 크기에서 어긋남이 0.3점(낮은 화질은 0.6점, 영웅은 늘 0.2점)을 넘지 않는 만큼만 면을 줄인 목록으로 칠한다. 꼭짓점·뼈·그림·재질은 원본을 그대로 나눠 쓰고, 면 목록(index)만 바꾼다.
//  · 본 화면(ThreeRenderer 의 scene)을 칠하는 동안만 바꿔 끼우고 바로 되돌린다 → 무한의 탑 완전 3D·초상화·보스 사진처럼 크게 찍는 다른 장면과, 도형을 읽는 다른 코드는 늘 원본을 본다.
//  · 줄이기는 뒤에서 도는 일꾼(Web Worker)이 도형마다 한 번 한다(meshoptimizer, MIT). 다 될 때까지, 그리고 안 되면 원본으로 그린다. 게임 셈·판정·난수는 건드리지 않는다.
//  · 쉬는 자세만 보고 줄이면 팔을 휘두를 때 얇은 천·날개 조각이 겉면에서 떨어져 나갔다(전수 783개, 가장 큰 것 188점) → 뼈를 꺾은 자세에서의 자리도 함께 보고 줄인다.
//  · 겹쳐 입은 천은 면을 줄이면 안쪽 천이 비치기도 한다 → 일꾼이 줄인 몸을 작게 그려 원본과 점마다 견주고(색까지), 눈에 띄지 않는 크기(max)까지만 그 단계를 쓴다. 새로 들어온 몸에도 저절로 듣는다.
//  · 끄기: localStorage storyworld.r4080.lod='off'. 검사용 브라우저에서는 'on' 일 때만 켠다. 점검: __STORYWORLD_BODY_LOD_R4080__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BODY_LOD_R4080__)return;
const KEY='storyworld.r4080.lod',ERR=[.0015,.003,.006],WEIGHT={normal:.5,uv:.6,color:.2,pose:3},BEND=1,POSES=5,LOOK={keep:2,tol:.6,fine:.2,dense:40000,big:190,spot:12,few:6,hue:36,far:.02,tries:4},TEX=256,MIN=4000,SCAN=12,CALM=2,CHANGES=2,FAILS=3,WAIT=20000;
// 눈감아 줄 어긋남(화면 점). 고른 화질을 따른다: 초저·낮음 .6, 중간 .4, 높음부터 .3. 영웅처럼 촘촘한 몸은 화질이 낮아도 .2까지만, 둘레에 먹 껍질(뒷면)을 그릴 때는 두건 같은 얇은 겹 안쪽의 먹이 비치므로 .12
const tolOf=()=>{const s=peek(()=>window.__STORYWORLD_PERF7_R1043__.step(),5);return s==='auto'?.4:s<=2?.6:s<=4?.4:.3;};
const peek=(f,d)=>{try{const v=f();return v===undefined||v===null?d:v;}catch(_){return d;}};
let mode=peek(()=>localStorage.getItem(KEY),'auto');if(!['auto','on','off'].includes(mode))mode='auto';
const auto=!peek(()=>navigator.webdriver,false),on=()=>mode==='on'||mode==='auto'&&auto;
const stats={jobs:0,done:0,fails:0,ms:0,scans:0,scanMs:0},known=new WeakMap();let lastError=null,live=[],swapped=[],inside=false,due=false,rest=false,turn=0,calm=0,worker=null,busy=null,since=0;
const fail=e=>{stats.fails++;lastError=String(e?.message||e).slice(0,200);};

// ── 줄이기 ── 일꾼 안에서 돈다(글자로 옮겨 가므로 바깥 이름을 쓰지 않는다)
function work(S,m){const read=(q,n)=>{const N=(q.a.length-q.o)/q.s+.999|0,c=q.a,k=q.n?c.BYTES_PER_ELEMENT===1?(c instanceof Int8Array?127:255):c.BYTES_PER_ELEMENT===2?(c instanceof Int16Array?32767:65535):1:1,out=new Float32Array(N*n);for(let i=0;i<N;i++)for(let j=0;j<n;j++)out[i*n+j]=c[i*q.s+q.o+j]/k;return out;};
 const P=read(m.position,3),N=P.length/3,parts=[],W=[];const Q=m.weight;if(m.normal){parts.push([read(m.normal,3),3]);W.push(Q.normal,Q.normal,Q.normal);}if(m.uv){parts.push([read(m.uv,2),2]);W.push(Q.uv,Q.uv);}if(m.color){parts.push([read(m.color,3),3]);W.push(Q.color,Q.color,Q.color);}
 let ext=0;for(let j=0;j<3;j++){let a=1/0,b=-1/0;for(let i=j;i<P.length;i+=3){if(P[i]<a)a=P[i];if(P[i]>b)b=P[i];}ext=Math.max(ext,b-a);}const shapes=[[P,1/ext]],UV=m.uv?parts[m.normal?1:0][0]:null;
 // 뼈를 꺾은 자세에서의 꼭짓점 자리(쉬는 자세의 몸 크기로 나눈 값)를 결·그림 자리처럼 지킬 값으로 더한다
 if(m.joints&&m.weights){const J=read({...m.joints,n:false},4),K=read(m.weights,4),turn=M=>{const V=new Float32Array(N*3);for(let i=0;i<N;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];let X=0,Y=0,Z=0,t=0;for(let q=0;q<4;q++){const k=K[i*4+q];if(!k)continue;const o=J[i*4+q]*16;t+=k;X+=k*(M[o]*x+M[o+4]*y+M[o+8]*z+M[o+12]);Y+=k*(M[o+1]*x+M[o+5]*y+M[o+9]*z+M[o+13]);Z+=k*(M[o+2]*x+M[o+6]*y+M[o+10]*z+M[o+14]);}t=(t||1)*ext;X/=t;Y/=t;Z/=t;if(!(Math.abs(X)+Math.abs(Y)+Math.abs(Z)<1e6))return null;V[i*3]=X;V[i*3+1]=Y;V[i*3+2]=Z;}return V;};
  for(const M of m.poses||[]){const V=turn(M);if(V){shapes.push([V,1]);if(shapes.length<=1+(m.look?.keep??99)){parts.push([V,3]);W.push(Q.pose,Q.pose,Q.pose);}}}}
 const w=W.length,A=new Float32Array(N*w);let at=0;for(const [v,n] of parts){for(let i=0;i<N;i++)for(let j=0;j<n;j++)A[i*w+at+j]=v[i*n+j];at+=n;}
 const base=m.index instanceof Uint32Array?m.index:new Uint32Array(m.index),goal=err=>Math.min(base.length,Math.max(900,Math.floor(base.length*.03*Math.max(.7,Math.min(1,Math.sqrt(m.errors[0]/err)))/3)*3))/* 더 작게 보일 때 쓰는 단계는 바닥도 조금 낮다(3% → 2%) */,levels=[],lock=new Uint8Array(N),K=ext>0&&m.look||null,SPOT=K?(base.length>K.dense*3?K.few:K.spot):0;/* 촘촘한 몸(영웅)은 늘 화면 가운데라 더 엄하게 */let last=base.length,held=false;
 const shrink=err=>w?S.simplifyWithAttributes(base,P,3,A,w,W,held?lock:null,goal(err),err,['Prune'])[0]:S.simplify(base,P,3,goal(err),err,['Prune'])[0];
 // ── 스스로 견주기 ── 쉬는 자세는 여덟 쪽, 꺾은 자세는 세 쪽에서 그 단계가 쓰일 가장 큰 크기로 그려 원본과 점마다 견준다
 const tex=m.tex,side=tex?Math.round(Math.sqrt(tex.length/3)):0,sheets=new Map();
 const paint=(s,I)=>{const {X,Y,Z,w,h}=s,D=new Float32Array(w*h).fill(1/0),F=new Int8Array(w*h),U=new Float32Array(w*h*2);for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],ax=X[a],ay=Y[a],bx=X[b],by=Y[b],cx=X[c],cy=Y[c],A=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(!A)continue;const x0=Math.ceil(Math.min(ax,bx,cx)-.5),x1=Math.floor(Math.max(ax,bx,cx)-.5),y0=Math.ceil(Math.min(ay,by,cy)-.5),y1=Math.floor(Math.max(ay,by,cy)-.5);
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const p=x+.5,r=y+.5,u=((bx-p)*(cy-r)-(cx-p)*(by-r))/A,v=((cx-p)*(ay-r)-(ax-p)*(cy-r))/A,q=1-u-v;if(u<0||v<0||q<0)continue;const z=u*Z[a]+v*Z[b]+q*Z[c],k=y*w+x;if(z<D[k]){D[k]=z;F[k]=A>0?1:-1;if(UV){U[k*2]=u*UV[a*2]+v*UV[b*2]+q*UV[c*2];U[k*2+1]=u*UV[a*2+1]+v*UV[b*2+1]+q*UV[c*2+1];}}}}return{D,F,U};};
 const shots=px=>{let L=sheets.get(px);if(L)return L;sheets.set(px,L=[]);shapes.forEach(([V,k],si)=>{for(let v=0;v<(si?3:8);v++){const a=.2+si*.8+v*Math.PI/(si?1.5:4),z=k*px,ca=Math.cos(a),sa=Math.sin(a),X=new Float32Array(N),Y=new Float32Array(N),Z=new Float32Array(N);let x0=1/0,x1=-1/0,y0=1/0,y1=-1/0;
   for(let i=0;i<N;i++){const x=V[i*3],y=V[i*3+1],q=sa*x+ca*V[i*3+2],e=(ca*x-sa*V[i*3+2])*z,f=(.868*y-.497*q)*z;X[i]=e;Y[i]=f;Z[i]=-(.497*y+.868*q)*z;if(e<x0)x0=e;if(e>x1)x1=e;if(f<y0)y0=f;if(f>y1)y1=f;}for(let i=0;i<N;i++){X[i]+=2-x0;Y[i]+=2-y0;}
   const s={X,Y,Z,w:Math.ceil(x1-x0)+4,h:Math.ceil(y1-y0)+4};s.A=paint(s,base);L.push(s);}});return L;};
 const texel=(U,k)=>{let u=U[k*2],v=U[k*2+1];u-=Math.floor(u);v-=Math.floor(v);return(Math.min(side-1,v*side|0)*side+Math.min(side-1,u*side|0))*3;};
 // 둘레 한 점 안에 같은 쪽 면의 비슷한 색(그림을 모르면 가까운 그림 자리)이 있으면 경계가 밀린 것뿐이라 세지 않는다. 천의 뒷면은 게임에서 어둡게 칠해지므로 앞뒤가 바뀌면 다른 자리다
 const odd=(a,b,k,w)=>{const f=b.F[k],p=tex&&f?texel(b.U,k):0;for(let j=-w;j<=w;j+=w)for(let i=-1;i<=1;i++){const q=k+j+i,g=a.F[q];if(f!==g)continue;if(!f||!UV)return false;if(!tex){if(Math.abs(a.U[q*2]-b.U[k*2])+Math.abs(a.U[q*2+1]-b.U[k*2+1])<K.far)return false;}else{const r=texel(a.U,q);if(Math.abs(tex[p]-tex[r])<K.hue&&Math.abs(tex[p+1]-tex[r+1])<K.hue&&Math.abs(tex[p+2]-tex[r+2])<K.hue)return false;}}return true;};
 // 몸 크기의 8분의 1 창 안에 다른 점이 가장 많이 모인 수. 넘치면 그 둘레의 꼭짓점을 묶어 둔다(다음에 줄일 때 움직이지 않게)
 const judge=(I,px)=>{const g=Math.max(4,Math.round(px/16));let top=0,more=false;for(const s of shots(px)){const {X,Y,Z,w,h}=s,a=s.A,b=paint(s,I),cw=Math.ceil(w/g)+1,cell=new Uint16Array(cw*(Math.ceil(h/g)+1)),L=[];
   for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const k=y*w+x;if((a.F[k]||b.F[k])&&odd(a,b,k,w)){L.push(k);cell[(y/g|0)*cw+(x/g|0)]++;}}
   const sum=k=>{const c=((k/w|0)/g|0)*cw+(k%w/g|0);let t=0;for(const i of [0,-1])for(const j of [0,-cw]){const o=c+i+j;if(o<0)continue;t=Math.max(t,cell[o]+cell[o+1]+(cell[o+cw]||0)+(cell[o+cw+1]||0));}return t;};let hot=null;const R=Math.max(2,Math.round(px*.025));
   for(const k of L){const t=sum(k);if(t>top)top=t;if(t<=SPOT)continue;hot||=new Float32Array(w*h).fill(NaN);const z=Math.min(a.D[k],b.D[k]);for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const q=k+j*w+i;if(q>=0&&q<hot.length&&!(hot[q]<=z))hot[q]=z;}}
   if(hot)for(let i=0;i<N;i++){if(lock[i])continue;const z=hot[(Y[i]|0)*w+(X[i]|0)];if(Z[i]>=z-R&&Z[i]<=z+R*2.5){lock[i]=1;more=true;}}}
  if(more)held=true;return{top,more};};
 for(const err of m.errors){lock.fill(0);held=false;let I=shrink(err),max=1e9;if(K){const px=Math.min(K.big,(base.length>K.dense*3?K.fine:K.tol)/err);let r=judge(I,px);const wild=[I,r.top];for(let n=0;n<K.tries&&r.top>SPOT&&r.more;n++){const J=shrink(err),q=judge(J,px);if(q.top>=r.top&&J.length>=I.length)break;I=J;r=q;}if(I.length>=last*.85&&wild[0].length<last*.85){/* 묶고 나니 앞 단계와 다를 것이 없다 → 묶기 전 것을 더 작은 크기까지만 쓴다 */I=wild[0];r={top:wild[1]};held=false;}max=r.top<=SPOT?K.big*2/* 본 크기까지 흠이 없다 → 한도 없음(쓰는 크기는 허용 어긋남이 막는다) */:px*Math.sqrt(SPOT/r.top);/* 어림한 크기에서 다시 그려 보고, 그래도 넘치면 더 작을 때만 쓴다 */for(let n=0;max<px&&n<8;n++){const t=judge(I,max).top;if(t<=SPOT)break;max=n<7&&max>8?max*Math.min(.85,Math.sqrt(SPOT/t)):0;if(!max)break;}if(!max)continue;}
  if(I.length>=300&&I.length<last*.85){last=I.length;levels.push({err,max,held:held?lock.reduce((a,v)=>a+v,0)/N:0,index:N<65536?new Uint16Array(I):new Uint32Array(I)});}}
 // 화면 크기를 재는 데 쓸 바깥 꼭짓점: 열세 방향의 양 끝
 const D=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1],[1,1,1],[1,1,-1],[1,-1,1],[-1,1,1]],tips=new Set();for(const [x,y,z] of D){let a=-1/0,b=1/0,ia=0,ib=0;for(let i=0;i<N;i++){const v=P[i*3]*x+P[i*3+1]*y+P[i*3+2]*z;if(v>a){a=v;ia=i;}if(v<b){b=v;ib=i;}}tips.add(ia);tips.add(ib);}
 return{id:m.id,levels,tips:[...tips]};}
// 일꾼 안에서: 작게 줄인 그림을 색 표(RGB)로 푼다. 못 풀면 그림 없이 견준다
function colors(d){const c=d.pic;if(!c)return undefined;try{const w=c.width,h=c.height,x=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);const q=x.getImageData(0,0,w,h).data,g=w>128&&w%2===0&&h%2===0?2:1,W=w/g,H=h/g,o=new Uint8Array(W*H*3);for(let y=0;y<H;y++)for(let i=0;i<W;i++)for(let k=0;k<3;k++){let t=0;for(let n=0;n<g*g;n++)t+=q[(((d.flip?H-1-y:y)*g+(n>>1))*w+i*g+n%2)*4+k];o[(y*W+i)*3+k]=t/(g*g)+.5|0;}return o;}catch(_){return undefined;}finally{c.close&&c.close();}}
const code=()=>'import{MeshoptSimplifier as S}from'+JSON.stringify(new URL('./vendor/meshoptimizer/meshopt_simplifier.module.js',document.baseURI).href)+';const work='+work+';const colors='+colors+';onmessage=async e=>{try{await S.ready;const d=e.data;d.tex=colors(d);const r=work(S,d);postMessage(r,r.levels.map(l=>l.index.buffer));}catch(x){postMessage({id:e.data.id,error:String(x&&x.message||x)});}};';
function start(){const url=URL.createObjectURL(new Blob([code()],{type:'text/javascript'}));const w=new Worker(url,{type:'module'});URL.revokeObjectURL&&setTimeoutSafe(()=>URL.revokeObjectURL(url));w.onmessage=e=>{const E=busy;busy=null;since=performance.now();if(!E||e.data?.id!==E.id)return;if(e.data.error){E.state='skip';fail(e.data.error);return;}take(E,e.data);};w.onerror=e=>{broken(e?.message||'일꾼 오류');};return w;}
const setTimeoutSafe=f=>{if(typeof setTimeout==='function')setTimeout(f,30000);};
function broken(e){fail(e);peek(()=>worker.terminate());worker=null;if(busy&&busy.state==='busy')busy.state='wait';busy=null;}
function take(E,r){if(E.state!=='busy')return;const B=E.T.BufferAttribute;E.levels=r.levels.map(l=>({err:l.err,max:l.max,index:new B(l.index,1)}));E.tips=r.tips;E.state=E.levels.length?'ready':'skip';stats.done++;}
const raw=(q,seen)=>{if(!q)return undefined;const d=q.isInterleavedBufferAttribute?q.data:q,a=d.array;let c=seen.get(a);if(!c)seen.set(a,c=a.slice());return{a:c,s:q.isInterleavedBufferAttribute?d.stride:q.itemSize,o:q.isInterleavedBufferAttribute?q.offset:0,k:q.itemSize,n:q.normalized};};
// 뼈마다 정해진 쪽으로 BEND(라디안)씩 꺾은 자세들. 뼈 번호로만 정하므로 늘 같고 난수를 쓰지 않는다. 게임의 뼈는 읽지도 움직이지도 않는다(쉬는 자리와 부모만 본다)
function bend(sk,T,turn=BEND,bind=null){const B=sk.bones,n=B.length;if(!n)return[];const at=new Map(B.map((b,i)=>[b,i])),rest=sk.boneInverses.map(m=>m.clone().invert()),R=new T.Matrix4(),L=new T.Matrix4(),ax=new T.Vector3(),un=bind?bind.clone().invert():null,out=[];
 const up=B.map(b=>{for(let o=b.parent;o;o=o.parent)if(at.has(o))return at.get(o);return -1;});
 for(let k=0;k<POSES;k++){const W=[],M=new Float32Array(n*16),go=i=>{if(W[i])return W[i];const p=up[i];if(p<0)return W[i]=rest[i];const P=go(p),a=i*2.399963+k*1.7,z=((i*.618034+k*.41)%1)*2-1,h=Math.sqrt(1-z*z);R.makeRotationAxis(ax.set(Math.cos(a)*h,z,Math.sin(a)*h),k<LOOK.keep?turn:turn*1.5);return W[i]=P.clone().multiply(sk.boneInverses[p]).multiply(rest[i]).multiply(R);};
  for(let i=0;i<n;i++){L.multiplyMatrices(go(i),sk.boneInverses[i]);if(un)L.premultiply(un).multiply(bind);L.toArray(M,i*16);}out.push(M);}return out;}
// 몸의 바탕 그림을 작게(256칸) 줄인다. 곱게 줄이면 본 흐름이 몸마다 6~11ms 멈춰서, 거칠게(0.5ms) 줄이고 섞는 일은 일꾼에게 맡긴다. 그림이 없거나 못 줄이면 null
function thumb(E){const t=E.map,i=t?.image;E.map=null;if(!(i?.width>0)||typeof createImageBitmap!=='function')return null;try{return createImageBitmap(i,{resizeWidth:TEX,resizeHeight:TEX,resizeQuality:'low'}).then(pic=>({pic,flip:!!t.flipY}),()=>null);}catch(_){return null;}}
function send(E){E.state='busy';busy=E;since=performance.now();const p=thumb(E),k=E.ask=(E.ask||0)+1;if(p)p.then(q=>{if(busy!==E||E.state!=='busy'||E.ask!==k){q?.pic.close?.();return;}if(!same(E)){/* 그사이 도형이 바뀌었다 → 다음 훑기에서 다시 */q?.pic.close?.();E.state='wait';busy=null;return;}post(E,q);});else post(E,null);}
function post(E,tex){try{const t=performance.now(),g=E.g,seen=new Map(),A=g.attributes;worker||=start();E.id=++stats.jobs;since=t;const m={id:E.id,errors:ERR,weight:WEIGHT,look:LOOK,index:E.base.array.slice(),position:raw(A.position,seen),normal:raw(A.normal,seen),uv:raw(A.uv,seen),color:raw(A.color,seen)};if(A.skinIndex&&A.skinWeight&&E.sk){m.joints=raw(A.skinIndex,seen);m.weights=raw(A.skinWeight,seen);m.poses=peek(()=>bend(E.sk[0],E.T,BEND,E.sk[1]),[]);}E.sk=null;if(tex){m.pic=tex.pic;m.flip=tex.flip;}worker.postMessage(m,[m.index.buffer,...[...seen.values()].map(a=>a.buffer),...(tex?[tex.pic]:[])]);stats.ms+=performance.now()-t;}catch(e){busy=E;broken(e);}}

// ── 도형 ──
const verOf=q=>q.isInterleavedBufferAttribute?q.data.version:q.version;
const plain=g=>!!g.index&&!!g.attributes.position&&g.index.count>=MIN*3&&g.groups.length<2&&g.drawRange.start===0&&!(g.drawRange.count<g.index.count)&&!Object.keys(g.morphAttributes||{}).length;
const same=E=>E.g.index===E.base&&E.base.version===E.iv&&E.g.attributes.position===E.pos&&verOf(E.pos)===E.pv;
function learn(E){E.base=E.g.index;E.iv=E.base.version;E.pos=E.g.attributes.position;E.pv=verOf(E.pos);E.levels=[];E.level=-1;E.px=0;E.state='wait';}
// 화면에서 가장 긴 쪽이 몇 점인가. 카메라 뒤로 넘어가는 등 알 수 없으면 아주 큰 것으로 본다(원본)
let v3=null;function pixels(E,o,cam,w,h){let x0=1/0,x1=-1/0,y0=1/0,y1=-1/0;for(const i of E.tips){o.getVertexPosition(i,v3);v3.applyMatrix4(o.matrixWorld).project(cam);if(!(Math.abs(v3.x)<1e4&&Math.abs(v3.y)<1e4))return 1/0;if(v3.x<x0)x0=v3.x;if(v3.x>x1)x1=v3.x;if(v3.y<y0)y0=v3.y;if(v3.y>y1)y1=v3.y;}return Math.max((x1-x0)*w,(y1-y0)*h)/2;}
// 그 단계가 이 크기에서 괜찮은가(어긋남 + 일꾼이 정한 크기). slack 은 경계에서 왔다 갔다 하지 않게 버티는 여유
const fits=(l,E,ok,slack)=>l.err<=ok*slack&&E.px<=l.max*slack;
function choose(E,tol){const L=E.levels,ok=(E.base.count>LOOK.dense*3?Math.min(tol,E.ink?.12:LOOK.fine):tol)/E.px,c=E.level,top=slack=>{for(let i=L.length-1;i>=0;i--)if(fits(L[i],E,ok,slack))return i;return -1;};let k=top(1);if(c>k&&fits(L[c],E,ok,1.15))k=c;else if(c<k&&E.met)k=Math.max(c,top(.87));E.level=k;E.met=true;}
function scan(h,cam){const T=h.T,seen=new Set(),L=[];calm++;v3||=new T.Vector3();const c=h.renderer.domElement,rt=peek(()=>h.renderer.getRenderTarget(),null),w=rt?rt.width:c.width,H=rt?rt.height:c.height;
 const walk=(o,shown)=>{shown=shown&&o.visible!==false;if(o.isSkinnedMesh){const g=o.geometry;let E=known.get(g);if(!E&&plain(g)){E={g,T,changes:0,n:0};learn(E);known.set(g,E);calm=0;}if(E){if(!seen.has(E)){seen.add(E);L.push(E);E.n=0;E.big=0;E.ink=false;if(E.state!=='skip'&&!same(E)){if(!plain(g)||++E.changes>CHANGES)E.state='skip';else learn(E);}}const M=o.material;if(shown&&M?.visible!==false){E.n++;if(M?.side===1)E.ink=true;}if(E.state==='wait'&&!E.sk&&stats.fails<FAILS){E.sk=[o.skeleton,o.bindMatrix];E.map=M?.map||null;}else if(E.state==='wait'&&!E.map&&M?.map&&M.side!==1)E.map=M.map;
    if(E.state==='ready'&&shown&&E.big<1/0&&!(E.bone===o.skeleton&&E.mat.equals(o.matrixWorld))){/* 테두리 껍질은 몸과 같은 자리라 한 번만 잰다 */E.bone=o.skeleton;E.mat=o.matrixWorld;E.big=Math.max(E.big,peek(()=>pixels(E,o,cam,w,H),1/0));}}}
  const K=o.children;for(let i=0;i<K.length;i++)walk(K[i],shown);};walk(h.scene,true);const tol=tolOf();
 for(const E of L){E.bone=E.mat=null;if(E.state==='ready'&&E.big>0){E.px=E.big;choose(E,tol);}}live=L;
 const now=performance.now();if(busy){if(now-since>WAIT)broken('일꾼이 답하지 않음');return;}if(stats.fails>=FAILS||calm<CALM/* 새 몸이 들어오는 동안은 몹 불러오기와 겹치지 않게 미룬다. 도형마다 한 번뿐이라 끝없이 밀리지 않는다 */)return;let best=null;for(const E of L)if(E.state==='wait'&&(!best||E.base.count*E.n>best.base.count*best.n))best=E;if(best)send(best);else if(worker&&now-since>WAIT){worker.terminate();worker=null;}}

// ── 바꿔 끼우기 ──
function swap(){for(const E of live)if(E.state==='ready'&&E.level>=0&&same(E)&&plain(E.g)){const x=E.levels[E.level].index;E.g.index=x;swapped.push(E,x);}}
function back(){for(let i=0;i<swapped.length;i+=2){const E=swapped[i];if(E.g.index===swapped[i+1])E.g.index=E.base;}swapped.length=0;}
function hook(){const h=peek(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null),r=h?.renderer;if(!on()||!r||r.r4080||!h.scene||!h.T||typeof r.render!=='function')return;r.r4080=true;const B=r.render;
 r.render=function(scene,cam,...a){if(!on()||rest||inside||scene!==h.scene)return B.call(this,scene,cam,...a);inside=true;try{try{swap();}catch(e){lastError=String(e?.stack||e).slice(0,200);}return B.call(this,scene,cam,...a);}finally{back();inside=false;/* 크기는 칠한 뒤에 잰다: 뼈와 자리가 이 장면 값으로 맞춰져 있다 */if(due){due=false;const t=performance.now();try{scan(h,cam);stats.scans++;stats.scanMs+=performance.now()-t;}catch(e){lastError=String(e?.stack||e).slice(0,200);}}}};}
function loop(){if(turn++%SCAN===0)due=true;try{hook();}catch(e){lastError=String(e?.message||e).slice(0,200);}requestAnimationFrame(loop);}
requestAnimationFrame(loop);
window.__STORYWORLD_BODY_LOD_R4080__=Object.freeze({set(m){if(['auto','on','off'].includes(m)){mode=m;try{localStorage.setItem(KEY,m);}catch(_){}if(!on())live=[];}return on();},/* 렉 원인 찾기(R4079)가 재는 동안만 잠깐 끈다. 고른 설정은 그대로 */pause(v){rest=!!v;return rest;},setting:()=>({errors:ERR.slice(),weight:{...WEIGHT},look:{...LOOK}}),pure:Object.freeze({work,bend,colors}),
 inspect:()=>({on:on(),mode,shapes:live.length,ready:live.filter(E=>E.state==='ready').length,waiting:live.filter(E=>E.state==='wait'||E.state==='busy').length,full:live.reduce((a,E)=>a+E.base.count/3*E.n,0),now:live.reduce((a,E)=>a+(E.state==='ready'&&E.level>=0?E.levels[E.level].index.count:E.base.count)/3*E.n,0),...stats,lastError,list:live.map(E=>({full:E.base.count/3,now:E.level>=0&&E.levels[E.level]?E.levels[E.level].index.count/3:E.base.count/3,px:Math.round(E.px),n:E.n,state:E.state}))})});
})();
