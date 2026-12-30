// R3713 불타 쓰러지는 몸: 불티를 몸 그림판에 함께 그려 한 장으로, 가림막 늘리기는 단계마다 한 번. 옛 식과 같은 불티(자리·크기·색·투명도)인지 견준다.
const fs=require('fs'),path=require('path'),vm=require('vm');const H=fs.readFileSync(process.env.HTML||path.join(__dirname,'../../runtime-text/index.html'),'utf8');
const i=H.indexOf('/* RC146: body-bound wounds'),a=H.indexOf('(function(root){',i),b=H.indexOf("})(typeof window!=='undefined'?window:globalThis);",a);
let bad=0,n=0;const ok=(m,c,d='')=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c?'':' '+JSON.stringify(d)));};
let made=0;function cv(w=0,h=0){const c={width:w,height:h,log:[]};made++;const g={canvas:c,globalAlpha:1,globalCompositeOperation:'source-over',fillStyle:'',filter:'none',m:[0,0],st:[],
 save(){this.st.push([this.globalAlpha,this.globalCompositeOperation,this.fillStyle,[...this.m]]);},restore(){[this.globalAlpha,this.globalCompositeOperation,this.fillStyle,this.m]=this.st.pop();},
 setTransform(){this.m=[0,0];},translate(x,y){this.m=[this.m[0]+x,this.m[1]+y];},getTransform(){return{a:1,b:0,c:0,d:1,e:this.m[0],f:this.m[1]};},
 clearRect(){c.log=[];},fillRect(x,y,w,h){c.log.push({k:'rect',x,y,w,h,a:this.globalAlpha,f:this.fillStyle,o:this.globalCompositeOperation});},
 drawImage(im,...r){c.log.push({k:'img',im,r,a:this.globalAlpha,o:this.globalCompositeOperation});},
 getImageData(x,y,w,h){const d=new Uint8ClampedArray(w*h*4);for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++)if(Math.hypot(xx-w/2,yy-h/2)<w*RAD)d[(yy*w+xx)*4+3]=255;return{data:d};},
 createImageData(w,h){return{data:new Uint8ClampedArray(w*h*4)};},putImageData(){},beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},stroke(){},fill(){}};c.getContext=()=>g;c.g=g;return c;}
let RAD=.3;const load=()=>{const w={document:{createElement:()=>cv()}};w.window=w;vm.createContext(w);vm.runInContext(H.slice(a,b)+'})(window);',w);return w.__HAPIL_BODY_ASH_RC145__;};
const hash=(x,y,seed)=>{let h=Math.imul(x+17,374761393)^Math.imul(y+29,668265263)^Math.imul(seed+11,2246822519);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295;};
const actor={id:'e1',maxHp:10,hp:0,facing:'l'},src={width:400,height:400};
function run(R,o){const main=cv(1280,720);const c={x:o.x??600.3,y:o.y??400.7},s=o.size??110;main.g.globalAlpha=o.ga??1;let inner=null;
 const r=R.death({ctx:main.g,actor:o.actor||actor,sprite:o.sprite||'s',size:s,center:c,progress:o.p,time:3,lowFx:!!o.low,ready:o.ready??true,drawBody:g=>{g.drawImage(src,c.x-s/2,c.y-s,s,s);}});
 const img=main.log.find(q=>q.k==='img');inner=img?img.im.log.slice():[];return{r,main:main.log,inner,img,left:img&&img.r[0],top:img&&img.r[1],after:main.g.globalAlpha};}
const embers=q=>[...q.inner.filter(v=>v.k==='rect'&&v.o==='source-over').map(v=>({...v,x:v.x+q.left,y:v.y+q.top})),...q.main.filter(v=>v.k==='rect')];
const R=load();
for(const [name,o] of [['시작',{p:.05}],['중간',{p:.5}],['끝',{p:.95}],['약한 이펙트',{p:.5,low:true}],['큰 몸',{p:.5,size:380}]]){const q=run(R,{...o,sprite:name}),E=embers(q);
 ok(name+': 화면에는 그림 한 장만 나간다',q.r&&q.main.length===1,q.main.length);ok(name+': 불티 수 그대로',E.length===(o.low?6:12),E.length);
 ok(name+': 투명도와 크기가 옛 식 그대로',E.length>0&&E.every(e=>E.length&&[...Array(12).keys()].some(j=>Math.abs(e.a-(1-o.p)*(.55+.28*hash(j,0,9)))<1e-9&&e.w===(o.low?2:2+j%3)&&e.f===(j%3?'#d8c6bb':'#ff9858'))));
 ok(name+': 몸 그림이 불티보다 먼저',q.inner.findIndex(v=>v.k==='img')<q.inner.findIndex(v=>v.k==='rect'&&v.o==='source-over'));}
{RAD=.495;const q=run(R,{p:.9,size:250,sprite:'wide'}),E=embers(q);ok('그림판 밖으로 나가는 불티도 잘리지 않고 그려진다',E.length===12&&q.main.length>1&&q.main.length<13,{e:E.length,m:q.main.length});
 ok('안에 그린 불티는 모두 그림판 안',q.inner.filter(v=>v.k==='rect'&&v.o==='source-over').every(v=>v.x>=0&&v.y>=0&&v.x+v.w<=q.img.im.width&&v.y+v.h<=q.img.im.width));RAD=.3;}
{const q=run(R,{p:.5,ga:.5,sprite:'ga'});ok('화면 투명도가 1이 아니면 불티는 예전처럼 따로(두 번 옅어지지 않게)',q.main.length===13&&q.after===.5,{m:q.main.length,a:q.after});}
{const Q=load();const big=()=>{let k=0;for(let f=0;f<30;f++){const q=run(Q,{p:.5+f*.0005,sprite:'same'});k+=q.inner.filter(v=>v.k==='img'&&v.im!==src&&v.im.width!==q.img.im.width).length;}return k;};const k=big();
 ok('같은 단계 30장면에서 몸 그림판에 크기를 늘려 붙이는 일이 없다',k===0,k);ok('늘린 판은 두 장만 만든다',Q.metrics().maskFits===2,Q.metrics().maskFits);
 for(let j=0;j<24;j++)for(let l=0;l<8;l++)run(Q,{p:.13+l*.12,size:380,sprite:'m'+j});const q=run(Q,{p:.5,size:380,sprite:'m0'});ok('많이 죽어도 그림이 나온다(한도에서 비운 판을 쓰지 않음)',q.inner.filter(v=>v.k==='img').every(v=>v.im.width>0));
 Q.reset();ok('지역이 바뀐 뒤에도 다시 그린다',run(Q,{p:.5,sprite:'same'}).r===true);}
ok('준비 안 된 그림은 예전처럼 거절',run(R,{p:.5,ready:false}).r===false);
console.log(bad?`FAILED ${bad}/${n}`:`ALL PASS ${n}`);process.exit(bad?1:0);
