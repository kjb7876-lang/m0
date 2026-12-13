const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await browser.newPage(),url=process.env.SW_URL||'http://127.0.0.1:4474/m0/';
 await p.goto(url+'assets/spirit-beasts/index.json');
 await p.evaluate(async url=>{
  const c=document.createElement('canvas');c.width=360;c.height=208;
  const cache={},tasks=[];
  Object.assign(window,{c,TILE:36,zoom:1,ctx:c.getContext('2d'),started:true,time:1,room:{id:'last302',enemies:[]},effects:[],
   player:{x:2.93,y:-2.93,hp:100},project:(x,y)=>({x:58+36*(x-y),y:165+18*(x+y)}),actorHeight:()=>94,
   readyImage:k=>cache[k],addImage:k=>{if(cache[k])return;const image=new Image();image.src=url+k;cache[k]={image};tasks.push(image.decode());},
   load:async()=>Promise.all(tasks),tick(){},drawEffect(){},ranged3(){},hurt(){},clearLine:()=>true});
  for(const k of ['r763/villagers/herbwife-atk','r770/villagers/sobok-atk','r769/herbwife-proj6'])addImage('assets/'+k+'.webp');
 },url);
 await p.addScriptTag(process.argv[3]?{path:process.argv[3]}:{url:url+'dys-ranged-r1210.js'});
 const {img,errors}=await p.evaluate(async()=>{
  const strip=document.createElement('canvas');strip.width=c.width*3;strip.height=2*c.height;
  const D=window.__STORYWORLD_DYS_RANGED_R1210__;
  for(let row=0;row<2;row++){
   const e={name:row?'잠식된 소복 처녀':'잠식된 약방 아낙',id:'e'+row,x:0,y:0,damage:20,hp:100,maxHp:100,spawnState:'active',ai:'hybrid'};
   room.enemies=[e];time+=4;ranged3(e);const start=time;
   await load();
   for(const [i,age] of (row?[.13,.32,.5]:[.22,.51,1.19]).entries()){
    time=start+age;tick(.03);
    ctx.fillStyle='#302934';ctx.fillRect(0,0,c.width,c.height);
    const sheet=readyImage(row?'assets/r770/villagers/sobok-atk.webp':'assets/r763/villagers/herbwife-atk.webp').image;
    ctx.drawImage(sheet,(3+i)*256,0,256,256,-5,48,126,126);
    drawEffect(effects[0]);strip.getContext('2d').drawImage(c,i*c.width,row*c.height);
   }
  }
  return {img:strip.toDataURL('image/jpeg',.94),errors:D.inspect().lastError};
 });
 assert.equal(errors,null);
 fs.writeFileSync(process.argv[2],Buffer.from(img.split(',')[1],'base64'));
 }finally{await browser.close();}
})();
