// R2179 렉: 사몽 P-2 에서 장면마다 그림을 새로 만들던 두 곳.
//  ① 큰 적 칸(512×512)의 테두리는 화면에 작게 그릴 때 절반 크기로 굽는다 → 칸 80장이 상한 안에 다 들어가 한 번씩만 굽는다
//  ② 미리 굽기가 쓰던 테를 밀어내지 않는다 ③ 색을 입힌 몹 시트(R2291)는 '바뀌지 않는 그림' 표식을 단다. 캔버스는 흉내라 실제 그림은 화면에서 따로 봤다.
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..','..'),read=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
let bad=0;const ok=(v,m,d)=>{console.log((v?'PASS ':'FAIL ')+m+(v?'':'  '+JSON.stringify(d)));if(!v)bad++;};
const draws=[];
class Pen{constructor(c){this.c=c;}getImageData(x,y,w,h){const d=new Uint8ClampedArray(w*h*4);for(let j=h>>2;j<h*3>>2;j++)for(let i=w>>2;i<w*3>>2;i++)d[(j*w+i)*4+3]=255;return{data:d};}createImageData(w,h){return{data:new Uint8ClampedArray(w*h*4),width:w,height:h};}putImageData(){}fillRect(){}drawImage(...a){draws.push([this.c.width,...a.slice(1)]);}}
const canvas=()=>({width:0,height:0,getContext(){return this.pen||(this.pen=new Pen(this));}});
function world(o={}){const w={console,Math,performance:{now:()=>0},setInterval:()=>0,document:{createElement:canvas},player:{hero:'slayer'},room:{enemies:[]},localStorage:{getItem:()=>null,setItem(){}},...o};w.window=w;vm.createContext(w);vm.runInContext(read('combat-read-r409.js'),w);return w.__STORYWORLD_COMBAT_READ_R409__;}
const sheet=i=>({src:'http://x/assets/m/'+i+'.webp',width:3072,height:512});
const cmd=(im,k,px,o={})=>({kind:'image',image:im,mutable:false,sourcePath:im.src,owner:{kind:o.side||'enemy',id:'e'},sourceRect:[k*(o.w||512),0,o.w||512,o.h||512],points:[[100,50],[100+px,50],[100+px,50+px],[100,50+px]],order:1,style:{filter:'none',globalAlpha:1}});
const near=(a,b,t)=>Math.abs(a-b)<=t;
{const A=world(),S=Array.from({length:14},(_,i)=>sheet(i)),cells=[];for(const s of S)for(let k=0;k<6;k++)cells.push([s,k]);cells.length=80;
 for(let turn=0;turn<4;turn++)for(const [s,k] of cells)A.process([cmd(s,k,110)]);const st=A.inspect().stats;
 ok(st.baked===80&&st.cacheEvicted===0,'칸 80장을 네 바퀴 그려도 한 번씩만 굽고 버리지 않음',{baked:st.baked,evicted:st.cacheEvicted});ok(st.outlined===320&&st.errors===0,'테두리는 매번 붙음',st);}
{const A=world(),c=cmd(sheet(1),2,110);draws.length=0;A.process([c]);const W=c.image.width;ok(W<300&&W>=256,'512 칸을 110px 로 그리면 절반 크기로 구움',W);
 ok(draws.some(d=>d[1]===1024&&d[3]===512&&d[7]===256),'원본에서는 512 칸 전체를 읽음',draws);ok(/:1024,0,512,512:\d+:enemy/.test(c.sourcePath),'열쇠에는 원래 칸 자리가 남음(다른 덧씌우기가 읽음)',c.sourcePath);
 const p=c.points,pad=(W-256)/2/256*110;ok(near(p[0][0],100-pad,.01)&&near(p[2][0],210+pad,.01)&&near(p[2][1],160+pad,.01),'몸은 화면의 같은 자리, 같은 크기',p);ok(c.sourceRect[2]===W&&c.imageSize[0]===W,'그림 칸 = 구운 그림 전체');}
{const A=world(),full=(c)=>{A.process([c]);return c.image.width;};
 ok(full(cmd(sheet(2),0,300))>=512,'크게(300px) 그리는 몹은 원래 크기 그대로');ok(full(cmd(sheet(3),0,110,{side:'hero'}))>=512,'영웅은 원래 크기 그대로');ok(full(cmd(sheet(4),0,60,{w:256,h:256}))>=256,'작은 칸은 원래 크기 그대로');
 const B=world({dpr:2}),d=cmd(sheet(5),0,160);B.process([d]);ok(d.image.width>=512,'화면 점이 촘촘하면(2배) 같은 크기라도 원래 크기로',d.image.width);const e=cmd(sheet(6),0,110);B.process([e]);ok(e.image.width<300,'2배 화면에서도 충분히 줄여 그리면 절반',e.image.width);
 const s=sheet(7),a=cmd(s,0,110),b=cmd(s,0,300);A.process([a]);A.process([b]);ok(a.image!==b.image&&b.image.width>=512,'같은 칸이라도 크기가 다르면 따로');}
{const A=world({__STORYWORLD_PLAY_R111__:{grayFilter:'grayscale(1)',samongSoon:()=>true}}),n=80;for(let t=0;t<3;t++)for(let i=0;i<n;i++)A.process([cmd(sheet(i>>2),i%4,110)]);const st=A.inspect().stats;
 ok(st.grayPrebaked>0,'자리가 넉넉하면 흑백을 미리 구움',st.grayPrebaked);ok(st.cacheEvicted<n,'미리 굽기가 쓰던 테를 끝없이 밀어내지 않음',{baked:st.baked,evicted:st.cacheEvicted});}
{const w={console,performance:{now:()=>0},setTimeout:()=>0,setInterval:()=>0,localStorage:{getItem:()=>null,setItem(){}},document:{createElement:canvas},room:{id:'dist06',enemies:[]},imageCache:new Map(),addImage(){},ensureImages:()=>Promise.resolve(),fetch:()=>({then(){return this;},catch(){return this;}})};w.window=w;w.readyImage=p=>w.imageCache.get(p)||null;vm.createContext(w);vm.runInContext(read('mob-roster-r2291.js'),w);
 const p='assets/m/walk_side6.webp';w.imageCache.set(p,{ready:true,image:{naturalWidth:3072,naturalHeight:512}});const v=w.__STORYWORLD_MOB_ROSTER_R2291__.tinted(p,'bone'),t=v?.image?.__storyworldStaticSource;
 ok(t&&t.path===v.path&&t.path.startsWith(p),'색을 입힌 시트에 바뀌지 않는 그림 표식(없으면 엔진이 장면마다 시트를 통째로 다시 올림)',t);}
console.log('\nR2179 '+(bad?bad+' FAILED':'ok'));process.exit(bad?1:0);
