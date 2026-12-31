/* R4094 보스 그림판의 빈 자리를 건너뛴다. 팔을 크게 뻗으면 정사각 그림판이 커지는데, 비싼 셰이더(먹선 12곳·빛무리 24곳)가 빈 자리까지 다 돌았다.
 * 순수 계산만 본다. 화면이 그대로인지는 브라우저 qa/r4094/same.mjs 로 잰다. 파일 경로를 인자로 주면 그 파일을 본다. */
const fs=require('fs'),path=require('path'),src=fs.readFileSync(process.argv[2]||path.join(__dirname,'../../client-source/boss3d-atelier-r1590.js'),'utf8');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
const i=src.indexOf('function crop9(');T(i>0,'그림판에서 그릴 자리를 재는 crop9 가 있음');
if(i>0){let d=0,j=src.indexOf('{',i),k=j;for(;k<src.length;k++){if(src[k]==='{')d++;if(src[k]==='}'&&--d===0)break;}const crop9=new Function('return '+src.slice(i,k+1))();
 const area=r=>(r[2]-r[0])*(r[3]-r[1]),f=r=>r.map(x=>x.toFixed(3)).join(),PAD=.7;
 // 몸 기본 자리만: 그림판이 기본 크기면 다 그린다(전과 똑같다)
 T(f(crop9([0,0,0,0],3.7,3.7,PAD))==='0.000,0.000,1.000,1.000','기본 크기의 그림판은 전부 그림');
 // 오른쪽으로만 2.6 뻗음: 왼쪽·위·아래 빈 자리를 뺀다
 const r=crop9([0,-.2,2.6,.4],3.7,2*(2.6+.34),PAD);T(area(r)<.62&&r[2]===1,'한쪽으로 뻗으면 그리는 넓이가 62% 아래로 '+area(r).toFixed(2)+' '+f(r));
 // 어떤 자리로 뻗어도: 뻗은 점에서 여유(PAD)만큼과 몸 기본 자리는 늘 안에 있다(그림판 밖은 전부터 없던 자리)
 let miss=0,over=0;for(let n=0;n<4000;n++){const q=()=>(Math.sin(n*12.9898+(q.k=(q.k||0)+1)*78.233)*43758.5453%1),p=[q()*3.6,q()*3.6,q()*3.6,q()*3.6],e=[Math.min(p[0],p[2]),Math.min(p[1],p[3]),Math.max(p[0],p[2]),Math.max(p[1],p[3])],m=Math.max(...e.map(Math.abs)),B=Math.max(3.7,Math.min(7.6,2*(m+.34)))*(1+Math.abs(q())*.4),R=crop9(e,3.7,B,PAD),u=v=>Math.max(0,Math.min(1,v/B+.5));
  if(R[0]>u(Math.min(e[0]-PAD,-1.85))+1e-9||R[1]>u(Math.min(e[1]-PAD,-1.85))+1e-9||R[2]<u(Math.max(e[2]+PAD,1.85))-1e-9||R[3]<u(Math.max(e[3]+PAD,1.85))-1e-9)miss++;if(R.some(v=>!(v>=0&&v<=1)))over++;}
 T(miss===0&&over===0,'뻗은 곳과 몸은 늘 그리는 자리 안에 있음 (어긋남 '+miss+', 벗어남 '+over+')');
 {const N=683.4,w=crop9([-.1,-.2,2.1,.4],3.7,5.6,PAD,N),z=crop9([-.1,-.2,2.1,.4],3.7,5.6,PAD);T(w.every((v,i)=>v===0||v===1||Math.abs(v*N-Math.round(v*N))<1e-6)&&w[0]<=z[0]&&w[1]<=z[1]&&w[2]>=z[2]&&w[3]>=z[3]&&w.every((v,i)=>Math.abs(v-z[i])<=1/N+1e-9),'모서리는 화면 점에 맞추되 바깥쪽으로만 '+f(w));}
 T(f(crop9([NaN,0,0,0],3.7,5,PAD))==='0.000,0.000,1.000,1.000'&&f(crop9(null,3.7,5,PAD))==='0.000,0.000,1.000,1.000','값이 깨지면 전부 그림');}
// 셰이더: 조각에서 버리면(discard) 계산은 그대로 도는 기기가 있어(재 보니 하나도 안 줄었다) 판의 모서리를 당긴다. 화면이 같은지는 same.mjs
const m=src.indexOf('const CVS='),vs=m>0?src.slice(m,src.indexOf('const CFS=',m)):'';T(/mix\(uBx\.xy,uBx\.zw,uv\)/.test(vs)&&/vU=u;gl_Position=M\*vec4\(u-\.5,0\.,1\.\)/.test(vs),'판의 모서리를 그릴 자리로 당김');
T(/#ifndef DEEP9\s*if\(uOv\.z>=0\.\)\{[^}]*clamp\([^}]*uHb\.xy,uHb\.zw\)[^}]*\}\s*#endif/.test(vs),'덧그리는 판은 영웅 상자로 더 당김(제 깊이를 쓰는 보스는 그대로)');
// 덧그리는 세기는 uOv.x(허리나 가슴) 아래에서 0 이다. 그 아래는 그릴 것이 없으니 아래 모서리를 거기까지 올린다(빠지는 점은 모두 세기 0 인 점이라 화면은 같다)
T(/smoothstep\(uOv\.x,uOv\.y,vN\.y\)/.test(src)&&/if\(D\.y>1e-6\)u\.y=max\(u\.y,min\(1\.,\(uOv\.x-A\.y\)\/D\.y\)\);/.test(vs),'덧그리는 판은 세기가 0 인 아래쪽을 그리지 않음');
console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);
