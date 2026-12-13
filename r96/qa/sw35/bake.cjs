// Bake the six hand-authored sprig rotations into the existing R769 atlas.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
  const p=await b.newPage();
  const result=await p.evaluate(async svg=>{
   const leaf=new Image();leaf.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await leaf.decode();
   const c=document.createElement('canvas');c.width=768;c.height=128;
   c.getContext('2d').drawImage(leaf,0,0);
   return c.toDataURL('image/webp',.98);
  },fs.readFileSync(path.join(__dirname,'leaves.svg'),'utf8'));
  if(!result.startsWith('data:image/webp;'))throw Error('webp');
  fs.writeFileSync(path.join(__dirname,'../../runtime-text/assets/r769/herbwife-proj6.webp'),Buffer.from(result.split(',')[1],'base64'));
 }finally{await b.close();}
})();
