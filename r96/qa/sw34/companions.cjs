// Exercise the real renderer and four-frame sheets in both motion settings.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await b.newPage(),url=process.env.SW_URL||'http://127.0.0.1:4474/m0/';
 await p.goto(url+'assets/spirit-beasts/index.json');
 await p.addScriptTag(process.argv[3]?{path:process.argv[3]}:{url:url+'spirit-beast-render.js'});
 const {data,counts}=await p.evaluate(async url=>{
  let cast;const canvas=document.createElement('canvas');
  canvas.width=192;canvas.height=164;
  const sheet=document.createElement('canvas');
  sheet.width=6*192;sheet.height=164*4;
  const out=sheet.getContext('2d'),counts=[];
  const ctx=canvas.getContext('2d');
  Object.assign(window,{SpiritBeastPassive:{visuals:()=>[cast]},settings:{},modal:false,loading:false,started:true,
   ctx,W:192,H:360,TILE:38,zoom:1,project:(x,y)=>({x:96+36*x,y:154+18*y}),
   actorHeight:()=>104,time:1,urlFor:p=>url+p});
  const real=ctx.drawImage.bind(ctx),renderer=window.SpiritBeastRender;
  let row=0;
  for(const id of ['goshawk','phoenix','drone','thunderbird','lamb','mammoth','dart-frog','chameleon','tiger','clock-rabbit']){
   if(!await renderer.preload(id))throw Error(id);
   for(const reduced of [true,false]){
    settings.reducedMotion=reduced;const frames=new Set();
    ctx.drawImage=(im,x,...args)=>{frames.add(x/256);real(im,x,...args)};
    cast={id,x:0,y:0,dx:1,dy:0,phase:'companion',lastShot:0,lift:1};
    const show=(id==='goshawk'||id==='phoenix'||id==='drone')&&(id==='goshawk'||!reduced);
    const fps=reduced?4:id==='drone'?9:12;
    for(let i=0;i<24;i++){
     cast.age=1.501+i/fps;cast.progress=cast.age/7;window.time=cast.age;
     ctx.fillStyle='#302b2f';ctx.fillRect(0,0,192,164);
     renderer.draw();
     if(show&&i<6)out.drawImage(canvas,i*192,row*164);
    }
    if(show)row++;
    counts.push([id,reduced,frames.size]);
   }
  }
  return {data:sheet.toDataURL('image/jpeg',.94),counts};
 },url);
 fs.writeFileSync(process.argv[2],Buffer.from(data.split(',')[1],'base64'));
 console.log('unique frames by hero and mode',counts.map(r=>r[2]).join(' '));
 if(!process.argv[3])for(const [id,reduced,n] of counts)assert.equal(n,4,id+' reduced='+reduced);
 }finally{await b.close()}
})();
