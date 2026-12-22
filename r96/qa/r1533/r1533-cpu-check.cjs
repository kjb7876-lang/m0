'use strict';
// R1533 CPU 검사: 그림 테두리(imageCrop)는 '쓸 때' 한 번만 잰다. 재는 식과 결과는 전과 같다.
//  실측(2026-12-22, RTX 4060 Ti PC): 지역 하나에 들어갈 때 139~213장을 재며 1.2~2.6초를 썼는데 실제로 쓴 상자는 약 2%였다. 실제 화면 검증 아님.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,c||x===undefined?'':JSON.stringify(x).slice(0,300));};
const HTML=fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8'),SRC=fs.readFileSync(path.join(R,'client-source','perf-r154.js'),'utf8'),LAZY=path.join(R,'client-source','crop-lazy-r1533.js'),NEW=fs.existsSync(LAZY)?fs.readFileSync(LAZY,'utf8'):'';
const a=HTML.indexOf('function imageCrop(im)'),b=HTML.indexOf('\nfunction ',a+10);let base=HTML.slice(a,b<0?a+1200:b);
function world(off){let reads=0;
 // 그림: 불투명 사각형 box 하나. 캔버스는 384 이하로 줄여 그린 알파를 흉내 낸다.
 const mk=()=>{const c={width:1,height:1};let im=null;c.getContext=()=>({drawImage(i){if(i.broken)throw Error('decode');im=i;},getImageData(x,y,w,h){reads++;const d=new Uint8ClampedArray(w*h*4),k=w/im.naturalWidth,q=im.box;if(q)for(let yy=Math.floor(q[1]*k);yy<Math.ceil(q[3]*k)&&yy<h;yy++)for(let xx=Math.floor(q[0]*k);xx<Math.ceil(q[2]*k)&&xx<w;xx++)d[(yy*w+xx)*4+3]=255;return {data:d};}});return c;};
 const g={console,document:{createElement:mk},localStorage:{getItem:k=>off&&k==='storyworld.r1533.cropLazy'?'off':null}};g.window=g;vm.createContext(g);vm.runInContext(base,g);const eager=g.imageCrop;vm.runInContext(SRC,g);vm.runInContext(NEW,g);return {g,eager,reads:()=>reads,api:g.__STORYWORLD_PERF_R154__};}
let id=0;const img=(w,h,box,o={})=>({naturalWidth:w,naturalHeight:h,box,currentSrc:'i'+(++id)+'.webp',...o});
{const w=world();const L=[];for(let i=0;i<200;i++)L.push(w.g.imageCrop(img(1024,1024,[100,120,800,900])));ok(w.reads()===0,'그림 200장을 불러오기만 하면 하나도 재지 않음',w.reads());
 const r=w.reads();L[5].w;ok(w.reads()>r,'한 장을 쓰면 그때 잼');const r2=w.reads();L[5].x;L[5].y;L[5].h;L[5].w;ok(w.reads()===r2,'같은 상자는 다시 재지 않음',w.reads()-r2);}
{const w=world();for(const [W,H,B] of [[1024,1024,[100,120,800,900]],[200,300,[0,0,200,300]],[1536,300,[5,5,9,9]],[384,384,[383,383,384,384]],[1,1,[0,0,1,1]],[2048,700,[1000,3,2048,690]]]){const im=img(W,H,B),e=w.eager(im),l=w.g.imageCrop(im);ok(JSON.stringify({x:l.x,y:l.y,w:l.w,h:l.h})===JSON.stringify(e),`값이 바로 잰 것과 같음 ${W}x${H}`,{e,l:{...l}});}}
{const w=world(),im=img(500,400,[10,10,60,90]),c=w.g.imageCrop(im);ok(JSON.stringify({...c})===JSON.stringify(w.eager(im)),'펼치기({...crop})도 같은 값');ok(JSON.stringify(c)===JSON.stringify(w.eager(im)),'JSON 도 같은 값');c.w=7;ok(c.w===7&&w.g.imageCrop(im).w===w.eager(im).w,'쓰는 쪽이 고쳐도 기억은 그대로',c.w);}
{const w=world(),im=img(500,400,null),c=w.g.imageCrop(im);const use=c||{x:0,y:0,w:500,h:400};ok(use.x===0&&use.y===0&&use.w===500&&use.h===400,'다 투명한 그림: 쓰는 쪽이 전처럼 그림 전체를 씀',{...use});}
{const w=world(),im=img(500,400,[1,1,2,2],{broken:true}),c=w.g.imageCrop(im);const use=c||{x:0,y:0,w:500,h:400};ok(use.w===500&&use.h===400,'재지 못하는 그림도 멈추지 않고 전체를 씀',{...use});}
{const w=world(),im=img(500,400,[10,10,60,90]),c=w.g.imageCrop(im);im.naturalWidth=0;im.naturalHeight=0;ok(c.w===500&&c.h===400,'재기 전에 그림을 놓아도(메모리 정리) NaN 이 안 나옴',{...c});im.naturalWidth=500;im.naturalHeight=400;const c2=w.g.imageCrop(im);ok(c2.w===w.eager(im).w,'그 값을 기억하지 않아 다시 받으면 제대로 잼',{...c2});}
{const w=world(),im=img(900,900,[90,90,300,300]);w.g.imageCrop(im).w;const r=w.reads();const again=w.g.imageCrop({...im});again.w;ok(w.reads()===r,'같은 주소를 다시 받으면 재지 않음(R154 그대로)');ok(w.api.inspect().stats.hit>=1,'기억 적중 셈');}
{const w=world(true);w.g.imageCrop(img(300,300,[1,1,50,50]));ok(w.reads()>0,'끄면(cropLazy=off) 옛 방식');}
ok(world().g.imageCrop.length>=1,'함수 꼴 유지');
ok(HTML.split('<script src="./crop-lazy-r1533.js"></script>').length===2&&HTML.indexOf('./crop-lazy-r1533.js')>HTML.indexOf('function imageCrop(im)'),'index.html 태그 1개, 본편 imageCrop 뒤');
// 실제 페이지 순서: 이 파일이 R154 보다 먼저 읽힌다 → 모두 읽은 뒤 R154 바깥에 걸려야 한다.
{let reads=0,dcl=null;const mk=()=>({width:1,height:1,getContext:()=>({drawImage(){},getImageData(x,y,w,h){reads++;const d=new Uint8ClampedArray(w*h*4);d.fill(255);return{data:d};}})});
 const g={console,document:{createElement:mk,readyState:'loading',addEventListener:(t,f)=>{if(t==='DOMContentLoaded')dcl=f;}},localStorage:{getItem:()=>null}};g.window=g;vm.createContext(g);vm.runInContext(base,g);vm.runInContext(NEW,g);vm.runInContext(SRC,g);
 const early=g.imageCrop(img(64,64,null));ok(reads>0&&early.w>0,'다 읽기 전에 온 그림은 전처럼 바로 잼',reads);dcl?.();const r=reads,c=g.imageCrop(img(64,64,null));ok(reads===r,'다 읽은 뒤에는 쓸 때만 잼',reads-r);c.w;ok(reads===r+1||reads===r+2,'쓰면 R154 를 거쳐 잼',reads-r);
 const m=g.__STORYWORLD_PERF_R154__.inspect().stats.miss;ok(m===2,'R154 기억을 거침',m);}
ok(fs.existsSync(path.join(R,'runtime-text','crop-lazy-r1533.js'))&&fs.readFileSync(path.join(R,'runtime-text','crop-lazy-r1533.js'),'utf8')===NEW,'실행본이 원본과 같음');
ok(fs.readFileSync(path.join(R,'..','scripts','verify-r96-public.py'),'utf8').includes("'crop-lazy-r1533.js'"),'공개 확인 목록에 있음');
console.log(`r1533: ${n-bad}/${n}`);process.exit(bad?1:0);
