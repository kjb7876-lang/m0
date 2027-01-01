// R1706 캐릭터 테두리 굽기(combat-read-r409.js) — CPU 검사(모의 캔버스, GPU·실기기 미검증).
//  새 동작 칸이 나올 때마다 칸 전체에 실수 거리 변환을 돌려 한 장에 6~7ms, 가장 긴 장면 80ms 를 썼다. 테두리에 드는 것은 몸에서 반지름 안의 점뿐이다.
//  ① 구운 그림이 예전 계산(무차별로 찾은 거리 + 예전 색 식)과 한 점도 다르지 않다 ② 거리 변환 한 번보다 훨씬 빨리 끝난다 ③ 새로 쓰는 메모리가 그림 두 장 안이다
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),SRC=fs.readFileSync(process.env.R409||path.join(R,'client-source','combat-read-r409.js'),'utf8');
const checks=[],ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});
let seed=1706;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
// ── 모의 캔버스: 정수 자리 복사와 겹치기만
class Pen{constructor(c){this.c=c;}
  getImageData(x,y,w,h){const d=new Uint8ClampedArray(w*h*4),P=this.c.px,W=this.c.width;for(let j=0;j<h;j++)d.set(P.subarray(((y+j)*W+x)*4,((y+j)*W+x+w)*4),j*w*4);return{data:d,width:w,height:h};}
  createImageData(w,h){return{data:new Uint8ClampedArray(w*h*4),width:w,height:h};}
  putImageData(img,x,y){const {width:W,height:H,px:P}=this.c;for(let j=0;j<img.height;j++)for(let i=0;i<img.width;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;P.set(img.data.subarray((j*img.width+i)*4,(j*img.width+i)*4+4),(Y*W+X)*4);}}
  drawImage(im,sx,sy,sw,sh,dx,dy){const {width:W,height:H,px:P}=this.c;for(let j=0;j<sh;j++)for(let i=0;i<sw;i++){const X=dx+i,Y=dy+j;if(X<0||Y<0||X>=W||Y>=H)continue;const s=((sy+j)*im.width+sx+i)*4,t=(Y*W+X)*4,a=im.px[s+3]/255;if(!a)continue;const b=P[t+3]/255,A=a+b*(1-a);for(let k=0;k<3;k++)P[t+k]=Math.round((im.px[s+k]*a+P[t+k]*b*(1-a))/A);P[t+3]=Math.round(A*255);}}}
class Canvas{constructor(){this.w=this.h=0;this.px=new Uint8ClampedArray(0);}set width(v){this.w=v;this.px=new Uint8ClampedArray(this.w*this.h*4);}get width(){return this.w;}set height(v){this.h=v;this.px=new Uint8ClampedArray(this.w*this.h*4);}get height(){return this.h;}getContext(){return this.pen??=new Pen(this);}}
const PALETTE={hwando:{main:[200,200,210]},slayer:{main:[190,30,40],sub:[226,232,242]}};
function load(box,hero){Object.assign(box,{console,performance,setInterval:()=>0,document:{createElement:()=>new Canvas()},player:{hero},localStorage:{getItem:k=>k==='storyworld.r4350.outline'?'on':null,setItem(){}}/* R4350 로 둘레선은 기본으로 안 그린다. 여기서는 되돌리기를 켜고 굽는 셈을 지킨다 */});box.window=box;box.__STORYWORLD_HERO_PALETTE_R302__={palette:PALETTE};return box;}
const world=hero=>{const box=vm.createContext(load({},hero));vm.runInContext(SRC,box);return box.__STORYWORLD_COMBAT_READ_R409__;};
// ── 기준: 예전 규칙을 그대로, 거리는 둘레를 무차별로 뒤져서
const clamp=v=>Math.max(0,Math.min(1,v)),LOOKS={enemy:{outer:[170,22,26,.62],inner:[14,4,6,.92]},slayer:{outer:[226,232,242,.72],inner:[6,8,12,.88]},hwando:{outer:[200,200,210,.72],inner:[6,8,12,.88]}};
function square(mask,w,h,r,grow){const out=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=grow?0:1;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=x+i,Y=y+j,s=X>=0&&Y>=0&&X<w&&Y<h?mask[Y*w+X]:0;v=grow?v|s:v&s;}out[y*w+x]=v;}return out;}
function reference(im,r,look,blade){const w=im.width,h=im.height,N=w*h,a=im.px,S=new Uint8Array(N),B=new Uint8Array(N);for(let j=0;j<N;j++)S[j]=a[j*4+3]>115?1:0;
  if(blade){const k=Math.max(2,Math.round(h*.022)),thick=square(square(S,w,h,k,false),w,h,k,true),steel=new Uint8Array(N);for(let j=0;j<N;j++)steel[j]=S[j]&&!thick[j]&&Math.max(a[j*4],a[j*4+1],a[j*4+2])-Math.min(a[j*4],a[j*4+1],a[j*4+2])<26?1:0;
    if(steel.some(v=>v)){const near=square(steel,w,h,1,true);for(let j=0;j<N;j++)if(near[j]&&!thick[j]){S[j]=0;if(a[j*4+3]>40)B[j]=1;}}}
  if(S.reduce((s,v)=>s+v,0)<=12)return null;
  const pad=r+1,W=w+pad*2,H=h+pad*2,out=new Canvas();out.width=W;out.height=H;const {outer:O,inner:I}=look,ri=Math.max(1,Math.round(r*.45)),rb=Math.max(1,Math.round(r*.3)),hasB=B.some(v=>v);
  const nearest=(mask,x,y,reach)=>{let best=Infinity;for(let j=-reach;j<=reach;j++)for(let i=-reach;i<=reach;i++){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<w&&Y<h&&mask[Y*w+X])best=Math.min(best,i*i+j*j);}return Math.fround(Math.sqrt(best));};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=nearest(S,x-pad,y-pad,r+1),e=hasB?nearest(B,x-pad,y-pad,rb+1):Infinity;if(d>r+.5&&!(e<=rb+.5))continue;
    let q=clamp(r+.5-d)*O[3],cr=O[0],cg=O[1],cb=O[2];const ai=clamp(ri+.5-d)*I[3];if(ai>0){const A=ai+q*(1-ai);cr=(I[0]*ai+cr*q*(1-ai))/A;cg=(I[1]*ai+cg*q*(1-ai))/A;cb=(I[2]*ai+cb*q*(1-ai))/A;q=A;}
    if(hasB){const ab=clamp(rb+.5-e)*I[3]*.75;if(ab>0){const A=ab+q*(1-ab);cr=(I[0]*ab+cr*q*(1-ab))/A;cg=(I[1]*ab+cg*q*(1-ab))/A;cb=(I[2]*ab+cb*q*(1-ab))/A;q=A;}}
    if(q>0)out.px.set([cr,cg,cb,Math.round(q*255)],(y*W+x)*4);}
  out.getContext().drawImage(im,0,0,w,h,pad,pad);return out;}
// ── 그림: 몸통 타원 몇 개 + 팔다리 막대 + 구멍 + 흐린 가장자리 + 무채색 칼날
function sprite(w,h,o={}){const c=new Canvas();c.width=w;c.height=h;const blobs=Array.from({length:o.blobs??3},()=>[rnd()*w,rnd()*h,2+rnd()*w*.3,2+rnd()*h*.3]),bars=Array.from({length:o.bars??3},()=>[rnd()*w,rnd()*h,rnd()*w,rnd()*h,.6+rnd()*1.6,rnd()<.6]);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=null;for(const [a,b,p,q] of blobs){const d=Math.hypot((x-a)/p,(y-b)/q);if(d<1)v=[150,110,80,d>.85?90+Math.round(rnd()*60):255];}
    for(const [a,b,p,q,t,steel] of bars){const L=Math.hypot(p-a,q-b)||1,u=Math.max(0,Math.min(1,((x-a)*(p-a)+(y-b)*(q-b))/L/L)),d=Math.hypot(x-a-u*(p-a),y-b-u*(q-b));if(d<t)v=steel?[180,184,188,255]:[170,120,60,255];else if(d<t+.8&&!v)v=[180,184,188,70];}
    if(o.hole&&Math.hypot(x-w/2,y-h/2)<w*.12)v=null;if(o.full)v=[90,90,90,255];if(v)c.px.set(v,(y*w+x)*4);}return c;}
const same=(a,b)=>!!a&&!!b&&a.width===b.width&&a.height===b.height&&Buffer.compare(Buffer.from(a.px.buffer),Buffer.from(b.px.buffer))===0;

{const makers=[['enemy','slayer','enemy',false],['hero','slayer','slayer',false],['hero','hwando','hwando',true]].map(([side,hero,look,blade])=>({side,A:world(hero),look:LOOKS[look],blade}));
 const cells=[[24,30],[46,38],[60,72],[33,90],[80,40]],odd=[{},{hole:true},{blobs:0,bars:4},{full:true},{blobs:1,bars:0},{blobs:6,bars:6,hole:true}];
 for(const m of makers){let n=0,skipped=0;const bad=[];
  for(const r of [1,2,3,4,6,8,11,15,20])for(let k=0;k<6;k++){const [w,h]=cells[(k+r)%cells.length],im=sprite(w,h,odd[k]),want=reference(im,r,m.look,m.blade),row=m.A.bakeRaw(im,0,0,w,h,r,m.side,'fast');n++;
   if(!want||!row){if(want||row)bad.push([r,k,'건너뛰기가 다름']);skipped++;continue;}if(!same(row.canvas,want)||row.pad!==r+1||row.sw!==w||row.sh!==h)bad.push([r,k,w,h]);}
  ok(`구운 그림이 기준과 한 점도 다르지 않다 — ${m.side}${m.blade?'(환도 칼날)':''} ${n}장`,!bad.length&&skipped<n/3,bad.slice(0,6));}
 const A=makers[0].A,im=sprite(40,50);for(const [name,make] of [['빈 칸',()=>{const c=new Canvas();c.width=20;c.height=20;return c;}],['점 열두 개',()=>{const c=new Canvas();c.width=20;c.height=20;for(let i=0;i<12;i++)c.px.set([9,9,9,255],(5*20+i)*4);return c;}]])ok('너무 작은 몸은 예전처럼 건너뛴다: '+name,A.bakeRaw(make(),0,0,20,20,6,'enemy','fast')===null);
 // 시트 한 칸만 잘라 굽기
 const sheet=new Canvas();sheet.width=120;sheet.height=100;sheet.getContext().putImageData(im.getContext().getImageData(0,0,40,50),55,31);const row=A.bakeRaw(sheet,55,31,40,50,6,'enemy','fast');ok('큰 시트의 한 칸만 구워도 같다',same(row.canvas,reference(im,6,LOOKS.enemy,false)));
}
{// 일의 양 — 시간은 기계 사정에 흔들리므로, 점마다 하던 실수 셈(제곱근·최대·최소·반올림)과 새로 쓰는 메모리를 센다
 const box=vm.createContext(load({},'slayer'));let sums=0,bytes=0;const counting=Object.create(null);for(const k of Object.getOwnPropertyNames(Math)){const f=Math[k];counting[k]=typeof f==='function'?(...a)=>{sums++;return f(...a);}:f;}box.Math=counting;
 for(const Base of [Uint8Array,Uint8ClampedArray,Uint16Array,Uint32Array,Int32Array,Float32Array,Float64Array])box[Base.name]=new Proxy(Base,{construct(T,a){const v=Reflect.construct(T,a);if(typeof a[0]==='number')bytes+=v.byteLength;return v;}});
 let read=0;const real=Pen.prototype.getImageData;Pen.prototype.getImageData=function(x,y,w,h){read+=w*h*4;return real.call(this,x,y,w,h);};
 vm.runInContext(SRC,box);const A=box.__STORYWORLD_COMBAT_READ_R409__,w=300,h=340,r=8,full=sprite(w,h,{full:true});A.bakeRaw(full,0,0,w,h,r,'enemy','fast');/* 다시 쓰는 자리가 가장 큰 칸만큼 자란 뒤 */
 const other=sprite(w,h,{blobs:4,bars:3});sums=bytes=read=0;const t=performance.now(),row=A.bakeRaw(other,0,0,w,h,r,'enemy','fast'),ms=performance.now()-t;Pen.prototype.getImageData=real;
 ok('일의 양: 점마다 실수 셈을 하지 않는다(10만 점짜리 한 칸에 2,000번까지)',row&&sums<=2000,sums);
 ok('일의 양: 셈에 새로 쓰는 메모리는 가림판 한 장뿐이다',bytes<=w*h*1.02,bytes);ok('일의 양: 원본은 한 번만 읽는다',read===w*h*4,read);
 console.log('참고: 모의 캔버스까지 합친 시간 '+ms.toFixed(1)+'ms(기계에 따라 다름)');
}
const failed=checks.filter(c=>!c.pass);for(const c of checks)console.log((c.pass?'ok   ':'FAIL ')+c.name+(c.detail===undefined?'':' '+JSON.stringify(c.detail).slice(0,400)));
console.log('R1706 CPU '+(checks.length-failed.length)+'/'+checks.length);process.exitCode=failed.length?1:0;
