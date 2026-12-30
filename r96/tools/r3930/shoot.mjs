// R3930 크게 찍기 — views.json 의 자리에서 1920×1080 으로 찍는다. node shoot.mjs <폴더> <몇째/몇묶음> [id…]   (이미 있으면 건너뜀)
import fs from 'node:fs';import {chromium,boot,enter,shot,TOP} from './lib.mjs';
const [out,part,...only]=process.argv.slice(2),[k,n]=part.split('/').map(Number),V=JSON.parse(fs.readFileSync(new URL('./views.json',import.meta.url)));fs.mkdirSync(out,{recursive:true});
const L=(only.length?only:Object.keys(V)).filter((id,i)=>i%n===k&&V[id]&&!fs.existsSync(out+'/'+id+'.jpg'));if(!L.length)process.exit(0);
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const p=await boot(b,640,360);/* 들어가는 동안은 작은 화면(빠름), 찍을 때만 크게 */
for(const id of L){const t=Date.now();try{await p.setViewportSize({width:640,height:360+TOP});await enter(p,id);await p.setViewportSize({width:1920,height:1080+TOP});await shot(p,V[id],out+'/'+id+'.jpg',3,97);console.log(id,Date.now()-t);}catch(e){console.log('FAIL',id,String(e).slice(0,200));}}
await b.close();
