// R1474 화면 크기에 맞춘 작은 텍스처 사본(사용자 2026-12-11 "둘다개선" — 렉 원인 재고 그림 최적화) CPU 검사.
//  vm 에서 texture-density-r1474.js 를 돌려: 비율 2 이상 → 1/2, 4 이상 → 1/4, 그 아래는 원본, 밉맵 안 쓰는 텍스처는 그대로,
//  이미 GPU 에 올라간 텍스처·바뀌는 캔버스·작은 그림은 그대로, 바뀌지 않는 캔버스는 사본(나중에 바뀌는 명령이 오면 원본으로),
//  나눠떨어지지 않는 크기는 밉맵처럼 내림, 아주 가는 띠는 덜 줄임,
//  나중에 더 크게 그려지면 원본으로 되돌림(올라간 텍스처는 놓고 새 Source), 화면 배율(DPR) 반영, 끄기 스위치,
//  그리고 빌드 연결(runtime-text 사본·스크립트 태그·공개 확인 목록·pages.yml 줄)을 본다.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',RT=ROOT+'/r96/runtime-text/';
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
const F='texture-density-r1474.js',src=fs.readFileSync(CS+F,'utf8');
ok(fs.readFileSync(RT+F,'utf8')===src,'runtime-text 사본 같음');
class Img{constructor(w,h,src='assets/x.webp'){this.naturalWidth=this.width=w;this.naturalHeight=this.height=h;this.src=src;}}
class Canvas{constructor(){this.width=0;this.height=0;this.drawn=null;}getContext(){const c=this;return {set imageSmoothingEnabled(v){},set imageSmoothingQuality(v){c.q=v;},drawImage(im,x,y,w,h){c.drawn=[im,w,h];}};}}
class Source{constructor(d){this.data=d;}}
function load({ls={},scale=1}={}){
 const store=Object.assign({},ls);const uploadedSet=new WeakSet();
 class Tex{constructor(im){this.isTexture=true;this.minFilter=1008;this.generateMipmaps=true;this.source=new Source(im);this.needsUpdate=false;this.disposed=0;}get image(){return this.source.data;}set image(v){this.source.data=v;}dispose(){this.disposed++;uploadedSet.delete(this);}}
 const proto={applySpatialPolicy(){return 'base';}};
 const renderer={domElement:{width:1280*scale,clientWidth:1280},getPixelRatio:()=>scale,properties:{get:t=>uploadedSet.has(t)?{__webglTexture:{}}:{}}};
 const win={localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},
  StoryPhase1:{CommandScene:{prototype:proto}},__STORYWORLD_PHASE1__:{controller:{state:{three:{renderer}}}},performance:{now:()=>Date.now()}};
 const ctx={window:win,document:{createElement:()=>new Canvas()},HTMLImageElement:Img,HTMLCanvasElement:Canvas,ImageBitmap:undefined,performance:win.performance,localStorage:win.localStorage,setInterval,clearInterval,Date,Math,String,Number,WeakMap,Map,Object,console};
 vm.createContext(ctx);vm.runInContext(src,ctx);
 const api=win.__STORYWORLD_TEXTURE_DENSITY_R1474__;
 const scene={T:{Source}};
 const draw=(tex,im,w,h,{rect=[0,0,512,512],mutable=false}={})=>proto.applySpatialPolicy.call(scene,{mesh:{material:{map:tex}}},{kind:'image',image:im,mutable,sourceRect:rect,points:[[0,0],[w,0],[w,h],[0,h]]});
 return {api,Tex,draw,store,upload:t=>uploadedSet.add(t),proto};
}
// ① 비율 3(512 칸을 170 으로) → 1/2 사본
{const L=load();const im=new Img(3072,512,'assets/r1395/a/walk_side6.webp'),t=new L.Tex(im);ok(L.draw(t,im,512/3,512/3)==='base','원래 applySpatialPolicy 값 그대로 돌려줌');
 ok(t.image!==im&&t.image.width===1536&&t.image.height===256,'비율 3 → 가로·세로 1/2 사본');ok(t.needsUpdate===true,'사본으로 바꾸면 needsUpdate');
 ok(t.image.drawn[0]===im&&t.image.q==='high','원본을 고품질로 줄여 그림');
 const s=L.api.inspect().stats;ok(s.copies===1&&s.savedMpx>1,'사본 1장, 아낀 화소 기록');}
// ② 비율 7 → 1/4, 비율 2 → 1/2, 1.8 → 원본, 밉맵 없는 텍스처는 그대로
{const L=load();const im=new Img(2048,2048,'assets/atlas.png'),t=new L.Tex(im);L.draw(t,im,512/7,512/7);ok(t.image.width===512,'비율 7 → 1/4 사본');
 const im2=new Img(1024,1024,'assets/b.webp'),t2=new L.Tex(im2);L.draw(t2,im2,256,256);ok(t2.image.width===512,'비율 2 → 1/2');
 const im3=new Img(1024,1024,'assets/c.webp'),t3=new L.Tex(im3);L.draw(t3,im3,512/1.8,512/1.8);ok(t3.image===im3&&!t3.needsUpdate,'비율 1.8 → 원본 그대로');
 const im4=new Img(1024,1024,'assets/nm.webp'),t4=new L.Tex(im4);t4.minFilter=1006;L.draw(t4,im4,32,32);ok(t4.image===im4,'밉맵 안 쓰는 텍스처는 그대로');
 const im5=new Img(1024,1024,'assets/nm2.webp'),t5=new L.Tex(im5);t5.generateMipmaps=false;L.draw(t5,im5,32,32);ok(t5.image===im5,'밉맵 생성 꺼진 텍스처도 그대로');}
// ③ 이미 GPU 에 올라간 텍스처·바뀌는 캔버스·캔버스 그림·작은 그림·나눠떨어지지 않는 크기
{const L=load();const im=new Img(2048,2048),t=new L.Tex(im);L.upload(t);L.draw(t,im,32,32);ok(t.image===im,'이미 올라간 텍스처는 다시 줄이지 않음');
 const im2=new Img(2048,2048),t2=new L.Tex(im2);L.draw(t2,im2,32,32,{mutable:true});ok(t2.image===im2,'바뀌는 캔버스는 그대로');
 const cv=new Canvas();cv.width=cv.height=2048;const t3=new L.Tex(cv);L.draw(t3,cv,32,32);ok(t3.image!==cv&&t3.image.width===512,'바뀌지 않는 캔버스도 1/4 사본');
 L.draw(t3,cv,32,32,{mutable:true});ok(t3.image===cv&&t3.needsUpdate,'같은 캔버스가 바뀌는 명령으로 오면 원본으로');
 L.draw(t3,cv,32,32);ok(t3.image===cv,'그 뒤엔 원본 고정');
 const cv2=new Canvas();cv2.width=cv2.height=2048;const t7=new L.Tex(cv2);L.draw(t7,cv2,32,32,{mutable:true});L.draw(t7,cv2,32,32);ok(t7.image===cv2,'처음부터 바뀌는 캔버스는 이후 고정');
 const im4=new Img(400,400),t4=new L.Tex(im4);L.draw(t4,im4,10,10,{rect:[0,0,400,400]});ok(t4.image===im4,'25만 화소 미만은 그대로');
 const im5=new Img(1001,887),t5=new L.Tex(im5);L.draw(t5,im5,30,30,{rect:[0,0,1001,887]});ok(t5.image.width===250&&t5.image.height===221,'나눠떨어지지 않으면 밉맵처럼 내림');
 const im6=new Img(8192,32),t6=new L.Tex(im6);L.draw(t6,im6,512,2,{rect:[0,0,8192,32]});ok(t6.image.width===4096&&t6.image.height===16,'아주 가는 띠는 1/4 대신 1/2');
 const s=L.api.inspect().stats;ok(s.keptUploaded===1&&s.keptSmall===1,'건너뛴 이유 기록');}
// ④ 나중에 더 크게 그려지면 원본으로(올라간 텍스처는 놓고 새 Source), 그 뒤 고정
{const L=load();const im=new Img(2048,2048,'assets/up.webp'),t=new L.Tex(im);L.draw(t,im,64,64);ok(t.image.width===512,'처음엔 1/4');L.upload(t);
 L.draw(t,im,512/3.7,512/3.7);ok(t.image.width===512,'비율 3.7(1/4 배율의 0.9배 위)는 그대로');
 L.draw(t,im,256,256);ok(t.image===im&&t.disposed===1&&t.needsUpdate,'비율 2 로 커지면 원본으로, 올라간 것은 놓음');
 L.draw(t,im,16,16);ok(t.image===im,'한 번 되돌린 텍스처는 원본 고정');ok(L.api.inspect().stats.upgrades===1,'되돌림 1번 기록');
 const t2=new L.Tex(im);L.draw(t2,im,64,64);ok(t2.image.width===1024,'같은 그림이 다시 만들어지면 이번 실행에서 본 가장 큰 크기(비율 2)를 따라 1/2');
 const im3=new Img(2048,2048,'assets/up3.webp'),t3=new L.Tex(im3);L.draw(t3,im3,64,64);L.draw(t3,im3,90,90);ok(t3.image.width===512,'사본 배율 안쪽 변화는 그대로(깜빡임 없음)');}
// ⑤ 화면 배율 2(DPR) → 비율 절반
{const L=load({scale:2});const im=new Img(2048,2048,'assets/d1.webp'),t=new L.Tex(im);L.draw(t,im,160,160);ok(t.image===im,'DPR2 에서 512→160 css 는 비율 1.6 → 원본');
 const im2=new Img(2048,2048,'assets/d2.webp'),t2=new L.Tex(im2);L.draw(t2,im2,128,128);ok(t2.image.width===1024,'DPR2 에서 512→128 css 는 비율 2 → 1/2');}
// ⑥ 끄기
{const L=load({ls:{'storyworld.r1474.tex':'0'}});const im=new Img(2048,2048),t=new L.Tex(im);L.draw(t,im,32,32);ok(t.image===im,'끄기 스위치면 그대로');ok(L.api.inspect().on===false,'inspect 에 꺼짐');}
// ⑦ 빌드 연결
const html=fs.readFileSync(RT+'index.html','utf8');
ok(/<script src="\.\/tower-3d-r1431\.js"><\/script>\s*<script src="\.\/texture-density-r1474\.js"><\/script>/.test(html),'스크립트 태그(tower-3d-r1431 다음 — R1431 의 "R1397 바로 뒤" 단언을 깨지 않음)');
ok(/texture-density-r1474\.js/.test(fs.readFileSync(ROOT+'/scripts/verify-r96-public.py','utf8')),'공개 확인 목록');
ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('node r96/qa/r1474/r1474-cpu-check.cjs'),'pages.yml CPU 검사 줄');
const inputs=JSON.parse(fs.readFileSync(ROOT+'/r96/runtime-inputs.json','utf8'));ok(inputs.textPaths.includes(F),'sync-r99 목록');
console.log('R1474 texture density CPU check ok',n);
