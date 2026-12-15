// SW-0031. Replay boss animation state, without mutating gameplay.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(process.argv[3]||__dirname+'/../../client-source/boss-motion-r620.js','utf8');
const w={localStorage:{getItem:()=>null},player:{x:0,y:1}};
w.window=w;vm.runInNewContext(code.replace('function target(', 'window.test={target,stOf};function target('),w);
const body={points:[[0,0],[50,0],[50,100],[0,100]]};
function draw(e,t,dt){
 const s=w.test.stOf(e);
 w.test.target(Object.freeze({...e}),s,body,t,dt);
 return s.move>.5;
}
if(process.argv[2]){
 // Optional local-census.cjs output. Positions include separation, own speed is unavailable.
 const M=require('../r1478/steady-walk-metrics.cjs');
 let count=0,short=0;
 for(const r of JSON.parse(fs.readFileSync(process.argv[2])))if(r.tg==='boss'){
  for(const [id,a] of M.perEnemy(r)){
   if(!r.info.enemies.some(e=>e.k===id&&(e.mid||e.boss)))continue;
   const e={};let prev=null,since;
   for(let i=0;i<a.t.length;i++){
    const f=a.fl[i],t=a.t[i];
    Object.assign(e,{x:a.x[i],y:a.y[i],cd:f&256,rest:f&8,attack:f&1,hitTimer:f&4,rangedWindup:f&2});
    const move=draw(e,t,i?t-a.t[i-1]:0);
    if((f&79)||!(f&32)){prev=null;continue;}
    if(prev!==move){
     if(prev!==null){count++;if(since!==undefined&&t-since<.25)short++;}
     since=prev===null?undefined:t;prev=move;
    }
   }
  }
 }
 console.log({count,short});process.exit();
}
for(const type of ['boss','midboss']){
 const e={x:0,y:0,cd:1,[type]:true};let t=0;
 const tick=dx=>{e.x+=dx;return draw(e,t+=1/60,1/60)};
 tick(0);
 for(let i=0;i<5;i++)assert.equal(tick(.03),false);
 for(let i=0;i<20;i++)tick(0);
 for(let i=0;i<30;i++)tick(.03);
 for(let i=0;i<10;i++)assert.equal(tick(0),true);
 for(let i=0;i<20;i++)tick(0);
 assert.equal(tick(0),false);
 for(const k of ['attack','rangedWindup','rest','hitTimer','r1462Cast','stunned']){
  for(let i=0;i<30;i++)tick(.03);
  e[k]=1;for(let i=0;i<6;i++)tick(0);
  assert.equal(tick(0),false,k);delete e[k];
 }
 console.log(type,'OK');
}
