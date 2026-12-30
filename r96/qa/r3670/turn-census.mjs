// R3670 방향별 크기 전수: 지역마다 진짜 적을 하나씩 세우고, 영웅을 둘레로 한 바퀴 돌려 48방향에서 3D 몸만 따로 그려 잰다.
//  node census.mjs <결과.jsonl> <지역,지역…>   (ONLY=이름 정규식, SW_URL)
import fs from 'fs';import {chromium,boot,skip,go} from '../r444/lib.mjs';
const [,,OUT,LIST]=process.argv,T0=Date.now(),lap=(...m)=>console.log(((Date.now()-T0)/1000).toFixed(0),...m),PIC=process.env.PIC||'./pic';fs.mkdirSync(PIC,{recursive:true});
const SHARE=OUT+'.names',done=()=>{try{return new Set(fs.readFileSync(SHARE,'utf8').split('\n'));}catch(_){return new Set();}};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const {p}=await boot(b,{init:{'storyworld.r1396.mob3d':'on','storyworld.r790.npc':'{"on":false}','storyworld.r330.disaster':'0','storyworld.r369.poison':JSON.stringify({on:false,seen:true})},vp:{width:640,height:480}});lap('boot');
await p.evaluate(fs.readFileSync(new URL('./turn-inpage.js',import.meta.url),'utf8'));
for(const zone of LIST.split(',')){try{
 await p.evaluate(()=>Z9.free());
 if(/^sz/.test(zone)){await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},zone);await p.waitForFunction(z=>!loading&&room?.samongR103?.zone===z,zone,{timeout:60000});await skip(p);}
 else await go(p,zone);
 for(let i=0;i<3;i++){await skip(p);await p.waitForTimeout(200);}
 const names=await p.evaluate(()=>Z9.hold());lap(zone,names.length,names.join(' / ').slice(0,300));
 for(const nm of names){const key=nm.replace(/\s*우두머리$/,'');if(process.env.ONLY?!new RegExp(process.env.ONLY).test(nm):done().has(key))continue;
  const t1=Date.now();try{
   const pick=await p.evaluate(n=>Z9.pick(n),nm);let on=null;
   for(let i=0;i<60&&!on;i++){on=await p.evaluate(()=>{Z9.step(.12);return Z9.actor();});if(!on)await p.waitForTimeout(250);}
   if(!on){fs.appendFileSync(OUT,JSON.stringify({zone,name:nm,...pick,d3:false})+'\n');fs.appendFileSync(SHARE,key+'\n');lap(' ',nm,'3D 없음');continue;}
   const r=await p.evaluate(()=>Z9.settle());let S=[];for(let k=0;k<48;k+=12)S.push(...await p.evaluate(k=>Z9.sweep(k,12),k));
   const walk=await p.evaluate(()=>Z9.walk()),strip=await p.evaluate(()=>Z9.strip()),err=await p.evaluate(()=>Z9.err);
   fs.appendFileSync(SHARE,key+'\n');const f=(zone+'-'+pick.id).replace(/[^\w.-]/g,'_');fs.writeFileSync(PIC+'/'+f+'.png',Buffer.from(strip.split(',')[1],'base64'));
   fs.appendFileSync(OUT,JSON.stringify({zone,name:nm,...pick,d3:on,pic:f,noise:r,S,walk,err})+'\n');
   const h=S.map(s=>s.h),w=S.map(s=>s.t),sc=S.map(s=>s.s);lap(' ',nm,JSON.stringify(on).slice(0,70),'키',Math.min(...h).toFixed(2),Math.max(...h).toFixed(2),'몸통',Math.min(...w).toFixed(2),Math.max(...w).toFixed(2),'배율',(Math.max(...sc)/Math.min(...sc)).toFixed(3),(Date.now()-t1)/1000|0,'초',err||'');
  }catch(e){lap(' ',nm,'ERR',String(e).slice(0,200));fs.appendFileSync(OUT,JSON.stringify({zone,name:nm,e:String(e).slice(0,200)})+'\n');}}
}catch(e){lap(zone,'ERR',String(e).slice(0,300));fs.appendFileSync(OUT,JSON.stringify({zone,e:String(e).slice(0,200)})+'\n');}}
await b.close();lap('끝');
