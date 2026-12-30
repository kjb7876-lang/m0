// R3714 각성을 켜는 순간의 멈칫: ① 적 몸을 구울 때 원본 시트는 한 번만 그린다(흑백 필터를 걸 때 큰 시트를 다시 풀던 것) ② 각성·쓰러짐에서 처음 쓰는 그림의 테두리는 그 전에, 풀린 뒤에, 한 번에 한 장씩 잰다
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'../..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
let bad=0,n=0;const ok=(m,c,d='')=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c?'':' '+JSON.stringify(d)));};
// ① 굽기 함수들만 떼어 낸다
const S=rd('client-source/combat-read-r409.js'),i=S.indexOf('const INF=1e20'),j=S.indexOf('function bake0(',i);
function bakeWorld(solid=true){const log=[];const makeCanvas=(w,h)=>{const c={width:w,height:h,id:log.length};const g={canvas:c,filter:'none',drawImage(im,...a){log.push({to:c,im,a,filter:this.filter,live:im.width>0});},getImageData(x,y,w,h){const d=new Uint8ClampedArray(w*h*4);if(solid)for(let y=4;y<h-4;y++)for(let x=6;x<w-6;x++)d[(y*w+x)*4+3]=255;return{data:d};},createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}};c.getContext=()=>g;return c;};
 const w={makeCanvas,readTo:null,clamp:(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),stats:{bakeSkipped:0,baked:0},cache:new Map(),lookOf:()=>({outer:'rgba(200,30,30,.9)',inner:'rgba(0,0,0,.8)'}),bladeCut:()=>false,fail:e=>{throw e;},CACHE_MAX:99,CACHE_PX:1e9,capScale:()=>1,capPx:()=>1e9,bury(){},log,console};vm.createContext(w);
 vm.runInContext('let cachePx=0,bakeGray="";function morph(){}\n'+S.slice(i,j)+'\nthis.run=(gray,...a)=>{bakeGray=gray;try{return bakeFast(...a);}finally{bakeGray="";}};',w);return w;}
const src={src:'x.webp',width:2048,height:512},G='grayscale(1) contrast(1.08)';
for(const [name,gray,sw] of [['흑백 절반 칸',G,256],['흑백 제 크기',G,512],['색 있는 칸','',256]]){const w=bakeWorld();const pad=5,row=w.run(gray,src,512,0,512,512,4,'enemy','k',pad,sw+10,sw+10,sw,sw);
 const big=w.log.filter(q=>q.im===src);ok(name+': 원본 시트는 한 번만 그린다',big.length===1,big.length);ok(name+': 그 한 번은 필터 없이 칸 그대로',big[0].filter==='none'&&big[0].a.join()===[512,0,512,512,0,0,sw,sw].join(),big[0]&&big[0].a);
 const on=w.log.filter(q=>q.to===row.canvas);ok(name+': 몸은 여백만큼 안쪽에 한 번, 필터는 그대로',on.length===1&&on[0].filter===(gray||'none')&&on[0].live&&(on[0].a.length===8?on[0].a.slice(4,6):on[0].a).join()===pad+','+pad,on.map(q=>[q.filter,q.a]));
 ok(name+': 다 쓴 중간 판은 비운다',w.log.every(q=>q.to===row.canvas||q.to.width===0));ok(name+': 결과 값 그대로',row.pad===pad&&row.sw===sw&&row.sh===sw&&w.cache.get('k')===row);}
{const w=bakeWorld(false),row=w.run(G,src,0,0,512,512,4,'enemy','e',5,522,522,512,512);ok('빈 칸은 굽지 않고 중간 판을 비운다',row===null&&w.log.every(q=>q.to.width===0));}
// ② 미리 재기
const C=rd('client-source/crop-lazy-r1533.js');
function cropWorld(o={}){let step=null;const measured=[],asked=[],imgs={};const g={console,document:{readyState:'complete'},localStorage:{getItem:k=>o.off&&k==='storyworld.r1533.cropLazy'?'off':null},setInterval:f=>{step=f;return 1;},
  imageCrop:im=>{measured.push(im.src);if(im.bad)throw Error('x');return{x:1,y:2,w:3,h:4};},__STORYWORLD_PERF_R154__:{},__STORYWORLD_DECODE_AHEAD_R1714__:{ready:im=>{asked.push(im.src);return im.dec!==false;}},room:{enemies:[]},started:true,loading:false};
 g.window=g;g.readyImage=p=>imgs[p]||null;vm.createContext(g);vm.runInContext(C,g);const add=(p,x={})=>{const im={src:p,naturalWidth:512,naturalHeight:512,...x};imgs[p]={image:im,crop:g.imageCrop(im)};return imgs[p];};return{g,add,measured,asked,tick:(k=1)=>{for(let q=0;q<k;q++)step?.();},has:()=>!!step,imgs};}
const FIX=['generated/v300/barrier-sigil.webp','generated/v300/cross-seal.webp','generated/v300/burst-impact.webp','assets/vfx/ultimate-crown.webp'],H=rd('runtime-text/index.html');
const full=FIX.map(p=>{const m=new RegExp('["\'`]([^"\'`\\s]*'+p.replace(/[.\/]/g,'\\$&')+')["\'`]').exec(H);return m?m[1].replace(/^\.\//,''):p;});
{const w=cropWorld();for(const p of full)w.add(p);w.add('other.webp');ok('불러오기만 하면 재지 않음(R1533 그대로)',w.measured.length===0);w.tick();ok('한 번에 한 장만 잰다',w.measured.length===1,w.measured);w.tick(20);ok('각성 그림 넷을 모두 미리 잰다',full.every(p=>w.measured.includes(p)),w.measured);ok('쓰지 않는 그림은 재지 않음',!w.measured.includes('other.webp'));ok('같은 그림은 다시 재지 않음',w.measured.length===4,w.measured.length);
 const k=w.measured.length;ok('쓸 때 값은 전과 같고 더 재지 않음',w.imgs[full[0]].crop.w===3&&w.measured.length===k);}
{const w=cropWorld();const e=w.add('mob.png',{dec:false});w.g.room.enemies=[{hp:5,path:'mob.png'}];w.tick(5);ok('아직 안 풀린 그림은 물어만 보고 기다린다',w.measured.length===0&&w.asked.includes('mob.png'));e.image.dec=true;w.tick(3);ok('풀리면 적 몸 그림도 미리 잰다(쓰러질 때 쓴다)',w.measured.join()==='mob.png');}
{const w=cropWorld();w.add('a.png');w.add('b.png');w.g.room.enemies=[{hp:0,path:'z.png'},{hp:3,path:'a.png',rc146BodySprite:'b.png'}];w.add('z.png');w.tick(9);ok('그려지던 몸 그림과 제 그림을 차례로 재고, 죽은 적은 건너뛴다',w.measured.join()==='b.png,a.png',w.measured);}
{const w=cropWorld();w.add('bad.png',{bad:true});w.add('c.png');w.g.room.enemies=[{hp:1,path:'bad.png'},{hp:1,path:'none.png'},{hp:1,path:'c.png'},null];let e=null;try{w.tick(9);}catch(x){e=x;}ok('못 재는 그림·없는 그림이 있어도 멈추지 않는다',w.has()&&!e&&w.measured.includes('c.png')&&w.measured.filter(p=>p==='bad.png').length===1,[String(e),w.measured]);}
{const w=cropWorld();w.add('d.png');w.g.room.enemies=[{hp:1,path:'d.png'}];w.g.loading=true;w.tick(5);ok('지역을 불러오는 동안에는 재지 않는다',w.has()&&w.measured.length===0);w.g.loading=false;w.tick(2);ok('끝나면 잰다',w.measured.length===1);w.g.room=null;let e=null;try{w.tick(3);}catch(x){e=x;}ok('방이 없어도 오류 없음',w.has()&&!e,String(e));}
{const w=cropWorld({off:true});ok('끄면(cropLazy=off) 미리 재지 않음',!w.has()||(w.tick(5),w.measured.length===0));}
ok('각성 그림 넷은 게임이 실제로 쓰는 그림',FIX.every(p=>H.includes(p.split('/').pop())));
console.log(bad?`FAILED ${bad}/${n}`:`ALL PASS ${n}`);process.exit(bad?1:0);
