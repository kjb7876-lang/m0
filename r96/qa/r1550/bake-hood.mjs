// R1550 두건 굽기: 환도 GLB(원본 그대로 둠)에서 얼굴을 덮은 두건 앞자락 꼭짓점을 찾아, 앞자락이 눈썹 위까지 걷힌 새 자리·법선과
//  얼굴 표면에 맞춘 그림 격자를 assets/r1550/hwando-hood.bin 한 파일로 쓴다.  node r96/qa/r1550/bake-hood.mjs
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'../..');const {MeshoptDecoder}=await import(path.join(R,'runtime-text/vendor/three/examples/jsm/libs/meshopt_decoder.module.js'));await MeshoptDecoder.ready;
const d=fs.readFileSync(path.join(R,'runtime-text/assets/r1302/hwando-3d.glb')),jl=d.readUInt32LE(12),j=JSON.parse(d.subarray(20,20+jl)),bin=d.subarray(28+jl);
const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],e=v.extensions.EXT_meshopt_compression,b=new Uint8Array(e.count*e.byteStride);MeshoptDecoder.decodeGltfBuffer(b,e.count,e.byteStride,bin.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength),e.mode,e.filter);
 const C={5120:Int8Array,5121:Uint8Array,5123:Uint16Array,5125:Uint32Array}[a.componentType],k={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],st=e.byteStride/C.BYTES_PER_ELEMENT,all=new C(b.buffer),o=new C(a.count*k);for(let q=0;q<a.count;q++)for(let r=0;r<k;r++)o[q*k+r]=all[q*st+r];return o;};
const p=j.meshes[0].primitives[0],P=acc(p.attributes.POSITION),NR=acc(p.attributes.NORMAL),I=acc(p.indices),N=P.length/3,s=j.nodes[0].scale[0],t=j.nodes[0].translation,HY=1.44;
const X=new Float64Array(N*3);for(let i=0;i<N;i++){X[i*3]=P[i*3]*s+t[0];X[i*3+1]=P[i*3+1]*s+t[1]-HY;X[i*3+2]=P[i*3+2]*s+t[2];}
const at=(a,i)=>[a[i*3],a[i*3+1],a[i*3+2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),nz=a=>{const l=len(a)||1;return a.map(v=>v/l);};
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);},G=Math.PI/180;
const C=[0,.15,.03],TILT=35*G,F=[0,-Math.sin(TILT),Math.cos(TILT)],U=[0,Math.cos(TILT),Math.sin(TILT)];
const T=[];for(let i=0;i<I.length;i+=3)if([0,1,2].every(k=>X[I[i+k]*3+1]>-.13&&X[I[i+k]*3+2]>-.14))T.push(i);
const hits=(o,dir,out)=>{out.length=0;for(const q of T){const a=at(X,I[q]),e1=sub(at(X,I[q+1]),a),e2=sub(at(X,I[q+2]),a),h=cr(dir,e2),D=dt(e1,h);if(Math.abs(D)<1e-15)continue;const o0=sub(o,a),u=dt(o0,h)/D;if(u<0||u>1)continue;const w=cr(o0,e1),v=dt(dir,w)/D;if(v<0||u+v>1)continue;const k=dt(e2,w)/D;if(k>1e-5)out.push([k,q]);}return out;};
// 1) 얼굴(가장 안쪽 겹) 반지름표: 방향 3° 칸
const sph=v=>{const r=len(v),a=Math.acos(Math.max(-1,Math.min(1,dt(v,F)/r)))/G,f=Math.atan2(v[0],dt(v,U))/G;return [r,a,f];};// a: 정면에서 벌어진 각, f: 위 0 / 옆 ±90 / 아래 180
const dirOf=(a,f)=>{const sa=Math.sin(a*G),k=[Math.sin(f*G)*sa,Math.cos(f*G)*sa,Math.cos(a*G)];return [k[0],U[1]*k[1]+F[1]*k[2],U[2]*k[1]+F[2]*k[2]];};
const AS=3,FS=5,face=[];const tmp=[];for(let a=0;a<=134;a+=AS){const row=[];for(let f=-180;f<180;f+=FS){hits(C,dirOf(a,f),tmp);row.push(tmp.length?Math.min(...tmp.map(x=>x[0])):9);}face.push(row);}
const fAt=(a,f)=>{let m=0,w=0;const ai=a/AS,fi=(f+180)/FS,a0=Math.min(face.length-2,Math.floor(ai)),f0=Math.floor(fi),n=face[0].length;for(const [q,ka] of [[a0,1-(ai-a0)],[a0+1,ai-a0]])for(const [g,kf] of [[f0,1-(fi-f0)],[f0+1,fi-f0]]){const v=face[q][((g%n)+n)%n];if(v<9){m+=v*ka*kf;w+=ka*kf;}}return w>.3?m/w:9;};
// 2) 두건 꼭짓점 = 얼굴 겹보다 1.2cm 넘게 바깥
const hood=new Uint8Array(N),S=new Float64Array(N*3);for(let i=0;i<N;i++){const v=sub(at(X,i),C),q=sph(v);S.set(q,i*3);if(X[i*3+1]<-.09||X[i*3+2]<-.12||q[1]>128)continue;if(q[0]>fAt(q[1],q[2])+.012)hood[i]=1;}
// 이어진 덩어리만(코끝 같은 작은 오판 제거)
const key=i=>P[i*3]+','+P[i*3+1]+','+P[i*3+2],first=new Map(),wel=new Int32Array(N);for(let i=0;i<N;i++){const k=key(i);if(!first.has(k))first.set(k,i);wel[i]=first.get(k);}
{const par=Int32Array.from({length:N},(_,i)=>i),fd=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x;};for(const q of T)for(let k=0;k<3;k++){const a=wel[I[q+k]],b=wel[I[q+(k+1)%3]];if(hood[a]&&hood[b])par[fd(a)]=fd(b);}const c={};for(let i=0;i<N;i++)if(hood[wel[i]]){const r=fd(wel[i]);c[r]=(c[r]||0)+1;}console.log('덩어리',Object.values(c).sort((a,b)=>b-a).slice(0,8));for(let i=0;i<N;i++)hood[i]=hood[wel[i]]&&c[fd(wel[i])]>400?1:0;}
// 3) 방위마다 지금 앞자락 끝(가장 정면 쪽 각)과 두건 반지름 단면
const nf=36,a0=new Array(nf).fill(200),prof=Array.from({length:nf},()=>Array.from({length:28},()=>[0,0]));
for(let i=0;i<N;i++)if(hood[i]){const [r,a,f]=at(S,i),b=Math.floor((f+180)/10)%nf;a0[b]=Math.min(a0[b],a);const c=prof[b][Math.min(27,Math.floor(a/5))];c[0]+=r;c[1]++;}
const ring=(arr,f)=>{const x=(f+180)/10-.5,k=Math.floor(x),w=x-k;return arr[((k%nf)+nf)%nf]*(1-w)+arr[(((k+1)%nf)+nf)%nf]*w;};
let A0=a0.map(v=>Math.min(v,122));for(let q=0;q<2;q++)A0=A0.map((v,i)=>(A0[(i+nf-1)%nf]+2*v+A0[(i+1)%nf])/4);
let Rm=prof.map(row=>{const v=row.map(c=>c[1]?c[0]/c[1]:0);let l=0;for(let i=0;i<v.length;i++)if(v[i])l=v[i];else if(l)v[i]=l;for(let i=v.length-1;i>=0;i--)if(v[i])l=v[i];else v[i]=l;return v;});
for(let q=0;q<2;q++)Rm=Rm.map((row,b)=>row.map((v,i)=>(2*v+Rm[(b+1)%nf][i]+Rm[(b+nf-1)%nf][i]+row[Math.max(0,i-1)]+row[Math.min(27,i+1)])/6));
const rAt=(a,f)=>{const g=i=>ring(Rm.map(r=>r[Math.max(0,Math.min(27,i))]),f),x=a/5-.5,k=Math.floor(x);return g(k)*(1-(x-k))+g(k+1)*(x-k);};
// 목표 앞자락: 위 63°(눈썹 바로 위) · 옆 47°(얼굴 축에서 잰 각) · 아래쪽은 그대로
const TOP=63,SIDE=47,AB=132,goal=f=>TOP+(SIDE-TOP)*sm(20,90,Math.abs(f)),wf=f=>1-sm(128,160,Math.abs(f));
const Y=X.slice();let moved=0;for(let i=0;i<N;i++)if(hood[i]){const [r,a,f]=at(S,i),w=wf(f)*sm(-.085,-.02,X[i*3+1]);if(!(w>0))continue;const st=ring(A0,f),go=Math.max(st,goal(f));if(go-st<.5||a>=AB)continue;
 const na=go+(a-st)*(AB-go)/(AB-st),a1=a+(na-a)*w,r1=r*(1+(rAt(a1,f)/rAt(a,f)-1)*w)+.004*w*(1-sm(go,go+25,na)),v=dirOf(a1,f);for(let k=0;k<3;k++)Y[i*3+k]=C[k]+v[k]*r1;moved++;}
// 두건 겹이 얼굴 속으로 파고들지 않게
for(let i=0;i<N;i++)if(hood[i]){const v=sub(at(Y,i),C),q=sph(v),m=fAt(Math.min(130,q[1]),q[2]);if(m<9&&q[0]<m+.006&&(Y[i*3]!==X[i*3]||Y[i*3+1]!==X[i*3+1])){const k=(m+.006)/q[0];for(let c=0;c<3;c++)Y[i*3+c]=C[c]+v[c]*k;}}
// 짧은 매만짐(이웃 평균 3번): 접힌 자리의 뾰족함
{const adj=new Map();for(const q of T)for(let k=0;k<3;k++){const a=wel[I[q+k]],b=wel[I[q+(k+1)%3]];if(!adj.has(a))adj.set(a,new Set());if(!adj.has(b))adj.set(b,new Set());adj.get(a).add(b);adj.get(b).add(a);}
 for(let it=0;it<4;it++){const D=new Map();for(const [i,ns] of adj){if(!hood[i])continue;const dv=[0,0,0];for(const n of ns)for(let c=0;c<3;c++)dv[c]+=Y[n*3+c]-X[n*3+c];D.set(i,dv.map(v=>v/ns.size));}for(const [i,v] of D)for(let c=0;c<3;c++)Y[i*3+c]=X[i*3+c]+.5*(Y[i*3+c]-X[i*3+c])+.5*v[c];}
 for(let i=0;i<N;i++){if(X[i*3+1]<-.095||X[i*3+2]<-.115)for(let c=0;c<3;c++)Y[i*3+c]=X[i*3+c];else if(wel[i]!==i)for(let c=0;c<3;c++)Y[i*3+c]=Y[wel[i]*3+c];}}
if(process.env.DBG){const L=[];for(const q of T)for(let k=0;k<3;k++){const a=I[q+k],b=I[q+(k+1)%3],e=len(sub(at(Y,a),at(Y,b)))-len(sub(at(X,a),at(X,b)));if(e>.012)L.push([e.toFixed(3),hood[a],hood[b],at(X,a).map(v=>v.toFixed(3)).join(),at(X,b).map(v=>v.toFixed(3)).join(),at(S,a).slice(1).map(Math.round).join(),at(S,b).slice(1).map(Math.round).join()].join(' '));}L.sort().reverse();console.log(L.length);console.log(L.filter((_,i)=>i%Math.ceil(L.length/40)===0).join('\n'));}
// 4) 법선: 부드러운 법선이 돈 만큼 원래 법선을 돌림
const smooth=Z=>{const n=new Float64Array(N*3);for(const q of T){const a=wel[I[q]],b=wel[I[q+1]],c=wel[I[q+2]],v=cr(sub(at(Z,b),at(Z,a)),sub(at(Z,c),at(Z,a)));for(const i of [a,b,c])for(let k=0;k<3;k++)n[i*3+k]+=v[k];}return n;};
const n0=smooth(X),n1=smooth(Y),idx=[],np=[],nn=[];for(let i=0;i<N;i++){const q=[0,1,2].map(k=>Math.round((Y[i*3+k]+(k===1?HY:0)-t[k])/s)),a=nz(at(n0,wel[i])),b=nz(at(n1,wel[i])),same=q.every((v,k)=>v===P[i*3+k]);if(same&&(dt(a,b)>.999||len(a)<.5||len(b)<.5))continue;
 const ax=cr(a,b),c=dt(a,b),v=at(NR,i),w=cr(ax,v),w2=cr(ax,w),k=1/(1+Math.max(-.95,c));let o=nz([0,1,2].map(m=>v[m]+w[m]+w2[m]*k)).map(m=>Math.round(m*127));idx.push(i);np.push(...q.map(v=>Math.max(0,Math.min(65535,v))));nn.push(...o);}
// 5) 얼굴 앞면(먹선 껍질을 뺄 꼭짓점)
const fv=[];for(let i=0;i<N;i++)if(!hood[i]&&X[i*3+1]>-.01&&X[i*3+1]<.24&&S[i*3+1]<88&&X[i*3+2]>.045&&S[i*3]<fAt(S[i*3+1],S[i*3+2])+.012)fv.push(i);
// 6) 얼굴 그림 판(머리 좌표): 얼굴 삼각형을 그대로 떠서 법선 쪽으로 .8mm 띄움 → 표면에 딱 맞아 파고들지 않는다. 옆·아래로 돌아선 꼭짓점은 옅게(코 옆면처럼 얼굴 안쪽은 진하게: 안 그러면 콧방울 옆에 원래 텍스처가 비침).
const map=new Map(),V=[],D=[];for(const q of T){const v=[0,1,2].map(k=>wel[I[q+k]]);if(v.some(i=>hood[i]||Math.abs(X[i*3])>.085||X[i*3+1]<.015||X[i*3+1]>.235||X[i*3+2]<.015||(X[i*3+1]<.062&&X[i*3+2]<.058)||S[i*3]>fAt(Math.min(130,S[i*3+1]),S[i*3+2])+.02))continue;
 for(const i of v)if(!map.has(i)){const m=nz(at(n0,i));map.set(i,V.length/4);V.push(...[0,1,2].map(k=>X[i*3+k]+m[k]*.0008),Math.max(sm(.12,.5,m[2]),(1-sm(.032,.046,Math.abs(X[i*3])))*sm(.045,.060,X[i*3+1])));}D.push(...v.map(i=>map.get(i)));}
const nv=V.length/4,nt=D.length/3;console.log({moved,entries:idx.length,face:fv.length,plateVerts:nv,plateTris:nt});
// 파일: 'HF50' | N | 두건 수 | 얼굴 수 | 판 꼭짓점 | 판 삼각형 | 색인u32 | 얼굴u32 | 자리u16×3 | 판f32×4(x,y,z,진하기) | 판 색인u32×3 | 법선i8×3
const c=idx.length,buf=Buffer.alloc(24+c*4+fv.length*4+Math.ceil(c*6/4)*4+nv*16+nt*12+c*3);let o=4;buf.write('HF50');for(const v of [N,c,fv.length,nv,nt]){buf.writeUInt32LE(v,o);o+=4;}
for(const v of idx){buf.writeUInt32LE(v,o);o+=4;}for(const v of fv){buf.writeUInt32LE(v,o);o+=4;}const o1=o;for(const v of np){buf.writeUInt16LE(v,o);o+=2;}o=o1+Math.ceil(c*6/4)*4;for(const v of V){buf.writeFloatLE(v,o);o+=4;}for(const v of D){buf.writeUInt32LE(v,o);o+=4;}for(const v of nn){buf.writeInt8(v,o);o++;}
fs.mkdirSync(path.join(R,'runtime-text/assets/r1550'),{recursive:true});fs.writeFileSync(path.join(R,'runtime-text/assets/r1550/hwando-hood.bin'),buf);console.log('bytes',buf.length);
